import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
  if (!isDemoAuthEnabled) return null
  try {
    const session = JSON.parse(sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY) || 'null')
    return session?.authType === 'local-admin' && session.role === 'Admin' ? session : null
  } catch {
    sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const authVersion = useRef(0)
  const checkingUnauthorized = useRef(false)
  const [user, setUser] = useState(() => readLocalAdminSession() || (isDemoAuthEnabled ? readDemoSession() : null))
  const [loading, setLoading] = useState(() => !readLocalAdminSession() && !isDemoAuthEnabled)

  const signIn = useCallback((account) => {
    authVersion.current += 1
    const role = roleNames[String(account.role).toLowerCase()] || account.role
    const next = { name: account.name || account.fullName || account.email, email: account.email, role, candidateProfile: account.candidateProfile, recruiterProfile: account.recruiterProfile, ...(account.authType ? { authType: account.authType } : {}) }
    if (account.authType === 'local-admin') sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, JSON.stringify(next))
    else if (isDemoAuthEnabled) sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(next))
    setUser({ ...next, id: account.id || account._id, phone: account.phone || '' })
  }, [])

  const signOut = useCallback(async () => {
    authVersion.current += 1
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
    const restoreVersion = authVersion.current
    const restoreSession = async () => {
      try {
        const result = await authService.getCurrentUser()
        const localAdmin = readLocalAdminSession()
        if (active && authVersion.current === restoreVersion && localAdmin) { setUser(localAdmin); return }
        if (active && authVersion.current === restoreVersion && result?.user) signIn(result.user)
      } catch {
        if (active && authVersion.current === restoreVersion && !readLocalAdminSession()) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    const handleUnauthorized = async () => {
      // Browser-only Admin sessions deliberately don't have backend cookies.
      const localAdmin = readLocalAdminSession()
      if (localAdmin) { setUser(localAdmin); return }
      if (checkingUnauthorized.current) return
      checkingUnauthorized.current = true
      const checkVersion = authVersion.current
      try {
        const result = await authService.getCurrentUser()
        if (active && authVersion.current === checkVersion && result?.user) signIn(result.user)
      } catch (error) {
        // Only an explicit expired/invalid session should sign the user out.
        // A Render cold start, network error, or unrelated endpoint 401 should
        // not send a still authenticated user back to the login form.
        if (active && authVersion.current === checkVersion && error.response?.status === 401) setUser(null)
      } finally {
        checkingUnauthorized.current = false
        if (active) setLoading(false)
      }
    }
    window.addEventListener('artizent:unauthorized', handleUnauthorized)
    restoreSession()
    return () => { active = false; window.removeEventListener('artizent:unauthorized', handleUnauthorized) }
  }, [signIn])

  const value = useMemo(() => ({ user, loading, signIn, signOut, isAuthenticated: Boolean(user), role: user?.role || null }), [user, loading, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
