import Admin from '../models/Admin.js'
import Candidate from '../models/Candidate.js'
import Recruiter from '../models/Recruiter.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'
import AuditLog from '../models/AuditLog.js'
import mongoose from 'mongoose'

const idString = (value) => String(value?._id || value || '')
const displayDate = (value) => value ? new Date(value).toISOString() : null
const applicationStatus = (value = '') => value.split('_').map((part) => part ? part[0].toUpperCase() + part.slice(1) : '').join(' ')

const scopedOverview = async (scope) => {
  if (scope === 'candidates') {
    const records = await Candidate.find().select('fullName email candidateProfile.currentDesignation candidateProfile.headline candidateProfile.location candidateProfile.experience candidateProfile.profileCompletion isActive createdAt').sort({ createdAt: -1 }).lean()
    return { candidates: records.map((candidate) => ({ id: idString(candidate), name: candidate.fullName, email: candidate.email, designation: candidate.candidateProfile?.currentDesignation || candidate.candidateProfile?.headline || '', location: candidate.candidateProfile?.location || '', joined: displayDate(candidate.createdAt), profileStatus: candidate.candidateProfile?.profileCompletion >= 80 ? 'Complete' : 'In progress', status: candidate.isActive ? 'Active' : 'Suspended', experience: `${candidate.candidateProfile?.experience || 0} years` })) }
  }
  if (scope === 'recruiters') {
    const [records, jobCounts] = await Promise.all([
      Recruiter.find().select('fullName email recruiterProfile.companyName recruiterProfile.company recruiterProfile.verificationStatus isActive createdAt').sort({ createdAt: -1 }).lean(),
      Job.aggregate([{ $group: { _id: '$recruiterId', count: { $sum: 1 } } }]),
    ])
    const counts = new Map(jobCounts.map((item) => [String(item._id), item.count]))
    return { recruiters: records.map((recruiter) => ({ id: idString(recruiter), name: recruiter.fullName, email: recruiter.email, company: recruiter.recruiterProfile?.companyName || recruiter.recruiterProfile?.company || '', jobs: counts.get(idString(recruiter)) || 0, status: !recruiter.isActive ? 'Suspended' : recruiter.recruiterProfile?.verificationStatus === 'rejected' ? 'Rejected' : recruiter.recruiterProfile?.verificationStatus === 'pending' ? 'Pending Approval' : 'Active', joined: displayDate(recruiter.createdAt) })) }
  }
  if (scope === 'companies') {
    const companyName = { $cond: [{ $ne: [{ $ifNull: ['$recruiterProfile.companyName', ''] }, ''] }, '$recruiterProfile.companyName', '$recruiterProfile.company'] }
    const [recruiters, jobs, applicationActivity] = await Promise.all([
      Recruiter.aggregate([
        { $addFields: { companyName } },
        { $match: { companyName: { $type: 'string', $ne: '' } } },
        { $group: { _id: { $toLower: '$companyName' }, name: { $first: '$companyName' }, industry: { $first: '$recruiterProfile.industry' }, size: { $first: '$recruiterProfile.companySize' }, location: { $first: '$recruiterProfile.companyLocation' }, companyStatus: { $first: '$recruiterProfile.companyVerificationStatus' }, verificationStatus: { $first: '$recruiterProfile.verificationStatus' } } },
      ]),
      Job.aggregate([
        { $match: { companyName: { $type: 'string', $ne: '' } } },
        { $group: { _id: { $toLower: '$companyName' }, name: { $first: '$companyName' }, jobs: { $sum: 1 }, activeJobs: { $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] } }, location: { $first: '$location' } } },
      ]),
      Application.aggregate([
        { $lookup: { from: 'jobs', localField: 'jobId', foreignField: '_id', as: 'job' } },
        { $unwind: '$job' },
        { $group: { _id: { $toLower: '$job.companyName' }, applications: { $sum: 1 }, selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } } } },
      ]),
    ])
    const activityByCompany = new Map(applicationActivity.map((item) => [item._id, item]))
    const companyMap = new Map()
    for (const recruiter of recruiters) {
      const key = recruiter._id
      companyMap.set(key, { id: `company-${key}`, name: recruiter.name, industry: recruiter.industry || '', size: recruiter.size || '', location: recruiter.location || '', status: recruiter.companyStatus === 'verified' || recruiter.verificationStatus === 'verified' ? 'Verified' : recruiter.companyStatus === 'rejected' || recruiter.verificationStatus === 'rejected' ? 'Rejected' : 'Pending Verification', jobs: 0, activeJobs: 0 })
    }
    for (const job of jobs) {
      const company = companyMap.get(job._id) || { id: `company-${job._id}`, name: job.name, industry: '', size: '', location: job.location || '', status: 'Pending Verification', jobs: 0, activeJobs: 0 }
      company.jobs = job.jobs
      company.activeJobs = job.activeJobs
      companyMap.set(job._id, company)
    }
    return { companies: [...companyMap.values()].map((company) => ({ ...company, applications: activityByCompany.get(company.name.toLowerCase())?.applications || 0, selected: activityByCompany.get(company.name.toLowerCase())?.selected || 0 })) }
  }
  if (scope === 'jobs') {
    const [records, appCounts] = await Promise.all([
      Job.find().select('title companyName recruiterId status location postedAt applicationDeadline createdAt').populate('recruiterId', 'fullName recruiterProfile.companyName recruiterProfile.company').sort({ createdAt: -1 }).lean(),
      Application.aggregate([{ $group: { _id: '$jobId', count: { $sum: 1 } } }]),
    ])
    const counts = new Map(appCounts.map((item) => [String(item._id), item.count]))
    return { jobs: records.map((job) => ({ id: idString(job), title: job.title, company: job.companyName || job.recruiterId?.recruiterProfile?.companyName || job.recruiterId?.recruiterProfile?.company || '', recruiter: job.recruiterId?.fullName || '', location: job.location || '', posted: displayDate(job.postedAt || job.createdAt), deadline: displayDate(job.applicationDeadline), status: ({ published: 'Active', draft: 'Draft', closed: 'Closed' })[job.status] || job.status, applications: counts.get(idString(job)) || 0 })) }
  }
  if (scope === 'applications') {
    const [records, statusCounts, jobs] = await Promise.all([
      Application.find().select('candidateId jobId recruiterId status appliedAt createdAt updatedAt').populate('candidateId', 'fullName').populate('jobId', 'title companyName').sort({ appliedAt: -1 }).lean(),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Job.find().select('title').sort({ title: 1 }).lean(),
    ])
    return { applications: records.map((item) => ({ id: idString(item), candidateId: idString(item.candidateId), candidateName: item.candidateId?.fullName || '', jobId: idString(item.jobId), role: item.jobId?.title || '', company: item.jobId?.companyName || '', status: applicationStatus(item.status), date: displayDate(item.appliedAt || item.createdAt), updatedAt: displayDate(item.updatedAt) })), statusCounts: Object.fromEntries(statusCounts.map((item) => [applicationStatus(item._id), item.count])), jobs: jobs.map((job) => ({ id: idString(job), title: job.title })) }
  }
  if (scope === 'interviews') {
    const [records, applicationCounts] = await Promise.all([
      Interview.find().select('applicationId candidateId recruiterId interviewType scheduledDate scheduledTime status createdAt').populate({ path: 'applicationId', select: 'jobId status', populate: { path: 'jobId', select: 'title companyName' } }).populate('candidateId', 'fullName email').sort({ scheduledDate: 1 }).lean(),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ])
    const statusCounts = Object.fromEntries(applicationCounts.map((item) => [applicationStatus(item._id), item.count]))
    return { interviews: records.map((interview) => ({ id: idString(interview), candidate: interview.candidateId?.fullName || '', role: interview.applicationId?.jobId?.title || '', company: interview.applicationId?.jobId?.companyName || '', type: applicationStatus(interview.interviewType), date: displayDate(interview.scheduledDate), status: applicationStatus(interview.status), createdAt: displayDate(interview.createdAt) })), statusCounts }
  }
  if (scope === 'auditLogs') {
    const auditLogs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean()
    return { auditLogs: auditLogs.map((item) => ({ id: idString(item), action: item.action, actor: item.actorName, entity: item.entityName, time: displayDate(item.createdAt) })) }
  }
  return null
}

export async function adminOverview(req, res, next) {
  try {
    const scope = String(req.query.scope || '')
    if (scope && scope !== 'all') {
      const scoped = await scopedOverview(scope)
      if (scoped) return res.json(scoped)
      return res.status(400).json({ message: 'Unsupported admin overview scope.' })
    }
    const [candidates, recruiters, jobs, applications, interviews, auditLogs] = await Promise.all([
      Candidate.find().select('fullName email phone candidateProfile.currentDesignation candidateProfile.headline candidateProfile.location candidateProfile.experience candidateProfile.profileCompletion isActive createdAt').sort({ createdAt: -1 }).lean(),
      Recruiter.find().select('fullName email phone recruiterProfile isActive createdAt').sort({ createdAt: -1 }).lean(),
      Job.find().select('title companyName recruiterId status location postedAt applicationDeadline createdAt').populate('recruiterId', 'fullName email recruiterProfile.companyName recruiterProfile.company').sort({ createdAt: -1 }).lean(),
      Application.find().select('candidateId jobId recruiterId status appliedAt createdAt updatedAt').populate('candidateId', 'fullName email').populate('jobId', 'title companyName').sort({ appliedAt: -1 }).lean(),
      Interview.find().select('applicationId candidateId recruiterId interviewType scheduledDate scheduledTime status createdAt').populate({ path: 'applicationId', select: 'jobId status', populate: { path: 'jobId', select: 'title companyName' } }).populate('candidateId', 'fullName email').sort({ scheduledDate: 1 }).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(100).lean(),
    ])

    const jobCountsByCompany = new Map()
    const jobCountsByRecruiter = new Map()
    for (const job of jobs) {
      const recruiterId = idString(job.recruiterId)
      jobCountsByRecruiter.set(recruiterId, (jobCountsByRecruiter.get(recruiterId) || 0) + 1)
      const name = String(job.companyName || job.recruiterId?.recruiterProfile?.companyName || job.recruiterId?.recruiterProfile?.company || '').trim()
      if (name) jobCountsByCompany.set(name.toLowerCase(), (jobCountsByCompany.get(name.toLowerCase()) || 0) + 1)
    }
    const companyMap = new Map()
    for (const recruiter of recruiters) {
      const profile = recruiter.recruiterProfile || {}
      const name = String(profile.companyName || profile.company || '').trim()
      if (!name) continue
      const key = name.toLowerCase()
      if (!companyMap.has(key)) companyMap.set(key, {
        id: `company-${key}`,
        name,
        industry: profile.industry || '',
        size: profile.companySize || '',
        location: profile.companyLocation || '',
        status: profile.companyVerificationStatus === 'verified' || profile.verificationStatus === 'verified' ? 'Verified' : profile.companyVerificationStatus === 'rejected' || profile.verificationStatus === 'rejected' ? 'Rejected' : 'Pending Verification',
        jobs: jobCountsByCompany.get(key) || 0,
      })
    }
    for (const job of jobs) {
      const name = String(job.companyName || job.recruiterId?.recruiterProfile?.companyName || job.recruiterId?.recruiterProfile?.company || '').trim()
      if (!name) continue
      const key = name.toLowerCase()
      if (!companyMap.has(key)) companyMap.set(key, {
        id: `company-${key}`,
        name,
        industry: job.industry || '',
        size: '',
        location: job.location || '',
        status: 'Pending Verification',
        jobs: jobCountsByCompany.get(key) || 0,
      })
    }
    const candidateRecords = candidates.map((candidate) => ({
      id: idString(candidate), name: candidate.fullName, email: candidate.email,
      designation: candidate.candidateProfile?.currentDesignation || candidate.candidateProfile?.headline || '',
      location: candidate.candidateProfile?.location || '',
      joined: displayDate(candidate.createdAt),
      profileStatus: candidate.candidateProfile?.profileCompletion >= 80 ? 'Complete' : 'In progress',
      status: candidate.isActive ? 'Active' : 'Suspended',
      experience: `${candidate.candidateProfile?.experience || 0} years`,
    }))
    const recruiterRecords = recruiters.map((recruiter) => {
      const verification = recruiter.recruiterProfile?.verificationStatus
      return {
        id: idString(recruiter), name: recruiter.fullName, email: recruiter.email,
        company: recruiter.recruiterProfile?.companyName || recruiter.recruiterProfile?.company || '',
        jobs: jobCountsByRecruiter.get(idString(recruiter)) || 0,
        status: !recruiter.isActive ? 'Suspended' : verification === 'rejected' ? 'Rejected' : verification === 'pending' ? 'Pending Approval' : 'Active',
        joined: displayDate(recruiter.createdAt),
      }
    })
    const jobRecords = jobs.map((job) => ({
      id: idString(job), title: job.title,
      company: job.companyName || job.recruiterId?.recruiterProfile?.companyName || job.recruiterId?.recruiterProfile?.company || '',
      recruiter: job.recruiterId?.fullName || '', location: job.location || '',
      posted: displayDate(job.postedAt || job.createdAt),
      deadline: displayDate(job.applicationDeadline),
      status: ({ published: 'Active', draft: 'Draft', closed: 'Closed' })[job.status] || job.status,
      applications: 0,
    }))
    const applicationCountByJob = new Map()
    for (const application of applications) {
      const jobId = idString(application.jobId)
      applicationCountByJob.set(jobId, (applicationCountByJob.get(jobId) || 0) + 1)
    }
    jobRecords.forEach((job) => { job.applications = applicationCountByJob.get(job.id) || 0 })

    const applicationRecords = applications.map((application) => ({
      id: idString(application),
      candidateId: idString(application.candidateId),
      jobId: idString(application.jobId),
      role: application.jobId?.title || '',
      company: application.jobId?.companyName || '',
      status: applicationStatus(application.status),
      date: displayDate(application.appliedAt || application.createdAt),
      updatedAt: displayDate(application.updatedAt),
    }))
    const interviewRecords = interviews.map((interview) => ({
      id: idString(interview),
      candidate: interview.candidateId?.fullName || '',
      role: interview.applicationId?.jobId?.title || '',
      company: interview.applicationId?.jobId?.companyName || '',
      type: applicationStatus(interview.interviewType),
      date: displayDate(interview.scheduledDate),
      status: applicationStatus(interview.status),
      createdAt: displayDate(interview.createdAt),
    }))
    return res.json({ candidates: candidateRecords, recruiters: recruiterRecords, companies: [...companyMap.values()], jobs: jobRecords, applications: applicationRecords, interviews: interviewRecords, auditLogs: auditLogs.map((item) => ({ id: idString(item), action: item.action, actor: item.actorName, entity: item.entityName, time: displayDate(item.createdAt) })) })
  } catch (error) { next(error) }
}

const trendCounts = (Model, dateField, start, unit, extraMatch = {}) => Model.aggregate([
  { $match: { ...extraMatch, [dateField]: { $gte: start, $lte: new Date() } } },
  { $group: { _id: { $dateTrunc: { date: `$${dateField}`, unit } }, count: { $sum: 1 } } },
  { $sort: { _id: 1 } },
  { $project: { _id: 0, date: '$_id', count: 1 } },
])

export async function adminDashboard(req, res, next) {
  try {
    const days = Math.min(365, Math.max(7, Number.parseInt(req.query.days, 10) || 30))
    const start = new Date(Date.now() - days * 86400000)
    const unit = days > 180 ? 'month' : 'day'
    const [totalCandidates, totalRecruiters, totalAdmins, totalCompanies, totalJobs, activeJobs, closedJobs, totalApplications, totalInterviews, selectedCandidates, pendingRecruiterApprovals, approvals, auditLogs, candidateTrends, recruiterTrends, applicationTrends, jobTrends, interviewTrends, selectionTrends, applicationStatusCounts] = await Promise.all([
      Candidate.countDocuments(), Recruiter.countDocuments(), Admin.countDocuments(),
      Promise.all([
        Recruiter.distinct('recruiterProfile.companyName'), Recruiter.distinct('recruiterProfile.company'), Job.distinct('companyName'),
      ]).then((names) => new Set(names.flat().map((name) => String(name || '').trim().toLowerCase()).filter(Boolean)).size),
      Job.countDocuments(),
      Job.countDocuments({ status: 'published' }), Job.countDocuments({ status: 'closed' }), Application.countDocuments(), Interview.countDocuments(),
      Application.countDocuments({ status: 'selected' }), Recruiter.countDocuments({ 'recruiterProfile.verificationStatus': 'pending' }),
      Recruiter.find({ 'recruiterProfile.verificationStatus': 'pending', isActive: true }).select('fullName email recruiterProfile.companyName recruiterProfile.company').sort({ createdAt: -1 }).limit(4).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(5).lean(),
      trendCounts(Candidate, 'createdAt', start, unit),
      trendCounts(Recruiter, 'createdAt', start, unit),
      trendCounts(Application, 'appliedAt', start, unit),
      trendCounts(Job, 'postedAt', start, unit, { status: 'published' }),
      trendCounts(Interview, 'createdAt', start, unit),
      trendCounts(Application, 'updatedAt', start, unit, { status: 'selected' }),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ])
    return res.json({
      stats: { totalCandidates, totalRecruiters, totalAdmins, totalUsers: totalCandidates + totalRecruiters + totalAdmins, totalCompanies, totalJobs, activeJobs, closedJobs, totalApplications, totalInterviews, selectedCandidates, pendingRecruiterApprovals, reportedJobs: 0 },
      approvals: approvals.map((item) => ({ id: idString(item), name: item.fullName, email: item.email, company: item.recruiterProfile?.companyName || item.recruiterProfile?.company || 'Company not provided', status: 'Pending Approval' })),
      auditLogs: auditLogs.map((item) => ({ id: idString(item), action: item.action, actor: item.actorName, entity: item.entityName, time: displayDate(item.createdAt) })),
      statusCounts: Object.fromEntries(applicationStatusCounts.map((item) => [applicationStatus(item._id), item.count])),
      trends: { registrations: { candidates: candidateTrends, recruiters: recruiterTrends }, applications: applicationTrends, jobs: jobTrends, interviews: interviewTrends, selections: selectionTrends },
    })
  } catch (error) { next(error) }
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function updateEntityStatus(req, res, next) {
  let session
  try {
    const { type, id } = req.params
    const status = String(req.body?.status || '')
    const sessionActor = req.user
    session = await mongoose.startSession()
    let record
    let audit

    await session.withTransaction(async () => {
      let entityType
      let entityId = id
      let entityName = ''

      if (type === 'candidates') {
        if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('Invalid candidate ID.'), { status: 400 })
        if (!['Active', 'Suspended', 'Deactivated'].includes(status)) throw Object.assign(new Error('Unsupported candidate status.'), { status: 400 })
        record = await Candidate.findById(id).session(session)
        if (!record) throw Object.assign(new Error('Candidate not found.'), { status: 404 })
        record.isActive = status === 'Active'
        entityType = 'candidate'
        entityName = record.fullName
        await record.save({ session })
      } else if (type === 'recruiters') {
        if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('Invalid recruiter ID.'), { status: 400 })
        if (!['Active', 'Pending Approval', 'Suspended', 'Rejected'].includes(status)) throw Object.assign(new Error('Unsupported recruiter status.'), { status: 400 })
        record = await Recruiter.findById(id).session(session)
        if (!record) throw Object.assign(new Error('Recruiter not found.'), { status: 404 })
        record.isActive = status !== 'Suspended'
        record.recruiterProfile ||= {}
        record.recruiterProfile.verificationStatus = status === 'Pending Approval' ? 'pending' : status === 'Rejected' ? 'rejected' : 'verified'
        entityType = 'recruiter'
        entityName = record.fullName
        await record.save({ session })
      } else if (type === 'companies') {
        const companyName = String(id || '').trim()
        if (!companyName || !['Verified', 'Pending Verification', 'Rejected'].includes(status)) throw Object.assign(new Error('Unsupported company status.'), { status: 400 })
        const matcher = new RegExp(`^${escapeRegex(companyName)}$`, 'i')
        const result = await Recruiter.updateMany({ $or: [{ 'recruiterProfile.companyName': matcher }, { 'recruiterProfile.company': matcher }] }, { $set: { 'recruiterProfile.companyVerificationStatus': status === 'Verified' ? 'verified' : status === 'Rejected' ? 'rejected' : 'pending' } }, { session })
        if (!result.matchedCount) throw Object.assign(new Error('Company profile not found.'), { status: 404 })
        entityType = 'company'
        entityId = companyName.toLowerCase()
        entityName = companyName
        record = { id: entityId, status }
      } else if (type === 'jobs') {
        if (!mongoose.isValidObjectId(id)) throw Object.assign(new Error('Invalid job ID.'), { status: 400 })
        const storedStatus = ({ Draft: 'draft', Active: 'published', Closed: 'closed', Deactivated: 'closed' })[status]
        if (!storedStatus) throw Object.assign(new Error('Supported job statuses are Draft, Active, and Closed.'), { status: 400 })
        record = await Job.findById(id).session(session)
        if (!record) throw Object.assign(new Error('Job not found.'), { status: 404 })
        record.status = storedStatus
        if (storedStatus === 'published' && !record.postedAt) record.postedAt = new Date()
        entityType = 'job'
        entityName = record.title
        await record.save({ session })
        record = { id: idString(record), status }
      } else {
        throw Object.assign(new Error('Unsupported entity type.'), { status: 404 })
      }

      const [createdAudit] = await AuditLog.create([{
        actorId: idString(sessionActor), actorName: sessionActor.fullName || sessionActor.email || 'Admin',
        action: `Status changed to ${status}`, entityType, entityId, entityName,
      }], { session })
      audit = { id: idString(createdAudit), action: createdAudit.action, actor: createdAudit.actorName, entity: createdAudit.entityName, time: displayDate(createdAudit.createdAt) }
    })

    return res.json({ record, auditLog: audit })
  } catch (error) { next(error) }
  finally { await session?.endSession() }
}
