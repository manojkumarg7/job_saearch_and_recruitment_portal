import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { randomBytes } from 'node:crypto'
import authRouter from './src/routes/auth.js'

dotenv.config()
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be configured in production.')
}
if (!process.env.JWT_SECRET) process.env.JWT_SECRET = randomBytes(48).toString('hex')

const app = express()
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    const localDevelopmentOrigin = process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '')
    if (!origin || allowedOrigins.includes(origin) || localDevelopmentOrigin) return callback(null, true)
    return callback(new Error('Origin is not allowed by CORS.'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '1mb' }))
app.use((req, _res, next) => {
  req.cookies = Object.fromEntries((req.headers.cookie || '').split(';').map((part) => part.trim()).filter(Boolean).map((part) => {
    const separator = part.indexOf('=')
    return separator < 0 ? [part, ''] : [part.slice(0, separator), decodeURIComponent(part.slice(separator + 1))]
  }))
  next()
})

app.get('/api/health', (_req, res) => {
  const state = mongoose.connection.readyState
  res.status(state === 1 ? 200 : 503).json({
    status: state === 1 ? 'ok' : 'unavailable',
    database: state === 1 ? 'connected' : state === 2 ? 'connecting' : 'disconnected',
  })
})
app.use('/api/auth', authRouter)
app.get('/', (_req, res) => res.json({ message: 'Artizent API is running.' }))
app.use((err, _req, res, _next) => {
  console.error('Unhandled API error:', err.message)
  res.status(500).json({ message: 'An unexpected server error occurred.' })
})

const port = Number(process.env.PORT || 5000)
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('MongoDB connected.'))
    .catch((error) => console.error('MongoDB connection unavailable:', error.message))
} else {
  console.warn('MONGODB_URI is not configured; database-backed authentication is unavailable.')
}

app.listen(port, () => console.log(`Artizent API listening on port ${port}`))

