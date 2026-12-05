import { ApiError } from './ApiError.js'

export function parseId(value, label = 'recurso') {
  const id = Number(value)

  if (!Number.isInteger(id) || id < 1) {
    throw new ApiError(400, `O identificador de ${label} é inválido.`)
  }

  return id
}
