import { useMemo, useState } from 'react'
import { AuthContext } from '../../context/AuthContext'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('artizent.user')) } catch { return null }
  })
  const signIn = (name, role, email = '') => {
    const next = { name, role, email }
    localStorage.setItem('artizent.user', JSON.stringify(next))
    setUser(next)
  }
  const signOut = () => {
    localStorage.removeItem('artizent.user')
    setUser(null)
  }
  const value = useMemo(() => ({ user, signIn, signOut, isAuthenticated: Boolean(user), role: user?.role || null }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

