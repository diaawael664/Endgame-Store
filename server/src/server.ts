import { createApp } from './app'
import { env } from './config/env'
import { prisma } from './config/prisma'

const app = createApp()

const server = app.listen(env.PORT, () => {
  console.log(`\n  ⚡ Endgame Store API running at http://localhost:${env.PORT}/api`)
  console.log(`  🌱 Environment: ${env.NODE_ENV}\n`)
})

const shutdown = async (signal: string) => {
  console.log(`\n${signal} received. Shutting down gracefully...`)
  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
