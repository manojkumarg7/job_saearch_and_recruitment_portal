import mongoose from 'mongoose'
import Job from '../models/Job.js'
import JobLike from '../models/JobLike.js'
import SavedJob from '../models/SavedJob.js'
import { createNotification } from './notificationController.js'

async function getOpenJob(jobId, res) {
  if (!mongoose.isValidObjectId(jobId)) {
    res.status(400).json({ message: 'Invalid job ID.' })
    return null
  }
  const job = await Job.findOne({ _id: jobId, status: 'published' })
  if (!job) {
    res.status(404).json({ message: 'Open job not found.' })
    return null
  }
  return job
}

export async function getCandidateEngagement(req, res, next) {
  try {
    const [likes, saved] = await Promise.all([
      JobLike.find({ candidateId: req.user._id }).sort({ createdAt: -1 }).populate({ path: 'jobId', match: { status: 'published' } }),
      SavedJob.find({ candidateId: req.user._id }).sort({ createdAt: -1 }).populate({ path: 'jobId', match: { status: 'published' } }),
    ])
    const likedJobs = likes.map((record) => record.jobId).filter(Boolean)
    const savedJobs = saved.map((record) => record.jobId).filter(Boolean)
    const jobIds = [...new Map([...likedJobs, ...savedJobs].map((job) => [String(job._id), job._id])).values()]
    const counts = jobIds.length ? await JobLike.aggregate([{ $match: { jobId: { $in: jobIds } } }, { $group: { _id: '$jobId', count: { $sum: 1 } } }]) : []
    const likesByJob = new Map(counts.map((item) => [String(item._id), item.count]))
    const withEngagement = (job, liked, isSaved) => ({ ...job.toObject(), likeCount: likesByJob.get(String(job._id)) || 0, isLiked: liked, isSaved })
    const likedPayload = likedJobs.map((job) => withEngagement(job, true, false))
    const savedPayload = savedJobs.map((job) => withEngagement(job, false, true))
    return res.json({ likedJobIds: likedPayload.map((job) => String(job._id)), savedJobIds: savedPayload.map((job) => String(job._id)), likedJobs: likedPayload, savedJobs: savedPayload })
  } catch (error) { next(error) }
}

export async function likeJob(req, res, next) {
  try {
    const job = await getOpenJob(req.params.jobId, res)
    if (!job) return
    let inserted = false
    try {
      const write = await JobLike.updateOne({ candidateId: req.user._id, jobId: job._id }, { $setOnInsert: { candidateId: req.user._id, jobId: job._id } }, { upsert: true })
      inserted = write.upsertedCount > 0
    }
    catch (error) { if (error?.code !== 11000) throw error }
    if (inserted) {
      try { await createNotification({ userId: job.recruiterId, userRole: 'recruiter', type: 'engagement', title: 'New interest in your job', message: `A candidate liked ${job.title}.`, href: '/recruiter/jobs' }) }
      catch (notificationError) { console.warn('Could not save job engagement notification:', notificationError.message) }
    }
    const likeCount = await JobLike.countDocuments({ jobId: job._id })
    return res.json({ jobId: String(job._id), liked: true, likeCount })
  } catch (error) { next(error) }
}

export async function unlikeJob(req, res, next) {
  try {
    const job = await getOpenJob(req.params.jobId, res)
    if (!job) return
    await JobLike.deleteOne({ candidateId: req.user._id, jobId: job._id })
    const likeCount = await JobLike.countDocuments({ jobId: job._id })
    return res.json({ jobId: String(job._id), liked: false, likeCount })
  } catch (error) { next(error) }
}

export async function saveJob(req, res, next) {
  try {
    const job = await getOpenJob(req.params.jobId, res)
    if (!job) return
    try { await SavedJob.updateOne({ candidateId: req.user._id, jobId: job._id }, { $setOnInsert: { candidateId: req.user._id, jobId: job._id } }, { upsert: true }) }
    catch (error) { if (error?.code !== 11000) throw error }
    return res.json({ jobId: String(job._id), saved: true })
  } catch (error) { next(error) }
}

export async function unsaveJob(req, res, next) {
  try {
    const job = await getOpenJob(req.params.jobId, res)
    if (!job) return
    await SavedJob.deleteOne({ candidateId: req.user._id, jobId: job._id })
    return res.json({ jobId: String(job._id), saved: false })
  } catch (error) { next(error) }
}

export async function recruiterJobLikes(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.jobId)) return res.status(400).json({ message: 'Invalid job ID.' })
    const job = await Job.findOne({ _id: req.params.jobId, recruiterId: req.user._id })
    if (!job) return res.status(404).json({ message: 'Job not found in your recruiter account.' })
    const likes = await JobLike.find({ jobId: job._id }).sort({ createdAt: -1 }).populate({ path: 'candidateId', select: 'fullName candidateProfile.skills candidateProfile.experience candidateProfile.currentDesignation candidateProfile.location' })
    const candidates = likes.filter((like) => like.candidateId).map((like) => ({
      id: String(like.candidateId._id), name: like.candidateId.fullName,
      skills: like.candidateId.candidateProfile?.skills || [], experience: like.candidateId.candidateProfile?.experience || 0,
      designation: like.candidateId.candidateProfile?.currentDesignation || '', location: like.candidateId.candidateProfile?.location || '', likedAt: like.createdAt,
    }))
    return res.json({ jobId: String(job._id), jobTitle: job.title, likeCount: candidates.length, candidates })
  } catch (error) { next(error) }
}
