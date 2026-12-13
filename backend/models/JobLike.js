import mongoose from 'mongoose'

const jobLikeSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true },
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
}, { timestamps: { createdAt: true, updatedAt: false }, versionKey: false })

jobLikeSchema.index({ candidateId: 1, jobId: 1 }, { unique: true })
jobLikeSchema.index({ jobId: 1, createdAt: -1 })

export default mongoose.models.JobLike || mongoose.model('JobLike', jobLikeSchema)
