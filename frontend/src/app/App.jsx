import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { Check, CircleAlert } from 'lucide-react'
import { useAuth } from '../features/auth/hooks/useAuth'
import { hasPendingApiRequests } from '../services/apiClient'
import AppRoutes from './AppRoutes'
import '../assets/styles/App.css'

function ApiLoadingIndicator() {
  const [loading, setLoading] = useState(() => hasPendingApiRequests())
  useEffect(() => {
    const handleLoading = event => setLoading(Boolean(event.detail?.active))
    window.addEventListener('artizent:api-loading', handleLoading)
    setLoading(hasPendingApiRequests())
    return () => window.removeEventListener('artizent:api-loading', handleLoading)
  }, [])
  return loading ? <div className="global-loading-indicator" role="status" aria-live="polite"><span className="global-loading-spinner" /> Loading…</div> : null
}

export default function App() {
  const { user, loading, signIn, signOut } = useAuth()
  const [toast, setToast] = useState(null)
  const notify = (message, type = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 2800)
  }
  return <BrowserRouter><ApiLoadingIndicator /><AppRoutes user={user} authLoading={loading} signIn={signIn} signOut={signOut} notify={notify} />{toast && <div className={`toast ${toast.type}`} role='status'>{toast.type === 'error' ? <CircleAlert size={16} /> : <Check size={16} />}<span>{toast.message}</span></div>}</BrowserRouter>
}
