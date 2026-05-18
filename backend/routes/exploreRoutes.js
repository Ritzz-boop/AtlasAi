import { Router } from 'express'
import { explorePlaces } from '../controllers/exploreController.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.get('/', asyncHandler(explorePlaces))

export default router
