import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !/\/auth\/(login|register)(\/|$)/.test(error.config?.url || '')) {
      window.dispatchEvent(new CustomEvent('artizent:unauthorized'))
    }
    if (!error.response) {
      error.userMessage = error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : 'Artizent could not reach the backend. Check that the API server is running and try again.'
    } else if (error.response.status === 503) {
      error.userMessage = error.response.data?.message || 'The account service is temporarily unavailable.'
    } else {
      error.userMessage = error.response.data?.message || 'The request could not be completed. Please try again.'
    }
    return Promise.reject(error)
  },
)

export default apiClient
