import { Prisma } from '@prisma/client'
import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

function zodDetails(error) {
  const fieldErrors = {}

  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.join('.') : '_form'
    fieldErrors[field] = fieldErrors[field] ?? []
    fieldErrors[field].push(issue.message)
  }

  return { fieldErrors }
}

function handlePrismaError(error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = error.meta?.target
      const fields = Array.isArray(target) ? target : target ? [String(target)] : []
      const isEmail = fields.some((field) => String(field).toLowerCase().includes('email'))

      return new ApiError(
        409,
        isEmail ? 'Já existe uma conta com este e-mail.' : 'Já existe um registro com estes dados.',
        { fields },
      )
    }

    if (error.code === 'P2025') {
      return new ApiError(404, 'Recurso não encontrado.')
    }

    if (error.code === 'P2003' || error.code === 'P2014') {
      return new ApiError(409, 'A operação viola um relacionamento existente.')
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return new ApiError(400, 'Os dados enviados são inválidos para esta operação.')
  }

  return null
}

export function errorHandler(error, req, res, _next) {
  let normalized = error

  if (!(error instanceof ApiError)) {
    if (error instanceof ZodError) {
      normalized = new ApiError(400, 'Dados inválidos.', zodDetails(error))
    } else if (error?.type === 'entity.parse.failed' || (error instanceof SyntaxError && error.status === 400)) {
      normalized = new ApiError(400, 'O corpo da requisição não contém um JSON válido.')
    } else if (error?.type === 'entity.too.large') {
      normalized = new ApiError(400, 'O corpo da requisição é muito grande.')
    } else {
      normalized = handlePrismaError(error) ?? normalized
    }
  }

  if (normalized instanceof ApiError) {
    return res.status(normalized.status).json({
      error: {
        message: normalized.message,
        details: normalized.details ?? null,
      },
    })
  }

  if (env.NODE_ENV !== 'test') {
    console.error('[erro não tratado]', error)
  }

  return res.status(500).json({
    error: {
      message: 'Erro interno do servidor.',
      details: null,
    },
  })
}
