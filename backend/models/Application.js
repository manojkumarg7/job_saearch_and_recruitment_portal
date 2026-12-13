import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', required: true },
  resume: { type: String, default: '' },
  coverLetter: { type: String, trim: true, maxlength: 5000, default: '' },
  status: { type: String, enum: ['applied', 'under_review', 'shortlisted', 'interview_scheduled', 'selected', 'rejected'], default: 'applied', index: true },
  recruiterNotes: { type: String, maxlength: 5000, default: '' },
  rejectionReason: { type: String, maxlength: 2000, default: '' },
  appliedAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true, versionKey: false })

applicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true })
applicationSchema.index({ recruiterId: 1, status: 1, appliedAt: -1 })
applicationSchema.index({ status: 1, updatedAt: -1 })

export default mongoose.models.Application || mongoose.model('Application', applicationSchema)
