import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const interviewService = {
  list: (params) => apiClient.get(endpoints.interviews, { params }).then(({ data }) => data),
  schedule: (interview) => apiClient.post(endpoints.interviews, interview).then(({ data }) => data),
  submitFeedback: (id, feedback) => apiClient.patch(`${endpoints.interviews}/${id}/feedback`, feedback).then(({ data }) => data),
}
