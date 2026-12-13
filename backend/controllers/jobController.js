import mongoose from 'mongoose'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import JobLike from '../models/JobLike.js'
import SavedJob from '../models/SavedJob.js'
import Interview from '../models/Interview.js'
import { recommendJobs } from '../services/recommendationService.js'

const isAdmin = (user) => user.role === 'admin'
const pageArgs = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20))
  return { page, limit, skip: (page - 1) * limit }
}
const jobFields = ['title', 'companyName', 'description', 'responsibilities', 'requiredSkills', 'qualifications', 'minExperience', 'maxExperience', 'location', 'workMode', 'employmentType', 'minSalary', 'maxSalary', 'education', 'industry', 'department', 'openings', 'status', 'applicationDeadline']
const pickJobFields = (body) => Object.fromEntries(jobFields.filter((key) => body?.[key] !== undefined).map((key) => [key, body[key]]))

export async function listJobs(req, res, next) {
  try {
    const { page, limit, skip } = pageArgs(req.query)
    const filter = {}
    if (req.user.role === 'recruiter') filter.recruiterId = req.user._id
    if (!isAdmin(req.user)) filter.status = req.user.role === 'candidate' ? 'published' : { $in: ['published', 'draft', 'closed'] }
    if (req.query.status && isAdmin(req.user)) filter.status = req.query.status
    if (req.query.location) filter.location = { $regex: String(req.query.location).trim(), $options: 'i' }
    if (req.query.company) filter.companyName = { $regex: String(req.query.company).trim(), $options: 'i' }
    if (req.query.education) filter.education = { $regex: String(req.query.education).trim(), $options: 'i' }
    if (req.query.industry) filter.industry = { $regex: String(req.query.industry).trim(), $options: 'i' }
    if (req.query.department) filter.department = { $regex: String(req.query.department).trim(), $options: 'i' }
    if (req.query.workMode) filter.workMode = req.query.workMode
    if (req.query.employmentType) filter.employmentType = req.query.employmentType
    if (req.query.skill) filter.requiredSkills = { $in: [new RegExp(String(req.query.skill).trim(), 'i')] }
    if (req.query.minExperience !== undefined) filter.maxExperience = { $gte: Number(req.query.minExperience) }
    if (req.query.maxExperience !== undefined) filter.minExperience = { $lte: Number(req.query.maxExperience) }
    if (req.query.minSalary !== undefined) filter.maxSalary = { $gte: Number(req.query.minSalary) }
    if (req.query.postedWithinDays !== undefined) {
      const days = Number(req.query.postedWithinDays)
      if (Number.isFinite(days) && days >= 0) {
        const since = new Date(Date.now() - days * 86400000)
        filter.$and = [...(filter.$and || []), { $or: [{ postedAt: { $gte: since } }, { postedAt: { $exists: false }, createdAt: { $gte: since } }] }]
      }
    }
    const keyword = String(req.query.q || '').trim()
    if (keyword) filter.$text = { $search: keyword }
    const sort = req.query.sort === 'newest' ? { postedAt: -1, createdAt: -1 } : keyword ? { score: { $meta: 'textScore' }, postedAt: -1 } : { postedAt: -1, createdAt: -1 }
    const total = await Job.countDocuments(filter)
    let jobs
    if (['popular', 'trending'].includes(req.query.sort)) {
      const recentDate = new Date(Date.now() - 7 * 86400000)
      const metrics = await JobLike.aggregate([
        ...(req.query.sort === 'trending' ? [{ $match: { createdAt: { $gte: recentDate } } }] : []),
        { $group: { _id: '$jobId', count: { $sum: 1 } } },
      ])
      const metricByJob = new Map(metrics.map((item) => [String(item._id), item.count]))
      const allMatches = await Job.find(filter).sort({ postedAt: -1, createdAt: -1 }).limit(1000).populate('recruiterId', 'fullName email recruiterProfile.companyName recruiterProfile.company')
      allMatches.sort((a, b) => (metricByJob.get(String(b._id)) || 0) - (metricByJob.get(String(a._id)) || 0) || new Date(b.postedAt || b.createdAt) - new Date(a.postedAt || a.createdAt))
      jobs = allMatches.slice(skip, skip + limit)
    } else {
      jobs = await Job.find(filter).sort(sort).skip(skip).limit(limit).populate('recruiterId', 'fullName email recruiterProfile.companyName recruiterProfile.company')
    }
    const jobIds = jobs.map((job) => job._id)
    const [applicationCounts, likeCounts, liked, saved] = await Promise.all([
      Application.aggregate([{ $match: { jobId: { $in: jobIds } } }, { $group: { _id: '$jobId', count: { $sum: 1 } } }]),
      JobLike.aggregate([{ $match: { jobId: { $in: jobIds } } }, { $group: { _id: '$jobId', count: { $sum: 1 } } }]),
      req.user.role === 'candidate' ? JobLike.distinct('jobId', { candidateId: req.user._id, jobId: { $in: jobIds } }) : [],
      req.user.role === 'candidate' ? SavedJob.distinct('jobId', { candidateId: req.user._id, jobId: { $in: jobIds } }) : [],
    ])
    const countMap = (items) => new Map(items.map((item) => [String(item._id), item.count]))
    const appCountByJob = countMap(applicationCounts)
    const likesByJob = countMap(likeCounts)
    const likedIds = new Set(liked.map(String))
    const savedIds = new Set(saved.map(String))
    const jobsWithCounts = jobs.map((job) => ({ ...job.toObject(), applicationCount: appCountByJob.get(String(job._id)) || 0, likeCount: likesByJob.get(String(job._id)) || 0, isLiked: likedIds.has(String(job._id)), isSaved: savedIds.has(String(job._id)) }))
    return res.json({ jobs: jobsWithCounts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export async function recommendedJobs(req, res, next) {
  try {
    const jobs = await Job.find({ status: 'published' }).sort({ postedAt: -1 }).limit(200)
    return res.json({ jobs: recommendJobs(req.user, jobs) })
  } catch (error) { next(error) }
}

export async function getJob(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job ID.' })
    const job = await Job.findById(req.params.id).populate('recruiterId', 'fullName email recruiterProfile.companyName recruiterProfile.company recruiterProfile.designation')
    if (!job) return res.status(404).json({ message: 'Job not found.' })
    if (!isAdmin(req.user) && req.user.role === 'recruiter' && String(job.recruiterId?._id || job.recruiterId) !== String(req.user._id)) return res.status(403).json({ message: 'You cannot access this job.' })
    if (req.user.role === 'candidate' && job.status !== 'published') return res.status(404).json({ message: 'Job not found.' })
    const [applicationCount, likeCount, isLiked, isSaved] = await Promise.all([
      Application.countDocuments({ jobId: job._id }), JobLike.countDocuments({ jobId: job._id }),
      req.user.role === 'candidate' ? JobLike.exists({ candidateId: req.user._id, jobId: job._id }) : false,
      req.user.role === 'candidate' ? SavedJob.exists({ candidateId: req.user._id, jobId: job._id }) : false,
    ])
    return res.json({ job: { ...job.toObject(), applicationCount, likeCount, isLiked: Boolean(isLiked), isSaved: Boolean(isSaved) } })
  } catch (error) { next(error) }
}

export async function createJob(req, res, next) {
  try {
    const payload = pickJobFields(req.body)
    payload.companyName ||= req.user.recruiterProfile?.companyName || req.user.recruiterProfile?.company
    if (!payload.companyName) return res.status(400).json({ message: 'Add a company name to your recruiter profile before posting a job.' })
    if (payload.status === 'published') payload.postedAt = new Date()
    const job = await Job.create({ ...payload, recruiterId: req.user._id })
    return res.status(201).json({ job })
  } catch (error) { next(error) }
}

export async function myJobs(req, res, next) {
  try {
    const { page, limit, skip } = pageArgs(req.query)
    const filter = { recruiterId: req.user._id }
    if (req.query.status) filter.status = req.query.status
    const [jobs, total] = await Promise.all([
      Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Job.countDocuments(filter),
    ])
    const [counts, likes] = await Promise.all([
      Application.aggregate([{ $match: { jobId: { $in: jobs.map((job) => job._id) } } }, { $group: { _id: '$jobId', count: { $sum: 1 } } }]),
      JobLike.aggregate([{ $match: { jobId: { $in: jobs.map((job) => job._id) } } }, { $group: { _id: '$jobId', count: { $sum: 1 } } }]),
    ])
    const countByJob = new Map(counts.map((item) => [String(item._id), item.count]))
    const likesByJob = new Map(likes.map((item) => [String(item._id), item.count]))
    return res.json({ jobs: jobs.map((job) => ({ ...job.toObject(), applicationCount: countByJob.get(String(job._id)) || 0, likeCount: likesByJob.get(String(job._id)) || 0 })), pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

async function ownedJob(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ message: 'Invalid job ID.' })
    return null
  }
  const job = await Job.findById(req.params.id)
  if (!job) {
    res.status(404).json({ message: 'Job not found.' })
    return null
  }
  if (!isAdmin(req.user) && String(job.recruiterId) !== String(req.user._id)) {
    res.status(403).json({ message: 'You can manage only jobs posted by your account.' })
    return null
  }
  return job
}

export async function updateJob(req, res, next) {
  try {
    const job = await ownedJob(req, res)
    if (!job) return
    const payload = pickJobFields(req.body)
    Object.assign(job, payload)
    if (payload.status === 'published' && !job.postedAt) job.postedAt = new Date()
    await job.save()
    return res.json({ job })
  } catch (error) { next(error) }
}

export async function closeJob(req, res, next) {
  try {
    const job = await ownedJob(req, res)
    if (!job) return
    job.status = 'closed'
    await job.save()
    return res.json({ job, message: 'Job closed.' })
  } catch (error) { next(error) }
}

export async function deleteJob(req, res, next) {
  let session
  try {
    const job = await ownedJob(req, res)
    if (!job) return
    session = await mongoose.startSession()
    let deletedApplications = 0
    await session.withTransaction(async () => {
      const applications = await Application.find({ jobId: job._id }).select('_id').session(session)
      const applicationIds = applications.map((application) => application._id)
      deletedApplications = applicationIds.length
      if (applicationIds.length) await Interview.deleteMany({ applicationId: { $in: applicationIds } }, { session })
      await Application.deleteMany({ jobId: job._id }, { session })
      await JobLike.deleteMany({ jobId: job._id }, { session })
      await SavedJob.deleteMany({ jobId: job._id }, { session })
      const ownership = isAdmin(req.user) ? {} : { recruiterId: req.user._id }
      const result = await Job.deleteOne({ _id: job._id, ...ownership }, { session })
      if (!result.deletedCount) {
        const error = new Error('Job not found or you no longer have permission to delete it.')
        error.status = 404
        throw error
      }
    })
    return res.json({ deleted: true, deletedApplications, message: 'Job and its related applications were deleted.' })
  } catch (error) { next(error) }
  finally { await session?.endSession() }
}
