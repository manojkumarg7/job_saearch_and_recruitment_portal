import { useCallback, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { readCandidatePortal, writeCandidatePortal } from '../services/candidatePortalStore'

export function useCandidatePortal() {
  const { user } = useAuth()
  const [state, setState] = useState(() => readCandidatePortal(user))
  const update = useCallback((change) => {
    setState(current => {
      const next = typeof change === 'function' ? change(current) : { ...current, ...change }
      writeCandidatePortal(user, next)
      return next
    })
  }, [user])
  const toggleSaved = (id) => update(current => ({ ...current, savedJobIds: current.savedJobIds.includes(String(id)) ? current.savedJobIds.filter(savedId => savedId !== String(id)) : [...current.savedJobIds, String(id)] }))
  const applyToJob = (job) => update(current => current.applications.some(application => application.jobId === String(job.id)) ? current : ({ ...current, applications: [{ id: `application-${Date.now()}`, jobId: String(job.id), role: job.title, company: job.company, status: 'Applied', date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) }, ...current.applications] }))
  return { ...state, update, toggleSaved, applyToJob }
}
