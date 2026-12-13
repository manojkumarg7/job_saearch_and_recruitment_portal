import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { appendAudit, readAdminPortal, writeAdminPortal } from '../services/adminPortalStore'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { adminService } from '../services/adminService'
import { useDelayedLoading } from '../../../hooks/useDelayedLoading'

export function useAdminPortal(scope = 'all', options = {}) {
  const { user } = useAuth()
  const browserOnlyAdmin = isDemoAuthEnabled
  const [data, setData] = useState(() => browserOnlyAdmin ? readAdminPortal(user) : { ...readAdminPortal(null), candidates: [], recruiters: [], companies: [], jobs: [], applications: [], interviews: [], talentPool: [], deletionRequests: [], auditLogs: [] })
  const [stats, setStats] = useState(null)
  const needsBackendData = !['settings', 'talentPool'].includes(scope)
  const [loading, setLoading] = useState(!browserOnlyAdmin && needsBackendData)
  const showLoading = useDelayedLoading(loading)
  const [error, setError] = useState('')
  useEffect(() => {
    if (browserOnlyAdmin || !needsBackendData) return undefined
    let active = true
    let request
    if (scope === 'dashboard') request = adminService.dashboard({ days: options.days || 30 }).then((dashboard) => {
        if (!active) return
        setError('')
        setStats(dashboard.stats)
        const formatDate = (value, options = { year: 'numeric', month: 'short', day: 'numeric' }) => value ? new Date(value).toLocaleDateString(undefined, options) : '—'
        setData(current => ({ ...current, recruiters: (dashboard.approvals || []).map(item => ({ ...item, joined: '' })), auditLogs: (dashboard.auditLogs || []).map(item => ({ ...item, time: formatDate(item.time, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) })), trends: dashboard.trends || {}, statusCounts: dashboard.statusCounts || {} }))
      })
    else if (scope === 'reports') request = Promise.all([adminService.dashboard({ days: options.days || 30 }), adminService.overview({ scope: 'companies' }), adminService.overview({ scope: 'jobs' })]).then(([dashboard, companies, jobs]) => {
      if (!active) return
      setError('')
      setStats(dashboard.stats)
      setData(current => ({ ...current, companies: companies.companies || [], jobs: jobs.jobs || [], trends: dashboard.trends || {}, statusCounts: dashboard.statusCounts || {} }))
    })
    else if (scope !== 'all') request = adminService.overview({ scope }).then((overview) => {
      if (!active) return
      setError('')
      if (scope === 'candidates') setData(current => ({ ...current, candidates: (overview.candidates || []).map(item => ({ ...item, joined: item.joined ? new Date(item.joined).toLocaleDateString() : '—' })) }))
      if (scope === 'recruiters') setData(current => ({ ...current, recruiters: (overview.recruiters || []).map(item => ({ ...item, joined: item.joined ? new Date(item.joined).toLocaleDateString() : '—' })) }))
      if (scope === 'jobs') setData(current => ({ ...current, jobs: (overview.jobs || []).map(item => ({ ...item, postedAt: item.posted, posted: item.posted ? new Date(item.posted).toLocaleDateString() : '—', deadline: item.deadline ? new Date(item.deadline).toLocaleDateString() : '—' })) }))
      if (scope === 'applications') setData(current => ({ ...current, applications: (overview.applications || []).map(item => ({ ...item, appliedAt: item.date, date: item.date ? new Date(item.date).toLocaleDateString() : '—', updatedAt: item.updatedAt || item.date })), statusCounts: overview.statusCounts || {}, jobs: overview.jobs || [] }))
      if (scope === 'interviews') setData(current => ({ ...current, interviews: (overview.interviews || []).map(item => ({ ...item, createdAt: item.createdAt, date: item.date ? new Date(item.date).toLocaleString() : '—' })), statusCounts: overview.statusCounts || {} }))
      if (scope === 'companies') setData(current => ({ ...current, companies: overview.companies || [] }))
      if (scope === 'auditLogs') setData(current => ({ ...current, auditLogs: (overview.auditLogs || []).map(item => ({ ...item, time: item.time ? new Date(item.time).toLocaleString() : '—' })) }))
    })
    else request = Promise.all([adminService.dashboard(), adminService.overview({ scope: 'all' })]).then(([dashboard, overview]) => {
      if (!active) return
      setError('')
      setStats(dashboard.stats)
      const formatDate = (value, dateOptions = { year: 'numeric', month: 'short', day: 'numeric' }) => value ? new Date(value).toLocaleDateString(undefined, dateOptions) : '—'
      setData(current => ({ ...current, ...overview, candidates: (overview.candidates || []).map(item => ({ ...item, joined: formatDate(item.joined), createdAt: item.joined })), recruiters: (overview.recruiters || []).map(item => ({ ...item, joined: formatDate(item.joined), createdAt: item.joined })), jobs: (overview.jobs || []).map(item => ({ ...item, postedAt: item.posted, posted: formatDate(item.posted), deadline: formatDate(item.deadline), createdAt: item.posted })), applications: (overview.applications || []).map(item => ({ ...item, appliedAt: item.date, date: formatDate(item.date), updatedAt: item.updatedAt || item.date })), interviews: (overview.interviews || []).map(item => ({ ...item, createdAt: item.createdAt, date: formatDate(item.date, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) })), auditLogs: (overview.auditLogs || []).map(item => ({ ...item, time: formatDate(item.time, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) })) }))
    })
    queueMicrotask(() => { if (active) setLoading(true) })
    request.catch(requestError => { if (active) setError(requestError.userMessage || 'Could not load admin records. Check the backend connection and admin access.') }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [browserOnlyAdmin, needsBackendData, scope, options.days, user?.id, user?.email])
  const update = useCallback(change => {
    setData(current => {
      const next = typeof change === 'function' ? change(current) : { ...current, ...change }
      if (browserOnlyAdmin) writeAdminPortal(user, next)
      return next
    })
  }, [browserOnlyAdmin, user])
  const setStatus = async (collection, id, status) => {
    const record = data[collection].find(item => item.id === id)
    if (!record) return
    let auditLog
    if (!browserOnlyAdmin) {
      const entityType = collection === 'companies' ? 'companies' : collection
      const entityId = collection === 'companies' ? record.name : id
      const result = await adminService.updateEntityStatus(entityType, entityId, status)
      auditLog = result.auditLog
    }
    update(current => {
      const latest = current[collection].find(item => item.id === id)
      if (!latest) return current
      const entity = latest.name || latest.title || latest.company || latest.id
      const entityType = collection === 'companies' ? 'company' : collection.slice(0, -1)
      const auditLogs = auditLog ? [auditLog, ...current.auditLogs] : appendAudit(current.auditLogs, `${entityType} status changed to ${status}`, user?.name || 'Admin', entity)
      return { ...current, [collection]: current[collection].map(item => item.id === id ? { ...item, status } : item), auditLogs }
    })
  }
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
  return { ...data, stats: portalStats, loading: showLoading, error, update, updateCandidateStatus, updateRecruiterStatus, updateCompanyStatus, updateJobStatus, resolveDeletion, removeTalentRecord, patchSettings }
}
