import Application from '../models/Application.js'
import Interview from '../models/Interview.js'
import Recruiter from '../models/Recruiter.js'
import Admin from '../models/Admin.js'
import User from '../models/User.js'
import { candidateProfileCompletion } from '../utils/candidateProfileCompletion.js'

const safeCandidate = (user) => ({
  id: String(user._id), fullName: user.fullName, name: user.fullName, email: user.email, phone: user.phone,
  role: user.role, candidateProfile: user.candidateProfile, createdAt: user.createdAt,
})

export async function getCandidateProfile(req, res, next) {
  try {
    const completion = candidateProfileCompletion(req.user)
    if (req.user.candidateProfile.profileCompletion !== completion) {
      req.user.candidateProfile.profileCompletion = completion
      await req.user.save()
    }
    return res.json({ user: safeCandidate(req.user) })
  } catch (error) { next(error) }
}

export async function updateCandidateProfile(req, res, next) {
  try {
    const { name, fullName, email, phone, ...profile } = req.body || {}
    if (email && String(email).trim().toLowerCase() !== req.user.email) {
      const normalizedEmail = String(email).trim().toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: 'Enter a valid email address.' })
      const conflicts = await Promise.all([Recruiter, Admin, User].map((Model) => Model.exists({ email: normalizedEmail })))
      if (conflicts.some(Boolean)) return res.status(409).json({ message: 'An account with this email already exists.' })
      req.user.email = normalizedEmail
    }
    if (fullName || name) req.user.fullName = String(fullName || name).trim()
    if (phone !== undefined) req.user.phone = String(phone).trim()
    const allowed = ['skills', 'experience', 'currentCompany', 'previousCompany', 'currentDesignation', 'industry', 'employmentType', 'headline', 'about', 'currentCTC', 'expectedCTC', 'expectedSalary', 'noticePeriod', 'location', 'preferredLocations', 'education', 'resume', 'resumeName', 'talentPoolConsent']
    for (const key of allowed) {
      if (profile[key] === undefined) continue
      req.user.candidateProfile[key] = profile[key]
    }
    if (typeof req.user.candidateProfile.education === 'string') req.user.candidateProfile.education = [req.user.candidateProfile.education]
    req.user.candidateProfile.profileCompletion = candidateProfileCompletion(req.user)
    await req.user.save()
    return res.json({ user: safeCandidate(req.user) })
  } catch (error) { next(error) }
}

export async function candidateDashboard(req, res, next) {
  try {
    const candidateId = req.user._id
    const [applications, interviewCount, recentApplications] = await Promise.all([
      Application.aggregate([
        { $match: { candidateId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Interview.countDocuments({ candidateId, status: 'scheduled' }),
      Application.find({ candidateId }).sort({ appliedAt: -1 }).limit(5).populate('jobId'),
    ])
    const counts = Object.fromEntries(applications.map(({ _id, count }) => [_id, count]))
    return res.json({
      stats: {
        totalApplications: Object.values(counts).reduce((sum, value) => sum + value, 0),
        underReview: counts.under_review || 0, shortlisted: counts.shortlisted || 0,
        rejected: counts.rejected || 0, interviews: interviewCount,
      },
      recentApplications,
    })
  } catch (error) { next(error) }
}
