import Admin from '../models/Admin.js'
import Candidate from '../models/Candidate.js'
import Recruiter from '../models/Recruiter.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'

const idString = (value) => String(value?._id || value || '')
const displayDate = (value) => value ? new Date(value).toISOString() : null
const applicationStatus = (value = '') => value.split('_').map((part) => part ? part[0].toUpperCase() + part.slice(1) : '').join(' ')

export async function adminOverview(_req, res, next) {
  try {
    const [candidates, recruiters, jobs, applications, interviews] = await Promise.all([
      Candidate.find().select('fullName email phone candidateProfile isActive createdAt').sort({ createdAt: -1 }).lean(),
      Recruiter.find().select('fullName email phone recruiterProfile isActive createdAt').sort({ createdAt: -1 }).lean(),
      Job.find().select('title companyName recruiterId status location postedAt applicationDeadline createdAt').populate('recruiterId', 'fullName email recruiterProfile.companyName recruiterProfile.company').sort({ createdAt: -1 }).lean(),
      Application.find().select('candidateId jobId recruiterId status appliedAt createdAt updatedAt').populate('candidateId', 'fullName email').populate('jobId', 'title companyName').sort({ appliedAt: -1 }).lean(),
      Interview.find().select('applicationId candidateId recruiterId interviewType scheduledDate scheduledTime status createdAt').populate({ path: 'applicationId', select: 'jobId status', populate: { path: 'jobId', select: 'title companyName' } }).populate('candidateId', 'fullName email').sort({ scheduledDate: 1 }).lean(),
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
    return res.json({ candidates: candidateRecords, recruiters: recruiterRecords, companies: [...companyMap.values()], jobs: jobRecords, applications: applicationRecords, interviews: interviewRecords })
  } catch (error) { next(error) }
}

export async function adminDashboard(_req, res, next) {
  try {
    const [totalCandidates, totalRecruiters, totalAdmins, totalCompanies, totalJobs, activeJobs, totalApplications, totalInterviews, selectedCandidates, pendingRecruiterApprovals] = await Promise.all([
      Candidate.countDocuments(), Recruiter.countDocuments(), Admin.countDocuments(),
      Promise.all([
        Recruiter.find().select('recruiterProfile.companyName recruiterProfile.company').lean(),
        Job.distinct('companyName'),
      ]).then(([records, jobCompanies]) => new Set([
        ...records.map((item) => item.recruiterProfile?.companyName || item.recruiterProfile?.company || ''),
        ...jobCompanies,
      ].map((name) => String(name).trim().toLowerCase()).filter(Boolean)).size),
      Job.countDocuments(),
      Job.countDocuments({ status: 'published' }), Application.countDocuments(), Interview.countDocuments(),
      Application.countDocuments({ status: 'selected' }), Recruiter.countDocuments({ 'recruiterProfile.verificationStatus': 'pending' }),
    ])
    return res.json({ stats: { totalCandidates, totalRecruiters, totalAdmins, totalUsers: totalCandidates + totalRecruiters + totalAdmins, totalCompanies, totalJobs, activeJobs, totalApplications, totalInterviews, selectedCandidates, pendingRecruiterApprovals } })
  } catch (error) { next(error) }
}
