import { ApiError } from '../utils/ApiError.js'

function formatIssues(error) {
  const fieldErrors = {}

  for (const issue of error.issues) {
    const field = issue.path.length > 0 ? issue.path.join('.') : '_form'
    fieldErrors[field] = fieldErrors[field] ?? []
    fieldErrors[field].push(issue.message)
  }

  return { fieldErrors }
}

function parseWith(schema, value) {
  const result = schema.safeParse(value)

  if (!result.success) {
    throw new ApiError(400, 'Dados inválidos. Verifique os campos enviados.', formatIssues(result.error))
  }

  return result.data
}

export function validateBody(schema) {
  return (req, _res, next) => {
    try {
      req.body = parseWith(schema, req.body)
      next()
    } catch (error) {
      next(error)
    }
  }
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    try {
      // Express 5 expõe req.query como getter; guardamos o resultado validado à parte.
      req.validatedQuery = parseWith(schema, req.query)
      next()
    } catch (error) {
      next(error)
    }
  }
}

export function validateParams(schema) {
  return (req, _res, next) => {
    try {
      req.validatedParams = parseWith(schema, req.params)
      next()
    } catch (error) {
      next(error)
    }
  }
}
