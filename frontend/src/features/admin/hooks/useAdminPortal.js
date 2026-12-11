import { useCallback, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { appendAudit, readAdminPortal, writeAdminPortal } from '../services/adminPortalStore'

export function useAdminPortal() {
  const { user } = useAuth()
  const [data, setData] = useState(() => readAdminPortal(user))
  const update = useCallback(change => {
    setData(current => {
      const next = typeof change === 'function' ? change(current) : { ...current, ...change }
      writeAdminPortal(user, next)
      return next
    })
  }, [user])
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
  return { ...data, update, updateCandidateStatus, updateRecruiterStatus, updateCompanyStatus, updateJobStatus, resolveDeletion, removeTalentRecord, patchSettings }
}
