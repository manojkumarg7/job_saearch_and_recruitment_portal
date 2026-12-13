import mongoose from 'mongoose'
import Notification from '../models/Notification.js'

export async function createNotification({ userId, userRole, type, title, message, href = '' }) {
  return Notification.create({ userId, userRole, type, title, message, href })
}

export async function listNotifications(req, res, next) {
  try {
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30))
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId: req.user._id, userRole: req.user.role }).sort({ createdAt: -1 }).limit(limit),
      Notification.countDocuments({ userId: req.user._id, userRole: req.user.role, isRead: false }),
    ])
    return res.json({ notifications, unreadCount })
  } catch (error) { next(error) }
}

export async function markNotificationRead(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid notification ID.' })
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id, userRole: req.user.role }, { $set: { isRead: true } }, { new: true })
    if (!notification) return res.status(404).json({ message: 'Notification not found.' })
    return res.json({ notification })
  } catch (error) { next(error) }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    await Notification.updateMany({ userId: req.user._id, userRole: req.user.role, isRead: false }, { $set: { isRead: true } })
    return res.json({ message: 'Notifications marked as read.' })
  } catch (error) { next(error) }
}
