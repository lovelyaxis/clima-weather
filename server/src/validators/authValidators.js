import { z } from 'zod'

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(190, 'O e-mail deve ter no máximo 190 caracteres.')
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Informe um e-mail válido.')

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'O nome deve ter pelo menos 2 caracteres.')
    .max(120, 'O nome deve ter no máximo 120 caracteres.'),
  email: emailSchema,
  password: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres.')
    .max(72, 'A senha deve ter no máximo 72 caracteres.'),
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Informe sua senha.'),
})

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'O nome deve ter pelo menos 2 caracteres.')
      .max(120, 'O nome deve ter no máximo 120 caracteres.')
      .optional(),
    email: emailSchema.optional(),
    temperatureUnit: z
      .enum(['celsius', 'fahrenheit'], {
        message: 'Escolha celsius ou fahrenheit.',
      })
      .optional(),
    windUnit: z
      .enum(['kmh', 'mph', 'knots'], {
        message: 'Escolha kmh, mph ou knots.',
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualizar.',
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual.'),
    newPassword: z
      .string()
      .min(6, 'A nova senha deve ter pelo menos 6 caracteres.')
      .max(72, 'A nova senha deve ter no máximo 72 caracteres.'),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'A nova senha precisa ser diferente da atual.',
    path: ['newPassword'],
  })
