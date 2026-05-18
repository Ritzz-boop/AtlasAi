import { Router } from 'express'
import { savePost, getSavedPosts, removeSavedPost, getMe } from '../controllers/userController.js'
import { protect } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.use(protect)

router.get('/me', asyncHandler(getMe))
router.post('/save-post', asyncHandler(savePost))
router.get('/saved-posts', asyncHandler(getSavedPosts))
router.delete('/save-post/:id', asyncHandler(removeSavedPost))

export default router
