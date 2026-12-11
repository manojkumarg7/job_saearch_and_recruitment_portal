import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from '../src/models/User.js'

dotenv.config()

const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Artizent Admin' } = process.env
if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before seeding.')
  process.exit(1)
}
if (ADMIN_PASSWORD.length < 12) {
  console.error('ADMIN_PASSWORD must be at least 12 characters for the seeded administrator.')
  process.exit(1)
}

try {
  await mongoose.connect(MONGODB_URI)
  const email = ADMIN_EMAIL.trim().toLowerCase()
  const existing = await User.findOne({ email }).select('+passwordHash')
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12)
  if (existing) {
    if (existing.role !== 'admin') throw new Error('ADMIN_EMAIL already belongs to a non-admin account; refusing to change its role.')
    existing.name = ADMIN_NAME
    existing.passwordHash = passwordHash
    existing.status = 'active'
    await existing.save()
    console.log(`Updated the configured admin account (${email}).`)
  } else {
    await User.create({ name: ADMIN_NAME, email, passwordHash, role: 'admin' })
    console.log(`Created the admin account (${email}).`)
  }
} catch (error) {
  console.error(`Admin seed failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
