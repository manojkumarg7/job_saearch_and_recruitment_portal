import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'

const roles = new Set(['candidate', 'recruiter'])
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
})
const clearCookieOptions = () => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' })
const safeUser = (user) => ({
  id: String(user._id),
  name: user.fullName,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  candidateProfile: user.role === 'candidate' ? user.candidateProfile : undefined,
  recruiterProfile: user.role === 'recruiter' ? user.recruiterProfile : undefined,
  createdAt: user.createdAt,
})

export async function register(req, res, next) {
  try {
    const { fullName, name, email, password, phone = '', role, candidateProfile, recruiterProfile } = req.body || {}
    const accountRole = String(role || '').trim().toLowerCase()
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const displayName = String(fullName || name || '').trim()
    if (!displayName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !password) {
      return res.status(400).json({ message: 'Enter a valid name, email address and password.' })
    }
    if (!roles.has(accountRole)) return res.status(403).json({ message: 'Public registration is available for Candidate and Recruiter accounts only.' })
    if (String(password).length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters long.' })
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' })

    const user = await User.create({
      fullName: displayName,
      email: normalizedEmail,
      password: String(password),
      phone: String(phone).trim(),
      role: accountRole,
      ...(accountRole === 'candidate' ? { candidateProfile: candidateProfile || {} } : {}),
      ...(accountRole === 'recruiter' ? { recruiterProfile: recruiterProfile || {} } : {}),
    })
    const token = generateToken(user._id)
    res.cookie('artizent_session', token, cookieOptions())
    return res.status(201).json({ user: safeUser(user) })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' })
    next(error)
  }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const requestedRole = String(req.body?.requestedRole || req.body?.role || '').trim().toLowerCase()
    if (!email || !password || !requestedRole) return res.status(400).json({ message: 'Enter your email, password and account type.' })
    const user = await User.findOne({ email }).select('+password')
    if (!user) return res.status(401).json({ message: 'No account was found for that email address.' })
    if (!(await user.comparePassword(password))) return res.status(401).json({ message: 'Incorrect email or password.' })
    if (!user.isActive) return res.status(403).json({ message: 'This account is inactive. Contact support.' })
    if (requestedRole !== user.role) return res.status(403).json({ message: `This account is registered as ${user.role}. Choose the matching login option.` })
    res.cookie('artizent_session', generateToken(user._id), cookieOptions())
    return res.json({ user: safeUser(user) })
  } catch (error) { next(error) }
}

export function currentUser(req, res) {
  return res.json({ user: safeUser(req.user) })
}

export function logout(_req, res) {
  res.clearCookie('artizent_session', clearCookieOptions())
  return res.json({ message: 'Signed out.' })
}
