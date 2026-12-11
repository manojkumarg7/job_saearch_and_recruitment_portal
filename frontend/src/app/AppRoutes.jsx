import { Route, Routes } from 'react-router-dom'
import { navGroups } from '../constants/routes'
import { AuthPage, Guard } from '../features/auth/pages/AuthPages'
import { Landing as HomePage } from '../features/home/pages/HomePage'
import { Shell as DashboardLayout } from '../layouts/DashboardLayout'
import { JobDetails, CreateJob } from '../features/jobs/pages/JobPages'
import WorkspacePage from './WorkspacePage'
import { CandidateDetail } from '../features/recruiter/pages/RecruiterPages'

export default function AppRoutes({ user, signIn, signOut, notify }) {
  return <Routes>
    <Route path='/' element={<HomePage user={user} />} />
    <Route path='/login' element={<AuthPage mode='login' signIn={signIn} notify={notify} />} />
    <Route path='/register' element={<AuthPage mode='register' signIn={signIn} notify={notify} />} />
    <Route path='/forgot-password' element={<AuthPage mode='forgot' notify={notify} />} />
    <Route path='/jobs' element={<DashboardLayout user={user} signOut={signOut}><WorkspacePage path='/jobs' label='Find jobs' notify={notify} /></DashboardLayout>} />
    <Route path='/jobs/:id' element={<DashboardLayout user={user} signOut={signOut}><JobDetails user={user} notify={notify} /></DashboardLayout>} />
    {Object.entries(navGroups).map(([role, items]) => items.map(([label, path]) => <Route key={path} path={path} element={<Guard user={user} role={role}><DashboardLayout user={user} signOut={signOut}><WorkspacePage path={path} label={label} notify={notify} /></DashboardLayout></Guard>} />))}
    <Route path='/recruiter/jobs/create' element={<Guard user={user} role='Recruiter'><DashboardLayout user={user} signOut={signOut}><CreateJob notify={notify} /></DashboardLayout></Guard>} />
    <Route path='/recruiter/jobs/edit/:id' element={<Guard user={user} role='Recruiter'><DashboardLayout user={user} signOut={signOut}><CreateJob notify={notify} /></DashboardLayout></Guard>} />
    <Route path='/recruiter/candidates/:id' element={<Guard user={user} role='Recruiter'><DashboardLayout user={user} signOut={signOut}><CandidateDetail /></DashboardLayout></Guard>} />
    <Route path='*' element={<HomePage user={user} />} />
  </Routes>
}
