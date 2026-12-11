import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

// The current Express app has no auth routes. These functions are ready for the
// agreed API contract and intentionally surface server errors to the caller.
export const authService = {
  login: (credentials) => apiClient.post(endpoints.auth.login, credentials).then(({ data }) => data),
  register: (details) => apiClient.post(endpoints.auth.register, details).then(({ data }) => data),
  logout: () => apiClient.post(endpoints.auth.logout).then(({ data }) => data),
  getCurrentUser: () => apiClient.get(endpoints.auth.currentUser).then(({ data }) => data),
}
