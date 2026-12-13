import apiClient, { cachedGet } from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const recruiterService = {
  getCompanyProfile: () => cachedGet('/recruiter/company-profile').then(({ data }) => data),
  updateCompanyProfile: (company) => apiClient.put('/recruiter/company-profile', company).then(({ data }) => data),
  getCandidates: (params) => cachedGet('/recruiter/candidates', { params }).then(({ data }) => data),
  getShortlist: () => cachedGet('/recruiter/shortlist').then(({ data }) => data),
  shortlistCandidate: (candidateId) => apiClient.post(`/recruiter/shortlist/${candidateId}`).then(({ data }) => data),
  removeShortlistedCandidate: (candidateId) => apiClient.delete(`/recruiter/shortlist/${candidateId}`).then(({ data }) => data),
  getCandidate: (id) => cachedGet(`/recruiter/candidates/${id}`).then(({ data }) => data),
  updateApplicationStatus: (id, status, details = {}) => apiClient.patch(`${endpoints.applications}/${id}/status`, { status, ...details }).then(({ data }) => data),
  getJobs: (params) => cachedGet('/jobs/recruiter/my-jobs', { params }).then(({ data }) => data),
  getJobLikes: (jobId) => cachedGet(`/recruiter/jobs/${jobId}/likes`).then(({ data }) => data),
  dashboard: () => cachedGet('/recruiter/dashboard').then(({ data }) => data),
  listApplications: (params) => cachedGet(`${endpoints.applications}/recruiter`, { params }).then(({ data }) => data),
}
