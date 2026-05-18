import { Router } from 'express'
import { getPosts, createPost } from '../controllers/postController.js'
import { requireAuth, ensureUser } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.get('/', asyncHandler(getPosts))
router.post('/', requireAuth(), ensureUser, asyncHandler(createPost))

export default router
