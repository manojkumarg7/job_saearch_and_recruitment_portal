import { ModernSelect } from '../../../components/common/ModernSelect'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays, Check, ChevronRight, Clock3, FileText, Heart, Search, Upload, Users } from 'lucide-react'
import { candidatePortalJobs } from '../services/candidatePortalStore'
import { useCandidatePortal } from '../hooks/useCandidatePortal'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { StatusBadge } from '../../../components/dashboard/StatusBadge'
import StatsCard from '../../../components/dashboard/StatsCard'
import { JobCard } from '../../jobs/pages/JobPages'
import { DataPagination } from '../../../components/common/DataPagination'
import { useDataPagination } from '../../../components/common/useDataPagination'

const initials = (name = '') => name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'AM'
const completionFor = (profile) => {
  const fields = [profile.name, profile.email, profile.phone, profile.headline, profile.about, profile.skills, Number.parseFloat(profile.experience) > 0, profile.education, profile.resumeData || profile.resumeName]
  const complete = fields.filter(value => Array.isArray(value) ? value.length > 0 : typeof value === 'boolean' ? value : String(value ?? '').trim().length > 0).length
  return Math.round((complete / fields.length) * 100)
}

export function CandidateDashboard() {
  const portal = useCandidatePortal()
  const { profile, applications: applied } = portal
  const completion = completionFor(profile)
  const counts = {
    applied: applied.length,
    shortlisted: applied.filter(item => item.status === 'Shortlisted').length,
    interviews: applied.filter(item => item.status === 'Interview Scheduled').length,
    rejected: applied.filter(item => item.status === 'Rejected').length,
  }
  const recentApplications = applied.slice(0, 4)
  const recentJobs = [...(portal.jobs.length ? portal.jobs : isDemoAuthEnabled ? candidatePortalJobs : [])].sort((a, b) => a.postedDays - b.postedDays).slice(0, 3)
  const recentlyViewedJobs = portal.recentlyViewedJobIds.map((id) => portal.jobs.find((job) => String(job.id) === String(id))).filter(Boolean).slice(0, 3)
  const popularJobs = [...portal.jobs].filter((job) => job.likeCount > 0).sort((a, b) => b.likeCount - a.likeCount).slice(0, 3)
  return <>
    <div className="candidate-welcome"><div><div className="overline">CANDIDATE WORKSPACE</div><h1>Welcome back, {profile.name.split(' ')[0]} <span>✳</span></h1><p>Your next opportunity is closer than you think. Here’s your job search at a glance.</p></div><Link className="button primary" to="/jobs"><Search size={16} /> Search jobs <ChevronRight size={15} /></Link></div>
    <div className="candidate-dashboard-grid">
      <Link className="candidate-profile-summary panel" to="/candidate/profile" aria-label={`Profile completion ${completion} percent. Open profile to update.`}><div className="candidate-summary-top"><div className="candidate-summary-identity"><span className="candidate-profile-avatar">{initials(profile.name)}</span><span><small>PROFILE COMPLETION</small><b>{completion}%</b></span></div><span className="completion-ring" style={{ '--completion': `${completion}%` }}><b>{completion}%</b></span></div><div className="profile-progress"><span style={{ width: `${completion}%` }} /></div><p>Complete your profile to improve your visibility with recruiters.</p><span className="text-link">Update your profile <ArrowUpRight size={14} /></span></Link>
      <div className="candidate-metrics">{[
        { title: 'Total applications', value: counts.applied, note: 'Across all opportunities', icon: FileText, tone: 'lavender' },
        { title: 'Shortlisted', value: counts.shortlisted, note: 'Moving forward', icon: Check, tone: 'mint' },
        { title: 'Interviews', value: counts.interviews, note: 'Scheduled with teams', icon: CalendarDays, tone: 'peach' },
        { title: 'Rejected', value: counts.rejected, note: 'Keep your momentum', icon: Clock3, tone: 'sky' },
      ].map(stat => <StatsCard key={stat.title} {...stat} />)}</div>
    </div>
    <div className="dashboard-grid candidate-lower-grid"><section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent application activity</h2><p>Updates on your active opportunities.</p></div><Link to="/candidate/applications">View all <ChevronRight size={14} /></Link></div>{recentApplications.length ? <div className="activity-list">{recentApplications.map(item => { const job = portal.jobs.find(entry => entry.id === item.jobId) || candidatePortalJobs.find(entry => entry.id === item.jobId); return <div className="activity-item" key={item.id}><span className={`company-mark ${job?.color || 'violet'}`}>{job?.mark || item.company?.[0]}</span><div><b>{item.role}</b><small>{item.company} · {item.date}</small></div><StatusBadge status={item.status} /></div>})}</div> : <div className="candidate-empty-inline">No applications yet. <Link to="/jobs">Explore open jobs</Link></div>}<div className="panel-footer"><Link to="/candidate/applications">See all applications <ChevronRight size={14} /></Link></div></section>
      <section className="panel candidate-quick-links"><div className="panel-heading"><div><h2>Keep moving forward</h2><p>Make the most of your profile.</p></div></div><Link to="/candidate/profile"><span><Users size={17} /></span><b>Update your profile</b><ChevronRight size={15} /></Link><Link to="/candidate/saved-jobs"><span><BriefcaseBusiness size={17} /></span><b>Review saved jobs</b><ChevronRight size={15} /></Link><Link to="/candidate/liked-jobs"><span><Heart size={17} /></span><b>View liked jobs</b><ChevronRight size={15} /></Link><Link to="/candidate/interviews"><span><CalendarDays size={17} /></span><b>Prepare for interviews</b><ChevronRight size={15} /></Link></section></div>
    <section className="recommended candidate-recommended"><div className="section-heading"><div><div className="overline">RECENTLY POSTED</div><h2>Fresh opportunities</h2><p>New roles to explore, selected for your interests.</p></div><Link to="/jobs">Browse all jobs <ChevronRight size={15} /></Link></div><div className="recommended-grid">{recentJobs.map(job => <JobCard key={job.id} job={job} />)}</div></section>
    {recentlyViewedJobs.length > 0 && <section className="recommended candidate-recommended"><div className="section-heading"><div><div className="overline">PICK UP WHERE YOU LEFT OFF</div><h2>Recently viewed</h2><p>Jobs you opened recently.</p></div></div><div className="recommended-grid">{recentlyViewedJobs.map(job => <JobCard key={job.id} job={job} />)}</div></section>}
    {popularJobs.length > 0 && <section className="recommended candidate-recommended"><div className="section-heading"><div><div className="overline">CANDIDATE INTEREST</div><h2>Most liked jobs</h2><p>Roles candidates are showing interest in.</p></div><Link to="/jobs">Explore jobs <ChevronRight size={15} /></Link></div><div className="recommended-grid">{popularJobs.map(job => <JobCard key={job.id} job={job} />)}</div></section>}
  </>
}

export function Applications() {
  const { applications: items } = useCandidatePortal()
  const pagination = useDataPagination(items, 25)
  const stats = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'].map(status => [status, items.filter(item => item.status === status).length])
  return <><div className="page-heading"><div><div className="overline">YOUR JOB SEARCH</div><h1>My applications</h1><p>Keep track of every opportunity in one place.</p></div><Link className="button primary" to="/jobs"><Search size={16} /> Find jobs</Link></div><div className="application-status-grid">{stats.map(([label, count]) => <div key={label}><span>{label}</span><b>{count}</b></div>)}</div><section className="panel"><div className="panel-heading"><div><h2>Application history</h2><p>{items.length} applications · Latest activity at the top.</p></div></div>{items.length ? <><div className="table-scroll"><table><thead><tr><th>ROLE</th><th>COMPANY</th><th>DATE APPLIED</th><th>STATUS</th><th /></tr></thead><tbody>{pagination.items.map(item => <tr key={item.id}><td><Link to={`/jobs/${item.jobId}`}><b>{item.role}</b></Link><small><span className="visually-hidden">Job type: </span>{candidatePortalJobs.find(job => job.id === item.jobId)?.type || 'Full-time'}</small></td><td>{item.company}</td><td>{item.date}</td><td><StatusBadge status={item.status} /></td><td><Link className="icon-button" to={`/jobs/${item.jobId}`} aria-label={`View ${item.role}`}><ChevronRight size={17} /></Link></td></tr>)}</tbody></table></div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} /></> : <EmptyPanel title="No applications yet" text="When you apply to a role, its progress will show up here." action="Search jobs" href="/jobs" />}</section></>
}

export function Profile({ notify }) {
  const portal = useCandidatePortal()
  const [profile, setProfile] = useState(portal.profile)
  const [skillsText, setSkillsText] = useState(portal.profile.skills.join(', '))
  const [locationsText, setLocationsText] = useState(portal.profile.preferredLocations.join(', '))
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setProfile(portal.profile)
      setSkillsText(portal.profile.skills.join(', '))
      setLocationsText(portal.profile.preferredLocations.join(', '))
    })
    return () => cancelAnimationFrame(frame)
  }, [portal.profile])
  const change = (field) => (event) => setProfile(current => ({ ...current, [field]: event.target.value }))
  const cancelEdit = () => {
    setProfile(portal.profile)
    setSkillsText(portal.profile.skills.join(', '))
    setLocationsText(portal.profile.preferredLocations.join(', '))
    setIsEditing(false)
  }
  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    const updatedProfile = { ...profile, skills: skillsText.split(',').map(item => item.trim()).filter(Boolean), preferredLocations: locationsText.split(',').map(item => item.trim()).filter(Boolean) }
    try {
      const savedProfile = await portal.saveProfile(updatedProfile)
      setProfile(savedProfile)
      setIsEditing(false)
      notify?.(isDemoAuthEnabled ? 'Your profile was saved on this device.' : 'Your profile was saved.')
    } catch (error) { notify?.(error.userMessage || 'Could not save your profile.', 'error') }
    finally { setSaving(false) }
  }
  const onResume = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      notify?.('Demo resumes must be 2 MB or smaller.', 'error')
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = async () => {
      const updatedProfile = { ...profile, resumeName: file.name, resumeData: reader.result }
      setSaving(true)
      try {
        const savedProfile = await portal.saveProfile(updatedProfile)
        setProfile(savedProfile)
        notify?.(`${file.name} added to your profile.`)
      } catch (error) { notify?.(error.userMessage || 'Could not save the resume.', 'error') }
      finally { setSaving(false); event.target.value = '' }
    }
    reader.onerror = () => notify?.('Could not read this file. Please choose another resume.', 'error')
    reader.readAsDataURL(file)
  }
  return <><div className="page-heading"><div><div className="overline">YOUR CAREER PROFILE</div><h1>My profile</h1><p>Help the right opportunities find you.</p></div><div className="profile-heading-actions"><span className="profile-completion-pill">{completionFor(profile)}% complete</span>{!isEditing && <button className="button primary" type="button" onClick={() => setIsEditing(true)}>Update profile</button>}</div></div><form className="panel candidate-profile-form" onSubmit={save}><div className="profile-cover" /><div className="profile-edit-head"><span className="profile-big-avatar">{initials(profile.name)}</span><div><h2>{profile.name}</h2><p>{profile.headline}</p><span className="open-to"><i /> Open to opportunities</span></div></div><div className="form-grid profile-fields"><label>Full name<input name="name" value={profile.name} onChange={change('name')} required disabled={!isEditing || saving} /></label><label>Email address<input type="email" name="email" value={profile.email} onChange={change('email')} required disabled={!isEditing || saving} /></label><label>Phone number<input name="phone" value={profile.phone} onChange={change('phone')} disabled={!isEditing || saving} /></label><label>Current location<input name="location" value={profile.location} onChange={change('location')} disabled={!isEditing || saving} /></label><label className="span-2">Professional headline<input name="headline" value={profile.headline} onChange={change('headline')} disabled={!isEditing || saving} /></label><label>Current company<input name="currentCompany" value={profile.currentCompany} onChange={change('currentCompany')} disabled={!isEditing || saving} /></label><label>Designation<input name="designation" value={profile.designation} onChange={change('designation')} disabled={!isEditing || saving} /></label><label>Total experience<input name="experience" value={profile.experience} onChange={change('experience')} disabled={!isEditing || saving} /></label><label>Education<input name="education" value={profile.education} onChange={change('education')} disabled={!isEditing || saving} /></label><label className="span-2">About<textarea name="about" rows="4" value={profile.about} onChange={change('about')} disabled={!isEditing || saving} /></label><label className="span-2">Skills (comma separated)<input value={skillsText} onChange={event => setSkillsText(event.target.value)} disabled={!isEditing || saving} /></label><label className="span-2">Preferred locations (comma separated)<input value={locationsText} onChange={event => setLocationsText(event.target.value)} disabled={!isEditing || saving} /></label><label>Expected salary<input name="expectedSalary" value={profile.expectedSalary} onChange={change('expectedSalary')} disabled={!isEditing || saving} /></label><label>Notice period<ModernSelect name="noticePeriod" value={profile.noticePeriod} onChange={change('noticePeriod')} disabled={!isEditing || saving}><option value="">Select notice period</option><option>Immediate</option><option>15 days</option><option>30 days</option><option>60 days</option><option>90 days</option></ModernSelect></label></div><div className="resume-upload"><FileText size={20} /><span><b>{profile.resumeName || 'Add your resume'}</b><small>PDF or DOC up to 2 MB · {isDemoAuthEnabled ? 'Stored locally in demo mode' : 'Saved to your account'}</small></span>{profile.resumeData && <a className="button outline compact" href={profile.resumeData} download={profile.resumeName}>Download</a>}{isEditing && <label className={`button outline compact resume-choose ${saving ? 'disabled' : ''}`}><Upload size={13} /> {profile.resumeName ? 'Replace' : 'Upload'}<input type="file" accept=".pdf,.doc,.docx" onChange={onResume} disabled={saving} /></label>}</div>{isEditing && <div className="profile-form-actions"><button className="button outline" type="button" onClick={cancelEdit} disabled={saving}>Cancel</button><button className="button primary" type="submit" disabled={saving}>{saving ? 'Saving…' : <><Check size={15} /> Save changes</>}</button></div>}</form></>
}

export function Interviews() {
  const { interviews } = useCandidatePortal()
  const upcoming = interviews.filter(item => item.status === 'Scheduled')
  const pagination = useDataPagination(upcoming, 12)
  return <><div className="page-heading"><div><div className="overline">YOUR NEXT CONVERSATION</div><h1>Interviews</h1><p>Everything you need to feel prepared and confident.</p></div></div><div className="interview-card-list">{pagination.items.map(item => { const date = new Date(item.date); return <article className="panel candidate-interview-card" key={item.id}><div className="candidate-interview-date"><b>{date.getDate()}</b><span>{date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()}</span></div><div className="candidate-interview-main"><div className="overline">{item.type.toUpperCase()}</div><h2>{item.role}</h2><p>{item.company} · {item.interviewer}</p><div className="candidate-interview-meta"><span><Clock3 size={14} /> {date.toLocaleString()}</span><span><BriefcaseBusiness size={14} /> {item.location || 'Meeting details pending'}</span></div></div><Link className="button outline" to="/candidate/applications">View application <ChevronRight size={14} /></Link></article> })}{!upcoming.length && <EmptyPanel title="No interviews scheduled" text="Scheduled interviews will appear here." action="View applications" href="/candidate/applications" />}</div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} /><section className="panel interview-prep"><span><CalendarDays size={19} /></span><div><h3>Get ready for your interviews</h3><p>Review the role, revisit your application, and prepare a few thoughtful questions for the team.</p></div></section></>
}

export function Notifications({ notify }) {
  const portal = useCandidatePortal()
  const markRead = async (id) => { try { await portal.markNotificationRead(id) } catch (error) { notify?.(error.userMessage || 'Could not update notification.', 'error') } }
  const markAll = async () => { try { await portal.markAllNotificationsRead() } catch (error) { notify?.(error.userMessage || 'Could not update notifications.', 'error') } }
  return <><div className="page-heading"><div><div className="overline">STAY IN THE LOOP</div><h1>Notifications</h1><p>Updates about your applications and profile.</p></div><button className="button outline" onClick={markAll} disabled={!portal.notifications.some(item => !item.read)}>Mark all as read</button></div><section className="panel candidate-notifications">{portal.notifications.length ? portal.notifications.map(item => <article className={`candidate-notification ${item.read ? '' : 'unread'}`} key={item.id}><span className="notification-icon"><Bell size={17} /></span><div><b>{item.title}</b><p>{item.body}</p><small>{item.time}</small></div>{!item.read && <button className="button outline compact" onClick={() => markRead(item.id)}>Mark read</button>}</article>) : <div className="candidate-empty-inline">You're all caught up. New application and interview updates will appear here.</div>}</section></>
}

export function RecommendedJobs() {
  const portal = useCandidatePortal()
  const skills = portal.profile.skills.map(skill => skill.toLowerCase())
  const jobs = portal.jobs.length ? portal.jobs : isDemoAuthEnabled ? candidatePortalJobs : []
  const matches = jobs.map(job => ({ job, score: (job.tags || []).filter(tag => tag.toLowerCase && skills.some(skill => tag.toLowerCase().includes(skill) || skill.includes(tag.toLowerCase()))).length })).sort((a, b) => b.score - a.score || a.job.postedDays - b.job.postedDays).slice(0, 6)
  return <><div className="page-heading"><div><div className="overline">MATCHED TO YOUR PROFILE</div><h1>Recommended jobs</h1><p>Roles selected using the skills in your candidate profile.</p></div><Link className="button outline" to="/candidate/profile">Update preferences <ChevronRight size={14} /></Link></div><div className="recommended-grid candidate-recommended-grid">{matches.map(({ job, score }) => <div className="candidate-match-wrap" key={job.id}><JobCard job={job} /><span className="match-pill">{score ? `${Math.min(98, 78 + score * 6)}% skills match` : 'New opportunity'}</span></div>)}</div></>
}

function EmptyPanel({ title, text, action, href }) {
  return <div className="candidate-empty"><span><BriefcaseBusiness size={19} /></span><h3>{title}</h3><p>{text}</p><Link className="button primary" to={href}>{action} <ChevronRight size={14} /></Link></div>
}
