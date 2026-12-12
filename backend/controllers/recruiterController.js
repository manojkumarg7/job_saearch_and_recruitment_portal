import User from '../models/User.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'

export async function searchCandidates(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20))
    const filter = { role: 'candidate', isActive: true }
    if (req.query.q) filter.$or = [
      { fullName: { $regex: String(req.query.q).trim(), $options: 'i' } },
      { 'candidateProfile.currentDesignation': { $regex: String(req.query.q).trim(), $options: 'i' } },
      { 'candidateProfile.skills': { $regex: String(req.query.q).trim(), $options: 'i' } },
    ]
    if (req.query.skill) filter['candidateProfile.skills'] = { $in: [new RegExp(String(req.query.skill).trim(), 'i')] }
    if (req.query.location) filter['candidateProfile.location'] = { $regex: String(req.query.location).trim(), $options: 'i' }
    if (req.query.minExperience !== undefined) filter['candidateProfile.experience'] = { $gte: Number(req.query.minExperience) }
    if (req.query.maxExperience !== undefined) filter['candidateProfile.experience'] = { ...filter['candidateProfile.experience'], $lte: Number(req.query.maxExperience) }
    const [candidates, total] = await Promise.all([
      User.find(filter).select('fullName candidateProfile createdAt').sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
      User.countDocuments(filter),
    ])
    return res.json({ candidates, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export async function recruiterDashboard(req, res, next) {
  try {
    const owner = req.user.role === 'admin' ? {} : { recruiterId: req.user._id }
    const [activeJobs, applications, newApplications, shortlisted, interviews, selected] = await Promise.all([
      Job.countDocuments({ ...owner, status: 'published' }),
      Application.countDocuments(owner),
      Application.countDocuments({ ...owner, status: 'applied' }),
      Application.countDocuments({ ...owner, status: 'shortlisted' }),
      Interview.countDocuments({ ...owner, status: 'scheduled' }),
      Application.countDocuments({ ...owner, status: 'selected' }),
    ])
    return res.json({ stats: { activeJobs, applications, newApplications, shortlisted, interviews, selected } })
  } catch (error) { next(error) }
}
