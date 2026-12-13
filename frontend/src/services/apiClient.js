import axios from 'axios'

const configuredApiUrl = String(import.meta.env.VITE_API_URL || 'https://job-saearch-and-recruitment-portal.onrender.com').trim().replace(/\/+$/, '')
const apiBaseUrl = /\/api$/i.test(configuredApiUrl) ? configuredApiUrl : `${configuredApiUrl}/api`

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  // Render instances can take a while to wake after inactivity.
  timeout: 60000,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // /auth/me is also called during startup. Don't broadcast its 401: an old
    // startup check can finish after login and otherwise clear the new session.
    if (error.response?.status === 401 && !/\/auth\/(login|register|me)(\/|$)/.test(error.config?.url || '')) {
      window.dispatchEvent(new CustomEvent('artizent:unauthorized'))
    }
    if (!error.response) {
      error.userMessage = error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : 'Artizent could not reach the service. Check your connection and try again.'
    } else if (error.response.status === 503) {
      error.userMessage = error.response.data?.message || 'The account service is temporarily unavailable.'
    } else {
      error.userMessage = error.response.data?.message || 'The request could not be completed. Please try again.'
    }
    return Promise.reject(error)
  },
)

export default apiClient
