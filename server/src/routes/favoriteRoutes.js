import { Router } from 'express'
import {
  createFavorite,
  deleteFavorite,
  listFavoriteIds,
  listFavorites,
} from '../controllers/favoriteController.js'
import { authenticate } from '../middlewares/auth.js'
import { validateBody, validateParams } from '../middlewares/validate.js'
import { createFavoriteSchema } from '../validators/favoriteValidators.js'
import { idParamsSchema } from '../validators/weatherValidators.js'

const router = Router()

router.use(authenticate)

router.get('/', listFavorites)
router.get('/ids', listFavoriteIds)
router.post('/', validateBody(createFavoriteSchema), createFavorite)
router.delete('/:id', validateParams(idParamsSchema), deleteFavorite)

export default router
