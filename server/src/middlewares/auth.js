import { verifyAccessToken } from '../lib/jwt.js'
import { ApiError } from '../utils/ApiError.js'

export function authenticate(req, _res, next) {
  const header = req.headers.authorization ?? ''
  const match = header.match(/^Bearer\s+(.+)$/i)

  if (!match) {
    return next(new ApiError(401, 'Token de autenticação não informado.'))
  }

  try {
    const payload = verifyAccessToken(match[1])
    const userId = Number(payload.sub)

    if (!Number.isInteger(userId) || userId < 1) {
      throw new Error('Token sem usuário válido.')
    }

    req.user = { id: userId, email: payload.email }
    return next()
  } catch {
    return next(new ApiError(401, 'Token inválido ou expirado.'))
  }
}
