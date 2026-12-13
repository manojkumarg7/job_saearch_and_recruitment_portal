import mongoose from 'mongoose'
import Application from '../models/Application.js'
import Job from '../models/Job.js'
import { createNotification } from './notificationController.js'

const statuses = new Set(['under_review', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'])
const pageArgs = (query) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 20))
  return { page, limit, skip: (page - 1) * limit }
}

export async function applyToJob(req, res, next) {
  try {
    const { jobId, coverLetter = '', resume } = req.body || {}
    if (!mongoose.isValidObjectId(jobId)) return res.status(400).json({ message: 'Provide a valid job ID.' })
    const job = await Job.findOne({ _id: jobId, status: 'published' })
    if (!job) return res.status(404).json({ message: 'This job is not accepting applications.' })
    if (job.applicationDeadline && job.applicationDeadline < new Date()) return res.status(400).json({ message: 'The application deadline has passed.' })
    const userResume = resume || req.user.candidateProfile?.resume || ''
    const application = await Application.create({ candidateId: req.user._id, jobId: job._id, recruiterId: job.recruiterId, resume: userResume, coverLetter })
    try { await createNotification({ userId: job.recruiterId, userRole: 'recruiter', type: 'application', title: 'New job application', message: `A candidate applied for ${job.title}.`, href: '/recruiter/applications' }) }
    catch (notificationError) { console.warn('Could not save application notification:', notificationError.message) }
    try { await createNotification({ userId: req.user._id, userRole: 'candidate', type: 'application', title: 'Application submitted', message: `Your application for ${job.title} was submitted successfully.`, href: '/candidate/applications' }) }
    catch (notificationError) { console.warn('Could not save candidate application notification:', notificationError.message) }
    return res.status(201).json({ application })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'You have already applied to this job.' })
    next(error)
  }
}

export async function myApplications(req, res, next) {
  try {
    const { page, limit, skip } = pageArgs(req.query)
    const filter = req.user.role === 'admin' ? (req.query.candidateId ? { candidateId: req.query.candidateId } : {}) : { candidateId: req.user._id }
    const [applications, total] = await Promise.all([
      Application.find(filter).sort({ appliedAt: -1 }).skip(skip).limit(limit).populate('jobId').populate('recruiterId', 'fullName recruiterProfile.companyName'),
      Application.countDocuments(filter),
    ])
    return res.json({ applications, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export async function recruiterApplications(req, res, next) {
  try {
    const { page, limit, skip } = pageArgs(req.query)
    const filter = req.user.role === 'admin' ? (req.query.recruiterId ? { recruiterId: req.query.recruiterId } : {}) : { recruiterId: req.user._id }
    if (req.query.status) filter.status = req.query.status
    if (req.query.jobId) filter.jobId = req.query.jobId
    const [applications, total] = await Promise.all([
      Application.find(filter).sort({ appliedAt: -1 }).skip(skip).limit(limit).populate('candidateId', 'fullName email phone candidateProfile.headline candidateProfile.currentDesignation candidateProfile.experience candidateProfile.currentCompany candidateProfile.location candidateProfile.skills candidateProfile.resumeName candidateProfile.talentPoolConsent').populate('jobId', 'title companyName location').populate('recruiterId', 'fullName'),
      Application.countDocuments(filter),
    ])
    return res.json({ applications, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid application ID.' })
    const application = await Application.findById(req.params.id)
    if (!application) return res.status(404).json({ message: 'Application not found.' })
    if (req.user.role !== 'admin' && String(application.recruiterId) !== String(req.user._id)) return res.status(403).json({ message: 'You can update applications for your jobs only.' })
    const { status, recruiterNotes, rejectionReason } = req.body || {}
    if (!statuses.has(status)) return res.status(400).json({ message: 'Choose a valid next application status.' })
    if (status === 'rejected' && application.status !== 'rejected' && !String(rejectionReason || '').trim()) return res.status(400).json({ message: 'Provide a rejection reason.' })
    const statusChanged = application.status !== status
    application.status = status
    if (recruiterNotes !== undefined) application.recruiterNotes = String(recruiterNotes).slice(0, 5000)
    if (rejectionReason !== undefined) application.rejectionReason = String(rejectionReason).slice(0, 2000)
    await application.save()
    const job = await Job.findById(application.jobId).select('title')
    if (statusChanged) {
      const message = status === 'rejected'
        ? `Your application for ${job?.title || 'a job'} was not selected. Reason shared by the recruiter: ${application.rejectionReason}.`
        : `Your application for ${job?.title || 'a job'} is now ${status.replaceAll('_', ' ')}.`
      try { await createNotification({ userId: application.candidateId, userRole: 'candidate', type: 'status', title: 'Application status updated', message, href: '/candidate/applications' }) }
      catch (notificationError) { console.warn('Could not save candidate status notification:', notificationError.message) }
    }
    return res.json({ application })
  } catch (error) { next(error) }
}
