import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Bell, ChevronDown, ChevronRight, CircleHelp, Command, Menu, Plus, Search, Settings, Sparkles, X } from 'lucide-react'
import { navGroups } from '../constants/routes'
import { LogoutControl } from '../components/common/LogoutControl'
import { NotificationBell } from '../components/common/NotificationBell'

export function Shell(props) {
  if (['Candidate', 'Recruiter', 'Admin'].includes(props.user?.role)) return <PortalShell {...props} role={props.user.role} />
  return <WorkspaceShell {...props} />
}

function WorkspaceShell({ user, signOut, children }) {
  const [open, setOpen] = useState(false);
  const role = user?.role || 'Candidate';
  const items = navGroups[role] || navGroups.Candidate;
  return <div className="app-shell"><aside className={`sidebar ${open ? 'sidebar-open' : ''}`}><Link className="brand side-brand" to="/"><span className="brand-icon"><Command size={17} /></span>artizent<span className="brand-dot">.</span></Link><div className="workspace-switch"><span className="workspace-avatar">{role === 'Recruiter' ? 'S' : 'A'}</span><span><b>{role === 'Recruiter' ? 'Studio North' : 'Personal workspace'}</b><small>{role} account</small></span><ChevronDown size={15} /></div><div className="side-label">WORKSPACE</div><nav className="side-nav">{items.map(([label, path, Icon]) => <NavLink key={path} to={path} onClick={() => setOpen(false)} className={({
          isActive
        }) => `side-link ${isActive ? 'active' : ''}`}><Icon size={18} />{label}{label === 'Candidates' && <span className="nav-count">24</span>}</NavLink>)}</nav>{role === 'Recruiter' && <div className="sidebar-tip"><div className="tip-icon"><Sparkles size={16} /></div><b>Find your next great hire</b><p>Post a role and reach 12k+ qualified candidates.</p><Link to="/recruiter/jobs/create" className="button dark-button">Post a job <Plus size={15} /></Link></div>}<div className="side-bottom"><a className="side-link" href="#help"><CircleHelp size={18} />Help & support</a><a className="side-link" href="#settings"><Settings size={18} />Settings</a><div className="profile-switch"><span className="user-avatar">{user?.name?.split(' ').map(x => x[0]).join('') || 'AM'}</span><span><b>{user?.name || 'Alex Morgan'}</b><small>{user?.email || 'alex.morgan@email.com'}</small></span><LogoutControl className="icon-button" signOut={signOut} iconSize={16} showLabel={false} label="Sign out" /></div></div></aside><div className="main-area"><header className="topbar"><button className="icon-button mobile-only" onClick={() => setOpen(!open)}><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><b>{items.find(x => location.pathname === x[1])?.[0] || 'Dashboard'}</b></div><div className="top-actions"><div className="top-search"><Search size={16} /><input placeholder="Search anything..." /><kbd>⌘ K</kbd></div><button className="icon-button notification"><Bell size={18} /><i /></button><span className="top-avatar">{user?.name?.split(' ').map(x => x[0]).join('') || 'AM'}</span></div></header><main className="page-content">{children}</main></div>{open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}</div>;
}

function PortalShell({ user, signOut, children, role }) {
  const [open, setOpen] = useState(false)
  const items = navGroups[role].filter(([label]) => label !== 'Notifications')
  const roleKey = role.toLowerCase()
  const home = `/${roleKey}/dashboard`
  const banner = {
    Candidate: ['Preview mode', 'Portal data is stored in this browser until the backend APIs are connected.'],
    Recruiter: ['Recruiter preview', 'Candidate records and hiring activity are sample data stored in this browser.'],
    Admin: ['Local Admin preview', 'Changes are stored in this browser; platform APIs and server authorization are not connected.'],
  }[role]
  return <div className={`candidate-app ${roleKey}-app`}>
    <header className={`candidate-navbar ${roleKey}-navbar`}>
      <Link className="brand candidate-brand" to={home}><span className="brand-icon"><Command size={17} /></span>artizent<span className="brand-dot">.</span></Link>
      <nav className={`candidate-nav ${open ? 'candidate-nav-open' : ''}`} aria-label={`${role} navigation`}>
        {items.map(([label, path, Icon]) => <NavLink key={path} to={path} end={role === 'Recruiter' && (path === '/recruiter/jobs' || path === '/recruiter/jobs/create')} onClick={() => setOpen(false)} className={({ isActive }) => `candidate-nav-link ${isActive ? 'active' : ''}`}><Icon size={16} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="candidate-nav-actions">{role !== 'Admin' && <NotificationBell href={`/${roleKey}/notifications`} />}<AccountMenu user={user} role={role} signOut={signOut} /><button className="candidate-menu-toggle" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open}>{open ? <X size={20} /> : <Menu size={20} />}</button></div>
    </header>
    {open && <button className="candidate-nav-scrim" onClick={() => setOpen(false)} aria-label="Close navigation" />}
    <main className="candidate-scroll-area"><div className={`candidate-demo-banner ${role === 'Admin' ? 'admin-preview-banner' : ''}`}><span>{banner[0]}</span> {banner[1]}</div><div className="page-content">{children}</div></main>
  </div>
}

function AccountMenu({ user, role, signOut }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const name = user?.name || user?.fullName || `${role} account`
  const initials = name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()

  useEffect(() => {
    if (!open) return undefined
    const closeOutside = (event) => { if (!menuRef.current?.contains(event.target)) setOpen(false) }
    const closeEscape = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeEscape)
    }
  }, [open])

  return <div className={`account-menu ${open ? 'is-open' : ''}`} ref={menuRef} onMouseEnter={() => setOpen(true)} onMouseLeave={() => { if (!menuRef.current?.contains(document.activeElement)) setOpen(false) }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <button type="button" className="candidate-user-avatar account-menu-trigger" aria-label="Open account menu" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(true)} onFocus={() => setOpen(true)}>{initials || 'A'}</button>
    <section className="account-menu-popover" role="group" aria-label={`${role} account menu`}>
      <div className="account-menu-identity"><span className="account-menu-avatar">{initials || 'A'}</span><span><b>{name}</b><small>{user?.email || ''}</small></span></div>
      <div className="account-menu-role">{role} account</div>
      <LogoutControl className="account-menu-logout" signOut={signOut} label="Log out" />
    </section>
  </div>
}
