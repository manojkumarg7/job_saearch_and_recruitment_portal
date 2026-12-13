import apiClient, { cachedGet } from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const applicationService = {
  listMine: () => cachedGet(`${endpoints.applications}/my`).then(({ data }) => data),
  listRecruiter: (params) => cachedGet(`${endpoints.applications}/recruiter`, { params }).then(({ data }) => data),
  apply: (jobId, details = {}) => apiClient.post(endpoints.applications, { jobId, ...details }).then(({ data }) => data),
  updateStatus: (id, status, details = {}) => apiClient.patch(`${endpoints.applications}/${id}/status`, { status, ...details }).then(({ data }) => data),
}
