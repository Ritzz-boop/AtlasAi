import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const getTokenFromHeader = (req) => {
  const auth = req.headers.authorization
  if (auth?.startsWith('Bearer ')) return auth.split(' ')[1]
  return null
}

export const protect = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req)
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id).select('-password')
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' })
    }

    req.userId = user._id.toString()
    req.dbUser = user
    next()
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

export const optionalAuth = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req)
    if (!token) return next()

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id).select('-password')
    if (user) {
      req.userId = user._id.toString()
      req.dbUser = user
    }
  } catch {
    // ignore invalid token for public routes
  }
  next()
}
