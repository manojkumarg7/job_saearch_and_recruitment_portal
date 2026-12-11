import { ModernSelect } from '../../../components/common/ModernSelect'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Bell, BriefcaseBusiness, CalendarDays, Check, ChevronRight, Clock3, FileText, Search, Upload, Users } from 'lucide-react'
import { candidatePortalJobs } from '../services/candidatePortalStore'
import { useCandidatePortal } from '../hooks/useCandidatePortal'
import { StatusBadge } from '../../../components/dashboard/StatusBadge'
import StatsCard from '../../../components/dashboard/StatsCard'
import { JobCard } from '../../jobs/pages/JobPages'

const initials = (name = '') => name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'AM'
const completionFor = (profile) => Math.round(['name', 'email', 'phone', 'headline', 'about', 'skills', 'experience', 'education', 'resumeName'].filter(key => Array.isArray(profile[key]) ? profile[key].length : String(profile[key] || '').trim()).length / 9 * 100)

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
  const recentJobs = [...candidatePortalJobs].sort((a, b) => a.postedDays - b.postedDays).slice(0, 3)
  return <>
    <div className="candidate-welcome"><div><div className="overline">CANDIDATE WORKSPACE</div><h1>Welcome back, {profile.name.split(' ')[0]} <span>✳</span></h1><p>Your next opportunity is closer than you think. Here’s your job search at a glance.</p></div><Link className="button primary" to="/jobs"><Search size={16} /> Search jobs <ChevronRight size={15} /></Link></div>
    <div className="candidate-dashboard-grid">
      <section className="candidate-profile-summary panel"><div className="candidate-summary-top"><div className="candidate-summary-identity"><span className="candidate-profile-avatar">{initials(profile.name)}</span><span><small>PROFILE COMPLETION</small><b>{completion}%</b></span></div><span className="completion-ring" style={{ '--completion': `${completion}%` }}><b>{completion}%</b></span></div><div className="profile-progress"><span style={{ width: `${completion}%` }} /></div><p>Complete your profile to improve your visibility with recruiters.</p><Link className="text-link" to="/candidate/profile">Complete your profile <ArrowUpRight size={14} /></Link></section>
      <div className="candidate-metrics">{[
        { title: 'Total applications', value: counts.applied, note: 'Across all opportunities', icon: FileText, tone: 'lavender' },
        { title: 'Shortlisted', value: counts.shortlisted, note: 'Moving forward', icon: Check, tone: 'mint' },
        { title: 'Interviews', value: counts.interviews, note: 'Scheduled with teams', icon: CalendarDays, tone: 'peach' },
        { title: 'Rejected', value: counts.rejected, note: 'Keep your momentum', icon: Clock3, tone: 'sky' },
      ].map(stat => <StatsCard key={stat.title} {...stat} />)}</div>
    </div>
    <div className="dashboard-grid candidate-lower-grid"><section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent application activity</h2><p>Updates on your active opportunities.</p></div><Link to="/candidate/applications">View all <ChevronRight size={14} /></Link></div>{recentApplications.length ? <div className="activity-list">{recentApplications.map(item => <div className="activity-item" key={item.id}><span className={`company-mark ${candidatePortalJobs.find(job => job.id === item.jobId)?.color || 'violet'}`}>{candidatePortalJobs.find(job => job.id === item.jobId)?.mark || item.company[0]}</span><div><b>{item.role}</b><small>{item.company} · {item.date}</small></div><StatusBadge status={item.status} /></div>)}</div> : <div className="candidate-empty-inline">No applications yet. <Link to="/jobs">Explore open jobs</Link></div>}<div className="panel-footer"><Link to="/candidate/applications">See all applications <ChevronRight size={14} /></Link></div></section>
      <section className="panel candidate-quick-links"><div className="panel-heading"><div><h2>Keep moving forward</h2><p>Make the most of your profile.</p></div></div><Link to="/candidate/profile"><span><Users size={17} /></span><b>Update your profile</b><ChevronRight size={15} /></Link><Link to="/candidate/saved-jobs"><span><BriefcaseBusiness size={17} /></span><b>Review saved jobs</b><ChevronRight size={15} /></Link><Link to="/candidate/interviews"><span><CalendarDays size={17} /></span><b>Prepare for interviews</b><ChevronRight size={15} /></Link></section></div>
    <section className="recommended candidate-recommended"><div className="section-heading"><div><div className="overline">RECENTLY POSTED</div><h2>Fresh opportunities</h2><p>New roles to explore, selected for your interests.</p></div><Link to="/jobs">Browse all jobs <ChevronRight size={15} /></Link></div><div className="recommended-grid">{recentJobs.map(job => <JobCard key={job.id} job={job} />)}</div></section>
  </>
}

export function Applications() {
  const { applications: items } = useCandidatePortal()
  const stats = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'].map(status => [status, items.filter(item => item.status === status).length])
  return <><div className="page-heading"><div><div className="overline">YOUR JOB SEARCH</div><h1>My applications</h1><p>Keep track of every opportunity in one place.</p></div><Link className="button primary" to="/jobs"><Search size={16} /> Find jobs</Link></div><div className="application-status-grid">{stats.map(([label, count]) => <div key={label}><span>{label}</span><b>{count}</b></div>)}</div><section className="panel"><div className="panel-heading"><div><h2>Application history</h2><p>{items.length} applications · Latest activity at the top.</p></div></div>{items.length ? <div className="table-scroll"><table><thead><tr><th>ROLE</th><th>COMPANY</th><th>DATE APPLIED</th><th>STATUS</th><th /></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><Link to={`/jobs/${item.jobId}`}><b>{item.role}</b></Link><small>{candidatePortalJobs.find(job => job.id === item.jobId)?.type || 'Full-time'}</small></td><td>{item.company}</td><td>{item.date}</td><td><StatusBadge status={item.status} /></td><td><Link className="icon-button" to={`/jobs/${item.jobId}`} aria-label={`View ${item.role}`}><ChevronRight size={17} /></Link></td></tr>)}</tbody></table></div> : <EmptyPanel title="No applications yet" text="When you apply to a role, its progress will show up here." action="Search jobs" href="/jobs" />}</section></>
}

export function Profile({ notify }) {
  const portal = useCandidatePortal()
  const [profile, setProfile] = useState(portal.profile)
  const [skillsText, setSkillsText] = useState(portal.profile.skills.join(', '))
  const [locationsText, setLocationsText] = useState(portal.profile.preferredLocations.join(', '))
  const save = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const next = Object.fromEntries(['name', 'email', 'phone', 'location', 'headline', 'about', 'experience', 'education', 'currentCompany', 'designation', 'expectedSalary', 'noticePeriod'].map(key => [key, form.get(key)]))
    const updatedProfile = { ...profile, ...next, skills: skillsText.split(',').map(item => item.trim()).filter(Boolean), preferredLocations: locationsText.split(',').map(item => item.trim()).filter(Boolean) }
    portal.update(current => ({ ...current, profile: updatedProfile }))
    setProfile(updatedProfile)
    notify?.('Your profile was saved on this device.')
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
    reader.onload = () => {
      const updatedProfile = { ...profile, resumeName: file.name, resumeData: reader.result }
      portal.update(current => ({ ...current, profile: updatedProfile }))
      setProfile(updatedProfile)
      notify?.(`${file.name} added to your demo profile.`)
    }
    reader.onerror = () => notify?.('Could not read this file. Please choose another resume.', 'error')
    reader.readAsDataURL(file)
  }
  return <><div className="page-heading"><div><div className="overline">YOUR CAREER PROFILE</div><h1>My profile</h1><p>Help the right opportunities find you.</p></div><span className="profile-completion-pill">{completionFor(profile)}% complete</span></div><form className="panel candidate-profile-form" onSubmit={save}><div className="profile-cover" /><div className="profile-edit-head"><span className="profile-big-avatar">{initials(profile.name)}</span><div><h2>{profile.name}</h2><p>{profile.headline}</p><span className="open-to"><i /> Open to opportunities</span></div></div><div className="form-grid profile-fields"><label>Full name<input name="name" defaultValue={profile.name} required /></label><label>Email address<input type="email" name="email" defaultValue={profile.email} required /></label><label>Phone number<input name="phone" defaultValue={profile.phone} /></label><label>Current location<input name="location" defaultValue={profile.location} /></label><label className="span-2">Professional headline<input name="headline" defaultValue={profile.headline} /></label><label>Current company<input name="currentCompany" defaultValue={profile.currentCompany} /></label><label>Designation<input name="designation" defaultValue={profile.designation} /></label><label>Total experience<input name="experience" defaultValue={profile.experience} /></label><label>Education<input name="education" defaultValue={profile.education} /></label><label className="span-2">About<textarea name="about" rows="4" defaultValue={profile.about} /></label><label className="span-2">Skills (comma separated)<input value={skillsText} onChange={event => setSkillsText(event.target.value)} /></label><label className="span-2">Preferred locations (comma separated)<input value={locationsText} onChange={event => setLocationsText(event.target.value)} /></label><label>Expected salary<input name="expectedSalary" defaultValue={profile.expectedSalary} /></label><label>Notice period<ModernSelect name="noticePeriod" defaultValue={profile.noticePeriod}><option>Immediate</option><option>15 days</option><option>30 days</option><option>60 days</option><option>90 days</option></ModernSelect></label></div><div className="resume-upload"><FileText size={20} /><span><b>{profile.resumeName || 'Add your resume'}</b><small>PDF or DOC up to 2 MB · Stored locally in demo mode</small></span>{profile.resumeData && <a className="button outline compact" href={profile.resumeData} download={profile.resumeName}>Download</a>}<label className="button outline compact resume-choose"><Upload size={13} /> {profile.resumeName ? 'Replace' : 'Upload'}<input type="file" accept=".pdf,.doc,.docx" onChange={onResume} /></label></div><div className="profile-form-actions"><button className="button primary" type="submit"><Check size={15} /> Save profile</button></div></form></>
}

export function Interviews() {
  const upcoming = [{ day: '15', month: 'DEC', time: '10:30 AM', company: 'Figma', role: 'UX Designer', type: 'Portfolio review', interviewer: 'Jordan Lee · Design Lead', mode: 'Video call' }, { day: '18', month: 'DEC', time: '2:00 PM', company: 'Notion', role: 'Senior Product Designer', type: 'Hiring manager chat', interviewer: 'Sam Rivera · Product', mode: 'Video call' }]
  return <><div className="page-heading"><div><div className="overline">YOUR NEXT CONVERSATION</div><h1>Interviews</h1><p>Everything you need to feel prepared and confident.</p></div></div><div className="interview-card-list">{upcoming.map(item => <article className="panel candidate-interview-card" key={`${item.company}-${item.day}`}><div className="candidate-interview-date"><b>{item.day}</b><span>{item.month}</span></div><div className="candidate-interview-main"><div className="overline">{item.type.toUpperCase()}</div><h2>{item.role}</h2><p>{item.company} · {item.interviewer}</p><div className="candidate-interview-meta"><span><Clock3 size={14} /> {item.time}</span><span><BriefcaseBusiness size={14} /> {item.mode}</span></div></div><Link className="button outline" to="/candidate/applications">View application <ChevronRight size={14} /></Link></article>)}</div><section className="panel interview-prep"><span><CalendarDays size={19} /></span><div><h3>Get ready for your interviews</h3><p>Review the role, revisit your application, and prepare a few thoughtful questions for the team.</p></div></section></>
}

export function Notifications() {
  const portal = useCandidatePortal()
  const markRead = (id) => portal.update(current => ({ ...current, notifications: current.notifications.map(item => item.id === id ? { ...item, read: true } : item) }))
  const markAll = () => portal.update(current => ({ ...current, notifications: current.notifications.map(item => ({ ...item, read: true })) }))
  return <><div className="page-heading"><div><div className="overline">STAY IN THE LOOP</div><h1>Notifications</h1><p>Updates about your applications and profile.</p></div><button className="button outline" onClick={markAll}>Mark all as read</button></div><section className="panel candidate-notifications">{portal.notifications.map(item => <article className={`candidate-notification ${item.read ? '' : 'unread'}`} key={item.id}><span className="notification-icon"><Bell size={17} /></span><div><b>{item.title}</b><p>{item.body}</p><small>{item.time}</small></div>{!item.read && <button className="button outline compact" onClick={() => markRead(item.id)}>Mark read</button>}</article>)}</section></>
}

export function RecommendedJobs() {
  const portal = useCandidatePortal()
  const skills = portal.profile.skills.map(skill => skill.toLowerCase())
  const matches = candidatePortalJobs.map(job => ({ job, score: job.tags.filter(tag => skills.some(skill => tag.toLowerCase().includes(skill) || skill.includes(tag.toLowerCase()))).length })).sort((a, b) => b.score - a.score || a.job.postedDays - b.job.postedDays).slice(0, 6)
  return <><div className="page-heading"><div><div className="overline">MATCHED TO YOUR PROFILE</div><h1>Recommended jobs</h1><p>Roles selected using the skills in your candidate profile.</p></div><Link className="button outline" to="/candidate/profile">Update preferences <ChevronRight size={14} /></Link></div><div className="recommended-grid candidate-recommended-grid">{matches.map(({ job, score }) => <div className="candidate-match-wrap" key={job.id}><JobCard job={job} /><span className="match-pill">{score ? `${Math.min(98, 78 + score * 6)}% skills match` : 'New opportunity'}</span></div>)}</div></>
}

function EmptyPanel({ title, text, action, href }) {
  return <div className="candidate-empty"><span><BriefcaseBusiness size={19} /></span><h3>{title}</h3><p>{text}</p><Link className="button primary" to={href}>{action} <ChevronRight size={14} /></Link></div>
}
