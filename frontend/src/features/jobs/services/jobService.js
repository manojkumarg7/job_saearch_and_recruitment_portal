import apiClient, { cachedGet } from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const jobService = {
  list: (params) => cachedGet(endpoints.jobs, { params }).then(({ data }) => data),
  get: (id) => cachedGet(`${endpoints.jobs}/${id}`).then(({ data }) => data),
  create: (job) => apiClient.post(endpoints.jobs, job).then(({ data }) => data),
  update: (id, job) => apiClient.put(`${endpoints.jobs}/${id}`, job).then(({ data }) => data),
  remove: (id) => apiClient.delete(`${endpoints.jobs}/${id}`).then(({ data }) => data),
  publish: (id) => apiClient.patch(`${endpoints.jobs}/${id}/publish`).then(({ data }) => data),
}
