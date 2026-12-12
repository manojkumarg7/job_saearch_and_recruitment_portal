export function roleMiddleware(...allowedRoles) {
  const allowed = allowedRoles.flat().map((role) => String(role).toLowerCase())
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Authentication is required.' })
    if (!allowed.includes(req.user.role)) return res.status(403).json({ message: 'You do not have permission to perform this action.' })
    next()
  }
}

export default roleMiddleware
