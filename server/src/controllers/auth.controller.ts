import crypto from 'crypto'
import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../config/prisma'
import { env, isProd } from '../config/env'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'
import { COOKIE_NAME, cookieOptions, signToken } from '../utils/token'
import { sendPasswordResetEmail } from '../services/email'

const RESET_TTL_MS = 60 * 60 * 1000 // 1 hour
const hashToken = (raw: string) => crypto.createHash('sha256').update(raw).digest('hex')

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().email('A valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
})

const loginSchema = z.object({
  email: z.string().email('A valid email is required'),
  password: z.string().min(1, 'Password is required'),
})

const publicUser = {
  id: true,
  email: true,
  name: true,
  role: true,
  avatar: true,
  createdAt: true,
} as const

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = registerSchema.parse(req.body)

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
  if (existing) throw new ApiError(409, 'An account with that email already exists.')

  const hashed = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({
    data: { name, email: email.toLowerCase(), password: hashed },
    select: publicUser,
  })

  const token = signToken({ id: user.id, role: user.role })
  res.cookie(COOKIE_NAME, token, cookieOptions)
  res.status(201).json({ success: true, data: { user, token } })
})

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body)

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
  if (!user) throw new ApiError(401, 'Invalid email or password.')

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) throw new ApiError(401, 'Invalid email or password.')

  const token = signToken({ id: user.id, role: user.role })
  res.cookie(COOKIE_NAME, token, cookieOptions)

  const { password: _pw, ...safe } = user
  res.json({ success: true, data: { user: safe, token } })
})

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined })
  res.json({ success: true, message: 'Logged out' })
})

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: publicUser,
  })
  res.json({ success: true, data: { user } })
})

// ---- Password reset -------------------------------------------------------

const forgotSchema = z.object({ email: z.string().email('A valid email is required') })

/**
 * Starts a password reset. Always responds the same way whether or not the email
 * exists (prevents account enumeration). A single-use token (hashed at rest) is
 * emailed as a link. In development the reset URL is returned in the response so
 * the flow is testable without an email provider.
 */
export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = forgotSchema.parse(req.body)
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })

  let devResetUrl: string | undefined
  if (user) {
    // Invalidate any outstanding tokens for this user, then issue a fresh one.
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } })
    const raw = crypto.randomBytes(32).toString('hex')
    await prisma.passwordResetToken.create({
      data: { tokenHash: hashToken(raw), userId: user.id, expiresAt: new Date(Date.now() + RESET_TTL_MS) },
    })
    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${raw}`
    await sendPasswordResetEmail(user.email, resetUrl)
    if (!isProd) devResetUrl = resetUrl // dev convenience only
  }

  res.json({
    success: true,
    message: 'If an account exists for that email, a reset link is on its way.',
    ...(devResetUrl ? { devResetUrl } : {}),
  })
})

const resetSchema = z.object({
  token: z.string().min(1, 'Missing reset token'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
})

/**
 * Completes a reset: validates the (unexpired, unused) token, sets the new
 * password, consumes the token, and logs the user in.
 */
export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = resetSchema.parse(req.body)

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
  })
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new ApiError(400, 'This reset link is invalid or has expired. Please request a new one.')
  }

  const hashed = await bcrypt.hash(password, 12)
  const [user] = await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { password: hashed }, select: publicUser }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    // Any other outstanding tokens for this user are now void.
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId, usedAt: null } }),
  ])

  const authToken = signToken({ id: user.id, role: user.role })
  res.cookie(COOKIE_NAME, authToken, cookieOptions)
  res.json({ success: true, data: { user } })
})
