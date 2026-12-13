import jwt from 'jsonwebtoken'
import Candidate from '../models/Candidate.js'
import Recruiter from '../models/Recruiter.js'
import Admin from '../models/Admin.js'
import User from '../models/User.js'
import { clearSessionCookieOptions } from '../utils/sessionCookieOptions.js'

const accountModels = { candidate: Candidate, recruiter: Recruiter, admin: Admin }

export async function authMiddleware(req, res, next) {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null
  const token = req.cookies?.artizent_session || bearer
  if (!token) return res.status(401).json({ message: 'Authentication is required.' })
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Authentication is not configured on the server.' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'artizent-api', audience: 'artizent-client' })
    if (payload.staticAdmin === true) {
      const configuredAdminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
      if (
        payload.role !== 'admin' || payload.sub !== 'static-admin' || !configuredAdminEmail || !process.env.ADMIN_PASSWORD ||
        payload.adminEmail !== configuredAdminEmail
      ) {
        res.clearCookie('artizent_session', clearSessionCookieOptions())
        return res.status(401).json({ message: 'The Admin session is no longer configured. Sign in again.' })
      }
      req.user = {
        _id: 'static-admin',
        fullName: process.env.ADMIN_NAME || 'Artizent Admin',
        email: configuredAdminEmail,
        role: 'admin',
        isActive: true,
      }
      return next()
    }
    const Account = accountModels[payload.role]
    let user = Account ? await Account.findById(payload.sub) : null
    if (!user) user = await User.findById(payload.sub)
    if (!user || !user.isActive) {
      res.clearCookie('artizent_session', clearSessionCookieOptions())
      return res.status(401).json({ message: 'The account is unavailable. Sign in again.' })
    }
    req.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.clearCookie('artizent_session', clearSessionCookieOptions())
      return res.status(401).json({ message: 'The session is invalid or expired. Sign in again.' })
    }
    next(error)
  }
}

export default authMiddleware
