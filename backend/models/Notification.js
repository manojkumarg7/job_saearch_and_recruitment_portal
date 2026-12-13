import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  userRole: { type: String, enum: ['candidate', 'recruiter', 'admin'], required: true, index: true },
  type: { type: String, enum: ['application', 'status', 'interview', 'engagement', 'system'], default: 'system' },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  message: { type: String, required: true, trim: true, maxlength: 500 },
  href: { type: String, trim: true, default: '' },
  isRead: { type: Boolean, default: false, index: true },
}, { timestamps: true, versionKey: false })

notificationSchema.index({ userId: 1, userRole: 1, createdAt: -1 })

export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema)
