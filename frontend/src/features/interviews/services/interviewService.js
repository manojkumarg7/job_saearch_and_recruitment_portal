import apiClient, { cachedGet } from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const interviewService = {
  list: (params) => cachedGet(endpoints.interviews, { params }).then(({ data }) => data),
  schedule: (interview) => apiClient.post(endpoints.interviews, interview).then(({ data }) => data),
  update: (id, interview) => apiClient.put(`${endpoints.interviews}/${id}`, interview).then(({ data }) => data),
  submitFeedback: (id, feedback) => apiClient.post(`${endpoints.interviews}/${id}/feedback`, feedback).then(({ data }) => data),
}
