import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const signToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured')
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

const formatUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  username: user.username || user.email.split('@')[0],
  avatar: user.avatar || '',
})

const normalizeEmail = (email) => email?.toLowerCase().trim()

export const register = async (req, res) => {
  const name = req.body.name?.trim()
  const email = normalizeEmail(req.body.email)
  const password = req.body.password?.trim()

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' })
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' })
  }

  const exists = await User.findOne({ email })
  if (exists) {
    return res.status(400).json({ success: false, message: 'Email already registered — try signing in' })
  }

  const user = await User.create({
    name,
    email,
    password,
    username: email.split('@')[0],
  })

  const token = signToken(user._id)

  res.status(201).json({
    success: true,
    token,
    user: formatUser(user),
  })
}

export const login = async (req, res) => {
  const email = normalizeEmail(req.body.email)
  const password = req.body.password?.trim()

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' })
  }

  const user = await User.findOne({ email }).select('+password')

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'No account with this email. Please sign up first.',
    })
  }

  if (!user.password) {
    return res.status(401).json({
      success: false,
      message: 'This account has no password. Please sign up again with the same email.',
    })
  }

  const valid = await user.comparePassword(password)
  if (!valid) {
    return res.status(401).json({ success: false, message: 'Wrong password. Try again or sign up.' })
  }

  const token = signToken(user._id)

  res.json({
    success: true,
    token,
    user: formatUser(user),
  })
}

export const getMe = async (req, res) => {
  res.json({ success: true, user: formatUser(req.dbUser) })
}
