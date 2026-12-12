import mongoose from 'mongoose'
import Job from '../models/Job.js'
import { recommendJobs } from '../services/recommendationService.js'

const isAdmin = (user) => user.role === 'admin'
const pageArgs = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20))
  return { page, limit, skip: (page - 1) * limit }
}
const jobFields = ['title', 'companyName', 'description', 'responsibilities', 'requiredSkills', 'minExperience', 'maxExperience', 'location', 'workMode', 'employmentType', 'minSalary', 'maxSalary', 'education', 'openings', 'status', 'applicationDeadline']
const pickJobFields = (body) => Object.fromEntries(jobFields.filter((key) => body?.[key] !== undefined).map((key) => [key, body[key]]))

export async function listJobs(req, res, next) {
  try {
    const { page, limit, skip } = pageArgs(req.query)
    const filter = {}
    if (req.user.role === 'recruiter') filter.recruiterId = req.user._id
    if (!isAdmin(req.user)) filter.status = req.user.role === 'candidate' ? 'published' : { $in: ['published', 'draft', 'closed'] }
    if (req.query.status && isAdmin(req.user)) filter.status = req.query.status
    if (req.query.location) filter.location = { $regex: String(req.query.location).trim(), $options: 'i' }
    if (req.query.workMode) filter.workMode = req.query.workMode
    if (req.query.employmentType) filter.employmentType = req.query.employmentType
    if (req.query.skill) filter.requiredSkills = { $in: [new RegExp(String(req.query.skill).trim(), 'i')] }
    if (req.query.minExperience !== undefined) filter.maxExperience = { $gte: Number(req.query.minExperience) }
    if (req.query.maxExperience !== undefined) filter.minExperience = { $lte: Number(req.query.maxExperience) }
    const keyword = String(req.query.q || '').trim()
    if (keyword) filter.$text = { $search: keyword }
    const sort = req.query.sort === 'newest' ? { postedAt: -1, createdAt: -1 } : keyword ? { score: { $meta: 'textScore' }, postedAt: -1 } : { postedAt: -1, createdAt: -1 }
    const [jobs, total] = await Promise.all([
      Job.find(filter).sort(sort).skip(skip).limit(limit).populate('recruiterId', 'fullName email recruiterProfile.companyName'),
      Job.countDocuments(filter),
    ])
    return res.json({ jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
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
    const job = await Job.findById(req.params.id).populate('recruiterId', 'fullName email recruiterProfile.companyName recruiterProfile.designation')
    if (!job) return res.status(404).json({ message: 'Job not found.' })
    if (!isAdmin(req.user) && req.user.role === 'recruiter' && String(job.recruiterId?._id || job.recruiterId) !== String(req.user._id)) return res.status(403).json({ message: 'You cannot access this job.' })
    if (req.user.role === 'candidate' && job.status !== 'published') return res.status(404).json({ message: 'Job not found.' })
    return res.json({ job })
  } catch (error) { next(error) }
}

export async function createJob(req, res, next) {
  try {
    const payload = pickJobFields(req.body)
    payload.companyName ||= req.user.recruiterProfile?.companyName
    if (!payload.companyName) return res.status(400).json({ message: 'Add a company name to your recruiter profile before posting a job.' })
    if (payload.status === 'published') payload.postedAt = new Date()
    const job = await Job.create({ ...payload, recruiterId: req.user._id })
    return res.status(201).json({ job })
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
