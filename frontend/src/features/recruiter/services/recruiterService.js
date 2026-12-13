import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const recruiterService = {
  getCompanyProfile: () => apiClient.get('/recruiter/company-profile').then(({ data }) => data),
  updateCompanyProfile: (company) => apiClient.put('/recruiter/company-profile', company).then(({ data }) => data),
  getCandidates: (params) => apiClient.get('/recruiter/candidates', { params }).then(({ data }) => data),
  getCandidate: (id) => apiClient.get(`${endpoints.candidates}/${id}`).then(({ data }) => data),
  updateApplicationStatus: (id, status, details = {}) => apiClient.patch(`${endpoints.applications}/${id}/status`, { status, ...details }).then(({ data }) => data),
  getJobs: (params) => apiClient.get('/jobs/recruiter/my-jobs', { params }).then(({ data }) => data),
  getJobLikes: (jobId) => apiClient.get(`/recruiter/jobs/${jobId}/likes`).then(({ data }) => data),
  dashboard: () => apiClient.get('/recruiter/dashboard').then(({ data }) => data),
  listApplications: (params) => apiClient.get(`${endpoints.applications}/recruiter`, { params }).then(({ data }) => data),
}
