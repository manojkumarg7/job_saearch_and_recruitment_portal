import apiClient from '../../../services/apiClient'
export const candidateService = {
  getProfile: () => apiClient.get('/candidate/me').then(({ data }) => data),
  updateProfile: (profile) => apiClient.patch('/candidate/me', profile).then(({ data }) => data),
  dashboard: () => apiClient.get('/candidate/dashboard').then(({ data }) => data),
  engagement: () => apiClient.get('/candidate/engagement').then(({ data }) => data),
  likeJob: (id) => apiClient.put(`/candidate/jobs/${id}/like`).then(({ data }) => data),
  unlikeJob: (id) => apiClient.delete(`/candidate/jobs/${id}/like`).then(({ data }) => data),
  saveJob: (id) => apiClient.put(`/candidate/jobs/${id}/save`).then(({ data }) => data),
  unsaveJob: (id) => apiClient.delete(`/candidate/jobs/${id}/save`).then(({ data }) => data),
}
