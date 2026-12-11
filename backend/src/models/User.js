import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: { type: String, trim: true, maxlength: 32 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, required: true, enum: ['candidate', 'recruiter', 'admin'] },
  profile: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
}, { timestamps: true, versionKey: false })

export default mongoose.models.User || mongoose.model('User', userSchema)
