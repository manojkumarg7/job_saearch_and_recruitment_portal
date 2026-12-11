import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const applicationService = {
  listMine: () => apiClient.get(`${endpoints.applications}/me`).then(({ data }) => data),
  apply: (jobId, details) => apiClient.post(`${endpoints.jobs}/${jobId}/applications`, details).then(({ data }) => data),
  updateStatus: (id, status) => apiClient.patch(`${endpoints.applications}/${id}/status`, { status }).then(({ data }) => data),
}
