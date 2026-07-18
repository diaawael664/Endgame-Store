import { NextFunction, Request, Response } from 'express'
import { prisma } from '../config/prisma'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'
import { COOKIE_NAME, verifyToken } from '../utils/token'

const extractToken = (req: Request): string | null => {
  if (req.cookies?.[COOKIE_NAME]) return req.cookies[COOKIE_NAME]
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) return header.slice(7)
  return null
}

const loadUser = async (token: string) => {
  const decoded = verifyToken(token)
  return prisma.user.findUnique({
    where: { id: decoded.id },
    select: { id: true, email: true, name: true, role: true, avatar: true },
  })
}

/** Requires a valid session. Throws 401 otherwise. */
export const authenticate = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractToken(req)
  if (!token) throw new ApiError(401, 'Not authenticated. Please log in.')

  let user
  try {
    user = await loadUser(token)
  } catch {
    throw new ApiError(401, 'Invalid or expired session. Please log in again.')
  }
  if (!user) throw new ApiError(401, 'User no longer exists.')

  req.user = user
  next()
})

/** Attaches req.user if a valid session exists, but never blocks the request. */
export const optionalAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractToken(req)
  if (token) {
    try {
      const user = await loadUser(token)
      if (user) req.user = user
    } catch {
      /* ignore — treat as anonymous */
    }
  }
  next()
})

/** Requires an authenticated ADMIN. Use after `authenticate`. */
export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') throw new ApiError(403, 'Admin access required.')
  next()
}
