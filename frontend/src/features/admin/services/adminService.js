import apiClient, { cachedGet } from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const adminService = {
  dashboard: (params) => cachedGet('/admin/dashboard', { params }).then(({ data }) => data),
  overview: (params) => cachedGet('/admin/overview', { params }).then(({ data }) => data),
  getUsers: (params) => cachedGet(endpoints.users, { params }).then(({ data }) => data),
  updateUserStatus: (id, status) => apiClient.patch(`${endpoints.users}/${id}/status`, { status }).then(({ data }) => data),
  getRecruiters: (params) => cachedGet(endpoints.recruiters, { params }).then(({ data }) => data),
  updateEntityStatus: (type, id, status) => apiClient.patch(`/admin/entities/${type}/${encodeURIComponent(id)}/status`, { status }).then(({ data }) => data),
  updateRecruiterStatus: (id, status) => apiClient.patch(`${endpoints.recruiters}/${id}/status`, { status }).then(({ data }) => data),
}
