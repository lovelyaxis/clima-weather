import { z } from 'zod'
import { optionalPositiveInt } from './weatherValidators.js'

const emptyToNull = (value) => (value === '' ? null : value)

const optionalThreshold = (schema) =>
  z.preprocess(emptyToNull, schema.nullable().optional())

const rainProbability = optionalThreshold(
  z.coerce
    .number()
    .int('A chance de chuva deve ser um número inteiro.')
    .min(1, 'A chance de chuva deve ser pelo menos 1%.')
    .max(100, 'A chance de chuva deve ser no máximo 100%.'),
)

const windSpeed = optionalThreshold(
  z.coerce
    .number()
    .min(1, 'O vento deve ser de pelo menos 1 km/h.')
    .max(300, 'O vento deve ser de no máximo 300 km/h.'),
)

const waveHeight = optionalThreshold(
  z.coerce
    .number()
    .min(0.1, 'A onda deve ter pelo menos 0,1 m.')
    .max(30, 'A onda deve ter no máximo 30 m.'),
)

function hasThreshold(data) {
  return [data.rainProbability, data.windSpeed, data.waveHeight].some(
    (value) => value !== null && value !== undefined,
  )
}

export const createAlertSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'O nome do alerta deve ter pelo menos 2 caracteres.')
      .max(120, 'O nome do alerta deve ter no máximo 120 caracteres.'),
    cityId: optionalPositiveInt,
    rainProbability,
    windSpeed,
    waveHeight,
    active: z.boolean().optional(),
  })
  .refine((data) => Boolean(data.cityId), {
    message: 'Escolha a cidade do alerta.',
    path: ['cityId'],
  })
  .refine(hasThreshold, {
    message: 'Defina pelo menos uma condição: chuva, vento ou ondas.',
    path: ['_form'],
  })

export const updateAlertSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'O nome do alerta deve ter pelo menos 2 caracteres.')
      .max(120, 'O nome do alerta deve ter no máximo 120 caracteres.')
      .optional(),
    cityId: optionalPositiveInt,
    rainProbability,
    windSpeed,
    waveHeight,
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar.',
    path: ['_form'],
  })
