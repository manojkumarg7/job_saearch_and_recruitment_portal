import { ModernSelect } from '../../../components/common/ModernSelect'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bookmark, Building2, ChevronDown, ChevronRight, Filter, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { jobs } from '../../../data/mockData'
import { EmptyState } from '../../../components/common/EmptyState'
import { candidatePortalJobs } from '../../candidate/services/candidatePortalStore'
import { useCandidatePortal } from '../../candidate/hooks/useCandidatePortal'

export function JobListing({
  notify
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All jobs');
  const [saved, setSaved] = useState([]);
  const filtered = jobs.filter(j => (j.title + j.company + j.location + j.tags.join(' ')).toLowerCase().includes(query.toLowerCase()) && (filter === 'All jobs' || j.type === filter));
  return <div className="listing-page"><div className="page-heading"><div><div className="overline">CAREER OPPORTUNITIES</div><h1>Find your next role</h1><p>Curated opportunities at teams building the future.</p></div><span className="muted-count">{filtered.length} open roles</span></div><div className="job-searchbar"><div><Search size={19} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Job title, skill, or company" /></div><span /><div><Building2 size={18} /><input placeholder="City, state, or remote" /></div><button className="button primary" onClick={() => notify('Search updated.')}><Search size={16} /> Search jobs</button></div><div className="filter-row"><span className="filter-label"><Filter size={15} /> Filters</span>{['All jobs', 'Full-time', 'Contract', 'Remote'].map(f => <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f === 'Remote' ? 'Remote' : f)}>{f}</button>)}<button className="sort-button">Most relevant <ChevronDown size={14} /></button></div><div className="jobs-layout"><section className="jobs-results"><p className="results-label">Showing <b>{filtered.length} opportunities</b></p>{filtered.length ? filtered.map(j => <JobRow key={j.id} job={j} saved={saved.includes(j.id)} onSave={() => {
          setSaved(saved.includes(j.id) ? saved.filter(x => x !== j.id) : [...saved, j.id]);
          notify(saved.includes(j.id) ? 'Job removed from saved jobs.' : 'Job saved to your list.');
        }} />) : <EmptyState title="No matching jobs" body="Try a different search or clear your filters." />}</section><aside className="listing-aside"><div className="aside-card spotlight"><span className="spotlight-icon"><Sparkles size={17} /></span><div className="overline">A BETTER MATCH</div><h3>Make your next move count.</h3><p>Create a profile and get matched with roles that fit your skills, goals, and the way you want to work.</p><Link className="button primary full" to="/register">Create your profile <ChevronRight size={15} /></Link><div className="aside-foot"><ShieldCheck size={14} /> Always free for job seekers</div></div><div className="aside-card"><div className="aside-heading"><b>Hiring teams to watch</b><a href="#all">See all</a></div>{[['L', 'Linear', 'Design-forward tools'], ['▲', 'Vercel', 'The frontend cloud'], ['N', 'Notion', 'One workspace. Zero limits.']].map(([m, n, d]) => <div className="watch-row" key={n}><span className="company-mark violet">{m}</span><span><b>{n}</b><small>{d}</small></span><ChevronRight size={15} /></div>)}</div></aside></div></div>;
}

export function JobRow({
  job,
  saved,
  onSave
}) {
  return <article className="job-row"><div className={`company-mark ${job.color}`}>{job.mark}</div><div className="job-row-main"><div className="job-title-line"><Link to={`/jobs/${job.id}`}><h3>{job.title}</h3></Link>{job.featured && <span className="featured-pill">Featured</span>}</div><div className="job-company">{job.company}<span>·</span>{job.location}</div><div className="job-tags">{job.tags.map(t => <span key={t}>{t}</span>)}</div></div><div className="job-row-meta"><span>{job.salary}</span><small>{job.posted}</small></div><button className={`icon-button save-btn ${saved ? 'saved' : ''}`} onClick={onSave} aria-label="Save job"><Bookmark size={18} fill={saved ? 'currentColor' : 'none'} /></button></article>;
}

export function JobDetails({ notify }) {
  const {
    id
  } = useParams();
  const portal = useCandidatePortal();
  const job = candidatePortalJobs.find(j => j.id === id) || candidatePortalJobs[0];
  const isSaved = portal.savedJobIds.includes(String(job.id));
  const isApplied = portal.applications.some(item => item.jobId === String(job.id));
  return <div className="detail-page"><Link className="back-link" to="/jobs"><span className="back-link-icon"><ArrowLeft size={15} /></span><span>Back to jobs</span></Link><div className="detail-grid"><article className="detail-main"><div className="detail-company"><span className={`company-mark ${job.color}`}>{job.mark}</span><span><b>{job.company}</b><small>{job.industry} · Growing team</small></span></div><div className="overline">{job.department.toUpperCase()} · {job.type.toUpperCase()}</div><h1>{job.title}</h1><div className="detail-meta"><span>{job.location}</span><i /><span>{job.experience}</span><i /><span>{job.salary}</span><i /><span>Posted {job.posted}</span></div><div className="job-tags">{job.tags.map(t => <span key={t}>{t}</span>)}</div><hr /><h2>About the role</h2><p>{job.description}</p><h2>Responsibilities</h2><ul>{job.responsibilities.map(item => <li key={item}>{item}</li>)}</ul><h2>What you’ll bring</h2><p>Relevant experience in {job.department.toLowerCase()}, a strong portfolio of your work, and a collaborative mindset. You bring clarity to complex problems and care about the impact of what you build.</p><h2>About {job.company}</h2><p>{job.company} is a {job.industry.toLowerCase()} company building tools for ambitious teams. Join a collaborative group that values curiosity, craft, and meaningful outcomes.</p></article><aside className="detail-aside"><div className="aside-card apply-card"><h3>Ready to make a move?</h3><p>Make this your next chapter.</p><button className="button primary full" disabled={isApplied} onClick={() => { if (!isApplied) { portal.applyToJob(job); notify?.(`Application saved for ${job.title}.`) } }}>{isApplied ? 'Application submitted' : 'Apply now'} <ChevronRight size={15} /></button><button className="button outline full" onClick={() => { portal.toggleSaved(job.id); notify?.(isSaved ? 'Job removed from saved jobs.' : 'Job saved to your list.') }}><Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save job'}</button><small><ShieldCheck size={14} /> Your profile is only shared when you apply</small></div><div className="aside-card"><div className="overline">ROLE DETAILS</div><h3>{job.workMode}</h3><p>{job.department} · {job.education}</p><p>{job.experience} experience · {job.salary}</p></div></aside></div></div>;
}

export function JobCard({
  job
}) {
  const portal = useCandidatePortal()
  const saved = portal.savedJobIds.includes(String(job.id))
  return <article className="rec-card"><div className="rec-top"><span className={`company-mark ${job.color}`}>{job.mark}</span><button className={`icon-button ${saved ? 'saved' : ''}`} onClick={() => portal.toggleSaved(job.id)} aria-label={saved ? 'Remove saved job' : 'Save job'}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button></div><Link to={`/jobs/${job.id}`}><h3>{job.title}</h3></Link><div className="job-company">{job.company}<span>·</span>{job.location.split('·')[0]}</div><div className="rec-bottom"><span>{job.type}</span><b>{job.salary}</b></div></article>;
}

export function CreateJob({
  notify
}) {
  const nav = useNavigate();
  return <><div className="page-heading"><div><div className="overline">HIRING WORKSPACE</div><h1>Post a new job</h1><p>Give great people a reason to join your team.</p></div></div><form className="job-form panel" onSubmit={e => {
      e.preventDefault();
      notify('Backend job endpoint is not connected; draft was not sent.');
      nav('/recruiter/jobs');
    }}><div className="form-section"><h2>Role details</h2><p>Start with the essentials candidates want to know.</p><div className="form-grid"><label className="span-2">Job title<input required placeholder="e.g. Senior Product Designer" /></label><label>Department<ModernSelect><option>Design</option><option>Engineering</option><option>Marketing</option><option>People</option></ModernSelect></label><label>Employment type<ModernSelect><option>Full-time</option><option>Contract</option><option>Part-time</option></ModernSelect></label><label>Location<input placeholder="e.g. New York, NY" /></label><label>Work arrangement<ModernSelect><option>Hybrid</option><option>Remote</option><option>On-site</option></ModernSelect></label><label>Salary range<input placeholder="$120,000 – $160,000" /></label><label>Experience level<ModernSelect><option>Mid-level</option><option>Senior</option><option>Entry-level</option><option>Lead</option></ModernSelect></label><label className="span-2">About the role<textarea required rows="5" placeholder="Share what this person will work on and why it matters..." /></label><label className="span-2">What you'll bring<textarea rows="4" placeholder="Skills, experience, and perspective that will help someone thrive..." /></label></div></div><div className="form-actions"><Link className="button outline" to="/recruiter/jobs">Cancel</Link><button type="button" className="button outline" onClick={() => notify('Backend job endpoint is not connected; draft was not sent.')}>Save draft</button><button className="button primary" type="submit">Publish job <ChevronRight size={15} /></button></div></form></>;
}
