import { Router } from 'express'
import { getCity, listCities } from '../controllers/cityController.js'
import { validateParams, validateQuery } from '../middlewares/validate.js'
import {
  cityQuerySchema,
  slugParamsSchema,
} from '../validators/weatherValidators.js'

const router = Router()

router.get('/', validateQuery(cityQuerySchema), listCities)
router.get('/:slug', validateParams(slugParamsSchema), getCity)

export default router
