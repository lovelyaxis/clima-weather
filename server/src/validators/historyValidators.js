import { z } from 'zod'
import { optionalPositiveInt } from './weatherValidators.js'

export const historyQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
})

export const createHistorySchema = z
  .object({
    cityId: optionalPositiveInt,
    query: z
      .string()
      .trim()
      .min(1, 'Informe o termo buscado.')
      .max(160, 'O termo deve ter no máximo 160 caracteres.')
      .optional(),
  })
  .refine((data) => Boolean(data.cityId) || Boolean(data.query), {
    message: 'Informe uma cidade ou um termo de busca.',
    path: ['_form'],
  })
