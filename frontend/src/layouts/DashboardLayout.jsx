import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Bell, ChevronDown, ChevronRight, CircleHelp, Command, LogOut, Menu, Plus, Search, Settings, Sparkles, X } from 'lucide-react'
import { navGroups } from '../constants/routes'

export function Shell(props) {
  if (props.user?.role === 'Candidate') return <CandidateShell {...props} />
  if (props.user?.role === 'Recruiter') return <RecruiterShell {...props} />
  if (props.user?.role === 'Admin') return <AdminShell {...props} />
  return <WorkspaceShell {...props} />
}

function WorkspaceShell({ user, signOut, children }) {
  const [open, setOpen] = useState(false);
  const role = user?.role || 'Candidate';
  const items = navGroups[role] || navGroups.Candidate;
  return <div className="app-shell"><aside className={`sidebar ${open ? 'sidebar-open' : ''}`}><Link className="brand side-brand" to="/"><span className="brand-icon"><Command size={17} /></span>artizent<span className="brand-dot">.</span></Link><div className="workspace-switch"><span className="workspace-avatar">{role === 'Recruiter' ? 'S' : 'A'}</span><span><b>{role === 'Recruiter' ? 'Studio North' : 'Personal workspace'}</b><small>{role} account</small></span><ChevronDown size={15} /></div><div className="side-label">WORKSPACE</div><nav className="side-nav">{items.map(([label, path, Icon]) => <NavLink key={path} to={path} onClick={() => setOpen(false)} className={({
          isActive
        }) => `side-link ${isActive ? 'active' : ''}`}><Icon size={18} />{label}{label === 'Candidates' && <span className="nav-count">24</span>}</NavLink>)}</nav>{role === 'Recruiter' && <div className="sidebar-tip"><div className="tip-icon"><Sparkles size={16} /></div><b>Find your next great hire</b><p>Post a role and reach 12k+ qualified candidates.</p><Link to="/recruiter/jobs/create" className="button dark-button">Post a job <Plus size={15} /></Link></div>}<div className="side-bottom"><a className="side-link" href="#help"><CircleHelp size={18} />Help & support</a><a className="side-link" href="#settings"><Settings size={18} />Settings</a><div className="profile-switch"><span className="user-avatar">{user?.name?.split(' ').map(x => x[0]).join('') || 'AM'}</span><span><b>{user?.name || 'Alex Morgan'}</b><small>{user?.email || 'alex.morgan@email.com'}</small></span><button className="icon-button" onClick={signOut} title="Sign out"><LogOut size={16} /></button></div></div></aside><div className="main-area"><header className="topbar"><button className="icon-button mobile-only" onClick={() => setOpen(!open)}><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><b>{items.find(x => location.pathname === x[1])?.[0] || 'Dashboard'}</b></div><div className="top-actions"><div className="top-search"><Search size={16} /><input placeholder="Search anything..." /><kbd>⌘ K</kbd></div><button className="icon-button notification"><Bell size={18} /><i /></button><span className="top-avatar">{user?.name?.split(' ').map(x => x[0]).join('') || 'AM'}</span></div></header><main className="page-content">{children}</main></div>{open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}</div>;
}

function CandidateShell({ user, signOut, children }) {
  const [open, setOpen] = useState(false)
  const items = navGroups.Candidate
  return <div className="candidate-app">
    <header className="candidate-navbar">
      <Link className="brand candidate-brand" to="/candidate/dashboard"><span className="brand-icon"><Command size={17} /></span>artizent<span className="brand-dot">.</span></Link>
      <nav className={`candidate-nav ${open ? 'candidate-nav-open' : ''}`} aria-label="Candidate navigation">
        {items.map(([label, path, Icon]) => <NavLink key={path} to={path} onClick={() => setOpen(false)} className={({ isActive }) => `candidate-nav-link ${isActive ? 'active' : ''}`}><Icon size={16} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="candidate-nav-actions"><NavLink to="/candidate/notifications" className="candidate-bell" aria-label="Notifications"><Bell size={18} /><i /></NavLink><span className="candidate-user-avatar">{user?.name?.split(' ').map(part => part[0]).join('').slice(0, 2) || 'AM'}</span><button className="candidate-logout" onClick={signOut}><LogOut size={15} /><span>Logout</span></button><button className="candidate-menu-toggle" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>{open ? <X size={20} /> : <Menu size={20} />}</button></div>
    </header>
    {open && <button className="candidate-nav-scrim" onClick={() => setOpen(false)} aria-label="Close navigation" />}
    <main className="candidate-scroll-area"><div className="candidate-demo-banner"><span>Preview mode</span> Portal data is stored in this browser until the backend APIs are connected.</div><div className="page-content">{children}</div></main>
  </div>
}

function RecruiterShell({ user, signOut, children }) {
  const [open, setOpen] = useState(false)
  const items = navGroups.Recruiter
  return <div className="candidate-app recruiter-app">
    <header className="candidate-navbar recruiter-navbar">
      <Link className="brand candidate-brand" to="/recruiter/dashboard"><span className="brand-icon"><Command size={17} /></span>artizent<span className="brand-dot">.</span></Link>
      <nav className={`candidate-nav ${open ? 'candidate-nav-open' : ''}`} aria-label="Recruiter navigation">
        {items.map(([label, path, Icon]) => <NavLink key={path} to={path} end={path === '/recruiter/jobs' || path === '/recruiter/jobs/create'} onClick={() => setOpen(false)} className={({ isActive }) => `candidate-nav-link ${isActive ? 'active' : ''}`}><Icon size={16} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="candidate-nav-actions"><NavLink to="/recruiter/notifications" className="candidate-bell" aria-label="Notifications"><Bell size={18} /><i /></NavLink><span className="candidate-user-avatar">{user?.name?.split(' ').map(part => part[0]).join('').slice(0, 2) || 'HR'}</span><button className="candidate-logout" onClick={signOut}><LogOut size={15} /><span>Logout</span></button><button className="candidate-menu-toggle" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>{open ? <X size={20} /> : <Menu size={20} />}</button></div>
    </header>
    {open && <button className="candidate-nav-scrim" onClick={() => setOpen(false)} aria-label="Close navigation" />}
    <main className="candidate-scroll-area"><div className="candidate-demo-banner"><span>Recruiter preview</span> Candidate records and hiring activity are sample data stored in this browser.</div><div className="page-content">{children}</div></main>
  </div>
}

function AdminShell({ user, signOut, children }) {
  const [open, setOpen] = useState(false)
  const items = navGroups.Admin
  return <div className="candidate-app admin-app">
    <header className="candidate-navbar admin-navbar">
      <Link className="brand candidate-brand" to="/admin/dashboard"><span className="brand-icon"><Command size={17} /></span>artizent<span className="brand-dot">.</span></Link>
      <nav className={`candidate-nav ${open ? 'candidate-nav-open' : ''}`} aria-label="Admin navigation">
        {items.map(([label, path, Icon]) => <NavLink key={path} to={path} onClick={() => setOpen(false)} className={({ isActive }) => `candidate-nav-link ${isActive ? 'active' : ''}`}><Icon size={15} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="candidate-nav-actions"><span className="candidate-admin-badge">ADMIN</span><span className="candidate-user-avatar">{user?.name?.split(' ').map(part => part[0]).join('').slice(0, 2) || 'AD'}</span><button className="candidate-logout" onClick={signOut}><LogOut size={15} /><span>Logout</span></button><button className="candidate-menu-toggle" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>{open ? <X size={20} /> : <Menu size={20} />}</button></div>
    </header>
    {open && <button className="candidate-nav-scrim" onClick={() => setOpen(false)} aria-label="Close navigation" />}
    <main className="candidate-scroll-area"><div className="candidate-demo-banner admin-preview-banner"><span>Local Admin preview</span> Changes are stored in this browser; platform APIs and server authorization are not connected.</div><div className="page-content">{children}</div></main>
  </div>
}
