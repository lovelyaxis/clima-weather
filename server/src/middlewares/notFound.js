import { ApiError } from '../utils/ApiError.js'

export function notFound(req, _res, next) {
  next(new ApiError(404, `Rota não encontrada: ${req.method} ${req.originalUrl}`))
}
