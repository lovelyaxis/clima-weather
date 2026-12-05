import { z } from 'zod'
import { optionalPositiveInt } from './weatherValidators.js'

export const createFavoriteSchema = z
  .object({
    cityId: optionalPositiveInt,
    beachId: optionalPositiveInt,
  })
  .refine(
    (data) => Number(Boolean(data.cityId)) + Number(Boolean(data.beachId)) === 1,
    {
      message: 'Informe uma cidade ou uma praia para favoritar.',
      path: ['_form'],
    },
  )
