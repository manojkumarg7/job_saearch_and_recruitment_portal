import mongoose from 'mongoose'

const interviewSchema = new mongoose.Schema({
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true, index: true },
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', required: true, index: true },
  interviewType: { type: String, enum: ['technical', 'hr', 'managerial', 'other'], required: true },
  scheduledDate: { type: Date, required: true, index: true },
  scheduledTime: { type: String, trim: true, default: '' },
  meetingLink: { type: String, trim: true, default: '' },
  interviewerName: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled', index: true },
}, { timestamps: true, versionKey: false })
interviewSchema.index({ createdAt: -1 })

export default mongoose.models.Interview || mongoose.model('Interview', interviewSchema)
