import apiClient, { cachedGet } from '../../../services/apiClient'
export const candidateService = {
  getProfile: () => cachedGet('/candidate/me').then(({ data }) => data),
  updateProfile: (profile) => apiClient.patch('/candidate/me', profile).then(({ data }) => data),
  dashboard: () => cachedGet('/candidate/dashboard').then(({ data }) => data),
  engagement: () => cachedGet('/candidate/engagement').then(({ data }) => data),
  likeJob: (id) => apiClient.put(`/candidate/jobs/${id}/like`).then(({ data }) => data),
  unlikeJob: (id) => apiClient.delete(`/candidate/jobs/${id}/like`).then(({ data }) => data),
  saveJob: (id) => apiClient.put(`/candidate/jobs/${id}/save`).then(({ data }) => data),
  unsaveJob: (id) => apiClient.delete(`/candidate/jobs/${id}/save`).then(({ data }) => data),
}
