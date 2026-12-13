import { lazy } from 'react'
import { useAuth } from '../features/auth/hooks/useAuth'

const named = (loader, name) => lazy(() => loader().then((module) => ({ default: module[name] })))
const CandidatePages = () => import('../features/candidate/pages/CandidatePages')
const RecruiterPages = () => import('../features/recruiter/pages/RecruiterPortalPages')
const AdminPages = () => import('../features/admin/pages/AdminPortalPages')
const Applications = named(CandidatePages, 'Applications')
const CandidateDashboard = named(CandidatePages, 'CandidateDashboard')
const Interviews = named(CandidatePages, 'Interviews')
const Notifications = named(CandidatePages, 'Notifications')
const Profile = named(CandidatePages, 'Profile')
const RecommendedJobs = named(CandidatePages, 'RecommendedJobs')
const CandidateJobSearch = lazy(() => import('../features/candidate/pages/CandidateJobSearch').then((module) => ({ default: module.CandidateJobSearch })))
const RecruiterApplications = named(RecruiterPages, 'RecruiterApplications')
const RecruiterCandidateSearch = named(RecruiterPages, 'RecruiterCandidateSearch')
const RecruiterCompanyProfile = named(RecruiterPages, 'RecruiterCompanyProfile')
const RecruiterDashboard = named(RecruiterPages, 'RecruiterDashboard')
const RecruiterInterviews = named(RecruiterPages, 'RecruiterInterviews')
const RecruiterManageJobs = named(RecruiterPages, 'RecruiterManageJobs')
const RecruiterNotifications = named(RecruiterPages, 'RecruiterNotifications')
const RecruiterReports = named(RecruiterPages, 'RecruiterReports')
const RecruiterShortlisted = named(RecruiterPages, 'RecruiterShortlisted')
const RecruiterTalentPool = named(RecruiterPages, 'RecruiterTalentPool')
const AdminApplications = named(AdminPages, 'AdminApplications')
const AdminAuditLogs = named(AdminPages, 'AdminAuditLogs')
const AdminDashboard = named(AdminPages, 'AdminDashboard')
const AdminEntityManagement = named(AdminPages, 'AdminEntityManagement')
const AdminInterviews = named(AdminPages, 'AdminInterviews')
const AdminReports = named(AdminPages, 'AdminReports')
const AdminSettings = named(AdminPages, 'AdminSettings')
const AdminTalentPool = named(AdminPages, 'AdminTalentPool')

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
  if (path === '/admin/dashboard') return <AdminDashboard user={user} notify={notify} />
  if (path === '/admin/candidates') return <AdminEntityManagement type="candidates" notify={notify} />
  if (path === '/admin/recruiters') return <AdminEntityManagement type="recruiters" notify={notify} />
  if (path === '/admin/companies') return <AdminEntityManagement type="companies" notify={notify} />
  if (path === '/admin/jobs') return <AdminEntityManagement type="jobs" notify={notify} />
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
