import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import morgan from 'morgan'
import { connectDB } from './config/db.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import authRoutes from './routes/authRoutes.js'
import postRoutes from './routes/postRoutes.js'
import userRoutes from './routes/userRoutes.js'
import exploreRoutes from './routes/exploreRoutes.js'
import chatRoutes from './routes/chatRoutes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env') })

// ── Validate required env vars before anything starts ──────────────────────
const REQUIRED_ENV = ['MONGO_URI', 'JWT_SECRET', 'SERPER_API_KEY', 'GROQ_API_KEY']
const missing = REQUIRED_ENV.filter((k) => !process.env[k])
if (missing.length) {
  console.error(`[startup] Missing required env vars: ${missing.join(', ')}`)
  if (process.env.NODE_ENV === 'production') {
    process.exit(1)
  }
}

const app = express()
const PORT = process.env.PORT || 5001
const isProd = process.env.NODE_ENV === 'production'

// ── Security headers ───────────────────────────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // allow images from 3rd parties
  })
)

// ── CORS ───────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow requests with no origin (curl, mobile apps, same-origin)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
      cb(new Error(`CORS: origin ${origin} not allowed`))
    },
    credentials: true,
  })
)

// ── Compression & body parsing ─────────────────────────────────────────────
app.use(compression())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ── Logging ────────────────────────────────────────────────────────────────
app.use(morgan(isProd ? 'combined' : 'dev'))

// ── Global rate limiter ────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests — please try again later.' },
})
app.use(globalLimiter)

// ── Stricter limiters for expensive endpoints ──────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts — try again in 15 minutes.' },
})

const exploreLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 min
  max: 15,
  message: { success: false, message: 'Too many search requests — slow down a bit.' },
})

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many chat messages — please wait a moment.' },
})

// ── Health check ───────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'TravelJournal API is running',
    env: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  })
})

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/users', userRoutes)
app.use('/api/explore', exploreLimiter, exploreRoutes)
app.use('/api/chat', chatLimiter, chatRoutes)

// ── 404 + error handler ────────────────────────────────────────────────────
app.use(notFound)
app.use(errorHandler)

// ── Start ──────────────────────────────────────────────────────────────────
const start = async () => {
  await connectDB()
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] Running on http://localhost:${PORT} (${isProd ? 'production' : 'development'})`)
  })
}

start().catch((err) => {
  console.error('[server] Fatal startup error:', err.message)
  process.exit(1)
})

// ── Graceful shutdown ──────────────────────────────────────────────────────
process.on('SIGTERM', () => {
  console.log('[server] SIGTERM received — shutting down gracefully')
  process.exit(0)
})
process.on('SIGINT', () => {
  console.log('[server] SIGINT received — shutting down gracefully')
  process.exit(0)
})
process.on('unhandledRejection', (reason) => {
  console.error('[server] Unhandled promise rejection:', reason)
})
