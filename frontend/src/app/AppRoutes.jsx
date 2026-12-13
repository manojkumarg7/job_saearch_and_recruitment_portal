import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { navGroups } from '../constants/routes'
import { AuthPage, Guard } from '../features/auth/pages/AuthPages'
import { Landing as HomePage } from '../features/home/pages/HomePage'
import { Shell as DashboardLayout } from '../layouts/DashboardLayout'
import { JobDetails } from '../features/jobs/pages/JobPages'
const WorkspacePage = lazy(() => import('./WorkspacePage'))
const recruiterPages = () => import('../features/recruiter/pages/RecruiterPortalPages')
const RecruiterJobForm = lazy(() => recruiterPages().then((module) => ({ default: module.RecruiterJobForm })))
const RecruiterCandidateProfile = lazy(() => recruiterPages().then((module) => ({ default: module.RecruiterCandidateProfile })))

export default function AppRoutes({ user, authLoading, authError, retrySession, signIn, signOut, notify }) {
  return <Suspense fallback={null}><Routes>
    <Route path='/' element={<HomePage user={user} />} />
    <Route path='/login' element={<AuthPage mode='login' signIn={signIn} notify={notify} />} />
    <Route path='/register' element={<AuthPage mode='register' signIn={signIn} notify={notify} />} />
    <Route path='/forgot-password' element={<AuthPage mode='forgot' notify={notify} />} />
    <Route path='/jobs/:id' element={<Guard user={user} loading={authLoading} authError={authError} retryAuth={retrySession} role='Candidate'><DashboardLayout user={user} signOut={signOut}><JobDetails user={user} notify={notify} /></DashboardLayout></Guard>} />
    {Object.entries(navGroups).map(([role, items]) => items.filter(([, path]) => !(role === 'Recruiter' && path === '/recruiter/jobs/create')).map(([label, path]) => <Route key={path} path={path} element={<Guard user={user} loading={authLoading} authError={authError} retryAuth={retrySession} role={role}><DashboardLayout user={user} signOut={signOut}><WorkspacePage path={path} label={label} notify={notify} /></DashboardLayout></Guard>} />))}
    <Route path='/admin/users' element={<Guard user={user} loading={authLoading} authError={authError} retryAuth={retrySession} role='Admin'><Navigate to='/admin/candidates' replace /></Guard>} />
    <Route path='/recruiter/jobs/create' element={<Guard user={user} loading={authLoading} authError={authError} retryAuth={retrySession} role='Recruiter'><DashboardLayout user={user} signOut={signOut}><RecruiterJobForm notify={notify} /></DashboardLayout></Guard>} />
    <Route path='/recruiter/jobs/edit/:id' element={<Guard user={user} loading={authLoading} authError={authError} retryAuth={retrySession} role='Recruiter'><DashboardLayout user={user} signOut={signOut}><RecruiterJobForm notify={notify} /></DashboardLayout></Guard>} />
    <Route path='/recruiter/candidates/:id' element={<Guard user={user} loading={authLoading} authError={authError} retryAuth={retrySession} role='Recruiter'><DashboardLayout user={user} signOut={signOut}><RecruiterCandidateProfile notify={notify} /></DashboardLayout></Guard>} />
    <Route path='*' element={<HomePage user={user} />} />
  </Routes></Suspense>
}
