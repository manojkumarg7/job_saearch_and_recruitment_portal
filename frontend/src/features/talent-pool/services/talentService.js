import { cachedGet } from '../../../services/apiClient'
import { endpoints } from '../../../services/endpoints'

export const talentService = {
  search: (params) => cachedGet(endpoints.talent, { params }).then(({ data }) => data),
  getProfile: (id) => cachedGet(`${endpoints.talent}/${id}`).then(({ data }) => data),
}
