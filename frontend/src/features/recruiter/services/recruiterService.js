import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const recruiterService = {
  getCandidates: (params) => apiClient.get(endpoints.candidates, { params }).then(({ data }) => data),
  getCandidate: (id) => apiClient.get(`${endpoints.candidates}/${id}`).then(({ data }) => data),
  updateApplicationStatus: (id, status) => apiClient.patch(`${endpoints.applications}/${id}/status`, { status }).then(({ data }) => data),
  getJobs: (params) => apiClient.get(endpoints.jobs, { params }).then(({ data }) => data),
}
