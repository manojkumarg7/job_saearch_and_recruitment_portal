import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function authMiddleware(req, res, next) {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null
  const token = req.cookies?.artizent_session || bearer
  if (!token) return res.status(401).json({ message: 'Authentication is required.' })
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Authentication is not configured on the server.' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'artizent-api', audience: 'artizent-client' })
    const user = await User.findById(payload.sub)
    if (!user || !user.isActive) {
      res.clearCookie('artizent_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
      return res.status(401).json({ message: 'The account is unavailable. Sign in again.' })
    }
    req.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.clearCookie('artizent_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
      return res.status(401).json({ message: 'The session is invalid or expired. Sign in again.' })
    }
    next(error)
  }
}

export default authMiddleware
