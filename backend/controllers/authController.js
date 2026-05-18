import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })

const formatUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  username: user.username || user.email.split('@')[0],
  avatar: user.avatar || '',
})

export const register = async (req, res) => {
  const { name, email, password } = req.body

  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' })
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' })
  }

  const exists = await User.findOne({ email: email.toLowerCase() })
  if (exists) {
    return res.status(400).json({ success: false, message: 'Email already registered' })
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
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
  const { email, password } = req.body

  if (!email?.trim() || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' })
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' })
  }

  const token = signToken(user._id)
  user.password = undefined

  res.json({
    success: true,
    token,
    user: formatUser(user),
  })
}

export const getMe = async (req, res) => {
  res.json({ success: true, user: formatUser(req.dbUser) })
}
