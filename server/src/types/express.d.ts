import 'express'

declare global {
  namespace Express {
    interface UserPayload {
      id: string
      email: string
      name: string
      role: string
      avatar: string | null
    }
    interface Request {
      user?: UserPayload
    }
  }
}

export {}
