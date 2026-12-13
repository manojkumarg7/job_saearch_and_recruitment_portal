import mongoose from 'mongoose'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'
import Feedback from '../models/Feedback.js'
import { createNotification } from './notificationController.js'

const isAdmin = (user) => user.role === 'admin'
const canManageApplication = (application, user) => isAdmin(user) || String(application.recruiterId) === String(user._id)

export async function scheduleInterview(req, res, next) {
  try {
    const { applicationId, interviewType, scheduledDate, scheduledTime = '', meetingLink = '', interviewerName = '' } = req.body || {}
    if (!mongoose.isValidObjectId(applicationId)) return res.status(400).json({ message: 'Provide a valid application ID.' })
    const application = await Application.findById(applicationId)
    if (!application) return res.status(404).json({ message: 'Application not found.' })
    if (!canManageApplication(application, req.user)) return res.status(403).json({ message: 'You can schedule interviews for your jobs only.' })
    const validTypes = ['technical', 'hr', 'managerial', 'other']
    const date = new Date(scheduledDate)
    if (!validTypes.includes(String(interviewType).toLowerCase()) || !scheduledDate || Number.isNaN(date.getTime())) {
      return res.status(400).json({ message: 'Provide a valid interview type and date.' })
    }
    const interview = await Interview.create({
      applicationId: application._id,
      candidateId: application.candidateId,
      recruiterId: application.recruiterId,
      interviewType: String(interviewType).toLowerCase(),
      scheduledDate: date,
      scheduledTime,
      meetingLink,
      interviewerName,
    })
    application.status = 'interview_scheduled'
    await application.save()
    try { await createNotification({ userId: application.candidateId, userRole: 'candidate', type: 'interview', title: 'Interview scheduled', message: `An interview for your application has been scheduled for ${date.toLocaleString()}.`, href: '/candidate/interviews' }) }
    catch (notificationError) { console.warn('Could not save interview notification:', notificationError.message) }
    return res.status(201).json({ interview })
  } catch (error) { next(error) }
}

export async function listInterviews(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20))
    const filter = req.user.role === 'candidate' ? { candidateId: req.user._id } : req.user.role === 'recruiter' ? { recruiterId: req.user._id } : {}
    if (req.query.status) filter.status = req.query.status
    const [interviews, total] = await Promise.all([
      Interview.find(filter).sort({ scheduledDate: 1 }).skip((page - 1) * limit).limit(limit)
        .populate({ path: 'applicationId', select: 'status recruiterNotes jobId', populate: { path: 'jobId', select: 'title companyName' } })
        .populate('candidateId', 'fullName email')
        .populate('recruiterId', 'fullName recruiterProfile.companyName'),
      Interview.countDocuments(filter),
    ])
    return res.json({ interviews, pagination: { page, limit, total, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export async function updateInterview(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid interview ID.' })
    const interview = await Interview.findById(req.params.id)
    if (!interview) return res.status(404).json({ message: 'Interview not found.' })
    if (!isAdmin(req.user) && String(interview.recruiterId) !== String(req.user._id)) return res.status(403).json({ message: 'You can update interviews for your jobs only.' })
    const allowed = ['interviewType', 'scheduledDate', 'scheduledTime', 'meetingLink', 'interviewerName', 'status']
    const rescheduled = req.body?.scheduledDate && new Date(req.body.scheduledDate).getTime() !== new Date(interview.scheduledDate).getTime()
    for (const key of allowed) if (req.body?.[key] !== undefined) interview[key] = req.body[key]
    await interview.save()
    if (rescheduled) {
      try { await createNotification({ userId: interview.candidateId, userRole: 'candidate', type: 'interview', title: 'Interview rescheduled', message: `Your interview has moved to ${new Date(interview.scheduledDate).toLocaleString()}.`, href: '/candidate/interviews' }) }
      catch (notificationError) { console.warn('Could not save interview reschedule notification:', notificationError.message) }
    }
    return res.json({ interview })
  } catch (error) { next(error) }
}

export async function addFeedback(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid interview ID.' })
    const interview = await Interview.findById(req.params.id)
    if (!interview) return res.status(404).json({ message: 'Interview not found.' })
    if (!isAdmin(req.user) && String(interview.recruiterId) !== String(req.user._id)) return res.status(403).json({ message: 'You can leave feedback for your interviews only.' })
    const feedback = await Feedback.create({
      interviewId: interview._id,
      applicationId: interview.applicationId,
      interviewerId: req.user._id,
      technicalRating: req.body?.technicalRating,
      communicationRating: req.body?.communicationRating,
      overallRating: req.body?.overallRating,
      comments: req.body?.comments,
      recommendation: req.body?.recommendation,
    })
    interview.status = 'completed'
    await interview.save()
    return res.status(201).json({ feedback })
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: 'Feedback has already been submitted for this interview.' })
    next(error)
  }
}
