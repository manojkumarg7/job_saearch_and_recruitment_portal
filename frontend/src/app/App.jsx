import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Check, CircleAlert } from 'lucide-react'
import { useAuth } from '../features/auth/hooks/useAuth'
import { hasPendingApiRequests } from '../services/apiClient'
import { useDelayedLoading } from '../hooks/useDelayedLoading'
import AppRoutes from './AppRoutes'
import '../assets/styles/App.css'

function ApiLoadingIndicator() {
  const [pending, setPending] = useState(() => hasPendingApiRequests())
  const loading = useDelayedLoading(pending)
  useEffect(() => {
    const handleLoading = event => setPending(Boolean(event.detail?.active))
    window.addEventListener('artizent:api-loading', handleLoading)
    queueMicrotask(() => setPending(hasPendingApiRequests()))
    return () => window.removeEventListener('artizent:api-loading', handleLoading)
  }, [])
  return loading ? <div className="global-loading-indicator" role="status" aria-live="polite"><span className="global-loading-spinner" /> Loading…</div> : null
}

export default function App() {
  const { user, loading, sessionError, retrySession, signIn, signOut } = useAuth()
  const [toast, setToast] = useState(null)
  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 2800)
  }, [])
  return <BrowserRouter><ApiLoadingIndicator /><AppRoutes user={user} authLoading={loading} authError={sessionError} retrySession={retrySession} signIn={signIn} signOut={signOut} notify={notify} />{toast && <div className={`toast ${toast.type}`} role='status'>{toast.type === 'error' ? <CircleAlert size={16} /> : <Check size={16} />}<span>{toast.message}</span></div>}</BrowserRouter>
}
