import { prisma } from '../lib/prisma.js'

export async function health(_req, res) {
  await prisma.$queryRaw`SELECT 1`

  res.json({
    status: 'ok',
    database: 'ok',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
  })
}
