import dotenv from 'dotenv'
import Admin from '../models/Admin.js'
import { connectDB, disconnectDB } from '../config/db.js'

dotenv.config()

const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Artizent Admin' } = process.env
if (!(process.env.MONGO_URI || process.env.MONGODB_URI) || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before seeding.')
  process.exit(1)
}
if (ADMIN_PASSWORD.length < 8) {
  console.error('ADMIN_PASSWORD must be at least 8 characters for the seeded administrator.')
  process.exit(1)
}

try {
  await connectDB()
  const email = ADMIN_EMAIL.trim().toLowerCase()
  const existing = await Admin.findOne({ email }).select('+password')
  if (existing) {
    existing.fullName = ADMIN_NAME
    existing.password = ADMIN_PASSWORD
    existing.isActive = true
    await existing.save()
    console.log(`Updated the configured admin account (${email}).`)
  } else {
    await Admin.create({ fullName: ADMIN_NAME, email, password: ADMIN_PASSWORD })
    console.log(`Created the admin account (${email}).`)
  }
} catch (error) {
  console.error(`Admin seed failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await disconnectDB()
}
