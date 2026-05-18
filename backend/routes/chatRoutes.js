import { Router } from 'express'
import { chat } from '../controllers/chatController.js'
import { protect } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.post('/', protect, asyncHandler(chat))

export default router
