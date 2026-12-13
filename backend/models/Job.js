import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  companyName: { type: String, required: true, trim: true, maxlength: 160 },
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Recruiter', required: true, index: true },
  description: { type: String, required: true, trim: true },
  responsibilities: { type: [String], default: [] },
  requiredSkills: { type: [String], default: [] },
  qualifications: { type: [String], default: [] },
  minExperience: { type: Number, min: 0, default: 0 },
  maxExperience: { type: Number, min: 0, default: 0 },
  location: { type: String, required: true, trim: true, index: true },
  workMode: { type: String, enum: ['remote', 'hybrid', 'office'], default: 'office' },
  employmentType: { type: String, enum: ['full_time', 'part_time', 'contract', 'internship'], default: 'full_time' },
  minSalary: { type: Number, min: 0 },
  maxSalary: { type: Number, min: 0 },
  education: { type: String, trim: true, default: '' },
  industry: { type: String, trim: true, default: '' },
  department: { type: String, trim: true, default: '' },
  openings: { type: Number, min: 1, default: 1 },
  status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft', index: true },
  postedAt: { type: Date },
  applicationDeadline: { type: Date },
}, { timestamps: true, versionKey: false })

jobSchema.index({ status: 1, postedAt: -1 })
jobSchema.index({ status: 1, location: 1, employmentType: 1 })
jobSchema.index({ title: 'text', companyName: 'text', description: 'text', requiredSkills: 'text' })

export default mongoose.models.Job || mongoose.model('Job', jobSchema)
