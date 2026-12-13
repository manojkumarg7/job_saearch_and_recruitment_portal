import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDB, disconnectDB } from '../config/db.js'
import Candidate from '../models/Candidate.js'
import Recruiter from '../models/Recruiter.js'
import Admin from '../models/Admin.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'
import Feedback from '../models/Feedback.js'

dotenv.config()

const stableId = (key) => new mongoose.Types.ObjectId(crypto.createHash('sha256').update(`artizent-seed:${key}`).digest().subarray(0, 12))
const ago = (days) => new Date(Date.now() - days * 86400000)
const inDays = (days) => new Date(Date.now() + days * 86400000)
const id = (collection, index) => stableId(`${collection}-${String(index + 1).padStart(2, '0')}`)

const candidates = [
  ['Ava Patel', 'ava.patel'], ['Noah Kim', 'noah.kim'], ['Maya Johnson', 'maya.johnson'], ['Ethan Chen', 'ethan.chen'], ['Sofia Garcia', 'sofia.garcia'], ['Liam Wilson', 'liam.wilson'],
].map(([fullName, handle], index) => ({
  _id: id('candidate', index), fullName, email: `${handle}@seed.artizent.local`, password: '', role: 'candidate', isActive: true, phone: `+1-555-010${index}`,
  candidateProfile: {
    skills: [['React', 'TypeScript', 'Accessibility'], ['Product design', 'Figma', 'Research'], ['Node.js', 'MongoDB', 'Express'], ['Data analysis', 'SQL', 'Python'], ['Recruiting', 'Sourcing', 'ATS'], ['UX research', 'Prototyping', 'Design systems']][index],
    experience: [5, 4, 7, 3, 6, 5][index], education: [['BSc Computer Science'], ['MFA Interaction Design'], ['BEng Software Engineering'], ['MSc Analytics'], ['BA Human Resources'], ['BFA Product Design']][index],
    resume: '', preferredLocations: [['Remote', 'San Francisco'], ['New York', 'Remote'], ['Austin', 'Remote'], ['Chicago'], ['Remote'], ['Seattle', 'Remote']][index],
    location: ['San Francisco, CA', 'New York, NY', 'Austin, TX', 'Chicago, IL', 'Remote', 'Seattle, WA'][index],
    currentCompany: ['Northstar Labs', 'Goodform Studio', 'Brightpath', 'Cedar Analytics', 'PeopleWorks', 'Pixel Foundry'][index],
    currentDesignation: ['Frontend Engineer', 'Product Designer', 'Backend Engineer', 'Data Analyst', 'Talent Partner', 'UX Researcher'][index],
  },
}))

const recruiters = [
  ['Ravi Shah', 'ravi.shah', 'Northstar Labs'], ['Emma Brooks', 'emma.brooks', 'Goodform Studio'], ['Daniel Reed', 'daniel.reed', 'Brightpath'], ['Priya Nair', 'priya.nair', 'Cedar Analytics'],
].map(([fullName, handle, company], index) => ({
  _id: id('recruiter', index), fullName, email: `${handle}@seed.artizent.local`, password: '', role: 'recruiter', isActive: true, phone: `+1-555-020${index}`,
  recruiterProfile: { company, companyName: company, designation: 'Talent Acquisition Partner', phone: `+1-555-020${index}`, verificationStatus: 'verified', companyVerificationStatus: 'verified' },
}))

const jobSpecs = [
  ['Senior Frontend Engineer', 'Northstar Labs', 'Remote', ['React', 'TypeScript', 'Accessibility'], 5, 8, 145000, 185000],
  ['Product Designer', 'Goodform Studio', 'New York, NY', ['Figma', 'Research', 'Prototyping'], 3, 6, 115000, 150000],
  ['Backend Engineer', 'Brightpath', 'Austin, TX', ['Node.js', 'MongoDB', 'Express'], 4, 7, 135000, 175000],
  ['Data Analyst', 'Cedar Analytics', 'Chicago, IL', ['SQL', 'Python', 'Analytics'], 2, 5, 85000, 115000],
  ['Technical Recruiter', 'Northstar Labs', 'Remote', ['Sourcing', 'ATS', 'Hiring'], 3, 6, 90000, 125000],
  ['UX Researcher', 'Goodform Studio', 'Hybrid · New York', ['Research', 'Interviews', 'Figma'], 4, 7, 120000, 155000],
  ['Full Stack Developer', 'Brightpath', 'Remote', ['React', 'Node.js', 'MongoDB'], 3, 6, 125000, 165000],
  ['Business Intelligence Analyst', 'Cedar Analytics', 'Chicago, IL', ['SQL', 'Tableau', 'Python'], 3, 6, 100000, 135000],
  ['Design Systems Lead', 'Goodform Studio', 'Remote', ['Design systems', 'Figma', 'Accessibility'], 6, 10, 155000, 195000],
  ['People Operations Specialist', 'Northstar Labs', 'San Francisco, CA', ['HRIS', 'Onboarding', 'Operations'], 2, 5, 80000, 110000],
]
const jobs = jobSpecs.map(([title, companyName, location, requiredSkills, minExperience, maxExperience, minSalary, maxSalary], index) => ({
  _id: id('job', index), title, companyName, recruiterId: recruiters[index % recruiters.length]._id,
  description: `${companyName} is hiring a ${title} to help build and improve products used by growing teams.`,
  responsibilities: [`Lead work related to ${title.toLowerCase()}`, 'Collaborate with cross-functional partners', 'Measure outcomes and improve delivery'],
  requiredSkills, minExperience, maxExperience, location, workMode: location.startsWith('Remote') ? 'remote' : 'hybrid', employmentType: 'full_time', minSalary, maxSalary,
  education: 'Bachelor degree or equivalent experience', openings: index % 3 + 1, status: 'published', postedAt: ago(index + 1), applicationDeadline: inDays(35 + index),
}))

const applicationStatuses = ['under_review', 'shortlisted', 'interview_scheduled', 'selected', 'rejected', 'applied', 'under_review', 'shortlisted', 'interview_scheduled', 'applied']
const applications = Array.from({ length: 10 }, (_, index) => ({
  _id: id('application', index), candidateId: candidates[index % candidates.length]._id, jobId: jobs[index]._id, recruiterId: jobs[index].recruiterId,
  resume: '', coverLetter: `I am interested in the ${jobs[index].title} role and bring relevant experience in ${jobs[index].requiredSkills.slice(0, 2).join(' and ')}.`,
  status: applicationStatuses[index], recruiterNotes: '', rejectionReason: '', appliedAt: ago(10 - index),
}))

const interviews = applications.map((application, index) => ({
  _id: id('interview', index), applicationId: application._id, candidateId: application.candidateId, recruiterId: application.recruiterId,
  interviewType: ['technical', 'hr', 'managerial'][index % 3], scheduledDate: ago(9 - index), scheduledTime: `${10 + index % 7}:00`,
  meetingLink: `https://meet.example.test/seed-interview-${index + 1}`, interviewerName: recruiters[index % recruiters.length].fullName, status: 'completed',
}))

const feedbacks = interviews.map((interview, index) => ({
  _id: id('feedback', index), interviewId: interview._id, applicationId: interview.applicationId, interviewerId: interview.recruiterId,
  technicalRating: index % 5 + 1, communicationRating: (index + 2) % 5 + 1, overallRating: (index + 3) % 5 + 1,
  comments: ['Strong technical fundamentals and clear communication.', 'Thoughtful approach; good collaboration examples.', 'Promising experience, continue to the next stage.', 'Role alignment was limited for this opening.', 'Excellent practical exercise and discussion.'][index % 5],
  recommendation: ['select', 'next_round', 'next_round', 'reject', 'select'][index % 5],
}))

async function upsertMany(Model, documents) {
  const operations = documents.map(({ _id, ...document }) => ({
    updateOne: { filter: { _id }, update: { $set: document, $setOnInsert: { _id } }, upsert: true },
  }))
  return Model.bulkWrite(operations, { ordered: true })
}

async function seed() {
  await connectDB()
  const seedPassword = String(process.env.SEED_USER_PASSWORD || '')
  if (seedPassword.length < 8) throw new Error('Set SEED_USER_PASSWORD with at least 8 characters in backend/.env.')
  const passwordHash = await bcrypt.hash(seedPassword, 12)
  for (const user of [...candidates, ...recruiters]) user.password = passwordHash
  await upsertMany(Candidate, candidates)
  await upsertMany(Recruiter, recruiters)
  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const adminPassword = String(process.env.ADMIN_PASSWORD || '')
  if (!adminEmail || adminPassword.length < 8) throw new Error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 8 characters in backend/.env.')
  await Admin.updateOne({ email: adminEmail }, {
    $set: { fullName: process.env.ADMIN_NAME || 'Artizent Admin', password: await bcrypt.hash(adminPassword, 12), role: 'admin', isActive: true },
    $setOnInsert: { _id: stableId('default-admin') },
  }, { upsert: true })
  await upsertMany(Job, jobs)
  await upsertMany(Application, applications)
  await upsertMany(Interview, interviews)
  await upsertMany(Feedback, feedbacks)
  console.info('Seeded or refreshed 6 candidates, 4 recruiters, 1 admin, 10 jobs, 10 applications, 10 interviews and 10 feedback records. Existing unrelated records were preserved.')
}

try {
  await seed()
} catch (error) {
  console.error(`Seed failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await disconnectDB()
}
