import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/User.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()
const roles = new Set(['candidate', 'recruiter', 'admin'])
const cookieName = 'artizent_session'
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
})
const publicUser = (user) => ({ id: String(user._id), name: user.name, email: user.email, role: user.role, phone: user.phone || '' })
const requireDatabase = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'The account service is temporarily unavailable because the database is not connected.' })
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'The account service is not configured. Contact the administrator.' })
  next()
}
const signSession = (user) => jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '7d' })

router.post('/register', requireDatabase, async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body || {}
    const normalizedRole = String(role || '').toLowerCase()
    if (!name?.trim() || !email?.trim() || !password || !roles.has(normalizedRole)) {
      return res.status(400).json({ message: 'Provide your name, a valid email, password and Candidate or Recruiter account type.' })
    }
    if (normalizedRole === 'admin') return res.status(403).json({ message: 'Admin accounts can only be created by an authorized administrator.' })
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters long.' })
    const normalizedEmail = email.trim().toLowerCase()
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists. Sign in instead.' })
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({ name: name.trim(), email: normalizedEmail, phone: phone?.trim(), passwordHash, role: normalizedRole })
    res.cookie(cookieName, signSession(user), cookieOptions())
    return res.status(201).json({ user: publicUser(user) })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'An account with this email already exists. Sign in instead.' })
    next(error)
  }
})

router.post('/login', requireDatabase, async (req, res, next) => {
  try {
    const { email, password, requestedRole } = req.body || {}
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const role = String(requestedRole || '').toLowerCase()
    if (!normalizedEmail || !password || !roles.has(role)) return res.status(400).json({ message: 'Enter your email, password and account type.' })
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash')
    if (!user) return res.status(401).json({ message: 'No account was found for that email address.' })
    if (!(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Incorrect email or password.' })
    if (user.status !== 'active') return res.status(403).json({ message: 'This account is inactive. Contact Artizent support.' })
    if (user.role !== role) return res.status(403).json({ message: `This account is registered as ${user.role === 'recruiter' ? 'HR Recruiter' : user.role}. Choose the matching login option.` })
    res.cookie(cookieName, signSession(user), cookieOptions())
    return res.json({ user: publicUser(user) })
  } catch (error) { next(error) }
})

router.post('/logout', (_req, res) => {
  res.clearCookie(cookieName, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
  res.json({ message: 'Signed out.' })
})

router.get('/me', requireDatabase, requireAuth, (req, res) => res.json({ user: publicUser(req.user) }))

export default router
