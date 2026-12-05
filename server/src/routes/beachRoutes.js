import { Router } from 'express'
import { getBeach, listBeaches } from '../controllers/beachController.js'
import { validateParams, validateQuery } from '../middlewares/validate.js'
import {
  beachQuerySchema,
  slugParamsSchema,
} from '../validators/weatherValidators.js'

const router = Router()

router.get('/', validateQuery(beachQuerySchema), listBeaches)
router.get('/:slug', validateParams(slugParamsSchema), getBeach)

export default router
