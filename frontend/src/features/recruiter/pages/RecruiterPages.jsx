import { Link } from 'react-router-dom'
import { BriefcaseBusiness, Check, ChevronDown, ChevronRight, Clock3, FileText, Filter, MoreHorizontal, Plus, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { candidates, jobs } from '../../../data/mockData'
import { StatusBadge } from '../../../components/dashboard/StatusBadge'
import StatsCard from '../../../components/dashboard/StatsCard'

export function RecruiterDashboard({
  notify
}) {
  return <><div className="welcome-row"><div><div className="overline">MONDAY, JUNE 16, 2025</div><h1>Good morning, Alex</h1><p>Here’s what’s happening with your hiring today.</p></div><Link className="button primary" to="/recruiter/jobs/create"><Plus size={16} /> Post a job</Link></div><div className="candidate-stats">{[
  { title: 'Active jobs', value: '8', note: '↑ 2 this month', icon: BriefcaseBusiness, tone: 'lavender' },
  { title: 'Applications', value: '246', note: '↑ 12% this week', icon: FileText, tone: 'mint' },
  { title: 'Shortlisted', value: '32', note: 'Across 6 open roles', icon: Sparkles, tone: 'peach' },
  { title: 'Interviews', value: '14', note: '5 scheduled this week', icon: Clock3, tone: 'sky' },
].map((stat) => <StatsCard key={stat.title} {...stat} />)}</div><div className="dashboard-grid"><section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent candidates</h2><p>Strong matches across your open roles.</p></div><Link to="/recruiter/candidates">View all <ChevronRight size={14} /></Link></div><CandidatesTable compact /></section><section className="panel profile-progress"><div className="panel-heading"><div><h2>Hiring pipeline</h2><p>Candidate progress across all roles.</p></div><button className="icon-button"><MoreHorizontal size={18} /></button></div><div className="pipeline-stat"><span>Applications</span><b>246</b><div className="mini-progress blue"><i style={{
              width: '90%'
            }} /></div></div><div className="pipeline-stat"><span>In review</span><b>84</b><div className="mini-progress purple"><i style={{
              width: '60%'
            }} /></div></div><div className="pipeline-stat"><span>Interviews</span><b>32</b><div className="mini-progress orange"><i style={{
              width: '40%'
            }} /></div></div><div className="pipeline-stat"><span>Offers</span><b>8</b><div className="mini-progress green"><i style={{
              width: '20%'
            }} /></div></div></section></div><section className="recommended"><div className="section-heading"><div><div className="overline">YOUR OPEN ROLES</div><h2>Roles getting attention</h2><p>See how your listings are performing.</p></div><Link to="/recruiter/jobs">Manage jobs <ChevronRight size={15} /></Link></div><div className="role-list">{jobs.slice(0, 3).map((j, i) => <div className="role-row" key={j.id}><span className={`company-mark ${j.color}`}>{j.mark}</span><div><b>{j.title}</b><small>{j.location}</small></div><span className="role-apps">{[42, 36, 28][i]} applicants</span><StatusBadge status="Active" /><button className="icon-button" onClick={() => notify('Role options opened')}><MoreHorizontal size={18} /></button></div>)}</div></section></>;
}

export function Candidates({
  label
}) {
  return <><div className="page-heading"><div><div className="overline">TALENT & HIRING</div><h1>{label === 'Talent pool' ? 'Talent pool' : 'Candidates'}</h1><p>{label === 'Talent pool' ? 'A thoughtful shortlist of people who have consented to be considered for future roles.' : 'Review, shortlist, and connect with your next great hire.'}</p></div><button className="button outline"><DownloadIcon /> Export list</button></div><div className="candidate-stats compact-stats">{[['Total candidates', '246'], ['New this week', '38'], ['Shortlisted', '32'], ['Interviews', '14']].map(([t, n]) => <div className="stat-card" key={t}><div className="stat-top"><span>{t}</span></div><strong>{n}</strong></div>)}</div><section className="panel"><div className="panel-heading"><div><h2>Candidate matches</h2><p>Sorted by best fit for your open roles.</p></div><div className="table-controls"><div className="table-search"><Search size={15} /><input placeholder="Search candidates" /></div><button className="button outline compact"><Filter size={14} /> Filters</button></div></div><CandidatesTable /></section>{label === 'Talent pool' && <p className="consent-note"><ShieldCheck size={15} /> Talent pool profiles are retained only with candidate consent. Consent records are reviewed every 12 months.</p>}</>;
}

export function CandidatesTable({
  compact = false
}) {
  return <div className="table-scroll"><table><thead><tr><th>CANDIDATE</th><th>LOCATION</th><th>SKILLS</th><th>MATCH</th><th>STATUS</th><th /></tr></thead><tbody>{candidates.slice(0, compact ? 3 : 5).map(([name, title, loc, score, initials, color, status]) => <tr key={name}><td><span className="table-person"><span className={`person-avatar ${color}`}>{initials}</span><span><b>{name}</b><small>{title}</small></span></span></td><td>{loc}</td><td><span className="skills-pills"><i>Product</i><i>Figma</i>{!compact && <i>Research</i>}</span></td><td><span className="match-score">{score}</span></td><td><StatusBadge status={status} /></td><td><Link className="icon-button" to="/recruiter/candidates/1"><ChevronRight size={16} /></Link></td></tr>)}</tbody></table></div>;
}

export function ManageJobs({
  notify
}) {
  return <><div className="page-heading"><div><div className="overline">YOUR OPEN ROLES</div><h1>Manage jobs</h1><p>Keep your openings moving forward.</p></div><Link className="button primary" to="/recruiter/jobs/create"><Plus size={16} /> Post a job</Link></div><div className="candidate-stats compact-stats">{[['Active jobs', '8'], ['Drafts', '2'], ['Total applications', '246'], ['Avg. time to hire', '18 days']].map(([t, n]) => <div className="stat-card" key={t}><div className="stat-top"><span>{t}</span></div><strong>{n}</strong></div>)}</div><section className="panel"><div className="panel-heading"><div><h2>All job postings</h2><p>10 roles · Updated just now</p></div><div className="table-controls"><div className="table-search"><Search size={15} /><input placeholder="Search roles" /></div><button className="button outline compact"><Filter size={14} /> Status</button></div></div><div className="role-list">{jobs.slice(0, 5).map((j, i) => <div className="role-row" key={j.id}><span className={`company-mark ${j.color}`}>{j.mark}</span><div><b>{j.title}</b><small>{j.location} · Posted {j.posted}</small></div><span className="role-apps">{[42, 36, 28, 19, 12][i]} applicants</span><StatusBadge status={i === 4 ? 'Paused' : 'Active'} /><button className="icon-button" onClick={() => notify('Job options opened')}><MoreHorizontal size={18} /></button></div>)}</div></section></>;
}

export function Interviews({
  notify
}) {
  return <><div className="page-heading"><div><div className="overline">HIRING WORKSPACE</div><h1>Interviews</h1><p>Bring the right people together.</p></div><button className="button primary" onClick={() => notify('Interview scheduler opened.')}><Plus size={16} /> Schedule interview</button></div><div className="candidate-stats compact-stats">{[['This week', '5'], ['Upcoming', '14'], ['Feedback due', '3'], ['Completed', '28']].map(([t, n]) => <div className="stat-card" key={t}><div className="stat-top"><span>{t}</span></div><strong>{n}</strong></div>)}</div><section className="panel"><div className="panel-heading"><div><h2>Upcoming interviews</h2><p>Your schedule for the week of June 16.</p></div><button className="button outline compact">This week <ChevronDown size={14} /></button></div>{[['TUE', '17', 'Phoenix Baker', 'UX Researcher', '10:30 AM · Portfolio review'], ['WED', '18', 'Olivia Rhye', 'Product Designer', '2:00 PM · Hiring manager'], ['THU', '19', 'Candice Wu', 'Product Designer', '11:00 AM · Design panel']].map(([day, date, name, role, time]) => <div className="interview-row" key={name}><div className="interview-date"><small>{day}</small><b>{date}</b></div><div className="person-avatar violet">{name.split(' ').map(x => x[0]).join('')}</div><div><b>{name}</b><small>{role}</small></div><div className="interview-time"><Clock3 size={14} />{time}</div><button className="button outline compact" onClick={() => notify('Interview details opened.')}>Details</button></div>)}</section></>;
}

export function CandidateDetail() {
  const c = candidates[0];
  return <><Link className="back-link" to="/recruiter/candidates">← Back to candidates</Link><div className="page-heading candidate-detail-heading"><div className="table-person"><span className="person-avatar violet large-avatar">OR</span><span><div className="overline">PRODUCT DESIGNER · 98% MATCH</div><h1>{c[0]}</h1><p>Product Designer · San Francisco, CA</p></span></div><div><button className="button outline">Reject</button> <button className="button primary"><Check size={15} /> Shortlist</button></div></div><div className="candidate-stats compact-stats">{[['Experience', '6 years'], ['Location', 'San Francisco'], ['Top skill', 'Product design'], ['Talent pool consent', 'Granted']].map(([t, n]) => <div className="stat-card" key={t}><div className="stat-top"><span>{t}</span></div><strong className="detail-stat">{n}</strong></div>)}</div><div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><h2>About Olivia</h2><p>Product designer focused on thoughtful digital experiences.</p></div></div><h3>Experience</h3><p className="body-copy">Senior Product Designer at Stripe · 2021–Present<br />Product Designer at Headspace · 2019–2021</p><h3>Skills</h3><div className="job-tags"><span>Product design</span><span>Figma</span><span>Prototyping</span><span>Research</span></div><h3>Resume</h3><div className="resume-upload"><FileText size={20} /><span><b>Olivia-Rhye-Resume.pdf</b><small>Uploaded Jun 10, 2025 · 1.8 MB</small></span><button className="button outline compact">View resume</button></div></section><section className="panel"><div className="panel-heading"><div><h2>Hiring activity</h2><p>Product Designer · Linear</p></div></div><div className="timeline"><span><i className="green-bg"><Check size={13} /></i><b>Application received</b><small>Jun 12 · 10:42 AM</small></span><span><i className="purple-bg"><Sparkles size={13} /></i><b>Shortlisted</b><small>Jun 13 · 2:20 PM</small></span></div><button className="button primary full">Schedule interview <ChevronRight size={15} /></button><p className="consent-note"><ShieldCheck size={14} /> Candidate consented to talent pool retention through Jun 2026.</p></section></div></>;
}

export function DownloadIcon() {
  return <FileText size={15} />;
}
