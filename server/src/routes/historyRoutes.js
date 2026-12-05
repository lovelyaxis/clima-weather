import { Router } from 'express'
import {
  clearHistory,
  createHistory,
  deleteHistory,
  listHistory,
} from '../controllers/historyController.js'
import { authenticate } from '../middlewares/auth.js'
import { validateBody, validateParams, validateQuery } from '../middlewares/validate.js'
import { createHistorySchema, historyQuerySchema } from '../validators/historyValidators.js'
import { idParamsSchema } from '../validators/weatherValidators.js'

const router = Router()

router.use(authenticate)

router.get('/', validateQuery(historyQuerySchema), listHistory)
router.post('/', validateBody(createHistorySchema), createHistory)
router.delete('/', clearHistory)
router.delete('/:id', validateParams(idParamsSchema), deleteHistory)

export default router
