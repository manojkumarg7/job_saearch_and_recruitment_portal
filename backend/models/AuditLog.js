import mongoose from 'mongoose'

const auditLogSchema = new mongoose.Schema({
  actorId: { type: String, required: true },
  actorName: { type: String, required: true, trim: true },
  action: { type: String, required: true, trim: true, maxlength: 160 },
  entityType: { type: String, required: true, enum: ['candidate', 'recruiter', 'company', 'job'] },
  entityId: { type: String, required: true },
  entityName: { type: String, trim: true, maxlength: 200, default: '' },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false })

auditLogSchema.index({ createdAt: -1 })

export default mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema)
