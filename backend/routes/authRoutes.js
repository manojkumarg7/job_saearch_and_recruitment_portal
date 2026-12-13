import { Router } from 'express'
import mongoose from 'mongoose'
import { currentUser, login, logout, register, registerCandidate, registerRecruiter } from '../controllers/authController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'

const router = Router()
// Auth responses contain user/session state and must never be cached by a proxy.
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
const databaseAndJwtReady = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'The account service is temporarily unavailable because MongoDB is not connected.' })
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({ message: 'The account service is not configured. Set a JWT secret of at least 32 characters.' })
  next()
}
const loginReady = (req, res, next) => {
  const requestedRole = String(req.body?.requestedRole || req.body?.role || '').trim().toLowerCase()
  const staticAdminConfigured = requestedRole === 'admin' && Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD)
  if (requestedRole === 'admin' && !staticAdminConfigured) return res.status(503).json({ message: 'Static Admin sign-in is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in the backend environment.' })
  if (mongoose.connection.readyState !== 1 && !staticAdminConfigured) return res.status(503).json({ message: 'The account service is temporarily unavailable because MongoDB is not connected.' })
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({ message: 'The account service is not configured. Set a JWT secret of at least 32 characters.' })
  next()
}

router.post('/register/candidate', databaseAndJwtReady, registerCandidate)
router.post('/register/recruiter', databaseAndJwtReady, registerRecruiter)
// Preserve the existing endpoint for compatible clients; the controller still rejects admin registration.
router.post('/register', databaseAndJwtReady, register)
router.post('/login', loginReady, login)
router.get('/me', databaseAndJwtReady, authMiddleware, currentUser)
router.post('/logout', logout)

export default router
