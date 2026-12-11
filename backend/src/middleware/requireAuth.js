import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function requireAuth(req, res, next) {
  const token = req.cookies?.artizent_session
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.sub)
    if (!user || user.status !== 'active') {
      res.clearCookie('artizent_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
      return res.status(401).json({ message: 'Your session is no longer valid. Please sign in again.' })
    }
    req.user = user
    next()
  } catch {
    res.clearCookie('artizent_session', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' })
  }
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: 'You are not authorized to access this resource.' })
  next()
}
