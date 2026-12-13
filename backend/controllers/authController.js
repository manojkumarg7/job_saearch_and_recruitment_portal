import Candidate from '../models/Candidate.js'
import Recruiter from '../models/Recruiter.js'
import Admin from '../models/Admin.js'
import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'
import { clearSessionCookieOptions, sessionCookieOptions } from '../utils/sessionCookieOptions.js'
import { candidateProfileCompletion } from '../utils/candidateProfileCompletion.js'

const roles = new Set(['candidate', 'recruiter'])
const accountModels = { candidate: Candidate, recruiter: Recruiter, admin: Admin }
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
    const existingAccount = await Promise.all(Object.values(accountModels).map((Model) => Model.exists({ email: normalizedEmail })))
    if (existingAccount.some(Boolean) || await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' })

    const normalizedCandidateProfile = accountRole === 'candidate' ? {
      ...(candidateProfile || {}),
      skills: Array.isArray(candidateProfile?.skills) ? candidateProfile.skills : [],
      experience: Number(candidateProfile?.experience || 0),
      education: Array.isArray(candidateProfile?.education) ? candidateProfile.education : [],
      preferredLocations: Array.isArray(candidateProfile?.preferredLocations) ? candidateProfile.preferredLocations : [],
      resume: String(candidateProfile?.resume || ''),
      resumeName: String(candidateProfile?.resumeName || ''),
    } : undefined
    if (normalizedCandidateProfile) normalizedCandidateProfile.profileCompletion = candidateProfileCompletion({ fullName: displayName, email: normalizedEmail, phone, candidateProfile: normalizedCandidateProfile })
    const normalizedRecruiterProfile = accountRole === 'recruiter' ? {
      ...(recruiterProfile || {}),
      company: String(recruiterProfile?.company || recruiterProfile?.companyName || '').trim(),
      companyName: String(recruiterProfile?.companyName || recruiterProfile?.company || '').trim(),
      phone: String(recruiterProfile?.phone || phone || '').trim(),
      verificationStatus: 'pending',
      companyVerificationStatus: 'pending',
    } : undefined

    const Account = accountModels[accountRole]
    const user = await Account.create({
      fullName: displayName,
      email: normalizedEmail,
      password: String(password),
      phone: String(phone).trim(),
      role: accountRole,
      ...(normalizedCandidateProfile ? { candidateProfile: normalizedCandidateProfile } : {}),
      ...(normalizedRecruiterProfile ? { recruiterProfile: normalizedRecruiterProfile } : {}),
    })
    const token = generateToken(user._id, user.role)
    res.cookie('artizent_session', token, sessionCookieOptions())
    return res.status(201).json({ user: safeUser(user) })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' })
    next(error)
  }
}

export function registerCandidate(req, res, next) {
  req.body = { ...(req.body || {}), role: 'candidate' }
  return register(req, res, next)
}

export function registerRecruiter(req, res, next) {
  req.body = { ...(req.body || {}), role: 'recruiter' }
  return register(req, res, next)
}

export async function login(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const requestedRole = String(req.body?.requestedRole || req.body?.role || '').trim().toLowerCase()
    if (!email || !password || !requestedRole) return res.status(400).json({ message: 'Enter your email, password and account type.' })
    const configuredAdminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
    const configuredAdminPassword = String(process.env.ADMIN_PASSWORD || '')
    if (requestedRole === 'admin' && configuredAdminEmail && configuredAdminPassword && email === configuredAdminEmail) {
      if (password !== configuredAdminPassword) return res.status(401).json({ message: 'Incorrect email or password.' })
      const staticAdmin = {
        _id: 'static-admin',
        fullName: process.env.ADMIN_NAME || 'Artizent Admin',
        email: configuredAdminEmail,
        role: 'admin',
        isActive: true,
      }
      res.cookie('artizent_session', generateToken('static-admin', 'admin', { staticAdmin: true, adminEmail: configuredAdminEmail }), sessionCookieOptions())
      return res.json({ user: safeUser(staticAdmin) })
    }
    const Account = accountModels[requestedRole]
    let user = Account ? await Account.findOne({ email }).select('+password') : null
    if (!user) user = await User.findOne({ email }).select('+password')
    if (!user) return res.status(401).json({ message: 'No account was found for that email address.' })
    if (!(await user.comparePassword(password))) return res.status(401).json({ message: 'Incorrect email or password.' })
    if (!user.isActive) return res.status(403).json({ message: 'This account is inactive. Contact support.' })
    if (requestedRole !== user.role) return res.status(403).json({ message: `This account is registered as ${user.role}. Choose the matching login option.` })
    res.cookie('artizent_session', generateToken(user._id, user.role), sessionCookieOptions())
    return res.json({ user: safeUser(user) })
  } catch (error) { next(error) }
}

export function currentUser(req, res) {
  return res.json({ user: safeUser(req.user) })
}

export function logout(_req, res) {
  res.clearCookie('artizent_session', clearSessionCookieOptions())
  return res.json({ message: 'Signed out.' })
}
