import { Router } from 'express'
import {
  createAlert,
  deleteAlert,
  listAlerts,
  updateAlert,
} from '../controllers/alertController.js'
import { authenticate } from '../middlewares/auth.js'
import { validateBody, validateParams } from '../middlewares/validate.js'
import {
  createAlertSchema,
  updateAlertSchema,
} from '../validators/alertValidators.js'
import { idParamsSchema } from '../validators/weatherValidators.js'

const router = Router()

router.use(authenticate)

router.get('/', listAlerts)
router.post('/', validateBody(createAlertSchema), createAlert)
router.patch(
  '/:id',
  validateParams(idParamsSchema),
  validateBody(updateAlertSchema),
  updateAlert,
)
router.delete('/:id', validateParams(idParamsSchema), deleteAlert)

export default router
