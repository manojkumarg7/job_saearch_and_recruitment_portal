import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const isDemoAuthEnabled = import.meta.env.VITE_DEMO_AUTH === 'true'
export const AUTH_SESSION_KEY = 'artizent.session'
export const LOCAL_ADMIN_SESSION_KEY = 'artizent.local-admin-session'
const ACCOUNTS_KEY = 'artizent.demo.accounts'
const adminEmail = (import.meta.env.VITE_DEMO_ADMIN_EMAIL || 'admin@gmail.com').trim().toLowerCase()
const adminPassword = import.meta.env.VITE_DEMO_ADMIN_PASSWORD || ''
const localAdminEmail = (import.meta.env.VITE_LOCAL_ADMIN_EMAIL || 'admin@gmail.com').trim().toLowerCase()
const localAdminPassword = import.meta.env.VITE_LOCAL_ADMIN_PASSWORD || '12345678'

const normalizeRole = (role) => String(role || '').trim().toLowerCase()
const displayRole = (role) => ({ candidate: 'Candidate', recruiter: 'Recruiter', admin: 'Admin' })[normalizeRole(role)]
const readAccounts = () => {
  try {
    return JSON.parse(sessionStorage.getItem(ACCOUNTS_KEY) || '[]')
  } catch {
    return []
  }
}
const makeSalt = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
const digestPassword = async (password, salt) => {
  if (!globalThis.crypto?.subtle) throw new Error('Secure password hashing requires a secure browser context. Open this app over HTTPS and try again.')
  const material = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const digest = await globalThis.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: Uint8Array.from(salt.match(/.{2}/g), (byte) => parseInt(byte, 16)), iterations: 150000, hash: 'SHA-256' }, material, 256)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export const demoAuthService = {
  async register(details) {
    const role = normalizeRole(details.role)
    if (!['candidate', 'recruiter'].includes(role)) throw new Error('Choose Candidate or HR Recruiter to create a public demo account.')
    const email = String(details.email || '').trim().toLowerCase()
    const accounts = readAccounts()
    if (email === adminEmail || accounts.some((account) => account.email === email)) {
      throw new Error('An account with this email already exists. Sign in instead.')
    }
    const salt = makeSalt()
    const passwordHash = await digestPassword(details.password, salt)
    const account = {
      id: `demo-${crypto.randomUUID()}`,
      name: String(details.name || '').trim(),
      email,
      phone: String(details.phone || '').trim(),
      role,
      salt,
      passwordHash,
    }
    sessionStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]))
    return { user: { id: account.id, name: account.name, email: account.email, phone: account.phone, role: displayRole(role) } }
  },

  async login(credentials) {
    const email = String(credentials.email || '').trim().toLowerCase()
    const selectedRole = normalizeRole(credentials.requestedRole)

    if (email === adminEmail) {
      if (selectedRole !== 'admin') throw new Error('This is an Admin account. Choose Admin Login.')
      if (credentials.password !== adminPassword) throw new Error('Incorrect email or password.')
      return { user: { name: 'Artizent Admin', email: adminEmail, role: 'Admin' } }
    }

    const account = readAccounts().find((entry) => entry.email === email)
    if (!account) throw new Error('No demo account was found for that email. Create an account first.')
    if (normalizeRole(account.role) !== selectedRole) {
      throw new Error(`This account is registered as ${displayRole(account.role)}. Choose the matching login option.`)
    }
    const submittedHash = await digestPassword(credentials.password || '', account.salt)
    if (submittedHash !== account.passwordHash) throw new Error('Incorrect email or password.')
    return { user: { id: account.id, name: account.name, email: account.email, phone: account.phone, role: displayRole(account.role) } }
  },

  async getCurrentUser() {
    try {
      const user = JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY) || 'null')
      return { user: user && ['Candidate', 'Recruiter', 'Admin'].includes(user.role) ? user : null }
    } catch {
      sessionStorage.removeItem(AUTH_SESSION_KEY)
      return { user: null }
    }
  },

  async logout() {
    sessionStorage.removeItem(AUTH_SESSION_KEY)
    return { message: 'Signed out.' }
  },
}

// Temporary browser-only administrator access; it never contacts the API or stores the password.
export const localAdminAuthService = {
  async login(credentials) {
    const email = String(credentials.email || '').trim().toLowerCase()
    if (normalizeRole(credentials.requestedRole) !== 'admin') throw new Error('Choose Admin Login to continue.')
    if (email !== localAdminEmail || credentials.password !== localAdminPassword) throw new Error('Incorrect admin email or password.')
    return { user: { name: 'Artizent Admin', email: localAdminEmail, role: 'Admin', authType: 'local-admin' } }
  },
  logout() {
    sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY)
    return Promise.resolve({ message: 'Signed out.' })
  },
}

// Backend authentication is the default; browser-only demo auth remains an explicit opt-in.
export const authService = {
  login: (credentials) => apiClient.post(endpoints.auth.login, credentials).then(({ data }) => data),
  register: (details) => {
    const role = String(details.role || '').trim().toLowerCase()
    const path = role === 'candidate' ? endpoints.auth.registerCandidate : role === 'recruiter' ? endpoints.auth.registerRecruiter : null
    if (!path) return Promise.reject(new Error('Choose Candidate or HR Recruiter to create an account.'))
    const payload = {
      fullName: details.fullName || details.name,
      email: details.email,
      password: details.password,
      phone: details.phone || '',
      ...(role === 'candidate' ? { candidateProfile: details.candidateProfile || {} } : { recruiterProfile: details.recruiterProfile || {} }),
    }
    return apiClient.post(path, payload).then(({ data }) => data)
  },
  logout: () => apiClient.post(endpoints.auth.logout).then(({ data }) => data),
  getCurrentUser: () => apiClient.get(endpoints.auth.currentUser).then(({ data }) => data),
}
