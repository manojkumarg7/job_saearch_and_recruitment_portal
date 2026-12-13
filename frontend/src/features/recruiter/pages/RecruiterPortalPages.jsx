import { ModernSelect } from '../../../components/common/ModernSelect'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BarChart3, Bell, BriefcaseBusiness, CalendarDays, Check, ChevronRight, Clock3, Download, FileText, Heart, Mail, MapPin, Pencil, Phone, Plus, Search, ShieldCheck, SlidersHorizontal, Star, Trash2, UserCheck, Users, X } from 'lucide-react'
import { mapCandidate, useRecruiterPortal } from '../hooks/useRecruiterPortal'
import { recruiterService } from '../services/recruiterService'
import { StatusBadge } from '../../../components/dashboard/StatusBadge'
import StatsCard from '../../../components/dashboard/StatsCard'
import { EmptyState } from '../../../components/common/EmptyState'
import { DataPagination } from '../../../components/common/DataPagination'
import { useDataPagination } from '../../../components/common/useDataPagination'
import { isDemoAuthEnabled } from '../../auth/services/authService'
import { useDelayedLoading } from '../../../hooks/useDelayedLoading'

const statusOptions = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected']
const filterText = value => String(value ?? '').trim().toLowerCase()
const candidateYears = value => Number.parseFloat(String(value ?? '').match(/\d+(?:\.\d+)?/)?.[0] || '0')
const salaryAmount = value => {
  const raw = String(value ?? '').trim().toLowerCase()
  const amount = Number(raw.replace(/[^\d.]/g, ''))
  return Number.isFinite(amount) ? amount * (raw.includes('k') ? 1000 : 1) : 0
}

export function RecruiterDashboard() {
  const portal = useRecruiterPortal()
  const recruiterName = String(portal.user?.name || portal.user?.fullName || '').trim().split(/\s+/)[0] || 'Recruiter'
  const companyName = portal.company?.name || portal.user?.recruiterProfile?.companyName || portal.user?.recruiterProfile?.company || ''
  const activeJobs = portal.jobs.filter(job => job.status === 'Active').length
  const newApplications = portal.applications.filter(application => application.status === 'Applied').length
  const shortlisted = portal.applications.filter(application => application.status === 'Shortlisted').length
  const scheduled = portal.interviews.filter(interview => interview.status === 'Scheduled').length
  const selected = portal.applications.filter(application => application.status === 'Selected').length
  const stats = [
    { title: 'Active jobs', value: activeJobs, note: 'Open for applications', icon: BriefcaseBusiness, tone: 'lavender' },
    { title: 'Total applications', value: portal.applications.length, note: 'Across your roles', icon: FileText, tone: 'mint' },
    { title: 'New applications', value: newApplications, note: 'Need your review', icon: Users, tone: 'peach' },
    { title: 'Shortlisted', value: shortlisted, note: 'Candidates in progress', icon: UserCheck, tone: 'sky' },
    { title: 'Interviews scheduled', value: scheduled, note: 'Upcoming conversations', icon: CalendarDays, tone: 'lavender' },
    { title: 'Selected', value: selected, note: 'Offers and successful hires', icon: Check, tone: 'mint' },
    { title: 'Total likes', value: portal.jobs.reduce((total, job) => total + (job.likeCount || 0), 0), note: 'Candidate interest in your jobs', icon: Heart, tone: 'peach' },
  ]
  const stages = statusOptions.map(status => ({ status, count: portal.applications.filter(item => item.status === status).length }))
  const maximum = Math.max(...stages.map(stage => stage.count), 1)
  return <><div className="recruiter-welcome"><div><div className="overline">RECRUITER WORKSPACE</div><h1>Welcome back, {recruiterName}</h1><p>{companyName ? `You’re hiring for ${companyName}. ` : ''}Your hiring pipeline, applications and team activity in one place.</p></div><Link className="button primary" to="/recruiter/jobs/create"><Plus size={16} /> Post a job</Link></div><div className="recruiter-stats-grid">{stats.map(stat => <StatsCard key={stat.title} {...stat} />)}</div><div className="dashboard-grid recruiter-dashboard-grid"><section className="panel"><div className="panel-heading"><div><h2>Hiring pipeline</h2><p>Candidate progress across your open roles.</p></div><Link to="/recruiter/applications">Manage applications <ChevronRight size={14} /></Link></div><div className="recruiter-pipeline">{stages.map((stage, index) => <div className="recruiter-pipeline-stage" key={stage.status}><div><span>{stage.status}</span><b>{stage.count}</b></div><span className={`pipeline-track pipeline-tone-${index}`}><i style={{ width: `${Math.max(6, stage.count / maximum * 100)}%` }} /></span></div>)}</div></section><section className="panel recruiter-activity"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates from your hiring team.</p></div><Link to="/recruiter/notifications">View all</Link></div>{portal.applications.slice(0, 4).map(application => { const candidate = portal.candidates.find(item => item.id === application.candidateId); const job = portal.jobs.find(item => item.id === application.jobId); return <div className="recruiter-activity-item" key={application.id}><span className={`person-avatar ${candidate?.color || 'violet'}`}>{candidate?.initials}</span><div><b>{candidate?.name || 'Candidate'} applied</b><small>{job?.title || 'Open role'} · {application.date}</small></div><StatusBadge status={application.status} /></div> })}</section></div><section className="recommended"><div className="section-heading"><div><div className="overline">YOUR OPEN ROLES</div><h2>Roles getting attention</h2><p>Monitor new applications and keep each opening moving.</p></div><Link to="/recruiter/jobs">Manage jobs <ChevronRight size={15} /></Link></div><div className="role-list">{portal.jobs.filter(job => job.status === 'Active').slice(0, 4).map(job => <div className="role-row" key={job.id}><span className="company-mark violet">{job.title[0]}</span><div><b>{job.title}</b><small>{job.location} · {job.workMode}</small></div><span className="role-apps">{job.applications} applicants</span><StatusBadge status={job.status} /><Link className="icon-button" to="/recruiter/applications" aria-label={`View ${job.title} applications`}><ChevronRight size={17} /></Link></div>)}</div></section></>
}

export function RecruiterJobForm({ notify }) {
  const portal = useRecruiterPortal()
  const { id } = useParams()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const existing = portal.jobs.find(job => job.id === id)
  const submit = async (event, status, formElement = event.currentTarget) => {
    event.preventDefault()
    if (!formElement || !formElement.reportValidity()) return
    const form = new FormData(formElement)
    setSubmitting(true)
    try {
      await portal.saveJob({
        ...(existing || {}), id: existing?.id, title: form.get('title'), company: form.get('company'), description: form.get('description'),
        skills: String(form.get('skills')).split(',').map(value => value.trim()).filter(Boolean), experienceMin: Number(form.get('experienceMin')),
        experienceMax: Number(form.get('experienceMax')), location: form.get('location'), workMode: form.get('workMode'),
        employmentType: form.get('employmentType'), salary: form.get('salary'), openings: Number(form.get('openings')),
        education: form.get('education'), responsibilities: form.get('responsibilities'), qualifications: form.get('qualifications'),
        deadline: form.get('deadline'), status,
      })
      notify?.(status === 'Draft' ? 'Job saved as a draft.' : existing ? 'Job posting updated.' : 'Job published successfully.')
      navigate('/recruiter/jobs')
    } catch (error) { notify?.(error.userMessage || 'Could not save this job.', 'error') }
    finally { setSubmitting(false) }
  }
  return <><div className="page-heading"><div><div className="overline">HIRING WORKSPACE</div><h1>{existing ? 'Edit job posting' : 'Post a job'}</h1><p>Share the role details candidates need to take the next step.</p></div><Link className="button outline" to="/recruiter/jobs">Cancel</Link></div><form className="panel recruiter-job-form" onSubmit={event => submit(event, 'Active')}><div className="recruiter-form-section"><h2>Role details</h2><p>Start with a clear title and a compelling description.</p><div className="form-grid"><label>Job title<input name="title" defaultValue={existing?.title} placeholder="e.g. Senior Product Designer" required /></label><label>Company name<input name="company" defaultValue={existing?.company || portal.company.name || portal.user?.recruiterProfile?.companyName} required /></label><label className="span-2">Job description<textarea name="description" rows="4" defaultValue={existing?.description} placeholder="Describe the opportunity and what makes it meaningful..." required /></label><label className="span-2">Required skills<input name="skills" defaultValue={existing?.skills?.join(', ')} placeholder="React, Figma, stakeholder management" required /></label><label>Minimum experience (years)<input name="experienceMin" type="number" min="0" defaultValue={existing?.experienceMin ?? 3} required /></label><label>Maximum experience (years)<input name="experienceMax" type="number" min="0" defaultValue={existing?.experienceMax ?? 6} required /></label><label>Job location<input name="location" defaultValue={existing?.location} placeholder="City, state or Remote" required /></label><label>Work mode<ModernSelect name="workMode" defaultValue={existing?.workMode || 'Hybrid'}><option>Remote</option><option>Hybrid</option><option>Work from Office</option></ModernSelect></label><label>Employment type<ModernSelect name="employmentType" defaultValue={existing?.employmentType || 'Full-time'}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></ModernSelect></label><label>Salary range<input name="salary" defaultValue={existing?.salary} placeholder="$120k–$160k" /></label><label>Number of openings<input name="openings" type="number" min="1" defaultValue={existing?.openings || 1} required /></label><label>Education requirements<input name="education" defaultValue={existing?.education} placeholder="Bachelor’s degree or equivalent experience" /></label><label>Application deadline<input name="deadline" type="date" defaultValue={existing?.deadline} /></label><label className="span-2">Responsibilities<textarea name="responsibilities" rows="3" defaultValue={existing?.responsibilities?.join?.('\n') || existing?.responsibilities} placeholder="What will the successful candidate own?" /></label><label className="span-2">Qualifications<textarea name="qualifications" rows="3" defaultValue={existing?.qualifications?.join?.('\n') || existing?.qualifications} placeholder="Experience, skills, and qualifications..." /></label></div></div><div className="recruiter-form-actions"><button className="button outline" type="button" disabled={submitting} onClick={event => submit(event, 'Draft', event.currentTarget.form)}>Save as draft</button><button className="button primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : existing ? 'Update and publish' : 'Publish job'} <ChevronRight size={15} /></button></div></form></>
}

export function RecruiterManageJobs({ notify }) {
  const portal = useRecruiterPortal()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [likesPanel, setLikesPanel] = useState(null)
  const [likesLoading, setLikesLoading] = useState(false)
  const showLikesLoading = useDelayedLoading(likesLoading)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const jobs = portal.jobs.filter(job => `${job.title} ${job.company} ${job.location}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All' || job.status === filter))
  const pagination = useDataPagination(jobs, 25)
  const setStatus = async (job, status) => { try { await portal.saveJob({ ...job, status }); notify?.(`“${job.title}” is now ${status.toLowerCase()}.`) } catch (error) { notify?.(error.userMessage || 'Could not update this job.', 'error') } }
  const showLikes = async (job) => {
    setLikesLoading(true)
    setLikesPanel({ job, candidates: [], error: '' })
    try {
      const result = await portal.getJobLikes(job.id)
      setLikesPanel({ job, candidates: result.candidates || [], error: '' })
    } catch (error) { setLikesPanel({ job, candidates: [], error: error.userMessage || 'Could not load job engagement.' }) }
    finally { setLikesLoading(false) }
  }
  useEffect(() => {
    if (!pendingDelete) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) setPendingDelete(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pendingDelete, deleting])
  const deleteJob = async () => {
    if (!pendingDelete || deleting) return
    setDeleting(true)
    try {
      const result = await portal.deleteJob(pendingDelete)
      notify?.(result.message || 'Job deleted.')
      setPendingDelete(null)
    } catch (error) { notify?.(error.userMessage || 'Could not delete this job.', 'error') }
    finally { setDeleting(false) }
  }
  return <>
    <div className="page-heading"><div><div className="overline">YOUR OPEN ROLES</div><h1>Manage jobs</h1><p>Review drafts, update postings and track applicants by role.</p></div><Link className="button primary" to="/recruiter/jobs/create"><Plus size={16} /> Post a job</Link></div>
    <div className="candidate-stats compact-stats recruiter-job-stats">{[['Active jobs', portal.jobs.filter(job => job.status === 'Active').length, BriefcaseBusiness], ['Drafts', portal.jobs.filter(job => job.status === 'Draft').length, FileText], ['Applications', portal.applications.length, Users], ['Total likes', portal.jobs.reduce((sum, job) => sum + (job.likeCount || 0), 0), Heart], ['Closed', portal.jobs.filter(job => job.status === 'Closed').length, X]].map(([title, value, Icon]) => <div className="stat-card" key={title}><div className="stat-top"><span>{title}</span><Icon size={16} aria-hidden="true" /></div><strong>{value}</strong></div>)}</div>
    {likesPanel && <section className="panel recruiter-likes-panel"><div className="panel-heading"><div><h2>People who liked {likesPanel.job.title}</h2><p>Only candidate name and public profile details are shown.</p></div><button type="button" className="icon-button" onClick={() => setLikesPanel(null)} aria-label="Close engagement insights"><X size={17} /></button></div>{showLikesLoading ? <p role="status">Loading engagement…</p> : likesPanel.error ? <EmptyState title="Engagement unavailable" body={likesPanel.error} /> : likesPanel.candidates.length ? likesPanel.candidates.map(candidate => <article className="recruiter-like-candidate" key={candidate.id}><span className="person-avatar violet">{candidate.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span><div><b>{candidate.name}</b><small>{candidate.designation || 'Candidate'} · {candidate.experience} years · {candidate.location || 'Location not listed'}</small><div className="candidate-job-skills">{candidate.skills.map(skillName => <span key={skillName}>{skillName}</span>)}</div></div><time>{new Date(candidate.likedAt).toLocaleDateString()}</time></article>) : <EmptyState title="No likes yet" body="Candidate interest will appear here when someone likes this role." />}</section>}
    <section className="panel"><div className="panel-heading recruiter-table-heading"><div><h2>Job postings</h2><p>{portal.jobs.length} roles in your workspace.</p></div><div className="table-controls"><div className="table-search"><Search size={15} /><input value={query} onChange={event => { setQuery(event.target.value); pagination.setPage(1) }} placeholder="Search jobs" /></div><ModernSelect className="recruiter-select" value={filter} onChange={event => { setFilter(event.target.value); pagination.setPage(1) }}><option>All</option><option>Active</option><option>Draft</option><option>Closed</option></ModernSelect></div></div>
      <div className="recruiter-job-list">{jobs.length ? pagination.items.map(job => <article className="recruiter-job-row" key={job.id}><span className="company-mark violet">{job.title[0]}</span><div className="recruiter-job-row-main"><b>{job.title}</b><small>{job.company} · {job.location} · {job.workMode}</small></div><div className="recruiter-job-meta-row"><span className="role-apps">{job.applications} applications</span><StatusBadge status={job.status} /></div><div className="recruiter-job-actions"><button className="button outline compact job-action-likes" onClick={() => showLikes(job)} aria-label={`View ${job.likeCount || 0} likes for ${job.title}`} title={`${job.likeCount || 0} likes`}><Heart size={14} /> <span>{job.likeCount || 0}</span></button><Link className="button outline compact job-action-edit" to={`/recruiter/jobs/edit/${job.id}`} aria-label={`Edit ${job.title}`} title="Edit job"><Pencil size={14} /><span>Edit</span></Link>{job.status === 'Draft' ? <button className="button outline compact job-action-status" onClick={() => setStatus(job, 'Active')} aria-label={`Publish ${job.title}`} title="Publish job"><Check size={14} /><span>Publish</span></button> : job.status === 'Active' ? <button className="button outline compact job-action-status" onClick={() => setStatus(job, 'Closed')} aria-label={`Close ${job.title}`} title="Close job"><X size={14} /><span>Close</span></button> : <button className="button outline compact job-action-status" onClick={() => setStatus(job, 'Active')} aria-label={`Reopen ${job.title}`} title="Reopen job"><BriefcaseBusiness size={14} /><span>Reopen</span></button>}<button className="button outline compact recruiter-delete-button job-action-delete" onClick={() => setPendingDelete(job)} aria-label={`Delete ${job.title}`} title="Delete job"><Trash2 size={15} /></button></div></article>) : <EmptyState title="No job postings found" body="Adjust your search or create a job posting." />}</div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} />
    </section>
    {pendingDelete && <div className="recruiter-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !deleting) setPendingDelete(null) }}>
      <section className="panel recruiter-review-modal recruiter-job-delete-modal" role="dialog" aria-modal="true" aria-labelledby="recruiter-delete-title">
        <button type="button" className="recruiter-modal-close" onClick={() => !deleting && setPendingDelete(null)} aria-label="Close delete confirmation"><X size={18} /></button>
        <span className="recruiter-delete-modal-icon"><Trash2 size={18} /></span>
        <h2 id="recruiter-delete-title">Delete this job?</h2>
        <p>{Number(pendingDelete.applications || 0) > 0
          ? `“${pendingDelete.title}” and its ${pendingDelete.applications} application(s), including scheduled interviews, will be permanently deleted. This action cannot be undone.`
          : `“${pendingDelete.title}” will be permanently deleted. This action cannot be undone.`}</p>
        <div className="recruiter-review-actions">
          <button type="button" className="button outline" onClick={() => setPendingDelete(null)} disabled={deleting}>Cancel</button>
          <button type="button" className="button recruiter-job-delete-confirm" onClick={deleteJob} disabled={deleting}>
            <Trash2 size={14} /> {deleting ? 'Deleting…' : 'Delete job'}
          </button>
        </div>
      </section>
    </div>}
  </>
}

export function RecruiterCandidateSearch({ notify }) {
  const portal = useRecruiterPortal()
  const [query, setQuery] = useState('')
  const [skill, setSkill] = useState('')
  const [experience, setExperience] = useState('')
  const [location, setLocation] = useState('')
  const [preferredLocation, setPreferredLocation] = useState('')
  const [currentCompany, setCurrentCompany] = useState('')
  const [previousCompany, setPreviousCompany] = useState('')
  const [designation, setDesignation] = useState('')
  const [industry, setIndustry] = useState('')
  const [education, setEducation] = useState('')
  const [notice, setNotice] = useState('')
  const [profileUpdated, setProfileUpdated] = useState('')
  const [currentCtc, setCurrentCtc] = useState('')
  const [expectedCtc, setExpectedCtc] = useState('')
  const [employmentType, setEmploymentType] = useState('')
  const [sort, setSort] = useState('relevance')
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const size = 5
  const filtered = useMemo(() => {
    const text = filterText(query)
    const results = portal.candidates.filter(candidate => {
      const candidateText = filterText([candidate.name, candidate.email, candidate.headline, candidate.about, candidate.designation, candidate.currentCompany, candidate.previousCompany, candidate.location, candidate.preferredLocation, candidate.industry, candidate.education, ...(candidate.skills || [])].join(' '))
      const years = candidateYears(candidate.experience)
      const currentSalary = salaryAmount(candidate.currentCtc)
      const expectedSalary = salaryAmount(candidate.expectedCtc || candidate.expectedSalary)
      const salaryMatch = (value, amount) => !value || (value === 'under' ? amount > 0 && amount < 100000 : value === 'range' ? amount >= 100000 && amount <= 150000 : amount > 150000)
      const contains = (value, filter) => !filter || filterText(value).includes(filterText(filter))
      return (!text || candidateText.includes(text)) && (!skill || (candidate.skills || []).some(item => contains(item, skill))) && (!experience || (experience === '10+' ? years >= 10 : years === Number(experience))) && contains(candidate.location, location) && contains(candidate.preferredLocation || candidate.preferredLocations?.join(' '), preferredLocation) && contains(candidate.currentCompany, currentCompany) && contains(candidate.previousCompany, previousCompany) && contains(candidate.designation, designation) && contains(candidate.industry, industry) && contains(candidate.education, education) && contains(candidate.noticePeriod, notice) && (!profileUpdated || candidate.updatedDays <= Number(profileUpdated)) && salaryMatch(currentCtc, currentSalary) && salaryMatch(expectedCtc, expectedSalary) && contains(candidate.employmentType, employmentType)
    })
    if (sort === 'experience') results.sort((a, b) => candidateYears(b.experience) - candidateYears(a.experience))
    if (sort === 'relevance') results.sort((a, b) => candidateYears(b.score) - candidateYears(a.score))
    return results
  }, [portal.candidates, query, skill, experience, location, preferredLocation, currentCompany, previousCompany, designation, industry, education, notice, profileUpdated, currentCtc, expectedCtc, employmentType, sort])
  const filters = [skill, experience, location, preferredLocation, currentCtc, expectedCtc, currentCompany, previousCompany, designation, industry, education, notice, profileUpdated, employmentType].filter(Boolean)
  const pageCount = Math.max(1, Math.ceil(filtered.length / size))
  const currentPage = Math.min(page, pageCount)
  const current = filtered.slice((currentPage - 1) * size, currentPage * size)
  const clearAll = () => { setQuery(''); setSkill(''); setExperience(''); setLocation(''); setPreferredLocation(''); setCurrentCtc(''); setExpectedCtc(''); setCurrentCompany(''); setPreviousCompany(''); setDesignation(''); setIndustry(''); setEducation(''); setNotice(''); setProfileUpdated(''); setEmploymentType(''); setPage(1) }
  const toggleShortlist = async (candidate) => {
    const selected = portal.shortlist.includes(candidate.id)
    try {
      await portal.toggleShortlist(candidate.id)
      notify?.(selected ? 'Candidate removed from shortlist.' : 'Candidate added to shortlist.')
    } catch (error) { notify?.(error.userMessage || 'Could not update the shortlist.', 'error') }
  }
  const contact = (candidate) => {
    if (candidate.phone) window.location.href = `tel:${candidate.phone}`
    else if (candidate.email) window.location.href = `mailto:${candidate.email}`
    else notify?.('This candidate has not added contact details to their profile.', 'error')
  }
  return <><div className="page-heading"><div><div className="overline">TALENT DISCOVERY</div><h1>Search candidates</h1><p>Find professionals by skills, experience, and hiring preferences.</p></div></div><form className="recruiter-search-box" onSubmit={event => { event.preventDefault(); setPage(1) }}><label><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Skills, keywords or candidate name" /></label><label><BriefcaseBusiness size={17} /><input value={designation} onChange={event => setDesignation(event.target.value)} placeholder="Designation" /></label><label><Users size={17} /><input value={currentCompany} onChange={event => setCurrentCompany(event.target.value)} placeholder="Current company" /></label><button className="button primary"><Search size={15} /> Search</button></form>{filtersOpen && <button className="recruiter-filter-scrim" onClick={() => setFiltersOpen(false)} aria-label="Close candidate filters" />}<div className="recruiter-candidate-layout"><aside className={`panel recruiter-candidate-filters ${filtersOpen ? 'open' : ''}`}><div className="recruiter-filter-heading"><h2><SlidersHorizontal size={15} /> Advanced filters</h2><button className="recruiter-filter-close" onClick={() => setFiltersOpen(false)} type="button" aria-label="Close filters"><X size={17} /></button><button type="button" onClick={clearAll}>Clear all</button></div><div className="recruiter-filter-content"><RecruiterFilter label="Key skills"><input value={skill} onChange={event => setSkill(event.target.value)} placeholder="e.g. Figma, React" /></RecruiterFilter><RecruiterFilter label="Total experience"><ModernSelect value={experience} onChange={event => setExperience(event.target.value)}><option value="">Any experience</option>{['0', '1', '2', '3', '4', '5', '6', '7', '8', '10+'].map(value => <option key={value} value={value}>{value === '0' ? 'Fresher' : `${value}${value === '10+' ? ' years' : ' years'}`}</option>)}</ModernSelect></RecruiterFilter><RecruiterFilter label="Current location"><input value={location} onChange={event => setLocation(event.target.value)} placeholder="City or region" /></RecruiterFilter><RecruiterFilter label="Preferred location"><input value={preferredLocation} onChange={event => setPreferredLocation(event.target.value)} placeholder="City or remote" /></RecruiterFilter><RecruiterFilter label="Current CTC"><ModernSelect value={currentCtc} onChange={event => setCurrentCtc(event.target.value)}><option value="">Any current salary</option><option value="under">Under $100k</option><option value="range">$100k–$150k</option><option value="over">$150k+</option></ModernSelect></RecruiterFilter><RecruiterFilter label="Expected CTC"><ModernSelect value={expectedCtc} onChange={event => setExpectedCtc(event.target.value)}><option value="">Any expected salary</option><option value="under">Under $100k</option><option value="range">$100k–$150k</option><option value="over">$150k+</option></ModernSelect></RecruiterFilter><RecruiterFilter label="Notice period"><ModernSelect value={notice} onChange={event => setNotice(event.target.value)}><option value="">Any notice period</option><option>Immediate</option><option>15 days</option><option>30 days</option><option>60 days</option></ModernSelect></RecruiterFilter><RecruiterFilter label="Current company"><input value={currentCompany} onChange={event => setCurrentCompany(event.target.value)} placeholder="Company" /></RecruiterFilter><RecruiterFilter label="Previous company"><input value={previousCompany} onChange={event => setPreviousCompany(event.target.value)} placeholder="Company" /></RecruiterFilter><RecruiterFilter label="Designation"><input value={designation} onChange={event => setDesignation(event.target.value)} placeholder="Role or title" /></RecruiterFilter><RecruiterFilter label="Industry"><ModernSelect value={industry} onChange={event => setIndustry(event.target.value)}><option value="">Any industry</option>{['Technology', 'Design Tools', 'SaaS', 'Fintech'].map(value => <option key={value}>{value}</option>)}</ModernSelect></RecruiterFilter><RecruiterFilter label="Education"><input value={education} onChange={event => setEducation(event.target.value)} placeholder="Degree or field" /></RecruiterFilter><RecruiterFilter label="Employment type"><ModernSelect value={employmentType} onChange={event => setEmploymentType(event.target.value)}><option value="">Any employment type</option><option>Full-time</option><option>Contract</option><option>Part-time</option></ModernSelect></RecruiterFilter><RecruiterFilter label="Profile updated"><ModernSelect value={profileUpdated} onChange={event => setProfileUpdated(event.target.value)}><option value="">Any time</option><option value="7">Past week</option><option value="14">Past 2 weeks</option><option value="30">Past month</option></ModernSelect></RecruiterFilter></div><button className="button primary recruiter-apply-filter" onClick={() => setFiltersOpen(false)}>Show {filtered.length} candidates</button></aside>
    <section className="recruiter-candidate-results">
      <div className="recruiter-results-toolbar">
        <span>{filtered.length} candidate profiles</span>
        <label><span>Sort by</span><ModernSelect value={sort} onChange={event => setSort(event.target.value)}><option value="relevance">Relevance</option><option value="experience">Experience</option></ModernSelect></label>
        <button className="button outline compact recruiter-open-filters" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={14} /> Filters{filters.length > 0 && ` · ${filters.length}`}</button>
      </div>
      {current.length ? <div className="recruiter-candidate-cards">{current.map(candidate => {
        const visibleSkills = candidate.skills.slice(0, 4)
        const remainingSkills = candidate.skills.length - visibleSkills.length
        return <article className="panel recruiter-candidate-card" key={candidate.id}>
          <div className="recruiter-candidate-card-head">
            <span className={`person-avatar ${candidate.color}`}>{candidate.initials}</span>
            <div><h2>{candidate.name}</h2><p>{candidate.designation || 'Role not specified'} · {candidate.experience}</p></div>
            {candidate.score !== '—' && <span className="match-score">{candidate.score}</span>}
          </div>
          <div className="recruiter-candidate-meta">
            {candidate.currentCompany && <span><BriefcaseBusiness size={14} />{candidate.currentCompany}</span>}
            {candidate.location && <span><MapPin size={14} />{candidate.location}</span>}
            {candidate.noticePeriod && <span><Clock3 size={14} />{candidate.noticePeriod}</span>}
          </div>
          {visibleSkills.length > 0 && <div className="candidate-job-skills recruiter-candidate-skills">{visibleSkills.map(item => <span key={item}>{item}</span>)}{remainingSkills > 0 && <span className="recruiter-skills-more">+{remainingSkills} more</span>}</div>}
          {(candidate.currentCtc || candidate.expectedCtc) && <div className="recruiter-candidate-extra">{candidate.currentCtc && <span>Current <b>{candidate.currentCtc}</b></span>}{candidate.expectedCtc && <span>Expected <b>{candidate.expectedCtc}</b></span>}</div>}
          <div className="recruiter-candidate-actions">
            <Link className="button outline compact" to={`/recruiter/candidates/${candidate.id}`}>View profile</Link>
            <button className={`button outline compact ${portal.shortlist.includes(candidate.id) ? 'shortlisted' : ''}`} onClick={() => toggleShortlist(candidate)}><Star size={14} fill={portal.shortlist.includes(candidate.id) ? 'currentColor' : 'none'} />{portal.shortlist.includes(candidate.id) ? 'Shortlisted' : 'Shortlist'}</button>
            {(candidate.phone || candidate.email) && <button className="button primary compact" onClick={() => contact(candidate)}>{candidate.phone ? 'Call' : 'Email'}</button>}
          </div>
        </article>
      })}</div> : <EmptyState title="No candidate matches" body="Try changing your keywords or clearing a few filters." />}
      <Pagination page={page} count={filtered.length} size={size} onChange={setPage} />
    </section></div>
  </>
}

export function RecruiterCandidateProfile({ notify }) {
  const { id } = useParams()
  const portal = useRecruiterPortal()
  const [candidateRecord, setCandidateRecord] = useState({ id: '', candidate: null, loading: !isDemoAuthEnabled })
  const loadingProfile = !isDemoAuthEnabled && (candidateRecord.id !== id || candidateRecord.loading)
  const showLoadingProfile = useDelayedLoading(loadingProfile)
  useEffect(() => {
    if (isDemoAuthEnabled) return undefined
    let active = true
    recruiterService.getCandidate(id).then(result => {
      if (active) setCandidateRecord({ id, candidate: mapCandidate(result.candidate), loading: false })
    }).catch(error => {
      if (active) {
        setCandidateRecord({ id, candidate: null, loading: false })
        notify?.(error.userMessage || 'Could not load this candidate profile.', 'error')
      }
    })
    return () => { active = false }
  }, [id, notify])
  const candidate = (candidateRecord?.id === id ? candidateRecord.candidate : null) || portal.candidates.find(item => item.id === id)
  if (!candidate) return <><Link className="back-link" to="/recruiter/candidates">← Back to candidates</Link><div className="panel candidate-profile-loading" role="status">{showLoadingProfile || portal.loading ? 'Loading candidate profile…' : 'Candidate profile could not be found.'}</div></>
  const application = portal.applications.find(item => item.candidateId === candidate.id)
  const job = portal.jobs.find(item => item.id === application?.jobId)
  const shortlisted = portal.shortlist.includes(candidate.id)
  const talentRecord = portal.talentPool.find(item => item.candidateId === candidate.id)
  return <><Link className="back-link" to="/recruiter/candidates">← Back to candidates</Link><div className="page-heading recruiter-profile-heading"><div className="recruiter-candidate-card-head"><span className={`person-avatar large-avatar ${candidate.color}`}>{candidate.initials}</span><div><div className="overline">{candidate.designation || 'CANDIDATE'} · {candidate.score} MATCH</div><h1>{candidate.name}</h1><p>{[candidate.headline, candidate.location].filter(Boolean).join(' · ') || 'Candidate profile'}</p></div></div><div><button className={`button ${shortlisted ? 'outline' : 'primary'}`} onClick={async () => { try { await portal.toggleShortlist(candidate.id); notify?.(shortlisted ? 'Removed from shortlist.' : 'Added to shortlist.') } catch (error) { notify?.(error.userMessage || 'Could not update the shortlist.', 'error') } }}>{shortlisted ? 'Shortlisted' : 'Shortlist'}</button><button className="button outline" disabled={!candidate.consent || Boolean(talentRecord)} onClick={() => { portal.addToTalentPool(candidate.id); notify?.('Candidate added to the consent-based talent pool.') }}>{talentRecord ? 'In talent pool' : candidate.consent ? 'Add to talent pool' : 'Consent required'}</button></div></div><div className="recruiter-profile-stats">{[['Experience', candidate.experience], ['Current company', candidate.currentCompany || '—'], ['Notice period', candidate.noticePeriod || '—'], ['Expected salary', candidate.expectedSalary || '—']].map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div><div className="dashboard-grid"><section className="panel recruiter-profile-content"><div className="panel-heading"><div><h2>Professional profile</h2><p>Details from the candidate’s latest saved portfolio.</p></div></div><h3>About</h3><p>{candidate.about || candidate.headline || 'The candidate has not added an About summary yet.'}</p><h3>Skills</h3>{candidate.skills.length ? <div className="candidate-job-skills">{candidate.skills.map(skill => <span key={skill}>{skill}</span>)}</div> : <p>No skills have been added yet.</p>}<h3>Career history</h3><p>{candidate.designation || 'Designation not provided'}{candidate.currentCompany ? ` at ${candidate.currentCompany}` : ''} · {candidate.experience}{candidate.previousCompany ? <><br />Previously at {candidate.previousCompany}</> : null}</p><h3>Education</h3><p>{candidate.education || 'Education not provided'}</p><h3>Preferred locations</h3><p>{candidate.preferredLocations?.length ? candidate.preferredLocations.join(' · ') : 'No preferred locations provided.'}</p><h3>Resume</h3>{candidate.resumeData ? <div className="resume-upload"><FileText size={20} /><span><b>{candidate.resumeName}</b><small>Uploaded by the candidate</small></span><a className="button outline compact" href={candidate.resumeData} target="_blank" rel="noreferrer">View resume</a></div> : <div className="recruiter-no-resume"><b>No resume uploaded</b><p>You can review the candidate’s portfolio details above. Reach out to request a resume or clarify experience before moving forward.</p><div>{candidate.phone && <a className="button outline compact" href={`tel:${candidate.phone}`}><Phone size={14} /> Call {candidate.phone}</a>}{candidate.email && <a className="button outline compact" href={`mailto:${candidate.email}`}><Mail size={14} /> Email candidate</a>}{!candidate.phone && !candidate.email && <small>No contact details are available on this profile.</small>}</div></div>}</section><section className="panel"><div className="panel-heading"><div><h2>Contact & application</h2><p>{job?.title || 'No linked application'}</p></div></div>{candidate.phone && <p className="recruiter-application-note"><Phone size={14} /> <a href={`tel:${candidate.phone}`}>{candidate.phone}</a></p>}{candidate.email && <p className="recruiter-application-note"><Mail size={14} /> <a href={`mailto:${candidate.email}`}>{candidate.email}</a></p>}{application ? <><StatusBadge status={application.status} /><p className="recruiter-application-note">Applied {application.date}{application.note ? ` · ${application.note}` : ''}</p><Link className="button outline full" to="/recruiter/applications">Open application <ChevronRight size={14} /></Link></> : <p className="recruiter-application-note">No application is linked to this profile yet.</p>}<p className="consent-note"><ShieldCheck size={14} /> Talent pool consent: {candidate.consent ? 'granted' : 'not recorded'}</p></section></div></>
}

export function RecruiterApplications({ notify }) {
  const portal = useRecruiterPortal()
  const [jobFilter, setJobFilter] = useState('All jobs')
  const [activeApplication, setActiveApplication] = useState(null)
  const jobs = portal.jobs.filter(job => jobFilter === 'All jobs' || job.id === jobFilter)
  const filteredApplications = portal.applications.filter(application => jobFilter === 'All jobs' || application.jobId === jobFilter)
  const pagination = useDataPagination(filteredApplications, 25)
  const visibleIds = new Set(pagination.items.map(application => application.id))
  const groups = jobs.map(job => ({ job, applications: filteredApplications.filter(application => application.jobId === job.id && visibleIds.has(application.id)) })).filter(group => group.applications.length)
  const update = async (application, status) => { if (status === 'Rejected') { setActiveApplication(application); return }; try { await portal.updateApplication(application.id, { status }); notify?.(`Application moved to ${status}.`) } catch (error) { notify?.(error.userMessage || 'Could not update this application.', 'error') } }
  return <><div className="page-heading"><div><div className="overline">HIRING PIPELINE</div><h1>Applications</h1><p>Review candidates and move each application to the next stage.</p></div><ModernSelect className="recruiter-select" value={jobFilter} onChange={event => { setJobFilter(event.target.value); pagination.setPage(1) }}><option>All jobs</option>{portal.jobs.map(job => <option key={job.id} value={job.id}>{job.title}</option>)}</ModernSelect></div><div className="application-status-grid recruiter-stage-summary">{statusOptions.map(status => <div key={status}><span>{status}</span><b>{portal.applications.filter(item => item.status === status && (jobFilter === 'All jobs' || item.jobId === jobFilter)).length}</b></div>)}</div>{groups.length ? <div className="recruiter-application-groups">{groups.map(({ job, applications }) => <section className="panel recruiter-application-group" key={job.id}><div className="panel-heading"><div><h2>{job.title}</h2><p>{applications.length} candidates · {job.company}</p></div><StatusBadge status={job.status} /></div><div className="recruiter-application-list">{applications.map(application => { const candidate = portal.candidates.find(item => item.id === application.candidateId); const details = [candidate?.designation, candidate?.experience, `Applied ${application.date}`].filter(Boolean); return <article className="panel recruiter-application-card" key={application.id}><div className="recruiter-application-card-header"><span className={`person-avatar ${candidate?.color || 'violet'}`}>{candidate?.initials || candidate?.name?.slice(0, 1) || 'C'}</span><div className="recruiter-application-person"><div className="recruiter-application-name-line"><b>{candidate?.name || 'Candidate'}</b><StatusBadge status={application.status} /></div>{details.length > 0 && <small>{details.join(' · ')}</small>}</div></div>{candidate?.skills?.length > 0 && <div className="recruiter-application-skills" title={candidate.skills.join(' · ')}>{candidate.skills.slice(0, 5).map(skill => <span key={skill}>{skill}</span>)}{candidate.skills.length > 5 && <span>+{candidate.skills.length - 5}</span>}</div>}<div className="recruiter-application-controls"><button className="button outline recruiter-review-button" onClick={() => setActiveApplication(application)}><FileText size={15} /> Review</button><ModernSelect className="recruiter-stage-select" aria-label={`Change ${candidate?.name || 'candidate'} application status`} value="" onChange={event => update(application, event.target.value)}><option value="" disabled>Move to…</option>{statusOptions.filter(status => status !== 'Applied' && status !== application.status).map(status => <option key={status} value={status}>{status}</option>)}</ModernSelect></div></article> })}</div></section>)}</div> : <div className="panel recruiter-empty"><EmptyState title="No applications yet" body="Applications will appear here as candidates apply to your open roles." /></div>}<DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} />{activeApplication && <ApplicationReview application={portal.applications.find(item => item.id === activeApplication.id)} portal={portal} onClose={() => setActiveApplication(null)} notify={notify} />}</>
}

function ApplicationReview({ application, portal, onClose, notify }) {
  const candidate = portal.candidates.find(item => item.id === application.candidateId)
  const [note, setNote] = useState(application.note || '')
  const [rejectReason, setRejectReason] = useState('')
  const [pendingAction, setPendingAction] = useState('')
  const saveNote = async () => {
    setPendingAction('save')
    try { await portal.updateApplication(application.id, { status: application.status, note }); notify?.('Screening notes saved.'); onClose() }
    catch (error) { notify?.(error.userMessage || 'Could not save screening notes.', 'error') }
    finally { setPendingAction('') }
  }
  const rejectApplication = async () => {
    if (!rejectReason) return notify?.('Choose a rejection reason to continue.', 'error')
    setPendingAction('reject')
    try { await portal.updateApplication(application.id, { status: 'Rejected', note, rejectionReason: rejectReason }); notify?.('Application rejected. The candidate will see the status and reason in their portal.'); onClose() }
    catch (error) { notify?.(error.userMessage || 'Could not reject this application.', 'error') }
    finally { setPendingAction('') }
  }
  return <div className="recruiter-modal-backdrop" onClick={onClose}><section className="panel recruiter-review-modal" onClick={event => event.stopPropagation()}><button className="recruiter-modal-close" onClick={onClose} aria-label="Close application review"><X size={18} /></button><div className="overline">APPLICATION REVIEW</div><h2>{candidate?.name}</h2><p>{candidate?.designation} · {candidate?.experience} · {candidate?.currentCompany}</p><div className="candidate-job-skills">{candidate?.skills.map(skill => <span key={skill}>{skill}</span>)}</div><div className="resume-upload"><FileText size={19} /><span><b>{candidate?.resumeName}</b><small>Resume information from the candidate profile</small></span><button className="button outline compact" onClick={() => notify?.(candidate?.resumeName === 'Resume uploaded' ? 'Resume file storage is configured on the candidate profile.' : 'No resume has been uploaded yet.')}>Review resume</button></div><label className="recruiter-notes-label">Screening notes <span className="recruiter-field-optional">Optional · visible to your hiring team</span><textarea rows="4" value={note} onChange={event => setNote(event.target.value)} placeholder="Add internal screening notes, or leave this blank..." /></label><label className="recruiter-notes-label">Rejection reason <span className="recruiter-field-required">Required only when rejecting</span><ModernSelect value={rejectReason} onChange={event => setRejectReason(event.target.value)}><option value="">Choose a reason</option><option>Experience mismatch</option><option>Skills mismatch</option><option>Role filled</option><option>Other</option></ModernSelect></label><div className="recruiter-review-actions"><button type="button" className="button outline" onClick={rejectApplication} disabled={Boolean(pendingAction)}>{pendingAction === 'reject' ? 'Rejecting…' : 'Reject candidate'}</button><button type="button" className="button primary" onClick={saveNote} disabled={Boolean(pendingAction)}><Check size={14} /> {pendingAction === 'save' ? 'Saving…' : 'Save notes & close'}</button></div></section></div>
}

export function RecruiterShortlisted({ notify }) {
  const portal = useRecruiterPortal()
  const candidates = portal.candidates.filter(candidate => portal.shortlist.includes(candidate.id))
  const pagination = useDataPagination(candidates, 12)
  return <><div className="page-heading"><div><div className="overline">YOUR TOP PROSPECTS</div><h1>Shortlisted candidates</h1><p>People your team wants to move forward with.</p></div><Link className="button outline" to="/recruiter/candidates"><Search size={15} /> Find candidates</Link></div><div className="recruiter-candidate-cards">{pagination.items.map(candidate => <CandidateMiniCard key={candidate.id} candidate={candidate} portal={portal} notify={notify} />)}</div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} />{!candidates.length && <EmptyState title="Your shortlist is empty" body="Search candidates and shortlist promising profiles." />}</>
}

export function RecruiterInterviews({ notify }) {
  const portal = useRecruiterPortal()
  const [rejectTarget, setRejectTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const applicationId = form.get('applicationId')
    const application = portal.applications.find(item => item.id === applicationId)
    setSaving(true)
    try {
      if (isDemoAuthEnabled) portal.update(current => ({ ...current, interviews: [{ id: `int-${Date.now()}`, applicationId, candidateId: application.candidateId, jobId: application.jobId, date: form.get('date'), type: form.get('type'), location: form.get('location'), interviewer: form.get('interviewer'), status: 'Scheduled', rating: '', feedback: '' }, ...current.interviews], applications: current.applications.map(item => item.id === applicationId ? { ...item, status: 'Interview Scheduled' } : item) }))
      else await portal.scheduleInterview({ applicationId, date: form.get('date'), type: form.get('type'), location: form.get('location'), interviewer: form.get('interviewer') })
      notify?.('Interview scheduled and application moved to Interview Scheduled.')
      event.currentTarget.reset()
      requestAnimationFrame(() => document.getElementById('recruiter-interview-schedule')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } catch (error) { notify?.(error.userMessage || 'Could not schedule the interview.', 'error') }
    finally { setSaving(false) }
  }
  const feedback = async (event, interview) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const rating = form.get('rating')
    const comment = form.get('feedback')
    try {
      if (isDemoAuthEnabled) portal.update(current => ({ ...current, interviews: current.interviews.map(item => item.id === interview.id ? { ...item, rating, feedback: comment, status: 'Completed' } : item) }))
      else await portal.submitInterviewFeedback(interview, { technicalRating: Number(rating), communicationRating: Number(rating), overallRating: Number(rating), comments: comment, recommendation: form.get('recommendation') })
      notify?.('Interview feedback saved.')
    } catch (error) { notify?.(error.userMessage || 'Could not save interview feedback.', 'error') }
  }
  return <><div className="page-heading"><div><div className="overline">HIRING WORKSPACE</div><h1>Interviews</h1><p>Schedule conversations and capture structured feedback.</p></div></div><form className="panel recruiter-schedule-form" onSubmit={submit}><div className="panel-heading"><div><h2>Schedule an interview</h2><p>Choose an application and share the meeting details.</p></div></div><div className="form-grid"><label>Candidate and role<ModernSelect name="applicationId" required defaultValue=""><option value="" disabled>Select an application</option>{portal.applications.filter(application => !portal.interviews.some(interview => interview.applicationId === application.id && interview.status === 'Scheduled')).map(application => { const candidate = portal.candidates.find(item => item.id === application.candidateId); const job = portal.jobs.find(item => item.id === application.jobId); return <option key={application.id} value={application.id}>{candidate?.name} · {job?.title}</option> })}</ModernSelect></label><label>Interview date and time<input type="datetime-local" name="date" min={new Date().toISOString().slice(0, 16)} required /></label><label>Interview type<ModernSelect name="type"><option>Technical</option><option>HR</option><option>Managerial</option></ModernSelect></label><label>Interviewer details<input name="interviewer" placeholder="Name and role" required /></label><label className="span-2">Meeting link or location<input name="location" placeholder="Video meeting link or office location" required /></label></div><div className="recruiter-form-actions"><button className="button primary" disabled={saving}><CalendarDays size={15} /> {saving ? 'Scheduling…' : 'Schedule interview'}</button></div></form><section id="recruiter-interview-schedule" className="panel recruiter-interview-list"><div className="panel-heading"><div><h2>Interview schedule</h2><p>{portal.interviews.length} planned or completed interviews.</p></div></div>{portal.interviews.length ? portal.interviews.map(interview => { const candidate = interview.candidate || portal.candidates.find(item => item.id === interview.candidateId); const job = interview.job || portal.jobs.find(item => item.id === interview.jobId); return <article className="recruiter-interview-card" key={interview.id}><span className="interview-date"><small>{new Date(interview.date).toLocaleDateString(undefined, { month: 'short' })}</small><b>{new Date(interview.date).getDate()}</b></span><div className="recruiter-interview-main"><b>{candidate?.name || 'Candidate'} · {job?.title || 'Role'}</b><small>{new Date(interview.date).toLocaleString()} · {interview.type} · {interview.interviewer}</small><small>{interview.location}</small><StatusBadge status={interview.status} /></div>{interview.status === 'Scheduled' ? <form className="recruiter-feedback-form" onSubmit={event => feedback(event, interview)}><ModernSelect name="rating" aria-label="Interview rating" required><option value="">Rating</option><option value="1">1 star</option><option value="2">2 stars</option><option value="3">3 stars</option><option value="4">4 stars</option><option value="5">5 stars</option></ModernSelect><input name="feedback" placeholder="Feedback comments" required /><ModernSelect name="recommendation" aria-label="Hiring recommendation" required><option value="next_round">Next round</option><option value="select">Select</option><option value="reject">Reject</option></ModernSelect><button className="button outline compact">Complete</button><button type="button" className="button outline compact" onClick={async () => { try { await portal.updateApplication(interview.applicationId, { status: 'Selected' }); notify?.('Candidate selected.') } catch (error) { notify?.(error.userMessage || 'Could not update application.', 'error') } }}>Select</button><button type="button" className="button outline compact" onClick={() => setRejectTarget(interview.applicationId)}>Reject</button></form> : <div className="interview-feedback-summary"><span><Star size={13} fill="currentColor" /> {interview.rating || '—'}/5</span><small>{interview.feedback}</small></div>}</article> }) : <div className="candidate-empty-inline">{portal.loading ? 'Loading interview schedule…' : 'No interviews scheduled yet. Schedule one above and it will appear here.'}</div>}</section>{rejectTarget && <ApplicationReview application={portal.applications.find(item => item.id === rejectTarget)} portal={portal} onClose={() => setRejectTarget(null)} notify={notify} />}</>
}

export function RecruiterTalentPool({ notify }) {
  const portal = useRecruiterPortal()
  const [query, setQuery] = useState('')
  const [skill, setSkill] = useState('')
  const [experience, setExperience] = useState('')
  const savedIds = portal.talentPool.map(item => item.candidateId)
  const candidates = portal.candidates.filter(candidate => {
    const record = portal.talentPool.find(item => item.candidateId === candidate.id)
    const exp = Number(candidate.experience.match(/\d+/)?.[0] || 0)
    return savedIds.includes(candidate.id) && candidate.consent && `${candidate.name} ${candidate.designation} ${candidate.skills.join(' ')} ${record?.feedback || ''}`.toLowerCase().includes(query.toLowerCase()) && (!skill || candidate.skills.some(item => item.toLowerCase().includes(skill.toLowerCase()))) && (!experience || (experience === '5+' ? exp >= 5 : exp === Number(experience)))
  })
  const pagination = useDataPagination(candidates, 12)
  return <><div className="page-heading recruiter-talent-heading"><div><div className="overline">CONSENT-BASED RETENTION</div><h1>Talent pool</h1><p>Profiles are retained only with candidate consent and a visible review date.</p></div><span className="consent-note"><ShieldCheck size={15} /> Consent required</span></div><div className="panel recruiter-talent-controls"><div className="table-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search candidate or feedback" aria-label="Search candidate or feedback" /></div><div className="table-search"><SlidersHorizontal size={15} /><input value={skill} onChange={event => setSkill(event.target.value)} placeholder="Filter by skill" aria-label="Filter by skill" /></div><ModernSelect value={experience} onChange={event => setExperience(event.target.value)} aria-label="Filter by experience"><option value="">Any experience</option><option value="3">3 years</option><option value="5">5 years</option><option value="5+">5+ years</option></ModernSelect></div><div className="recruiter-candidate-cards">{pagination.items.map(candidate => <article className="panel recruiter-talent-card" key={candidate.id}><CandidateIdentity candidate={candidate} /><div className="candidate-job-skills">{candidate.skills.map(item => <span key={item}>{item}</span>)}</div><p>{portal.talentPool.find(item => item.candidateId === candidate.id)?.feedback || 'No interview feedback added.'}</p><small><ShieldCheck size={13} /> Consent recorded · review by {portal.talentPool.find(item => item.candidateId === candidate.id)?.retentionUntil}</small><div className="recruiter-candidate-actions"><Link className="button outline compact" to={`/recruiter/candidates/${candidate.id}`}>View profile</Link><button className="button outline compact" onClick={() => { portal.removeFromTalentPool(candidate.id); notify?.('Candidate removed from talent pool.') }}>Remove profile</button></div></article>)}</div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} />{!candidates.length && <EmptyState title="No consented profiles found" body="Shortlist candidates and add consented profiles to this pool." />}</>
}

export function RecruiterReports() {
  const portal = useRecruiterPortal()
  const total = portal.applications.length || 1
  const interviewed = portal.applications.filter(item => ['Interview Scheduled', 'Selected'].includes(item.status)).length
  const selected = portal.applications.filter(item => item.status === 'Selected').length
  const stages = statusOptions.map((status, index) => ({ status, count: portal.applications.filter(item => item.status === status).length, tone: index }))
  return <><div className="page-heading"><div><div className="overline">HIRING ANALYTICS</div><h1>Reports</h1><p>Monitor recruiting activity and conversion across your open roles.</p></div><button className="button outline" onClick={() => window.print()}><Download size={14} /> Print report</button></div><div className="recruiter-report-metrics">{[['Applications', portal.applications.length], ['Shortlist rate', `${Math.round(portal.applications.filter(item => ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(item.status)).length / total * 100)}%`], ['Interview to selection', `${interviewed ? Math.round(selected / interviewed * 100) : 0}%`], ['Open jobs', portal.jobs.filter(job => job.status === 'Active').length]].map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value}</b></div>)}</div><div className="dashboard-grid recruiter-report-grid"><section className="panel"><div className="panel-heading"><div><h2>Hiring pipeline</h2><p>Applications currently at each stage.</p></div><BarChart3 size={18} /></div><div className="recruiter-report-bars">{stages.map(stage => <div key={stage.status}><span>{stage.status}</span><div><i className={`pipeline-tone-${stage.tone}`} style={{ width: `${stage.count / total * 100}%` }} /></div><b>{stage.count}</b></div>)}</div></section><section className="panel"><div className="panel-heading"><div><h2>Applications by job</h2><p>Current responses by published role.</p></div></div>{portal.jobs.map(job => <div className="report-job-row" key={job.id}><span>{job.title}</span><b>{portal.applications.filter(item => item.jobId === job.id).length}</b></div>)}</section></div><section className="panel recruiter-open-closed"><div className="panel-heading"><div><h2>Open versus closed roles</h2><p>Job posting status overview.</p></div></div><div><span>Active <b>{portal.jobs.filter(job => job.status === 'Active').length}</b></span><span>Draft <b>{portal.jobs.filter(job => job.status === 'Draft').length}</b></span><span>Closed <b>{portal.jobs.filter(job => job.status === 'Closed').length}</b></span></div></section></>
}

export function RecruiterCompanyProfile({ notify }) {
  const portal = useRecruiterPortal()
  const [company, setCompany] = useState(portal.company)
  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setCompany(portal.company))
    return () => cancelAnimationFrame(frame)
  }, [portal.company])
  const change = (field) => (event) => setCompany((current) => ({ ...current, [field]: event.target.value }))
  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      await portal.saveCompanyProfile(company)
      notify?.('Company profile saved.')
      setIsEditing(false)
    } catch (error) {
      notify?.(error.userMessage || 'Could not save the company profile.', 'error')
    } finally { setSaving(false) }
  }
  const cancel = () => { setCompany(portal.company); setIsEditing(false) }
  return <><div className="page-heading"><div><div className="overline">EMPLOYER BRAND</div><h1>Company profile</h1><p>Help candidates understand your team and what makes it a great place to work.</p></div>{!isEditing && <button className="button primary" type="button" onClick={() => setIsEditing(true)}>Update profile</button>}</div><form className="panel recruiter-company-form" onSubmit={save}><div className="recruiter-company-cover"><span className="company-mark violet">{company.name?.[0] || 'C'}</span></div><div className="form-grid"><label>Company name<input name="name" value={company.name} onChange={change('name')} maxLength={160} required disabled={!isEditing || saving} /></label><label>Website<input name="website" type="url" value={company.website} onChange={change('website')} placeholder="https://example.com" disabled={!isEditing || saving} /></label><label>Industry<input name="industry" value={company.industry} onChange={change('industry')} maxLength={120} disabled={!isEditing || saving} /></label><label>Company size<ModernSelect name="size" value={company.size} onChange={change('size')} disabled={!isEditing || saving}><option value="">Select company size</option><option>1–10 employees</option><option>11–50 employees</option><option>51–200 employees</option><option>201–500 employees</option><option>500+ employees</option></ModernSelect></label><label>Headquarters<input name="location" value={company.location} onChange={change('location')} maxLength={160} disabled={!isEditing || saving} /></label><label className="span-2">About the company<textarea name="about" rows="5" value={company.about} onChange={change('about')} maxLength={5000} disabled={!isEditing || saving} /></label></div>{isEditing && <div className="recruiter-form-actions"><button className="button outline" type="button" disabled={saving} onClick={cancel}>Cancel</button><button className="button primary" type="submit" disabled={saving}>{saving ? 'Saving…' : <><Check size={15} /> Save changes</>}</button></div>}</form></>
}

export function RecruiterNotifications({ notify }) {
  const portal = useRecruiterPortal()
  const mark = async (id) => { try { await portal.markNotificationRead(id) } catch (error) { notify?.(error.userMessage || 'Could not update notification.', 'error') } }
  const markAll = async () => { try { await portal.markAllNotificationsRead() } catch (error) { notify?.(error.userMessage || 'Could not update notifications.', 'error') } }
  return <><div className="page-heading"><div><div className="overline">TEAM UPDATES</div><h1>Notifications</h1><p>New applications, interview reminders, and role updates.</p></div><button className="button outline" onClick={markAll} disabled={!portal.notifications.some(item => !item.read)}>Mark all as read</button></div><section className="panel candidate-notifications">{portal.notifications.length ? portal.notifications.map(item => <article className={`candidate-notification ${item.read ? '' : 'unread'}`} key={item.id}><span className="notification-icon"><Bell size={17} /></span><div><b>{item.title}</b><p>{item.body}</p><small>{item.time}</small></div>{!item.read && <button className="button outline compact" onClick={() => mark(item.id)}>Mark read</button>}</article>) : <div className="candidate-empty-inline">No notifications yet. New candidate applications and job engagement will appear here.</div>}</section></>
}

function CandidateMiniCard({ candidate, portal, notify }) { return <article className="panel recruiter-candidate-card"><CandidateIdentity candidate={candidate} /><div className="candidate-job-skills">{candidate.skills.map(skill => <span key={skill}>{skill}</span>)}</div><div className="recruiter-candidate-actions"><Link className="button outline compact" to={`/recruiter/candidates/${candidate.id}`}>View profile</Link><button className="button outline compact" onClick={async () => { try { await portal.toggleShortlist(candidate.id); notify?.('Candidate removed from shortlist.') } catch (error) { notify?.(error.userMessage || 'Could not update the shortlist.', 'error') } }}>Remove from shortlist</button></div></article> }
function CandidateIdentity({ candidate }) { return <div className="recruiter-candidate-card-head"><span className={`person-avatar ${candidate.color}`}>{candidate.initials}</span><div><h2>{candidate.name}</h2><p>{candidate.designation} · {candidate.experience}</p><small>{candidate.currentCompany} · {candidate.location}</small></div><span className="match-score">{candidate.score}</span></div> }
function RecruiterFilter({ label, children }) { return <label className="recruiter-filter-field"><span>{label}</span>{children}</label> }
function Pagination({ page, count, size, onChange }) { const pages = Math.ceil(count / size); return pages > 1 && <div className="candidate-pagination"><button className="button outline compact" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button><span>Page {page} of {pages}</span><button className="button outline compact" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next <ChevronRight size={13} /></button></div> }
