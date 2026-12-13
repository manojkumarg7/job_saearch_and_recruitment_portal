import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'
import { AUTH_SESSION_KEY, LOCAL_ADMIN_SESSION_KEY, authService, demoAuthService, isDemoAuthEnabled } from '../../features/auth/services/authService'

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
const readLocalAdminSession = () => {
  try {
    const session = JSON.parse(sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY) || 'null')
    return session?.authType === 'local-admin' && session.role === 'Admin' ? session : null
  } catch {
    sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readLocalAdminSession() || (isDemoAuthEnabled ? readDemoSession() : null))
  const [loading, setLoading] = useState(() => !readLocalAdminSession() && !isDemoAuthEnabled)

  const signIn = useCallback((account) => {
    const role = roleNames[String(account.role).toLowerCase()] || account.role
    const next = { name: account.name || account.fullName || account.email, email: account.email, role, candidateProfile: account.candidateProfile, recruiterProfile: account.recruiterProfile, ...(account.authType ? { authType: account.authType } : {}) }
    if (account.authType === 'local-admin') sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, JSON.stringify(next))
    else if (isDemoAuthEnabled) sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(next))
    setUser({ ...next, id: account.id || account._id, phone: account.phone || '' })
  }, [])

  const signOut = useCallback(async () => {
    if (user?.authType === 'local-admin') {
      sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY)
    } else if (isDemoAuthEnabled) await demoAuthService.logout()
    else {
      try { await authService.logout() } catch { /* clear local UI state even when the server is unreachable */ }
      sessionStorage.removeItem(AUTH_SESSION_KEY)
    }
    setUser(null)
  }, [user])

  useEffect(() => {
    if (isDemoAuthEnabled || readLocalAdminSession()) return undefined
    let active = true
    const restoreSession = async () => {
      try {
        const result = await authService.getCurrentUser()
        const localAdmin = readLocalAdminSession()
        if (active && localAdmin) { setUser(localAdmin); return }
        if (active && result?.user) signIn(result.user)
      } catch {
        if (active && !readLocalAdminSession()) setUser(null)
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
