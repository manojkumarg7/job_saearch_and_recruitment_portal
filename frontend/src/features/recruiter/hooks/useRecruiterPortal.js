import { useCallback, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { readRecruiterPortal, writeRecruiterPortal } from '../services/recruiterPortalStore'

export function useRecruiterPortal() {
  const { user } = useAuth()
  const [data, setData] = useState(() => readRecruiterPortal(user))
  const update = useCallback(change => {
    setData(current => {
      const next = typeof change === 'function' ? change(current) : { ...current, ...change }
      writeRecruiterPortal(user, next)
      return next
    })
  }, [user])
  const saveJob = (job) => update(current => {
    const exists = current.jobs.some(item => item.id === job.id)
    return { ...current, jobs: exists ? current.jobs.map(item => item.id === job.id ? { ...item, ...job } : item) : [{ ...job, id: job.id || `rjob-${Date.now()}`, applications: 0 }, ...current.jobs] }
  })
  const updateApplication = (applicationId, changes) => update(current => ({ ...current, applications: current.applications.map(item => item.id === applicationId ? { ...item, ...changes } : item) }))
  const toggleShortlist = (candidateId) => update(current => ({ ...current, shortlist: current.shortlist.includes(candidateId) ? current.shortlist.filter(id => id !== candidateId) : [...current.shortlist, candidateId] }))
  const addToTalentPool = (candidateId) => update(current => {
    const candidate = current.candidates.find(item => item.id === candidateId)
    if (!candidate?.consent || current.talentPool.some(item => item.candidateId === candidateId)) return current
    return { ...current, talentPool: [...current.talentPool, { candidateId, consent: true, savedAt: new Date().toLocaleDateString(), retentionUntil: new Date(Date.now() + 365 * 86400000).toLocaleDateString(), feedback: '' }] }
  })
  const removeFromTalentPool = (candidateId) => update(current => ({ ...current, talentPool: current.talentPool.filter(item => item.candidateId !== candidateId) }))
  return { ...data, update, saveJob, updateApplication, toggleShortlist, addToTalentPool, removeFromTalentPool }
}
