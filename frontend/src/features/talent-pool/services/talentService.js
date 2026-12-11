import apiClient from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const talentService = {
  search: (params) => apiClient.get(endpoints.talent, { params }).then(({ data }) => data),
  getProfile: (id) => apiClient.get(`${endpoints.talent}/${id}`).then(({ data }) => data),
}
