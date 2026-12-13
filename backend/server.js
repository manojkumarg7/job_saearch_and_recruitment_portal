import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { connectDB, databaseStatus, disconnectDB } from './config/db.js'
import swaggerUi from 'swagger-ui-express'
import swaggerDocument from './config/swagger.js'
import authRoutes from './routes/authRoutes.js'
import jobRoutes from './routes/jobRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import recruiterRoutes from './routes/recruiterRoutes.js'
import interviewRoutes from './routes/interviewRoutes.js'
import candidateRoutes from './routes/candidateRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'

dotenv.config()

const app = express()
const defaultClientOrigin = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173'
const allowedOrigins = String(process.env.CLIENT_URL || defaultClientOrigin)
  .split(',').map((origin) => origin.trim().replace(/\/+$/, '')).filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    const localDev = process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '')
    if (!origin || allowedOrigins.includes(origin) || localDev) return callback(null, true)
    return callback(new Error('Origin is not allowed by CORS.'))
  },
  credentials: true,
}))
app.use(express.json({ limit: '3mb' }))
app.use((req, _res, next) => {
  try {
    req.cookies = Object.fromEntries((req.headers.cookie || '').split(';').map((part) => part.trim()).filter(Boolean).map((part) => {
      const separator = part.indexOf('=')
      return separator < 0 ? [part, ''] : [part.slice(0, separator), decodeURIComponent(part.slice(separator + 1))]
    }))
    next()
  } catch {
    next(Object.assign(new Error('Malformed cookie header.'), { status: 400 }))
  }
})

app.get('/api/health', (_req, res) => {
  const database = databaseStatus()
  res.status(database === 'connected' ? 200 : 503).json({ status: database === 'connected' ? 'ok' : 'degraded', database, uptime: Math.floor(process.uptime()) })
})
app.get('/', (_req, res) => res.json({ message: 'Artizent API is running.' }))
app.get('/api/docs.json', (_req, res) => res.json(swaggerDocument))
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument))
app.use('/api/auth', authRoutes)
app.use('/api', (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'The database is temporarily unavailable. Check MongoDB configuration and connection.' })
  next()
})
app.use('/api/candidate', candidateRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/recruiter', recruiterRoutes)
app.use('/api/interviews', interviewRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api', (_req, res) => res.status(404).json({ message: 'API endpoint not found.' }))
app.use((error, _req, res, _next) => {
  if (error?.name === 'ValidationError') return res.status(400).json({ message: error.message })
  if (error?.name === 'CastError') return res.status(400).json({ message: 'A supplied ID or value is invalid.' })
  if (error?.code === 11000) return res.status(409).json({ message: 'A record with these unique values already exists.' })
  const status = Number(error?.status) >= 400 && Number(error?.status) < 600 ? Number(error.status) : 500
  if (status === 500) console.error('Unhandled API error:', error?.message || error)
  return res.status(status).json({ message: status === 500 ? 'An unexpected server error occurred.' : error.message })
})

const port = Number(process.env.PORT || 5000)
let httpServer

async function start() {
  try {
    await connectDB()
  } catch (error) {
    console.error(`Database startup failed. Express was not started: ${error.message}`)
    process.exitCode = 1
    return
  }
  httpServer = app.listen(port, () => console.info(`Artizent API listening on port ${port}.`))
}

async function shutdown(signal) {
  console.info(`${signal} received; shutting down.`)
  if (httpServer) await new Promise((resolve) => httpServer.close(resolve))
  await disconnectDB()
  process.exit(0)
}

export { start }

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.once('SIGINT', () => shutdown('SIGINT'))
  process.once('SIGTERM', () => shutdown('SIGTERM'))
  start()
}

export default app
