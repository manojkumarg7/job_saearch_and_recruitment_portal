import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { readRecruiterPortal, writeRecruiterPortal } from '../services/recruiterPortalStore'
import { jobService } from '../../jobs/services/jobService'
import { mapJob, toJobPayload } from '../../jobs/services/jobAdapter'
import { recruiterService } from '../services/recruiterService'
import { applicationService } from '../../candidate/services/applicationService'
import { interviewService } from '../../interviews/services/interviewService'
import { mapNotification, notificationService } from '../../notifications/services/notificationService'
import { useDelayedLoading } from '../../../hooks/useDelayedLoading'

const fromStatus = (value = '') => value.split('_').map((part) => part ? part[0].toUpperCase() + part.slice(1) : '').join(' ')
const toStatus = (value = '') => value.toLowerCase().replaceAll(' ', '_')
export const mapCandidate = (user = {}) => {
  const profile = user.candidateProfile || {}
  return {
    id: String(user._id || user.id), name: user.fullName || user.name || 'Candidate',
    email: user.email || '', phone: user.phone || '', headline: profile.headline || '', about: profile.about || '',
    designation: profile.currentDesignation || '', experience: `${profile.experience || 0} years`, currentCompany: profile.currentCompany || '', previousCompany: profile.previousCompany || '',
    location: profile.location || '', preferredLocation: (profile.preferredLocations || []).join(' · '), skills: profile.skills || [],
    preferredLocations: profile.preferredLocations || [], expectedSalary: profile.expectedSalary || (profile.expectedCTC != null ? `$${profile.expectedCTC}` : ''),
    currentCtc: profile.currentCTC != null ? `$${profile.currentCTC}` : '', expectedCtc: profile.expectedCTC != null ? `$${profile.expectedCTC}` : '', industry: profile.industry || '', employmentType: profile.employmentType || '',
    noticePeriod: profile.noticePeriod || '', education: (profile.education || []).join?.(', ') || profile.education || '',
    resumeName: profile.resumeName || (profile.resume ? `${user.fullName || 'Candidate'} resume` : 'No resume uploaded'), resumeData: profile.resume || '', consent: Boolean(profile.talentPoolConsent),
    updatedAt: user.updatedAt || '', updatedDays: user.updatedAt ? Math.max(0, Math.floor((Date.now() - new Date(user.updatedAt).getTime()) / 86400000)) : 0,
    score: '—', color: 'violet', initials: (user.fullName || 'C').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
  }
}
const mapApplication = (item = {}) => {
  const candidate = item.candidateId && typeof item.candidateId === 'object' ? mapCandidate(item.candidateId) : null
  const job = item.jobId && typeof item.jobId === 'object' ? mapJob(item.jobId) : null
  return {
    id: String(item._id), jobId: String(job?.id || item.jobId), candidateId: String(candidate?.id || item.candidateId),
    candidate, job, status: fromStatus(item.status), date: new Date(item.appliedAt || item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
    note: item.recruiterNotes || '', rejectionReason: item.rejectionReason || '',
  }
}
const mapInterview = (item = {}) => {
  const application = item.applicationId && typeof item.applicationId === 'object' ? item.applicationId : {}
  const job = application.jobId && typeof application.jobId === 'object' ? mapJob(application.jobId) : null
  const candidate = item.candidateId && typeof item.candidateId === 'object' ? mapCandidate(item.candidateId) : null
  return {
    id: String(item._id), applicationId: String(application._id || item.applicationId), candidateId: String(candidate?.id || item.candidateId),
    candidate, jobId: String(job?.id || ''), job, date: item.scheduledDate, type: fromStatus(item.interviewType), location: item.meetingLink,
    interviewer: item.interviewerName, status: fromStatus(item.status), rating: item.overallRating || '', feedback: item.comments || '',
  }
}
const backendInitial = (user) => ({
  jobs: [], candidates: [], applications: [], interviews: [], shortlist: [], talentPool: [], notifications: [],
  company: {
    name: user?.recruiterProfile?.companyName || user?.recruiterProfile?.company || '',
    website: user?.recruiterProfile?.companyWebsite || '', industry: user?.recruiterProfile?.industry || '',
    size: user?.recruiterProfile?.companySize || '', location: user?.recruiterProfile?.companyLocation || '',
    about: user?.recruiterProfile?.companyAbout || '',
  },
})

export function useRecruiterPortal() {
  const { user } = useAuth()
  const [data, setData] = useState(() => isDemoAuthEnabled ? readRecruiterPortal(user) : backendInitial(user))
  const [loading, setLoading] = useState(!isDemoAuthEnabled)
  const showLoading = useDelayedLoading(loading)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (isDemoAuthEnabled || !user) return
    setLoading(true)
    setError('')
    try {
      const [jobsResult, applicationsResult, interviewsResult, candidatesResult, companyResult, notificationsResult, shortlistResult] = await Promise.all([
        recruiterService.getJobs({ limit: 100 }), recruiterService.listApplications({ limit: 100 }),
        interviewService.list({ limit: 100 }), recruiterService.getCandidates({ limit: 100 }), recruiterService.getCompanyProfile(), notificationService.list(), recruiterService.getShortlist(),
      ])
      const applications = (applicationsResult.applications || []).map(mapApplication)
      const candidateMap = new Map((candidatesResult.candidates || []).map((candidate) => [String(candidate._id), mapCandidate(candidate)]))
      ;(shortlistResult.candidates || []).forEach((candidate) => candidateMap.set(String(candidate._id), mapCandidate(candidate)))
      applications.forEach((application) => { if (application.candidate) candidateMap.set(application.candidateId, application.candidate) })
      setData((current) => ({
        ...current,
        jobs: (jobsResult.jobs || []).map(mapJob), applications,
        interviews: (interviewsResult.interviews || []).map(mapInterview), candidates: [...candidateMap.values()],
        shortlist: shortlistResult.candidateIds || [],
        company: companyResult.company,
        notifications: (notificationsResult.notifications || []).map(mapNotification),
      }))
    } catch (requestError) {
      setError(requestError.userMessage || 'Could not load recruiter data.')
    } finally { setLoading(false) }
  }, [user])

  useEffect(() => { queueMicrotask(() => { void refresh() }) }, [refresh])

  const update = useCallback((change) => {
    setData((current) => {
      const next = typeof change === 'function' ? change(current) : { ...current, ...change }
      if (isDemoAuthEnabled) writeRecruiterPortal(user, next)
      return next
    })
  }, [user])

  const saveCompanyProfile = async (company) => {
    if (isDemoAuthEnabled) {
      update((current) => ({ ...current, company }))
      return company
    }
    const result = await recruiterService.updateCompanyProfile(company)
    setData((current) => ({ ...current, company: result.company }))
    return result.company
  }

  const saveJob = async (job) => {
    if (isDemoAuthEnabled) {
      let saved
      update((current) => {
        const exists = current.jobs.some((item) => item.id === job.id)
        saved = { ...job, id: job.id || `rjob-${Date.now()}`, applications: exists ? job.applications : 0 }
        return { ...current, jobs: exists ? current.jobs.map((item) => item.id === job.id ? { ...item, ...saved } : item) : [saved, ...current.jobs] }
      })
      return saved
    }
    const payload = toJobPayload(job, job.status)
    const result = job.id && /^[a-f\d]{24}$/i.test(job.id) ? await jobService.update(job.id, payload) : await jobService.create(payload)
    const saved = mapJob(result.job)
    setData((current) => ({ ...current, jobs: [saved, ...current.jobs.filter((item) => item.id !== saved.id)] }))
    return saved
  }

  const deleteJob = async (job) => {
    if (isDemoAuthEnabled) {
      update((current) => ({
        ...current,
        jobs: current.jobs.filter((item) => item.id !== job.id),
        applications: current.applications.filter((item) => item.jobId !== job.id),
        interviews: current.interviews.filter((item) => !current.applications.some((application) => application.jobId === job.id && application.id === item.applicationId)),
      }))
      return { deleted: true, message: 'Job and its related applications were deleted.' }
    }
    const result = await jobService.remove(job.id)
    setData((current) => ({
      ...current,
      jobs: result.deleted
        ? current.jobs.filter((item) => item.id !== job.id)
        : current.jobs.map((item) => item.id === job.id ? { ...item, status: 'Closed' } : item),
      applications: result.deleted ? current.applications.filter((item) => item.jobId !== job.id) : current.applications,
      interviews: result.deleted ? current.interviews.filter((item) => !current.applications.some((application) => application.jobId === job.id && application.id === item.applicationId)) : current.interviews,
    }))
    return result
  }

  const getJobLikes = async (jobId) => {
    if (isDemoAuthEnabled) return { candidates: [], likeCount: 0 }
    return recruiterService.getJobLikes(jobId)
  }
  const markNotificationRead = async (id) => {
    if (!isDemoAuthEnabled) await notificationService.markRead(id)
    update((current) => ({ ...current, notifications: current.notifications.map((item) => item.id === id ? { ...item, read: true } : item) }))
  }
  const markAllNotificationsRead = async () => {
    if (!isDemoAuthEnabled) await notificationService.markAllRead()
    update((current) => ({ ...current, notifications: current.notifications.map((item) => ({ ...item, read: true })) }))
  }

  const updateApplication = async (applicationId, changes) => {
    if (!isDemoAuthEnabled) {
      const status = toStatus(changes.status || 'under_review')
      const details = { ...(changes.note !== undefined ? { recruiterNotes: changes.note } : {}), ...(changes.rejectionReason !== undefined ? { rejectionReason: changes.rejectionReason } : {}) }
      const result = await applicationService.updateStatus(applicationId, status, details)
      const mapped = mapApplication(result.application)
      if (status === 'shortlisted' && mapped.candidateId && !data.shortlist.includes(mapped.candidateId)) {
        await recruiterService.shortlistCandidate(mapped.candidateId)
      }
      setData((current) => ({ ...current,
        applications: current.applications.map((item) => item.id === applicationId ? { ...item, ...mapped, ...changes } : item),
        shortlist: status === 'shortlisted' && mapped.candidateId && !current.shortlist.includes(mapped.candidateId) ? [...current.shortlist, mapped.candidateId] : current.shortlist,
      }))
      return mapped
    }
    update((current) => {
      const application = current.applications.find((item) => item.id === applicationId)
      const shouldShortlist = changes.status === 'Shortlisted' && application?.candidateId
      return {
        ...current,
        applications: current.applications.map((item) => item.id === applicationId ? { ...item, ...changes } : item),
        shortlist: shouldShortlist && !current.shortlist.includes(application.candidateId) ? [...current.shortlist, application.candidateId] : current.shortlist,
      }
    })
  }

  const scheduleInterview = async (form) => {
    if (isDemoAuthEnabled) return null
    const date = new Date(form.date)
    const result = await interviewService.schedule({
      applicationId: form.applicationId, interviewType: toStatus(form.type), scheduledDate: date.toISOString(),
      scheduledTime: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), meetingLink: form.location, interviewerName: form.interviewer,
    })
    await refresh()
    return result.interview
  }

  const submitInterviewFeedback = async (interview, feedback) => {
    if (isDemoAuthEnabled) return null
    await interviewService.submitFeedback(interview.id, feedback)
    await refresh()
  }

  const toggleShortlist = async (candidateId) => {
    const removing = data.shortlist.includes(candidateId)
    if (!isDemoAuthEnabled) {
      if (removing) await recruiterService.removeShortlistedCandidate(candidateId)
      else await recruiterService.shortlistCandidate(candidateId)
    }
    update((current) => ({ ...current, shortlist: removing ? current.shortlist.filter((id) => id !== candidateId) : current.shortlist.includes(candidateId) ? current.shortlist : [...current.shortlist, candidateId] }))
    return !removing
  }
  const addToTalentPool = (candidateId) => update((current) => {
    const candidate = current.candidates.find((item) => item.id === candidateId)
    if (!candidate?.consent || current.talentPool.some((item) => item.candidateId === candidateId)) return current
    return { ...current, talentPool: [...current.talentPool, { candidateId, consent: true, savedAt: new Date().toLocaleDateString(), retentionUntil: new Date(Date.now() + 365 * 86400000).toLocaleDateString(), feedback: '' }] }
  })
  const removeFromTalentPool = (candidateId) => update((current) => ({ ...current, talentPool: current.talentPool.filter((item) => item.candidateId !== candidateId) }))
  return { ...data, user, loading: showLoading, error, refresh, update, saveJob, deleteJob, getJobLikes, saveCompanyProfile, markNotificationRead, markAllNotificationsRead, updateApplication, scheduleInterview, submitInterviewFeedback, toggleShortlist, addToTalentPool, removeFromTalentPool }
}
