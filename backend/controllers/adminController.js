import Admin from '../models/Admin.js'
import Candidate from '../models/Candidate.js'
import Recruiter from '../models/Recruiter.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Interview from '../models/Interview.js'

export async function adminDashboard(_req, res, next) {
  try {
    const [totalCandidates, totalRecruiters, totalAdmins, totalCompanies, totalJobs, activeJobs, totalApplications, totalInterviews, selectedCandidates, pendingRecruiterApprovals] = await Promise.all([
      Candidate.countDocuments(), Recruiter.countDocuments(), Admin.countDocuments(),
      Recruiter.distinct('recruiterProfile.companyName', { 'recruiterProfile.companyName': { $nin: ['', null] } }).then((companies) => companies.length),
      Job.countDocuments(),
      Job.countDocuments({ status: 'published' }), Application.countDocuments(), Interview.countDocuments(),
      Application.countDocuments({ status: 'selected' }), Recruiter.countDocuments({ 'recruiterProfile.verificationStatus': 'pending' }),
    ])
    return res.json({ stats: { totalCandidates, totalRecruiters, totalAdmins, totalUsers: totalCandidates + totalRecruiters + totalAdmins, totalCompanies, totalJobs, activeJobs, totalApplications, totalInterviews, selectedCandidates, pendingRecruiterApprovals } })
  } catch (error) { next(error) }
}
