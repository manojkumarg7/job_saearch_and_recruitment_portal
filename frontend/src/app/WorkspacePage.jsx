import { useAuth } from '../features/auth/hooks/useAuth'
import { Applications, CandidateDashboard, Profile } from '../features/candidate/pages/CandidatePages'
import { Candidates, Interviews, ManageJobs, RecruiterDashboard } from '../features/recruiter/pages/RecruiterPages'
import { AdminDashboard, AdminTable } from '../features/admin/pages/AdminPages'
import { JobListing } from '../features/jobs/pages/JobPages'

export default function WorkspacePage({ path, label, notify }) {
  const { user } = useAuth()
  const role = user?.role || 'Candidate'
  if (path === '/candidate/applications') return <Applications />
  if (path === '/candidate/saved-jobs') return <JobListing notify={notify} />
  if (path === '/jobs') return <JobListing notify={notify} />
  if (path === '/candidate/profile') return <Profile notify={notify} />
  if (path === '/recruiter/candidates' || path === '/recruiter/talent-pool') return <Candidates label={label} />
  if (path === '/recruiter/interviews') return <Interviews notify={notify} />
  if (path === '/recruiter/jobs') return <ManageJobs notify={notify} />
  if (path === '/admin/users' || path === '/admin/recruiters' || path === '/admin/jobs') return <AdminTable label={label} />
  if (role === 'Recruiter') return <RecruiterDashboard notify={notify} />
  if (role === 'Admin') return <AdminDashboard />
  return <CandidateDashboard />
}
