import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const candidateProfileSchema = new mongoose.Schema({
  skills: { type: [String], default: [] },
  experience: { type: Number, min: 0, default: 0 },
  currentCompany: { type: String, trim: true, default: '' },
  previousCompany: { type: String, trim: true, default: '' },
  currentDesignation: { type: String, trim: true, default: '' },
  industry: { type: String, trim: true, default: '' },
  employmentType: { type: String, trim: true, default: '' },
  headline: { type: String, trim: true, maxlength: 180, default: '' },
  about: { type: String, trim: true, maxlength: 5000, default: '' },
  expectedSalary: { type: String, trim: true, default: '' },
  currentCTC: { type: Number, min: 0 },
  expectedCTC: { type: Number, min: 0 },
  noticePeriod: { type: String, trim: true, default: '' },
  location: { type: String, trim: true, default: '' },
  preferredLocations: { type: [String], default: [] },
  education: { type: [String], default: [] },
  resume: { type: String, default: '' },
  resumeName: { type: String, trim: true, maxlength: 255, default: '' },
  profileCompletion: { type: Number, min: 0, max: 100, default: 0 },
  talentPoolConsent: { type: Boolean, default: false },
}, { _id: false })

const recruiterProfileSchema = new mongoose.Schema({
  company: { type: String, trim: true, default: '' },
  companyName: { type: String, trim: true, default: '' },
  designation: { type: String, trim: true, default: '' },
  phone: { type: String, trim: true, default: '' },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  companyWebsite: { type: String, trim: true, default: '' },
  industry: { type: String, trim: true, maxlength: 120, default: '' },
  companySize: { type: String, trim: true, default: '' },
  companyLocation: { type: String, trim: true, default: '' },
  companyAbout: { type: String, trim: true, maxlength: 5000, default: '' },
  companyVerificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
}, { _id: false })

export function createRoleAccountModel(modelName, role) {
  if (mongoose.models[modelName]) return mongoose.models[modelName]
  const schema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: true, select: false, minlength: 8 },
    phone: { type: String, trim: true, maxlength: 32, default: '' },
    role: { type: String, enum: [role], default: role, required: true, immutable: true },
    isActive: { type: Boolean, default: true, index: true },
    ...(role === 'candidate' ? { candidateProfile: { type: candidateProfileSchema, default: () => ({}) } } : {}),
    ...(role === 'recruiter' ? { recruiterProfile: { type: recruiterProfileSchema, default: () => ({}) } } : {}),
  }, { timestamps: true, versionKey: false })
  schema.index({ createdAt: -1 })
  schema.pre('save', async function hashPassword() {
    if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12)
  })
  schema.methods.comparePassword = function comparePassword(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password)
  }
  if (role === 'candidate') {
    schema.index({ 'candidateProfile.skills': 1 })
    schema.index({ 'candidateProfile.location': 1 })
  }
  if (role === 'recruiter') schema.index({ 'recruiterProfile.companyName': 1 })
  return mongoose.model(modelName, schema)
}
