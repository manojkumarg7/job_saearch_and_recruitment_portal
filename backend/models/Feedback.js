import mongoose from 'mongoose'

const feedbackSchema = new mongoose.Schema({
  interviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true, index: true },
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
  interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', required: true },
  technicalRating: { type: Number, min: 1, max: 5 },
  communicationRating: { type: Number, min: 1, max: 5 },
  overallRating: { type: Number, min: 1, max: 5 },
  comments: { type: String, trim: true, maxlength: 5000, default: '' },
  recommendation: { type: String, enum: ['select', 'reject', 'next_round'], required: true },
}, { timestamps: true, versionKey: false })

feedbackSchema.index({ interviewId: 1, interviewerId: 1 }, { unique: true })

export default mongoose.models.Feedback || mongoose.model('Feedback', feedbackSchema)
