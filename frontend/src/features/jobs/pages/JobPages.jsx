import { ModernSelect } from '../../../components/common/ModernSelect'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bookmark, Building2, ChevronDown, ChevronRight, Filter, Heart, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { jobs } from '../../../data/mockData'
import { EmptyState } from '../../../components/common/EmptyState'
import { candidatePortalJobs } from '../../candidate/services/candidatePortalStore'
import { useCandidatePortal } from '../../candidate/hooks/useCandidatePortal'
import { jobService } from '../services/jobService'
import { mapJob } from '../services/jobAdapter'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { useDelayedLoading } from '../../../hooks/useDelayedLoading'

export function JobListing({
  notify
}) {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [filter, setFilter] = useState('All jobs');
  const [saved, setSaved] = useState([]);
  const [liveJobs, setLiveJobs] = useState(isDemoAuthEnabled ? jobs : []);
  const [loading, setLoading] = useState(!isDemoAuthEnabled);
  const showLoading = useDelayedLoading(loading)
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    if (isDemoAuthEnabled) return undefined;
    let active = true;
    const params = { q: query, location };
    if (filter === 'Remote') params.workMode = 'remote';
    else if (filter === 'Full-time' || filter === 'Contract') params.employmentType = filter === 'Full-time' ? 'full_time' : 'contract';
    jobService.list(params).then(result => { if (active) setLiveJobs((result.jobs || []).map(mapJob)); }).catch(error => { if (active) setLoadError(error.userMessage || 'Could not load open jobs.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query, location, filter]);
  const filtered = liveJobs.filter(j => (j.title + j.company + j.location + (j.tags || []).join(' ')).toLowerCase().includes(query.toLowerCase()) && (filter === 'All jobs' || filter === 'Remote' ? filter !== 'Remote' || String(j.workMode).toLowerCase().includes('remote') : j.type === filter));
  return <div className="listing-page"><div className="page-heading"><div><div className="overline">CAREER OPPORTUNITIES</div><h1>Find your next role</h1><p>Curated opportunities at teams building the future.</p></div><span className="muted-count">{filtered.length} open roles</span></div><div className="job-searchbar"><div><Search size={19} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Job title, skill, or company" /></div><span /><div><Building2 size={18} /><input value={location} onChange={e => setLocation(e.target.value)} placeholder="City, state, or remote" /></div><button className="button primary" onClick={() => notify?.('Search updated.')}><Search size={16} /> Search jobs</button></div><div className="filter-row"><span className="filter-label"><Filter size={15} /> Filters</span>{['All jobs', 'Full-time', 'Contract', 'Remote'].map(f => <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>)}<button className="sort-button">Most relevant <ChevronDown size={14} /></button></div><div className="jobs-layout"><section className="jobs-results"><p className="results-label">Showing <b>{filtered.length} opportunities</b></p>{showLoading ? <p role="status">Loading jobs…</p> : loadError ? <EmptyState title="Jobs could not be loaded" body={loadError} /> : filtered.length ? filtered.map(j => <JobRow key={j.id} job={j} saved={saved.includes(j.id)} onSave={() => {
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
  const { markRecentlyViewed } = portal;
  const [job, setJob] = useState(() => isDemoAuthEnabled ? candidatePortalJobs.find(j => j.id === id) || null : null);
  const [loading, setLoading] = useState(!isDemoAuthEnabled);
  const showLoading = useDelayedLoading(loading)
  const [applying, setApplying] = useState(false);
  const [engagementBusy, setEngagementBusy] = useState(false);
  useEffect(() => {
    if (isDemoAuthEnabled) return undefined;
    let active = true;
    jobService.get(id).then(result => { if (active) setJob(mapJob(result.job)); }).catch(error => { if (active) { setJob(null); notify?.(error.userMessage || 'Could not load this job.', 'error'); } }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, notify]);
  useEffect(() => {
    if (job?.id) queueMicrotask(() => markRecentlyViewed(job.id))
  }, [job?.id, markRecentlyViewed])
  if (loading && showLoading) return <div role="status" className="detail-page">Loading job…</div>;
  if (!job) return <div className="detail-page"><Link className="back-link" to="/jobs">← Back to jobs</Link><EmptyState title="Job not found" body="This role may have closed or is no longer available." /></div>;
  const isSaved = portal.savedJobIds.includes(String(job.id));
  const isLiked = portal.likedJobIds.includes(String(job.id)) || Boolean(job.liked);
  const isApplied = portal.applications.some(item => item.jobId === String(job.id));
  const toggleLike = async () => {
    setEngagementBusy(true)
    try {
      const result = await portal.toggleLiked(job.id, job)
      setJob(current => ({ ...current, liked: result?.liked ?? !isLiked, likeCount: result?.likeCount ?? Math.max(0, (current.likeCount || 0) + (isLiked ? -1 : 1)) }))
      notify?.(isLiked ? 'Job removed from liked jobs.' : 'Job added to liked jobs.')
    } catch (error) { notify?.(error.userMessage || 'Could not update job likes.', 'error') }
    finally { setEngagementBusy(false) }
  }
  return <div className="detail-page"><Link className="back-link" to="/jobs"><span className="back-link-icon"><ArrowLeft size={15} /></span><span>Back to jobs</span></Link><div className="detail-grid"><article className="detail-main"><div className="detail-company"><span className={`company-mark ${job.color}`}>{job.mark}</span><span><b>{job.company}</b><small>{job.industry} · Growing team</small></span></div><div className="overline">{job.department.toUpperCase()} · {job.type.toUpperCase()}</div><h1>{job.title}</h1><div className="detail-meta"><span>{job.location}</span><i /><span>{job.experience}</span><i /><span>{job.salary}</span><i /><span>Posted {job.posted}</span></div><div className="job-tags">{(job.tags || []).map(t => <span key={t}>{t}</span>)}</div><hr /><h2>About the role</h2><p>{job.description}</p><h2>Responsibilities</h2><ul>{(job.responsibilities || []).map(item => <li key={item}>{item}</li>)}</ul><h2>What you’ll bring</h2><ul>{(job.qualifications || []).map(item => <li key={item}>{item}</li>)}</ul><h2>About {job.company}</h2><p>{job.company} is hiring for this opportunity.</p></article><aside className="detail-aside"><div className="aside-card apply-card"><h3>Ready to make a move?</h3><p>Make this your next chapter.</p><button className="button primary full" disabled={isApplied || applying} onClick={async () => { if (isApplied) return; setApplying(true); try { await portal.applyToJob(job); notify?.(`Application saved for ${job.title}.`); } catch (error) { notify?.(error.userMessage || 'Could not submit your application.', 'error'); } finally { setApplying(false); } }}>{applying ? 'Applying…' : isApplied ? 'Application submitted' : 'Apply now'} <ChevronRight size={15} /></button><button className={`button outline full ${isLiked ? 'job-engaged' : ''}`} onClick={toggleLike} disabled={engagementBusy}><Heart size={15} fill={isLiked ? 'currentColor' : 'none'} /> {job.likeCount || 0} likes</button><button className={`button outline full ${isSaved ? 'job-engaged' : ''}`} disabled={engagementBusy} onClick={async () => { setEngagementBusy(true); try { await portal.toggleSaved(job.id, job); notify?.(isSaved ? 'Job removed from saved jobs.' : 'Job saved to your list.'); } catch (error) { notify?.(error.userMessage || 'Could not update saved jobs.', 'error'); } finally { setEngagementBusy(false); } }}><Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save job'}</button><small><ShieldCheck size={14} /> Your profile is only shared when you apply</small></div><div className="aside-card"><div className="overline">ROLE DETAILS</div><h3>{job.workMode}</h3><p>{job.department} · {job.education}</p><p>{job.experience} experience · {job.salary}</p></div></aside></div></div>;
}

export function JobCard({
  job
}) {
  const portal = useCandidatePortal()
  const saved = portal.savedJobIds.includes(String(job.id))
  const [likedOverride, setLikedOverride] = useState(null)
  const [likeCountOverride, setLikeCountOverride] = useState(null)
  const liked = likedOverride ?? (Boolean(job.liked) || portal.likedJobIds.includes(String(job.id)))
  const likeCount = likeCountOverride ?? job.likeCount ?? 0
  const toggleLike = async () => {
    try {
      const result = await portal.toggleLiked(job.id, job)
      setLikedOverride(result?.liked ?? !liked)
      setLikeCountOverride(result?.likeCount ?? Math.max(0, likeCount + (liked ? -1 : 1)))
    } catch (error) { console.error('Could not update job like:', error) }
  }
  return <article className="rec-card"><div className="rec-top"><span className={`company-mark ${job.color}`}>{job.mark}</span><div className="rec-card-engagement"><button className={`icon-button ${liked ? 'liked' : ''}`} onClick={toggleLike} aria-label={liked ? 'Unlike job' : 'Like job'} aria-pressed={liked}><Heart size={17} fill={liked ? 'currentColor' : 'none'} /></button><button className={`icon-button ${saved ? 'saved' : ''}`} onClick={async () => { try { await portal.toggleSaved(job.id, job) } catch (error) { console.error('Could not update saved job:', error) } }} aria-label={saved ? 'Remove saved job' : 'Save job'}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} /></button></div></div><Link to={`/jobs/${job.id}`}><h3>{job.title}</h3></Link><div className="job-company">{job.company}<span>·</span>{job.location.split('·')[0]}</div><div className="rec-bottom"><span>{job.type} · <Heart size={12} /> {likeCount}</span><b>{job.salary}</b></div></article>;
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
