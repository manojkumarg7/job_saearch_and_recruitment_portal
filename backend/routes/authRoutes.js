import { Router } from 'express'
import mongoose from 'mongoose'
import { currentUser, login, logout, register } from '../controllers/authController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'

const router = Router()
const databaseAndJwtReady = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'The account service is temporarily unavailable because MongoDB is not connected.' })
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) return res.status(503).json({ message: 'The account service is not configured. Set a JWT secret of at least 32 characters.' })
  next()
}

router.post('/register', databaseAndJwtReady, register)
router.post('/login', databaseAndJwtReady, login)
router.get('/me', databaseAndJwtReady, authMiddleware, currentUser)
router.post('/logout', logout)

export default router
