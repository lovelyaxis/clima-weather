import { Router } from 'express'
import {
  changePassword,
  login,
  me,
  register,
  updateProfile,
} from '../controllers/authController.js'
import { authenticate } from '../middlewares/auth.js'
import { authLimiter } from '../middlewares/rateLimiters.js'
import { validateBody } from '../middlewares/validate.js'
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/authValidators.js'

const router = Router()

router.post('/register', authLimiter, validateBody(registerSchema), register)
router.post('/login', authLimiter, validateBody(loginSchema), login)
router.get('/me', authenticate, me)
router.patch('/me', authenticate, validateBody(updateProfileSchema), updateProfile)
router.patch(
  '/me/password',
  authenticate,
  validateBody(changePasswordSchema),
  changePassword,
)

export default router
