import mongoose from 'mongoose'

const recruiterShortlistSchema = new mongoose.Schema({
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', required: true, index: true },
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Candidate', required: true, index: true },
}, { timestamps: true, versionKey: false })

recruiterShortlistSchema.index({ recruiterId: 1, candidateId: 1 }, { unique: true })

export default mongoose.models.RecruiterShortlist || mongoose.model('RecruiterShortlist', recruiterShortlistSchema)
