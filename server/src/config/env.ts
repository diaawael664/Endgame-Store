import dotenv from 'dotenv'

dotenv.config()

export const env = {
  PORT: Number(process.env.PORT || 4000),
  JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_change_me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5174',
  DATABASE_URL: process.env.DATABASE_URL || 'file:./dev.db',
  RAWG_API_KEY: process.env.RAWG_API_KEY || '',
  PAYPAL_CLIENT_ID: process.env.PAYPAL_CLIENT_ID || '',
  PAYPAL_SECRET: process.env.PAYPAL_SECRET || '',
  PAYPAL_API_BASE: process.env.PAYPAL_API_BASE || 'https://api-m.sandbox.paypal.com',
}

export const isProd = env.NODE_ENV === 'production'
