import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { AUTH_SESSION_KEY, authService, demoAuthService, isDemoAuthEnabled } from '../../features/auth/services/authService'

const roleNames = { candidate: 'Candidate', recruiter: 'Recruiter', admin: 'Admin' }
const readDemoSession = () => {
  try {
    const session = JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY) || 'null')
    return session?.name && session?.email && roleNames[String(session?.role).toLowerCase()] ? {
      name: session.name,
      email: session.email,
      role: roleNames[String(session.role).toLowerCase()],
    } : null
  } catch {
    sessionStorage.removeItem(AUTH_SESSION_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => isDemoAuthEnabled ? readDemoSession() : null)
  const [loading, setLoading] = useState(!isDemoAuthEnabled)

  const signIn = useCallback((account) => {
    const role = roleNames[String(account.role).toLowerCase()] || account.role
    const next = { name: account.name || account.fullName || account.email, email: account.email, role }
    if (isDemoAuthEnabled) sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(next))
    setUser({ ...next, id: account.id || account._id, phone: account.phone || '' })
  }, [])

  const signOut = useCallback(async () => {
    if (isDemoAuthEnabled) await demoAuthService.logout()
    else {
      try { await authService.logout() } catch { /* clear local UI state even when the server is unreachable */ }
      sessionStorage.removeItem(AUTH_SESSION_KEY)
    }
    setUser(null)
  }, [])

  useEffect(() => {
    if (isDemoAuthEnabled) return undefined
    let active = true
    const restoreSession = async () => {
      try {
        const result = await authService.getCurrentUser()
        if (active && result?.user) signIn(result.user)
      } catch {
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    const handleUnauthorized = () => { setUser(null); setLoading(false) }
    window.addEventListener('artizent:unauthorized', handleUnauthorized)
    restoreSession()
    return () => { active = false; window.removeEventListener('artizent:unauthorized', handleUnauthorized) }
  }, [signIn])

  const value = useMemo(() => ({ user, loading, signIn, signOut, isAuthenticated: Boolean(user), role: user?.role || null }), [user, loading, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
