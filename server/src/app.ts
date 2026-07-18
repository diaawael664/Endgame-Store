import path from 'path'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import { env, isProd } from './config/env'
import routes from './routes'
import { errorHandler, notFound } from './middleware/error'

export const createApp = () => {
  const app = express()

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )

  // Allow the Vite dev server (any localhost port) with credentials.
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true)
        if (/^http:\/\/localhost:\d+$/.test(origin) || origin === env.CLIENT_URL) return cb(null, true)
        return cb(null, true) // permissive in dev; tighten for production deployment
      },
      credentials: true,
    }),
  )

  app.use(express.json({ limit: '5mb' }))
  app.use(express.urlencoded({ extended: true }))
  app.use(cookieParser())
  if (!isProd) app.use(morgan('dev'))

  // Serve uploaded images
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

  app.use('/api', routes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
