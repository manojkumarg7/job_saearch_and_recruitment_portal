import apiClient, { cachedGet } from '../../../services/apiClient'

let requestCache = null
let cacheAt = 0
export const notificationService = {
  list: (params) => {
    if (!params && requestCache && Date.now() - cacheAt < 5000) return requestCache
    const request = cachedGet('/notifications', { params }).then(({ data }) => data)
    if (!params) { requestCache = request; cacheAt = Date.now() }
    return request
  },
  markRead: (id) => apiClient.patch(`/notifications/${id}/read`).then(({ data }) => { requestCache = null; return data }),
  markAllRead: () => apiClient.patch('/notifications/read-all').then(({ data }) => { requestCache = null; return data }),
}

export const mapNotification = (item = {}) => ({
  id: String(item._id || item.id), title: item.title || 'Update', body: item.message || item.body || '',
  time: new Date(item.createdAt || Date.now()).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }),
  read: Boolean(item.isRead ?? item.read), href: item.href || '', type: item.type || 'system',
})
