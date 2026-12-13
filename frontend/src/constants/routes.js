import { Activity, Bell, BarChart3, Bookmark, BriefcaseBusiness, Building2, Clock3, FileText, Heart, LayoutDashboard, Search, Settings, Sparkles, UserCheck, UserSearch, Users } from 'lucide-react'
import { ROLES } from './roles'

export const navGroups = {
  [ROLES.CANDIDATE]: [['Dashboard', '/candidate/dashboard', LayoutDashboard], ['Search Jobs', '/jobs', Search], ['Recommended Jobs', '/candidate/recommended', Sparkles], ['Saved Jobs', '/candidate/saved-jobs', Bookmark], ['Liked Jobs', '/candidate/liked-jobs', Heart], ['My Applications', '/candidate/applications', FileText], ['Interviews', '/candidate/interviews', Clock3], ['My Profile', '/candidate/profile', Users], ['Notifications', '/candidate/notifications', Bell]],
  [ROLES.RECRUITER]: [['Dashboard', '/recruiter/dashboard', LayoutDashboard], ['Post a Job', '/recruiter/jobs/create', BriefcaseBusiness], ['Manage Jobs', '/recruiter/jobs', FileText], ['Search Candidates', '/recruiter/candidates', UserSearch], ['Applications', '/recruiter/applications', Users], ['Shortlisted', '/recruiter/shortlisted', UserCheck], ['Interviews', '/recruiter/interviews', Clock3], ['Talent Pool', '/recruiter/talent-pool', Sparkles], ['Reports', '/recruiter/reports', BarChart3], ['Company Profile', '/recruiter/company', Building2], ['Notifications', '/recruiter/notifications', Bell]],
  [ROLES.ADMIN]: [['Dashboard', '/admin/dashboard', LayoutDashboard], ['Candidates', '/admin/candidates', Users], ['Recruiters', '/admin/recruiters', Building2], ['Companies', '/admin/companies', BriefcaseBusiness], ['Jobs', '/admin/jobs', FileText], ['Applications', '/admin/applications', UserCheck], ['Interviews', '/admin/interviews', Clock3], ['Talent Pool', '/admin/talent-pool', Sparkles], ['Reports & Analytics', '/admin/reports', BarChart3], ['Audit Logs', '/admin/audit-logs', Activity], ['Settings', '/admin/settings', Settings]]
};

export const roleHome = {
  [ROLES.CANDIDATE]: '/candidate/dashboard',
  [ROLES.RECRUITER]: '/recruiter/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard'
};
