import { ModernSelect } from '../../../components/common/ModernSelect'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, BriefcaseBusiness, Building2, Check, ChevronDown, ChevronRight, Filter, Heart, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'
import { candidatePortalJobs } from '../services/candidatePortalStore'
import { useCandidatePortal } from '../hooks/useCandidatePortal'
import { EmptyState } from '../../../components/common/EmptyState'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { jobService } from '../../jobs/services/jobService'
import { mapJob } from '../../jobs/services/jobAdapter'
import { useDelayedLoading } from '../../../hooks/useDelayedLoading'

const experienceOptions = ['Fresher', '0–1 years', '1–3 years', '3–5 years', '5–10 years', '10+ years']
const experienceFilterRange = (label) => {
  if (label === 'Fresher') return [0, 0]
  if (label === '10+ years') return [10, Infinity]
  const [min, max] = label.split(/[–-]/).map(value => Number.parseFloat(value))
  // The 1–3 band intentionally includes entry-level (0 year) opportunities.
  return [min === 1 ? 0 : min, max]
}
const modeOptions = ['Remote', 'Hybrid', 'Work from Office']
const typeOptions = ['Full-time', 'Part-time', 'Contract', 'Internship']
const salaryOptions = [{ label: 'Any salary', value: 0 }, { label: '$80k+', value: 80000 }, { label: '$120k+', value: 120000 }, { label: '$160k+', value: 160000 }]
const salaryValue = (text) => {
  const value = String(text).toLowerCase().match(/\d+(?:\.\d+)?/)
  if (!value) return 0
  return Number(value[0]) * (text.toLowerCase().includes('k') ? 1000 : 1)
}

export function CandidateJobSearch({ notify, savedOnly = false, likedOnly = false }) {
  const portal = useCandidatePortal()
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [experience, setExperience] = useState([])
  const [workModes, setWorkModes] = useState([])
  const [jobTypes, setJobTypes] = useState([])
  const [department, setDepartment] = useState('')
  const [industry, setIndustry] = useState('')
  const [education, setEducation] = useState('')
  const [company, setCompany] = useState('')
  const [posted, setPosted] = useState('')
  const [skill, setSkill] = useState('')
  const [salary, setSalary] = useState(0)
  const [sort, setSort] = useState('relevance')
  const [page, setPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [serverJobs, setServerJobs] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const showSearchLoading = useDelayedLoading(searchLoading)
  const [searchError, setSearchError] = useState('')
  const pageSize = 5
  useEffect(() => {
    if (isDemoAuthEnabled || savedOnly || likedOnly) return undefined
    let active = true
    const timer = setTimeout(() => {
      setSearchLoading(true)
      setSearchError('')
      const params = { q: query, location, sort: sort === 'relevance' ? undefined : sort, limit: 100, page: 1 }
      if (workModes[0]) params.workMode = workModes[0] === 'Work from Office' ? 'office' : workModes[0].toLowerCase()
      if (jobTypes[0]) params.employmentType = jobTypes[0].toLowerCase().replaceAll('-', '_')
      if (company) params.company = company
      if (department) params.department = department
      if (industry) params.industry = industry
      if (education) params.education = education
      if (skill) params.skill = skill
      if (salary) params.minSalary = salary
      if (posted) params.postedWithinDays = Number(posted)
      if (experience[0]) {
        const range = experienceFilterRange(experience[0])
        params.minExperience = range[0]
        if (Number.isFinite(range[1])) params.maxExperience = range[1]
      }
      jobService.list(params).then((result) => { if (active) setServerJobs((result.jobs || []).map(mapJob)) }).catch((error) => { if (active) setSearchError(error.userMessage || 'Could not search jobs.') }).finally(() => { if (active) setSearchLoading(false) })
    }, 250)
    return () => { active = false; clearTimeout(timer) }
  }, [company, department, education, experience, industry, jobTypes, likedOnly, location, posted, query, salary, savedOnly, skill, sort, workModes])
  const demoJobs = useMemo(() => serverJobs || (portal.jobs.length ? portal.jobs : isDemoAuthEnabled ? candidatePortalJobs : []), [portal.jobs, serverJobs])
  const available = useMemo(() => savedOnly
    ? portal.savedJobs.length ? portal.savedJobs : isDemoAuthEnabled ? demoJobs.filter(job => portal.savedJobIds.includes(String(job.id))) : []
    : likedOnly
      ? portal.likedJobs.length ? portal.likedJobs : isDemoAuthEnabled ? demoJobs.filter(job => portal.likedJobIds.includes(String(job.id))) : []
      : demoJobs, [demoJobs, likedOnly, portal.likedJobIds, portal.likedJobs, portal.savedJobIds, portal.savedJobs, savedOnly])
  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase()
    const result = available.filter(job => {
      const searchable = [job.title, job.company, job.location, job.description, job.department, ...job.tags].join(' ').toLowerCase()
      const locationMatch = !location || job.location.toLowerCase().includes(location.toLowerCase())
      const experienceMatch = !experience.length || experience.some(range => {
        const [min, max] = experienceFilterRange(range)
        const numbers = job.experience?.match(/\d+(?:\.\d+)?/g)?.map(Number) || []
        const jobMin = Number(job.experienceMin ?? numbers[0] ?? 0)
        const jobMax = Number(job.experienceMax ?? numbers[1] ?? jobMin)
        return jobMin <= max && jobMax >= min
      })
      return (!text || searchable.includes(text)) && locationMatch && experienceMatch && (!workModes.length || workModes.includes(job.workMode)) && (!jobTypes.length || jobTypes.includes(job.type)) && (!department || job.department === department) && (!industry || job.industry === industry) && (!education || job.education === education) && (!company || job.company === company) && (!posted || job.postedDays <= Number(posted)) && (!skill || job.tags.some(tag => tag.toLowerCase().includes(skill.toLowerCase()))) && (!salary || salaryValue(job.salary) >= salary)
    })
    if (sort === 'newest') return [...result].sort((a, b) => a.postedDays - b.postedDays)
    if (sort === 'salary') return [...result].sort((a, b) => salaryValue(b.salary) - salaryValue(a.salary))
    if (sort === 'popular') return [...result].sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
    return result
  }, [available, company, department, education, experience, industry, jobTypes, location, posted, query, salary, skill, sort, workModes])
  const filters = [query && ['Keyword', query, () => setQuery('')], location && ['Location', location, () => setLocation('')], ...experience.map(value => ['Experience', value, () => toggle(value, experience, setExperience)]), ...workModes.map(value => ['Work mode', value, () => toggle(value, workModes, setWorkModes)]), ...jobTypes.map(value => ['Job type', value, () => toggle(value, jobTypes, setJobTypes)]), department && ['Department', department, () => setDepartment('')], industry && ['Industry', industry, () => setIndustry('')], education && ['Education', education, () => setEducation('')], company && ['Company', company, () => setCompany('')], posted && ['Posted', `Last ${posted} days`, () => setPosted('')], skill && ['Skill', skill, () => setSkill('')], salary && ['Salary', salaryOptions.find(item => item.value === salary)?.label, () => setSalary(0)]].filter(Boolean)
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = filtered.slice((page - 1) * pageSize, page * pageSize)
  const toggle = (value, values, setter) => { setter(values.includes(value) ? values.filter(item => item !== value) : [...values, value]); setPage(1) }
  const clearAll = () => { setQuery(''); setLocation(''); setExperience([]); setWorkModes([]); setJobTypes([]); setDepartment(''); setIndustry(''); setEducation(''); setCompany(''); setPosted(''); setSkill(''); setSalary(0); setPage(1) }
  const toggleSave = async (job) => { const saved = portal.savedJobIds.includes(String(job.id)); try { await portal.toggleSaved(job.id, job); notify?.(saved ? 'Job removed from saved jobs.' : 'Job saved to your list.') } catch (error) { notify?.(error.userMessage || 'Could not update saved jobs.', 'error') } }
  const toggleLike = async (job) => { const liked = portal.likedJobIds.includes(String(job.id)); try { const result = await portal.toggleLiked(job.id, job); setServerJobs(current => current?.map(item => String(item.id) === String(job.id) ? { ...item, liked: result?.liked ?? !liked, likeCount: result?.likeCount ?? Math.max(0, (item.likeCount || 0) + (liked ? -1 : 1)) } : item) ?? current); notify?.(liked ? 'Job removed from liked jobs.' : 'Job added to liked jobs.') } catch (error) { notify?.(error.userMessage || 'Could not update job likes.', 'error') } }
  const apply = async (job) => { if (portal.applications.some(item => item.jobId === String(job.id))) return notify?.('You have already applied to this role.'); try { await portal.applyToJob(job); notify?.(`Application saved for ${job.title}.`) } catch (error) { notify?.(error.userMessage || 'Could not submit your application.', 'error') } }
  return <div className="candidate-job-search-page">
    <div className="page-heading candidate-search-heading"><div><div className="overline">{savedOnly ? 'YOUR SHORTLIST' : likedOnly ? 'JOBS YOU LIKE' : 'CAREER OPPORTUNITIES'}</div><h1>{savedOnly ? 'Saved jobs' : likedOnly ? 'Liked jobs' : 'Find your next role'}</h1><p>{savedOnly ? 'Pick up where you left off with roles you saved.' : likedOnly ? 'Opportunities you have liked, all in one place.' : 'Search open roles and find work that fits your goals.'}</p></div><span className="muted-count">{filtered.length} {savedOnly ? 'saved roles' : likedOnly ? 'liked roles' : 'open roles'}</span></div>
    <form className="candidate-search-box" onSubmit={event => { event.preventDefault(); setPage(1) }}><label><Search size={18} /><input value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Job title, skills, keywords or company" aria-label="Search by title, skills or company" /></label><i /><label><MapPin size={18} /><input value={location} onChange={event => { setLocation(event.target.value); setPage(1) }} placeholder="Preferred location" aria-label="Preferred location" /></label><ModernSelect className="search-experience" icon={BriefcaseBusiness} aria-label="Experience range" value={experience[0] || ''} onChange={event => { setExperience(event.target.value ? [event.target.value] : []); setPage(1) }}><option value="">Experience</option>{experienceOptions.map(item => <option key={item}>{item}</option>)}</ModernSelect><button className="button primary" type="submit"><Search size={15} /> Search</button></form>
    <div className="candidate-mobile-filterbar"><button className="mobile-filter-launch" onClick={() => setMobileFiltersOpen(true)}><Filter size={15} /> Filters{filters.length > 0 && <span>{filters.length}</span>}</button><div className="mobile-filter-scroll">{[['Remote', () => toggle('Remote', workModes, setWorkModes), workModes.includes('Remote')], ['Hybrid', () => toggle('Hybrid', workModes, setWorkModes), workModes.includes('Hybrid')], ['Office', () => toggle('Work from Office', workModes, setWorkModes), workModes.includes('Work from Office')], ['Full-time', () => toggle('Full-time', jobTypes, setJobTypes), jobTypes.includes('Full-time')], ['Contract', () => toggle('Contract', jobTypes, setJobTypes), jobTypes.includes('Contract')], ['1–3 yrs', () => toggle('1–3 years', experience, setExperience), experience.includes('1–3 years')], ['3–5 yrs', () => toggle('3–5 years', experience, setExperience), experience.includes('3–5 years')], ['5–10 yrs', () => toggle('5–10 years', experience, setExperience), experience.includes('5–10 years')]].map(([label, onClick, active]) => <button key={label} className={active ? 'active' : ''} onClick={onClick}>{label}</button>)}</div><ModernSelect aria-label="Sort jobs" value={sort} onChange={event => setSort(event.target.value)}><option value="relevance">Relevant</option><option value="newest">Newest</option><option value="salary">Salary</option><option value="popular">Popular</option></ModernSelect></div>
    {mobileFiltersOpen && <button className="candidate-filter-scrim" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters" />}
    <div className="candidate-search-layout"><aside className={`candidate-filters panel ${mobileFiltersOpen ? 'mobile-filter-open' : ''}`}><div className="candidate-filter-heading"><h2><SlidersHorizontal size={16} /> Filters</h2><button type="button" className="mobile-filter-close" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters"><X size={18} /></button><button type="button" onClick={clearAll}>Clear all</button></div>
      <FilterSection title="Experience">{experienceOptions.map(item => <CheckOption key={item} label={item} checked={experience.includes(item)} onChange={() => toggle(item, experience, setExperience)} />)}</FilterSection>
      <FilterSection title="Salary range"><ModernSelect value={salary} onChange={event => setSalary(Number(event.target.value))}>{salaryOptions.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</ModernSelect></FilterSection>
      <FilterSection title="Work mode">{modeOptions.map(item => <CheckOption key={item} label={item} checked={workModes.includes(item)} onChange={() => toggle(item, workModes, setWorkModes)} />)}</FilterSection>
      <FilterSection title="Job type">{typeOptions.map(item => <CheckOption key={item} label={item} checked={jobTypes.includes(item)} onChange={() => toggle(item, jobTypes, setJobTypes)} />)}</FilterSection>
      <FilterSection title="Department"><ModernSelect value={department} onChange={event => setDepartment(event.target.value)}><option value="">All departments</option>{unique('department', available).map(item => <option key={item}>{item}</option>)}</ModernSelect></FilterSection>
      <FilterSection title="Industry"><ModernSelect value={industry} onChange={event => setIndustry(event.target.value)}><option value="">All industries</option>{unique('industry', available).map(item => <option key={item}>{item}</option>)}</ModernSelect></FilterSection>
      <FilterSection title="Education"><ModernSelect value={education} onChange={event => setEducation(event.target.value)}><option value="">Any education</option><option>Bachelor’s degree</option></ModernSelect></FilterSection>
      <FilterSection title="Company"><ModernSelect value={company} onChange={event => setCompany(event.target.value)}><option value="">All companies</option>{unique('company', available).map(item => <option key={item}>{item}</option>)}</ModernSelect></FilterSection>
      <FilterSection title="Date posted"><ModernSelect value={posted} onChange={event => setPosted(event.target.value)}><option value="">Any time</option><option value="1">Past 24 hours</option><option value="3">Past 3 days</option><option value="7">Past week</option></ModernSelect></FilterSection>
      <FilterSection title="Skills"><input className="candidate-filter-input" value={skill} onChange={event => setSkill(event.target.value)} placeholder="e.g. React, Figma" /></FilterSection>
    </aside><section className="candidate-job-results"><div className="candidate-results-toolbar"><span>Showing <b>{filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> jobs</span><label>Sort by <ModernSelect value={sort} onChange={event => setSort(event.target.value)}><option value="relevance">Relevance</option><option value="newest">Newest</option><option value="salary">Salary</option><option value="popular">Most liked</option></ModernSelect></label></div>
      {filters.length > 0 && <div className="candidate-active-filters">{filters.map(([type, value, remove], index) => <button key={`${type}-${value}-${index}`} onClick={remove}>{type}: {value} <span>×</span></button>)}<button className="clear-filter-link" onClick={clearAll}>Clear all</button></div>}
      {showSearchLoading ? <div className="candidate-job-card-list" role="status" aria-live="polite"><div className="panel candidate-results-loading"><span className="candidate-results-spinner" aria-hidden="true" />Loading jobs…</div></div> : searchError ? <div className="panel candidate-search-empty"><EmptyState title="Job search unavailable" body={searchError} /></div> : current.length ? <div className="candidate-job-card-list">{current.map(job => {
        const isSaved = portal.savedJobIds.includes(String(job.id))
        const isLiked = portal.likedJobIds.includes(String(job.id))
        const isApplied = portal.applications.some(item => item.jobId === String(job.id))
        return <article className="candidate-job-card" key={job.id}><div className="candidate-job-card-top"><span className={`company-mark ${job.color}`}>{job.mark}</span><div><Link to={`/jobs/${job.id}`}><h2>{job.title}</h2></Link><p>{job.company} <span>·</span> {job.industry}</p></div><div className="candidate-job-engagement"><button className={`candidate-like-button ${isLiked ? 'liked' : ''}`} onClick={() => toggleLike(job)} aria-label={isLiked ? 'Unlike job' : 'Like job'} aria-pressed={isLiked}><Heart size={17} fill={isLiked ? 'currentColor' : 'none'} /><span>{job.likeCount || 0}</span></button><button className={`candidate-save-button ${isSaved ? 'saved' : ''}`} onClick={() => toggleSave(job)} aria-label={isSaved ? 'Remove saved job' : 'Save job'}><Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} /></button></div></div><div className="candidate-job-facts"><span><MapPin size={14} />{job.location}</span><span><BriefcaseBusiness size={14} />{job.experience}</span><span><Building2 size={14} />{job.workMode}</span><b>{job.salary}</b></div><p className="candidate-job-description">{job.description}</p><div className="candidate-job-skills">{(job.tags || []).map(tag => <span key={tag}>{tag}</span>)}</div><div className="candidate-job-card-footer"><span>Posted {job.posted} <i>·</i> {job.type}</span><div><Link className="button outline compact" to={`/jobs/${job.id}`}>View details</Link><button className="button primary compact" onClick={() => apply(job)} disabled={isApplied}>{isApplied ? <><Check size={14} /> Applied</> : 'Apply now'}</button></div></div></article>
      })}</div> : <div className="panel candidate-search-empty"><EmptyState title={savedOnly ? 'No saved jobs yet' : 'No roles match these filters'} body={savedOnly ? 'Save interesting opportunities and they will appear here.' : 'Try adjusting your search or removing a few filters.'} />{(savedOnly || filters.length > 0) && <div className="candidate-empty-actions">{savedOnly ? <Link className="button outline" to="/jobs">Browse jobs</Link> : <button className="button outline" onClick={clearAll}>Clear filters</button>}</div>}</div>}
      {filtered.length > pageSize && <div className="candidate-pagination"><button className="button outline compact" disabled={page === 1} onClick={() => setPage(currentPage => currentPage - 1)}>Previous</button><span>Page {page} of {pages}</span><button className="button outline compact" disabled={page === pages} onClick={() => setPage(currentPage => currentPage + 1)}>Next <ChevronRight size={13} /></button></div>}
    </section></div>
  </div>
}

function unique(field, jobs) { return [...new Set(jobs.map(job => job[field]).filter(Boolean))].sort() }
function FilterSection({ title, children }) { return <details className="candidate-filter-section" open><summary>{title}<ChevronDown size={14} /></summary><div>{children}</div></details> }
function CheckOption({ label, checked, onChange }) { return <label className="candidate-check-option"><input type="checkbox" checked={checked} onChange={onChange} /><span>{label}</span></label> }

