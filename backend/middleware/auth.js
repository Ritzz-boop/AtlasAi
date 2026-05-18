import { clerkMiddleware, getAuth, requireAuth } from '@clerk/express'
import User from '../models/User.js'

export { clerkMiddleware, requireAuth, getAuth }

export const ensureUser = async (req, res, next) => {
  try {
    const { userId } = getAuth(req)
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    let user = await User.findOne({ clerkId: userId })
    if (!user) {
      user = await User.create({
        clerkId: userId,
        email: req.auth?.sessionClaims?.email || '',
        name: [req.auth?.sessionClaims?.first_name, req.auth?.sessionClaims?.last_name]
          .filter(Boolean)
          .join(' ') || 'Traveler',
        username: req.auth?.sessionClaims?.username || '',
        avatar: req.auth?.sessionClaims?.image_url || '',
      })
    }

    req.clerkId = userId
    req.dbUser = user
    next()
  } catch (error) {
    next(error)
  }
}
