import { Router } from 'express'
import { getPosts, createPost } from '../controllers/postController.js'
import { protect, optionalAuth } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.get('/', optionalAuth, asyncHandler(getPosts))
router.post('/', protect, asyncHandler(createPost))

export default router
