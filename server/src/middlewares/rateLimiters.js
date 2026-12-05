import rateLimit from 'express-rate-limit'

function rateLimitResponse(_req, res) {
  res.status(429).json({
    error: {
      message: 'Muitas requisições. Aguarde alguns minutos e tente novamente.',
      details: null,
    },
  })
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitResponse,
})

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: rateLimitResponse,
})
