import { z } from 'zod'

const firstValue = (value) => (Array.isArray(value) ? value[0] : value)

export const searchQuery = z.preprocess(
  firstValue,
  z
    .string()
    .trim()
    .max(120, 'A busca deve ter no máximo 120 caracteres.')
    .optional(),
)

export const optionalPositiveInt = z.preprocess(
  (value) => (value === '' || value === null ? undefined : value),
  z.coerce
    .number()
    .int('Informe um número inteiro.')
    .positive('Informe um valor maior que zero.')
    .optional(),
)

const slug = z.preprocess(
  firstValue,
  z
    .string()
    .trim()
    .min(1, 'Informe um slug.')
    .max(140, 'O slug deve ter no máximo 140 caracteres.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug inválido.'),
)

export const cityQuerySchema = z.object({
  search: searchQuery,
})

export const beachQuerySchema = z.object({
  cityId: optionalPositiveInt,
  citySlug: z.preprocess(
    firstValue,
    z.string().trim().max(140, 'O slug deve ter no máximo 140 caracteres.').optional(),
  ),
  search: searchQuery,
})

export const slugParamsSchema = z.object({ slug })

export const idParamsSchema = z.object({
  id: z.coerce
    .number()
    .int('Informe um identificador válido.')
    .positive('Informe um identificador válido.'),
})
