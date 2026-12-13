import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Check, ChevronRight } from 'lucide-react'
import { notificationService, mapNotification } from '../../features/notifications/services/notificationService'
import { isDemoAuthEnabled } from '../../features/auth/services/authService'

export function NotificationBell({ className = '', href = '/candidate/notifications' }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loadFailed, setLoadFailed] = useState(false)
  const [actionFailed, setActionFailed] = useState(false)
  useEffect(() => {
    if (isDemoAuthEnabled) return undefined
    let active = true
    notificationService.list({ limit: 6 }).then((result) => {
      if (!active) return
      setItems((result.notifications || []).map(mapNotification))
      setUnreadCount(result.unreadCount || 0)
    }).catch(() => { if (active) setLoadFailed(true) })
    return () => { active = false }
  }, [])
  const markRead = async (item) => {
    if (!item.read && !isDemoAuthEnabled) {
      try { await notificationService.markRead(item.id); setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, read: true } : entry)); setUnreadCount((count) => Math.max(0, count - 1)) } catch { setActionFailed(true) }
    }
    setOpen(false)
    navigate(item.href || href)
  }
  const markAll = async () => {
    try {
      if (!isDemoAuthEnabled) await notificationService.markAllRead()
      setItems((current) => current.map((item) => ({ ...item, read: true })))
      setUnreadCount(0)
      setActionFailed(false)
    } catch { setActionFailed(true) }
  }
  return <div className={`notification-menu ${className}`.trim()}>
    <button className="candidate-bell" type="button" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} aria-expanded={open} onClick={() => setOpen((value) => !value)}><Bell size={18} />{unreadCount > 0 && <i className="notification-unread-count">{unreadCount > 99 ? '99+' : unreadCount}</i>}</button>
    {open && <>
      <button className="notification-menu-scrim" onClick={() => setOpen(false)} aria-label="Close notifications" />
      <section className="notification-dropdown" aria-label="Recent notifications">
        <div className="notification-dropdown-head"><div><b>Notifications</b><small>{unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}</small></div>{unreadCount > 0 && <button type="button" onClick={markAll}><Check size={13} /> Mark all read</button>}</div>
        {actionFailed && <p className="notification-dropdown-empty" role="status">Could not update notifications. Please try again.</p>}
        {items.length ? items.map((item) => <button className={`notification-dropdown-item ${item.read ? '' : 'unread'}`} key={item.id} type="button" onClick={() => markRead(item)}><span><b>{item.title}</b><small>{item.body}</small><time>{item.time}</time></span>{!item.read && <i />}</button>) : <p className="notification-dropdown-empty" role="status">{loadFailed ? 'Notifications are unavailable right now.' : 'New application and interview updates will appear here.'}</p>}
        <button className="notification-dropdown-footer" type="button" onClick={() => { setOpen(false); navigate(href) }}>View all notifications <ChevronRight size={14} /></button>
      </section>
    </>}
  </div>
}
