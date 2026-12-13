import { useAuth } from '../features/auth/hooks/useAuth'
import { Applications, CandidateDashboard, Interviews, Notifications, Profile, RecommendedJobs } from '../features/candidate/pages/CandidatePages'
import { CandidateJobSearch } from '../features/candidate/pages/CandidateJobSearch'
import { RecruiterApplications, RecruiterCandidateSearch, RecruiterCompanyProfile, RecruiterDashboard, RecruiterInterviews, RecruiterManageJobs, RecruiterNotifications, RecruiterReports, RecruiterShortlisted, RecruiterTalentPool } from '../features/recruiter/pages/RecruiterPortalPages'
import { AdminApplications, AdminAuditLogs, AdminDashboard, AdminEntityManagement, AdminInterviews, AdminReports, AdminSettings, AdminTalentPool } from '../features/admin/pages/AdminPortalPages'

export default function WorkspacePage({ path, notify }) {
  const { user } = useAuth()
  const role = user?.role || 'Candidate'
  if (path === '/candidate/applications') return <Applications />
  if (path === '/candidate/saved-jobs') return <CandidateJobSearch notify={notify} savedOnly />
  if (path === '/candidate/liked-jobs') return <CandidateJobSearch notify={notify} likedOnly />
  if (path === '/candidate/recommended') return <RecommendedJobs />
  if (path === '/candidate/interviews') return <Interviews />
  if (path === '/candidate/notifications') return <Notifications notify={notify} />
  if (path === '/jobs') return <CandidateJobSearch notify={notify} />
  if (path === '/candidate/profile') return <Profile notify={notify} />
  if (path === '/recruiter/candidates') return <RecruiterCandidateSearch notify={notify} />
  if (path === '/recruiter/applications') return <RecruiterApplications notify={notify} />
  if (path === '/recruiter/shortlisted') return <RecruiterShortlisted notify={notify} />
  if (path === '/recruiter/talent-pool') return <RecruiterTalentPool notify={notify} />
  if (path === '/recruiter/interviews') return <RecruiterInterviews notify={notify} />
  if (path === '/recruiter/reports') return <RecruiterReports />
  if (path === '/recruiter/company') return <RecruiterCompanyProfile notify={notify} />
  if (path === '/recruiter/notifications') return <RecruiterNotifications notify={notify} />
  if (path === '/recruiter/jobs') return <RecruiterManageJobs notify={notify} />
  if (path === '/admin/dashboard') return <AdminDashboard user={user} />
  if (path === '/admin/candidates') return <AdminEntityManagement type="candidates" />
  if (path === '/admin/recruiters') return <AdminEntityManagement type="recruiters" />
  if (path === '/admin/companies') return <AdminEntityManagement type="companies" />
  if (path === '/admin/jobs') return <AdminEntityManagement type="jobs" />
  if (path === '/admin/applications') return <AdminApplications />
  if (path === '/admin/interviews') return <AdminInterviews />
  if (path === '/admin/talent-pool') return <AdminTalentPool />
  if (path === '/admin/reports') return <AdminReports />
  if (path === '/admin/audit-logs') return <AdminAuditLogs />
  if (path === '/admin/settings') return <AdminSettings notify={notify} />
  if (role === 'Recruiter') return <RecruiterDashboard notify={notify} />
  if (role === 'Admin') return <AdminDashboard />
  return <CandidateDashboard />
}
