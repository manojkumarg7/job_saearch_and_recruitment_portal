import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { appendAudit, readAdminPortal, writeAdminPortal } from '../services/adminPortalStore'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { adminService } from '../services/adminService'

export function useAdminPortal() {
  const { user } = useAuth()
  const browserOnlyAdmin = isDemoAuthEnabled
  const [data, setData] = useState(() => browserOnlyAdmin ? readAdminPortal(user) : { ...readAdminPortal(null), candidates: [], recruiters: [], companies: [], jobs: [], applications: [], interviews: [], talentPool: [], deletionRequests: [], auditLogs: [] })
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(!browserOnlyAdmin)
  const [error, setError] = useState('')
  useEffect(() => {
    if (browserOnlyAdmin) return undefined
    let active = true
    setError('')
    Promise.all([adminService.dashboard(), adminService.overview()])
      .then(([dashboard, overview]) => {
        if (!active) return
        setStats(dashboard.stats)
        const formatDate = (value, options = { year: 'numeric', month: 'short', day: 'numeric' }) => value ? new Date(value).toLocaleDateString(undefined, options) : '—'
        setData(current => ({
          ...current,
          candidates: (overview.candidates || []).map(item => ({ ...item, joined: formatDate(item.joined), createdAt: item.joined })),
          recruiters: (overview.recruiters || []).map(item => ({ ...item, joined: formatDate(item.joined), createdAt: item.joined })),
          companies: overview.companies || [],
          jobs: (overview.jobs || []).map(item => ({ ...item, postedAt: item.posted, posted: formatDate(item.posted), deadline: formatDate(item.deadline), createdAt: item.posted })),
          applications: (overview.applications || []).map(item => ({ ...item, appliedAt: item.date, date: formatDate(item.date), updatedAt: item.updatedAt || item.date })),
          interviews: (overview.interviews || []).map(item => ({ ...item, createdAt: item.createdAt, date: formatDate(item.date, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) })),
        }))
      })
      .catch(requestError => { if (active) setError(requestError.userMessage || 'Could not load admin records. Check the backend connection and admin access.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [browserOnlyAdmin, user?.id, user?.email])
  const update = useCallback(change => {
    setData(current => {
      const next = typeof change === 'function' ? change(current) : { ...current, ...change }
      if (browserOnlyAdmin) writeAdminPortal(user, next)
      return next
    })
  }, [browserOnlyAdmin, user])
  const setStatus = (collection, id, status) => update(current => {
    const record = current[collection].find(item => item.id === id)
    if (!record) return current
    const entity = record.name || record.title || record.company || record.id
    const entityType = collection === 'companies' ? 'company' : collection.slice(0, -1)
    return { ...current, [collection]: current[collection].map(item => item.id === id ? { ...item, status } : item), auditLogs: appendAudit(current.auditLogs, `${entityType} status changed to ${status}`, user?.name || 'Admin', entity) }
  })
  const updateCandidateStatus = (id, status) => setStatus('candidates', id, status)
  const updateRecruiterStatus = (id, status) => setStatus('recruiters', id, status)
  const updateCompanyStatus = (id, status) => setStatus('companies', id, status)
  const updateJobStatus = (id, status) => setStatus('jobs', id, status)
  const resolveDeletion = (id, status) => update(current => {
    const request = current.deletionRequests.find(item => item.id === id)
    if (!request) return current
    const candidate = current.candidates.find(item => item.id === request.candidateId)
    const isDeleted = status === 'Completed'
    return {
      ...current,
      deletionRequests: current.deletionRequests.map(item => item.id === id ? { ...item, status } : item),
      candidates: isDeleted ? current.candidates.filter(item => item.id !== request.candidateId) : current.candidates,
      talentPool: isDeleted ? current.talentPool.filter(item => item.candidateId !== request.candidateId) : current.talentPool,
      auditLogs: appendAudit(current.auditLogs, `Candidate deletion request ${status.toLowerCase()}`, user?.name || 'Admin', candidate?.name || request.candidateId),
    }
  })
  const removeTalentRecord = (candidateId) => update(current => {
    const candidate = current.candidates.find(item => item.id === candidateId)
    return { ...current, talentPool: current.talentPool.filter(item => item.candidateId !== candidateId), auditLogs: appendAudit(current.auditLogs, 'Talent pool record removed', user?.name || 'Admin', candidate?.name || candidateId) }
  })
  const patchSettings = (section, value) => update(current => ({ ...current, settings: { ...current.settings, [section]: value }, auditLogs: appendAudit(current.auditLogs, `System setting updated: ${section}`, user?.name || 'Admin', section) }))
  const portalStats = browserOnlyAdmin ? {
    totalCandidates: data.candidates.length, totalRecruiters: data.recruiters.length,
    totalCompanies: data.companies.length, totalJobs: data.jobs.length,
    activeJobs: data.jobs.filter(item => item.status === 'Active').length,
    totalApplications: data.applications.length, totalInterviews: data.interviews.length,
    selectedCandidates: data.applications.filter(item => item.status === 'Selected').length,
  } : stats
  return { ...data, stats: portalStats, loading, error, update, updateCandidateStatus, updateRecruiterStatus, updateCompanyStatus, updateJobStatus, resolveDeletion, removeTalentRecord, patchSettings }
}
