import Candidate from '../models/Candidate.js'
import mongoose from 'mongoose'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'
import JobLike from '../models/JobLike.js'
import RecruiterShortlist from '../models/RecruiterShortlist.js'

const candidateSummaryFields = [
  'fullName', 'email', 'phone', 'createdAt', 'updatedAt',
  'candidateProfile.headline', 'candidateProfile.about', 'candidateProfile.currentDesignation',
  'candidateProfile.experience', 'candidateProfile.currentCompany', 'candidateProfile.previousCompany',
  'candidateProfile.location', 'candidateProfile.preferredLocations', 'candidateProfile.skills',
  'candidateProfile.expectedSalary', 'candidateProfile.currentCTC', 'candidateProfile.expectedCTC',
  'candidateProfile.industry', 'candidateProfile.employmentType', 'candidateProfile.noticePeriod',
  'candidateProfile.education', 'candidateProfile.resumeName', 'candidateProfile.talentPoolConsent',
].join(' ')

const companyProfileFor = (user) => ({
  name: user.recruiterProfile?.companyName || user.recruiterProfile?.company || '',
  website: user.recruiterProfile?.companyWebsite || '',
  industry: user.recruiterProfile?.industry || '',
  size: user.recruiterProfile?.companySize || '',
  location: user.recruiterProfile?.companyLocation || '',
  about: user.recruiterProfile?.companyAbout || '',
})

export async function getCompanyProfile(req, res) {
  return res.json({ company: companyProfileFor(req.user) })
}

export async function updateCompanyProfile(req, res, next) {
  try {
    const { name, website, industry, size, location, about } = req.body || {}
    const companyName = String(name || '').trim()
    if (!companyName) return res.status(400).json({ message: 'Company name is required.' })
    if (String(about || '').length > 5000) return res.status(400).json({ message: 'Company description must be 5,000 characters or fewer.' })
    if (website && !/^https?:\/\//i.test(String(website).trim())) return res.status(400).json({ message: 'Enter a valid website URL starting with http:// or https://.' })
    req.user.recruiterProfile ||= {}
    req.user.recruiterProfile.company = companyName
    req.user.recruiterProfile.companyName = companyName
    req.user.recruiterProfile.companyWebsite = String(website || '').trim()
    req.user.recruiterProfile.industry = String(industry || '').trim()
    req.user.recruiterProfile.companySize = String(size || '').trim()
    req.user.recruiterProfile.companyLocation = String(location || '').trim()
    req.user.recruiterProfile.companyAbout = String(about || '').trim()
    await req.user.save()
    return res.json({ company: companyProfileFor(req.user) })
  } catch (error) { next(error) }
}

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
      Candidate.find(filter).select(candidateSummaryFields).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Candidate.countDocuments(filter),
    ])
    return res.json({ candidates, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export async function getRecruiterCandidate(req, res, next) {
  try {
    const { candidateId } = req.params
    if (!mongoose.isValidObjectId(candidateId)) return res.status(400).json({ message: 'Invalid candidate ID.' })
    const candidate = await Candidate.findOne({ _id: candidateId, role: 'candidate', isActive: true })
      .select('fullName email phone candidateProfile createdAt updatedAt')
      .lean()
    if (!candidate) return res.status(404).json({ message: 'Candidate profile not found.' })
    return res.json({ candidate })
  } catch (error) { next(error) }
}

export async function listShortlistedCandidates(req, res, next) {
  try {
    const owner = req.user.role === 'admin' && req.query.recruiterId ? req.query.recruiterId : req.user._id
    const records = await RecruiterShortlist.find({ recruiterId: owner }).select('candidateId createdAt').sort({ createdAt: -1 }).populate('candidateId', candidateSummaryFields)
    const candidates = records.map((record) => record.candidateId).filter(Boolean)
    return res.json({ candidateIds: candidates.map((candidate) => String(candidate._id)), candidates })
  } catch (error) { next(error) }
}

export async function shortlistCandidate(req, res, next) {
  try {
    const { candidateId } = req.params
    if (!mongoose.isValidObjectId(candidateId)) return res.status(400).json({ message: 'Invalid candidate ID.' })
    const candidate = await Candidate.findOne({ _id: candidateId, role: 'candidate', isActive: true }).select('_id')
    if (!candidate) return res.status(404).json({ message: 'Active candidate not found.' })
    const recruiterId = req.user._id
    const existing = await RecruiterShortlist.findOne({ recruiterId, candidateId }).select('_id')
    if (!existing) {
      try { await RecruiterShortlist.create({ recruiterId, candidateId }) }
      catch (error) { if (error?.code !== 11000) throw error }
    }
    return res.status(200).json({ shortlisted: true, candidateId: String(candidateId) })
  } catch (error) { next(error) }
}

export async function removeShortlistedCandidate(req, res, next) {
  try {
    const { candidateId } = req.params
    if (!mongoose.isValidObjectId(candidateId)) return res.status(400).json({ message: 'Invalid candidate ID.' })
    await RecruiterShortlist.deleteOne({ recruiterId: req.user._id, candidateId })
    return res.json({ shortlisted: false, candidateId: String(candidateId) })
  } catch (error) { next(error) }
}

export async function recruiterDashboard(req, res, next) {
  try {
    const owner = req.user.role === 'admin' ? {} : { recruiterId: req.user._id }
    const recruiterJobIds = await Job.distinct('_id', owner)
    const [totalJobs, activeJobs, applications, newApplications, shortlisted, interviews, selected, totalLikes, myJobs, recentApplications] = await Promise.all([
      Job.countDocuments(owner),
      Job.countDocuments({ ...owner, status: 'published' }),
      Application.countDocuments(owner),
      Application.countDocuments({ ...owner, status: 'applied' }),
      Application.countDocuments({ ...owner, status: 'shortlisted' }),
      Interview.countDocuments({ ...owner, status: 'scheduled' }),
      Application.countDocuments({ ...owner, status: 'selected' }),
      JobLike.countDocuments({ jobId: { $in: recruiterJobIds } }),
      Job.find(owner).sort({ createdAt: -1 }).limit(5),
      Application.find(owner).sort({ appliedAt: -1 }).limit(5)
        .populate('candidateId', 'fullName email candidateProfile')
        .populate('jobId', 'title companyName location'),
    ])
    const jobLikes = await JobLike.aggregate([{ $match: { jobId: { $in: myJobs.map((job) => job._id) } } }, { $group: { _id: '$jobId', count: { $sum: 1 } } }])
    const likesByJob = new Map(jobLikes.map((item) => [String(item._id), item.count]))
    const jobsWithLikes = myJobs.map((job) => ({ ...job.toObject(), likeCount: likesByJob.get(String(job._id)) || 0 }))
    return res.json({ stats: { totalJobs, activeJobs, applications, newApplications, shortlisted, interviews, selected, totalLikes }, myJobs: jobsWithLikes, recentApplications })
  } catch (error) { next(error) }
}
