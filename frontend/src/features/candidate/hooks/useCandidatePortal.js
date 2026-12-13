import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { candidatePortalDefaults, readCandidatePortal, readRecentlyViewedJobIds, writeCandidatePortal } from '../services/candidatePortalStore'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { candidateService } from '../services/candidateService'
import { applicationService } from '../services/applicationService'
import { interviewService } from '../../interviews/services/interviewService'
import { jobService } from '../../jobs/services/jobService'
import { mapJob } from '../../jobs/services/jobAdapter'
import { mapNotification, notificationService } from '../../notifications/services/notificationService'
import { useDelayedLoading } from '../../../hooks/useDelayedLoading'

const asTextStatus = (status = '') => status.split('_').map((word) => word ? word[0].toUpperCase() + word.slice(1) : '').join(' ')
const mapApplication = (item) => {
  const job = item.jobId && typeof item.jobId === 'object' ? item.jobId : {}
  return { id: String(item._id), jobId: String(job._id || item.jobId), role: job.title || 'Job application', company: job.companyName || '', status: asTextStatus(item.status), date: new Date(item.appliedAt || item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }), raw: item }
}
const mapInterview = (item) => {
  const job = item.applicationId?.jobId && typeof item.applicationId.jobId === 'object' ? item.applicationId.jobId : {}
  return { id: String(item._id), applicationId: String(item.applicationId?._id || item.applicationId), candidateId: String(item.candidateId?._id || item.candidateId), jobId: String(job._id || ''), date: item.scheduledDate, type: asTextStatus(item.interviewType), location: item.meetingLink, interviewer: item.interviewerName, status: asTextStatus(item.status), role: job.title || 'Interview', company: job.companyName || '' }
}
const emptyPortal = (user) => ({ ...candidatePortalDefaults, savedJobIds: [], likedJobIds: [], savedJobs: [], likedJobs: [], recentlyViewedJobIds: readRecentlyViewedJobIds(user), applications: [], interviews: [], jobs: [], notifications: [], profile: { ...candidatePortalDefaults.profile, name: user?.name || '', email: user?.email || '', skills: [], preferredLocations: [] } })
const profileFromAccount = (account = {}) => {
  const profile = account.candidateProfile || {}
  return {
    name: account.fullName || account.name || '', email: account.email || '', phone: account.phone || '', location: profile.location || '',
    headline: profile.headline || '', about: profile.about || '', skills: profile.skills || [], experience: profile.experience ? `${profile.experience} years` : '',
    education: Array.isArray(profile.education) ? profile.education.join(', ') : profile.education || '', resumeName: profile.resumeName || (profile.resume ? 'Resume uploaded' : ''), resumeData: profile.resume || '',
    currentCompany: profile.currentCompany || '', designation: profile.currentDesignation || '', preferredLocations: profile.preferredLocations || [],
    expectedSalary: profile.expectedSalary || '', noticePeriod: profile.noticePeriod || '', profileCompletion: profile.profileCompletion || 0,
  }
}

const profileToPayload = (profile) => ({
  fullName: profile.name, email: profile.email, phone: profile.phone,
  skills: profile.skills || [], experience: Number.parseFloat(profile.experience) || 0,
  education: Array.isArray(profile.education) ? profile.education : String(profile.education || '').split(',').map((item) => item.trim()).filter(Boolean),
  preferredLocations: profile.preferredLocations || [], location: profile.location || '', headline: profile.headline || '', about: profile.about || '',
  currentCompany: profile.currentCompany || '', currentDesignation: profile.designation || '', expectedSalary: profile.expectedSalary || '',
  noticePeriod: profile.noticePeriod || '', resume: profile.resumeData || '', resumeName: profile.resumeName || '',
})

export function useCandidatePortal() {
  const { user } = useAuth()
  const [state, setState] = useState(() => isDemoAuthEnabled ? readCandidatePortal(user) : emptyPortal(user))
  const [loading, setLoading] = useState(!isDemoAuthEnabled)
  const showLoading = useDelayedLoading(loading)
  const [error, setError] = useState('')
  useEffect(() => {
    if (isDemoAuthEnabled || !user) return undefined
    let active = true
    Promise.allSettled([candidateService.getProfile(), applicationService.listMine(), interviewService.list(), jobService.list({ limit: 100 }), candidateService.engagement(), notificationService.list()]).then(([profileResult, applicationsResult, interviewsResult, jobsResult, engagementResult, notificationsResult]) => {
      if (!active) return
      const failures = [profileResult, applicationsResult, interviewsResult, jobsResult, engagementResult, notificationsResult].filter((result) => result.status === 'rejected')
      const profileData = profileResult.status === 'fulfilled' ? profileFromAccount(profileResult.value.user) : profileFromAccount(user)
      const engagement = engagementResult.status === 'fulfilled' ? engagementResult.value : {}
      setState((current) => ({
        ...current,
        profile: profileData,
        applications: applicationsResult.status === 'fulfilled' ? (applicationsResult.value.applications || []).map(mapApplication) : [],
        interviews: interviewsResult.status === 'fulfilled' ? (interviewsResult.value.interviews || []).map(mapInterview) : [],
        jobs: jobsResult.status === 'fulfilled' ? (jobsResult.value.jobs || []).map(mapJob) : [],
        likedJobIds: engagement.likedJobIds || [], savedJobIds: engagement.savedJobIds || [],
        likedJobs: (engagement.likedJobs || []).map(mapJob), savedJobs: (engagement.savedJobs || []).map(mapJob),
        notifications: notificationsResult.status === 'fulfilled' ? (notificationsResult.value.notifications || []).map(mapNotification) : [],
      }))
      setError(failures.length ? 'Some portal data could not be loaded. Refresh to try again.' : '')
    }).catch(() => { if (active) setError('Could not load your candidate data.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user])
  const update = useCallback((change) => {
    setState(current => {
      const next = typeof change === 'function' ? change(current) : { ...current, ...change }
      writeCandidatePortal(user, next)
      return next
    })
  }, [user])
  const toggleSaved = async (id, job = null) => {
    const key = String(id)
    const saved = state.savedJobIds.includes(key)
    if (isDemoAuthEnabled) return update((current) => {
      const savedJobIds = saved ? current.savedJobIds.filter((savedId) => savedId !== key) : [...current.savedJobIds, key]
      const target = job || current.jobs.find((item) => String(item.id) === key)
      return { ...current, savedJobIds, savedJobs: saved ? current.savedJobs.filter((item) => String(item.id) !== key) : target ? [target, ...current.savedJobs.filter((item) => String(item.id) !== key)] : current.savedJobs }
    })
    const result = saved ? await candidateService.unsaveJob(key) : await candidateService.saveJob(key)
    setState((current) => {
      const savedJobIds = result.saved ? [...new Set([...current.savedJobIds, key])] : current.savedJobIds.filter((savedId) => savedId !== key)
      const target = job || current.jobs.find((item) => String(item.id) === key)
      return { ...current, savedJobIds, savedJobs: result.saved ? target ? [target, ...current.savedJobs.filter((item) => String(item.id) !== key)] : current.savedJobs : current.savedJobs.filter((item) => String(item.id) !== key) }
    })
    return result
  }
  const toggleLiked = async (id, job = null) => {
    const key = String(id)
    const liked = state.likedJobIds.includes(key)
    if (isDemoAuthEnabled) return update((current) => {
      const likedJobIds = liked ? current.likedJobIds.filter((likedId) => likedId !== key) : [...current.likedJobIds, key]
      const target = job || current.jobs.find((item) => String(item.id) === key)
      return { ...current, likedJobIds, likedJobs: liked ? current.likedJobs.filter((item) => String(item.id) !== key) : target ? [target, ...current.likedJobs.filter((item) => String(item.id) !== key)] : current.likedJobs }
    })
    const result = liked ? await candidateService.unlikeJob(key) : await candidateService.likeJob(key)
    setState((current) => {
      const likedJobIds = result.liked ? [...new Set([...current.likedJobIds, key])] : current.likedJobIds.filter((likedId) => likedId !== key)
      const target = job || current.jobs.find((item) => String(item.id) === key)
      const jobs = current.jobs.map((item) => String(item.id) === key ? { ...item, likeCount: result.likeCount, liked: result.liked } : item)
      return { ...current, jobs, likedJobIds, likedJobs: result.liked ? target ? [{ ...target, likeCount: result.likeCount, liked: true }, ...current.likedJobs.filter((item) => String(item.id) !== key)] : current.likedJobs : current.likedJobs.filter((item) => String(item.id) !== key) }
    })
    return result
  }
  const markRecentlyViewed = useCallback((id) => update((current) => ({ ...current, recentlyViewedJobIds: [String(id), ...current.recentlyViewedJobIds.filter((jobId) => jobId !== String(id))].slice(0, 10) })), [update])
  const applyToJob = async (job) => {
    if (isDemoAuthEnabled) return update(current => current.applications.some(application => application.jobId === String(job.id)) ? current : ({ ...current, applications: [{ id: `application-${Date.now()}`, jobId: String(job.id), role: job.title, company: job.company, status: 'Applied', date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) }, ...current.applications] }))
    const { application } = await applicationService.apply(job.id, { resume: state.profile.resumeData || '' })
    const mapped = mapApplication({ ...application, jobId: { _id: job.id, title: job.title, companyName: job.company } })
    setState((current) => ({ ...current, applications: [mapped, ...current.applications] }))
    return mapped
  }
  const saveProfile = async (profile) => {
    if (isDemoAuthEnabled) return update((current) => ({ ...current, profile }))
    const result = await candidateService.updateProfile(profileToPayload(profile))
    const nextProfile = profileFromAccount(result.user)
    setState((current) => ({ ...current, profile: nextProfile }))
    return nextProfile
  }
  const markNotificationRead = async (id) => {
    if (!isDemoAuthEnabled) await notificationService.markRead(id)
    update((current) => ({ ...current, notifications: current.notifications.map((item) => item.id === id ? { ...item, read: true } : item) }))
  }
  const markAllNotificationsRead = async () => {
    if (!isDemoAuthEnabled) await notificationService.markAllRead()
    update((current) => ({ ...current, notifications: current.notifications.map((item) => ({ ...item, read: true })) }))
  }
  return { ...state, loading: showLoading, error, update, toggleSaved, toggleLiked, markRecentlyViewed, applyToJob, saveProfile, markNotificationRead, markAllNotificationsRead }
}
