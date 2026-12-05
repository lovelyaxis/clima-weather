import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { notFound } from './middlewares/notFound.js'
import { apiLimiter } from './middlewares/rateLimiters.js'
import alertRoutes from './routes/alertRoutes.js'
import authRoutes from './routes/authRoutes.js'
import beachRoutes from './routes/beachRoutes.js'
import cityRoutes from './routes/cityRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import favoriteRoutes from './routes/favoriteRoutes.js'
import healthRoutes from './routes/healthRoutes.js'
import historyRoutes from './routes/historyRoutes.js'
import { ApiError } from './utils/ApiError.js'

const app = express()

const allowedOrigins = new Set(
  [
    ...env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean),
    `http://localhost:${env.PORT}`,
    `http://127.0.0.1:${env.PORT}`,
  ].map((origin) => origin.replace(/\/$/, '')),
)

app.disable('x-powered-by')
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin.replace(/\/$/, ''))) {
        return callback(null, true)
      }
      return callback(new ApiError(403, 'Origem não permitida pelo CORS.'))
    },
  }),
)
app.use(express.json({ limit: '1mb' }))

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'))
}

app.use('/api/health', healthRoutes)
app.use('/api', apiLimiter)
app.use('/api/auth', authRoutes)
app.use('/api/cities', cityRoutes)
app.use('/api/beaches', beachRoutes)
app.use('/api/favorites', favoriteRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/history', historyRoutes)
app.use('/api/dashboard', dashboardRoutes)

if (env.NODE_ENV === 'production') {
  const clientDist = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../client/dist',
  )

  if (fs.existsSync(path.join(clientDist, 'index.html'))) {
    app.use(express.static(clientDist))
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        return next()
      }
      return res.sendFile(path.join(clientDist, 'index.html'))
    })
  }
}

app.use(notFound)
app.use(errorHandler)

export default app
