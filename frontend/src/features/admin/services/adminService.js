import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const adminService = {
  dashboard: () => apiClient.get('/admin/dashboard').then(({ data }) => data),
  overview: () => apiClient.get('/admin/overview').then(({ data }) => data),
  getUsers: (params) => apiClient.get(endpoints.users, { params }).then(({ data }) => data),
  updateUserStatus: (id, status) => apiClient.patch(`${endpoints.users}/${id}/status`, { status }).then(({ data }) => data),
  getRecruiters: (params) => apiClient.get(endpoints.recruiters, { params }).then(({ data }) => data),
  updateRecruiterStatus: (id, status) => apiClient.patch(`${endpoints.recruiters}/${id}/status`, { status }).then(({ data }) => data),
}
