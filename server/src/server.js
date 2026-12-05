import { env } from './config/env.js'
import { prisma } from './lib/prisma.js'
import app from './app.js'

const server = app.listen(env.PORT, () => {
  console.log(`🌊 API do Litoral Norte Weather ouvindo em http://localhost:${env.PORT}`)
})

let shuttingDown = false

async function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`\n${signal} recebido. Encerrando com segurança...`)

  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })

  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
