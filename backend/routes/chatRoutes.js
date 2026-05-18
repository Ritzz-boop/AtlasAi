import { Router } from 'express'
import { chat } from '../controllers/chatController.js'
import { requireAuth, ensureUser } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.post('/', requireAuth(), ensureUser, asyncHandler(chat))

export default router
