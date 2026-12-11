import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const candidateService = {
  getProfile: () => apiClient.get(`${endpoints.candidates}/me`).then(({ data }) => data),
  updateProfile: (profile) => apiClient.patch(`${endpoints.candidates}/me`, profile).then(({ data }) => data),
  uploadResume: (file) => {
    const body = new FormData()
    body.append('resume', file)
    return apiClient.post(`${endpoints.candidates}/me/resume`, body, { headers: { 'Content-Type': 'multipart/form-data' } }).then(({ data }) => data)
  },
}
