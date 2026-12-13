import jwt from 'jsonwebtoken'

export default function generateToken(userId, role, extraClaims = {}) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.')
  }
  return jwt.sign({ sub: String(userId), ...(role ? { role: String(role) } : {}), ...extraClaims }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    issuer: 'artizent-api',
    audience: 'artizent-client',
  })
}
