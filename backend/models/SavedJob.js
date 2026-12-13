import mongoose from 'mongoose'

const savedJobSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false })

savedJobSchema.index({ candidateId: 1, jobId: 1 }, { unique: true })
savedJobSchema.index({ candidateId: 1, createdAt: -1 })

export default mongoose.models.SavedJob || mongoose.model('SavedJob', savedJobSchema)
