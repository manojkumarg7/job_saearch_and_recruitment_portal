import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Bell, ChevronDown, ChevronRight, CircleHelp, Command, LogOut, Menu, Plus, Search, Settings, Sparkles } from 'lucide-react'
import { navGroups } from '../constants/routes'

export function Shell({
  user,
  signOut,
  children
}) {
  const [open, setOpen] = useState(false);
  const role = user?.role || 'Candidate';
  const items = navGroups[role] || navGroups.Candidate;
  return <div className="app-shell"><aside className={`sidebar ${open ? 'sidebar-open' : ''}`}><Link className="brand side-brand" to="/"><span className="brand-icon"><Command size={17} /></span>artizent<span className="brand-dot">.</span></Link><div className="workspace-switch"><span className="workspace-avatar">{role === 'Recruiter' ? 'S' : 'A'}</span><span><b>{role === 'Recruiter' ? 'Studio North' : 'Personal workspace'}</b><small>{role} account</small></span><ChevronDown size={15} /></div><div className="side-label">WORKSPACE</div><nav className="side-nav">{items.map(([label, path, Icon]) => <NavLink key={path} to={path} onClick={() => setOpen(false)} className={({
          isActive
        }) => `side-link ${isActive ? 'active' : ''}`}><Icon size={18} />{label}{label === 'Candidates' && <span className="nav-count">24</span>}</NavLink>)}</nav>{role === 'Recruiter' && <div className="sidebar-tip"><div className="tip-icon"><Sparkles size={16} /></div><b>Find your next great hire</b><p>Post a role and reach 12k+ qualified candidates.</p><Link to="/recruiter/jobs/create" className="button dark-button">Post a job <Plus size={15} /></Link></div>}<div className="side-bottom"><a className="side-link" href="#help"><CircleHelp size={18} />Help & support</a><a className="side-link" href="#settings"><Settings size={18} />Settings</a><div className="profile-switch"><span className="user-avatar">{user?.name?.split(' ').map(x => x[0]).join('') || 'AM'}</span><span><b>{user?.name || 'Alex Morgan'}</b><small>{user?.email || 'alex.morgan@email.com'}</small></span><button className="icon-button" onClick={signOut} title="Sign out"><LogOut size={16} /></button></div></div></aside><div className="main-area"><header className="topbar"><button className="icon-button mobile-only" onClick={() => setOpen(!open)}><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><b>{items.find(x => location.pathname === x[1])?.[0] || 'Dashboard'}</b></div><div className="top-actions"><div className="top-search"><Search size={16} /><input placeholder="Search anything..." /><kbd>⌘ K</kbd></div><button className="icon-button notification"><Bell size={18} /><i /></button><span className="top-avatar">{user?.name?.split(' ').map(x => x[0]).join('') || 'AM'}</span></div></header><main className="page-content">{children}</main></div>{open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}</div>;
}
