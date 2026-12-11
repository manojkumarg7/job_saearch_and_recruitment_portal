import { Bookmark, BriefcaseBusiness, Building2, Clock3, FileText, LayoutDashboard, Search, Sparkles, Users } from 'lucide-react'
import { ROLES } from './roles'

export const navGroups = {
  [ROLES.CANDIDATE]: [['Overview', '/candidate/dashboard', LayoutDashboard], ['Find jobs', '/jobs', Search], ['My applications', '/candidate/applications', FileText], ['Saved jobs', '/candidate/saved-jobs', Bookmark], ['My profile', '/candidate/profile', Users]],
  [ROLES.RECRUITER]: [['Overview', '/recruiter/dashboard', LayoutDashboard], ['Manage jobs', '/recruiter/jobs', BriefcaseBusiness], ['Candidates', '/recruiter/candidates', Users], ['Interviews', '/recruiter/interviews', Clock3], ['Talent pool', '/recruiter/talent-pool', Sparkles]],
  [ROLES.ADMIN]: [['Overview', '/admin/dashboard', LayoutDashboard], ['Users', '/admin/users', Users], ['Recruiters', '/admin/recruiters', Building2], ['All jobs', '/admin/jobs', BriefcaseBusiness]]
};

export const roleHome = {
  [ROLES.CANDIDATE]: '/candidate/dashboard',
  [ROLES.RECRUITER]: '/recruiter/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard'
};
