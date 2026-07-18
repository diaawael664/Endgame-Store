import jwt, { SignOptions } from 'jsonwebtoken'
import { CookieOptions } from 'express'
import { env, isProd } from '../config/env'

export interface JwtPayload {
  id: string
  role: string
}

export const signToken = (payload: JwtPayload): string =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN } as SignOptions)

export const verifyToken = (token: string): JwtPayload =>
  jwt.verify(token, env.JWT_SECRET) as JwtPayload

export const COOKIE_NAME = 'token'

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProd,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
}
