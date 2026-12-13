import { ModernSelect } from '../../../components/common/ModernSelect'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, AlertTriangle, ArrowDownToLine, BarChart3, BriefcaseBusiness, Building2, Check, ChevronRight, Clock3, FileText, Search, ShieldCheck, Trash2, UserCheck, Users, X } from 'lucide-react'
import { useAdminPortal } from '../hooks/useAdminPortal'
import { StatusBadge } from '../../../components/dashboard/StatusBadge'
import StatsCard from '../../../components/dashboard/StatsCard'
import { EmptyState } from '../../../components/common/EmptyState'
import { DataPagination } from '../../../components/common/DataPagination'
import { useDataPagination } from '../../../components/common/useDataPagination'
import { isDemoAuthEnabled } from '../../auth/services/authService'

const applicationStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected']
const pageTitles = { candidates: 'Candidates', recruiters: 'Recruiters', companies: 'Companies', jobs: 'Jobs' }

function AdminDataNotice({ portal }) {
  if (portal.loading) return <p className="admin-data-notice" role="status">Loading live platform data…</p>
  if (portal.error) return <p className="admin-data-notice error" role="alert">{portal.error}</p>
  return null
}

export function AdminDashboard({ user, notify }) {
  const [range, setRange] = useState('30 days')
  const days = range === '7 days' ? 7 : range === '90 days' ? 90 : range === '12 months' ? 365 : 30
  const portal = useAdminPortal('dashboard', { days })
  const platform = portal.stats || {}
  const stats = [
    { title: 'Candidates', value: platform.totalCandidates ?? (isDemoAuthEnabled ? portal.candidates.length : '—'), note: 'Registered accounts', icon: Users, tone: 'lavender' },
    { title: 'Recruiters', value: platform.totalRecruiters ?? (isDemoAuthEnabled ? portal.recruiters.length : '—'), note: 'Employer accounts', icon: Building2, tone: 'mint' },
    { title: 'Companies', value: platform.totalCompanies ?? (isDemoAuthEnabled ? portal.companies.length : '—'), note: 'Registered organizations', icon: BriefcaseBusiness, tone: 'peach' },
    { title: 'Total jobs', value: platform.totalJobs ?? (isDemoAuthEnabled ? portal.jobs.length : '—'), note: 'All platform listings', icon: FileText, tone: 'sky' },
    { title: 'Active jobs', value: platform.activeJobs ?? (isDemoAuthEnabled ? portal.jobs.filter(item => item.status === 'Active').length : '—'), note: 'Open to applications', icon: BriefcaseBusiness, tone: 'peach' },
    { title: 'Applications', value: platform.totalApplications ?? (isDemoAuthEnabled ? portal.applications.length : '—'), note: 'Platform-wide', icon: UserCheck, tone: 'lavender' },
    { title: 'Interviews', value: platform.totalInterviews ?? (isDemoAuthEnabled ? portal.interviews.length : '—'), note: 'Scheduled and completed', icon: Clock3, tone: 'mint' },
    { title: 'Selected', value: platform.selectedCandidates ?? (isDemoAuthEnabled ? portal.applications.filter(item => item.status === 'Selected').length : '—'), note: 'Successful outcomes', icon: Check, tone: 'peach' },
  ]
  const approvalRequests = portal.recruiters.filter(item => item.status === 'Pending Approval')
  const alerts = [
    { label: 'Recruiter approvals', count: platform.pendingRecruiterApprovals ?? approvalRequests.length, tone: 'amber', to: '/admin/recruiters' },
    { label: 'Reported job listings', count: platform.reportedJobs ?? 0, tone: 'rose', to: '/admin/jobs' },
    { label: 'Deletion requests', count: portal.deletionRequests.filter(item => item.status === 'Open').length, tone: 'blue', to: '/admin/candidates' },
    { label: 'Consent reviews due', count: portal.talentPool.filter(item => item.status === 'Review due').length, tone: 'green', to: '/admin/talent-pool' },
  ]
  return <><AdminDataNotice portal={portal} /><div className="admin-welcome"><div><div className="overline">PLATFORM OVERVIEW</div><h1>Welcome, {user?.name || 'Admin'}</h1><p>Monitor platform activity, hiring progress, and requests that need attention.</p></div><label className="admin-range-select">Reporting period<ModernSelect value={range} onChange={event => setRange(event.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option><option>12 months</option></ModernSelect></label></div><div className="admin-stats-grid">{stats.map(stat => <StatsCard key={stat.title} {...stat} />)}</div><div className="admin-dashboard-grid"><section className="panel admin-analytics-panel"><div className="panel-heading"><div><h2>Platform growth</h2><p>Registration and application activity · {range}</p></div><BarChart3 size={18} /></div><AdminTrendChart range={range} portal={portal} /></section><section className="panel admin-alert-panel"><div className="panel-heading"><div><h2>System alerts</h2><p>Items requiring admin review.</p></div><AlertTriangle size={17} /></div>{alerts.map(alert => <Link className="admin-alert-row" to={alert.to} key={alert.label}><span className={`admin-alert-icon ${alert.tone}`}><AlertTriangle size={15} /></span><span><b>{alert.label}</b><small>{alert.count ? `${alert.count} need review` : 'All clear'}</small></span><strong>{alert.count}</strong><ChevronRight size={15} /></Link>)}</section></div><div className="admin-dashboard-lower"><section className="panel admin-approvals"><div className="panel-heading"><div><h2>Recruiter approval requests</h2><p>Verify employer accounts before they post jobs.</p></div><Link to="/admin/recruiters">Review all</Link></div>{approvalRequests.length ? approvalRequests.slice(0, 4).map(recruiter => <div className="admin-approval-row" key={recruiter.id}><span className="company-mark violet">{recruiter.company[0]}</span><span><b>{recruiter.company}</b><small>{recruiter.name} · {recruiter.email}</small></span><button className="button outline compact" onClick={() => portal.updateRecruiterStatus(recruiter.id, 'Active').then(() => notify?.('Recruiter approved and saved.')).catch(error => notify?.(error.userMessage || 'Could not approve this recruiter.', 'error'))}>Approve</button></div>) : <p className="admin-inline-empty">No recruiter approvals are waiting.</p>}</section><section className="panel"><div className="panel-heading"><div><h2>Recent admin activity</h2><p>Latest platform events.</p></div><Link to="/admin/audit-logs">Audit logs</Link></div>{portal.auditLogs.slice(0, 4).map(log => <div className="admin-activity-row" key={log.id}><span className="admin-activity-dot" /><span><b>{log.action}</b><small>{log.entity} · {log.time}</small></span></div>)}</section></div></>
}

function AdminTrendChart({ range, mode = 'growth', portal }) {
  const [now] = useState(() => Date.now())
  const totalDays = range === '7 days' ? 7 : range === '90 days' ? 90 : range === '12 months' ? 365 : 30
  const bucketCount = range === '7 days' ? 7 : range === '30 days' ? 4 : 6
  const bucketSize = totalDays / bucketCount
  const buckets = Array.from({ length: bucketCount }, (_, index) => {
    const start = now - totalDays * 86400000 + index * bucketSize * 86400000
    const date = new Date(start)
    const label = range === '7 days' ? date.toLocaleDateString(undefined, { weekday: 'short' }) : range === '30 days' ? `Week ${index + 1}` : range === '12 months' ? date.toLocaleDateString(undefined, { month: 'short' }) : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    return { start, end: start + bucketSize * 86400000, label }
  })
  const countEvents = (records, dateKey, predicate = () => true) => buckets.map(bucket => records.filter(record => {
    const timestamp = new Date(record[dateKey] || '').getTime()
    return predicate(record) && Number.isFinite(timestamp) && timestamp >= bucket.start && timestamp < bucket.end
  }).length)
  const sumTrend = (events) => buckets.map(bucket => (events || []).reduce((total, event) => {
    const timestamp = new Date(event.date || '').getTime()
    return total + (Number.isFinite(timestamp) && timestamp >= bucket.start && timestamp < bucket.end ? event.count : 0)
  }, 0))
  const registrations = portal.trends ? sumTrend([...(portal.trends.registrations?.candidates || []), ...(portal.trends.registrations?.recruiters || [])]) : countEvents([...portal.candidates, ...portal.recruiters], 'createdAt')
  const applications = portal.trends ? sumTrend(portal.trends.applications) : countEvents(portal.applications, 'appliedAt')
  const jobPostings = portal.trends ? sumTrend(portal.trends.jobs) : countEvents(portal.jobs, 'postedAt')
  const interviews = portal.trends ? sumTrend(portal.trends.interviews) : countEvents(portal.interviews, 'createdAt')
  const selections = portal.trends ? sumTrend(portal.trends.selections) : countEvents(portal.applications, 'updatedAt', record => record.status === 'Selected')
  const primary = mode === 'hiring' ? 'Job postings' : mode === 'interviews' ? 'Interviews' : 'Registrations'
  const secondary = mode === 'interviews' ? 'Selections' : 'Applications'
  const firstSeries = mode === 'growth' ? registrations : mode === 'hiring' ? jobPostings : interviews
  const secondSeries = mode === 'interviews' ? selections : applications
  const maxValue = Math.max(1, ...firstSeries, ...secondSeries)
  const heights = series => series.map(value => value ? Math.max(4, value / maxValue * 100) : 0)
  const firstHeights = heights(firstSeries)
  const secondHeights = heights(secondSeries)
  return <div className="admin-trend-chart"><div className="admin-chart-legend"><span><i className="registration" /> {primary}</span><span><i className="application" /> {secondary}</span></div><div className="admin-chart-bars">{buckets.map((bucket, index) => <div className="admin-chart-column" key={bucket.label}><div className="admin-chart-pair"><i className="registration" title={`${firstSeries[index]} ${primary.toLowerCase()}`} style={{ height: `${firstHeights[index]}%` }} /><i className="application" title={`${secondSeries[index]} ${secondary.toLowerCase()}`} style={{ height: `${secondHeights[index]}%` }} /></div><small>{bucket.label}</small></div>)}</div></div>
}

export function AdminEntityManagement({ type, notify }) {
  const portal = useAdminPortal(type)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)
  const records = portal[type]
  const filtered = records.filter(record => {
    const text = Object.values(record).filter(value => typeof value === 'string').join(' ').toLowerCase()
    return text.includes(query.toLowerCase()) && (filter === 'All' || record.status === filter)
  })
  const pagination = useDataPagination(filtered, 25)
  const updateStatus = async (record, status) => {
    try {
      if (type === 'candidates') await portal.updateCandidateStatus(record.id, status)
      if (type === 'recruiters') await portal.updateRecruiterStatus(record.id, status)
      if (type === 'companies') await portal.updateCompanyStatus(record.id, status)
      if (type === 'jobs') await portal.updateJobStatus(record.id, status)
      notify?.('Status updated and saved.')
    } catch (error) { notify?.(error.userMessage || error.message || 'Could not save this status.', 'error') }
  }
  const statusOptions = type === 'candidates' ? ['Active', 'Suspended', ...(isDemoAuthEnabled ? ['Deactivated', 'Deletion Requested'] : [])] : type === 'recruiters' ? ['Active', 'Pending Approval', 'Suspended', 'Rejected'] : type === 'companies' ? ['Verified', 'Pending Verification', ...(isDemoAuthEnabled ? ['Suspended'] : []), 'Rejected'] : isDemoAuthEnabled ? ['Draft', 'Active', 'Pending Approval', 'Rejected', 'Deactivated', 'Closed', 'Expired', 'Reported'] : ['Draft', 'Active', 'Closed']
  const fields = type === 'candidates' ? [['name', 'CANDIDATE'], ['email', 'EMAIL'], ['designation', 'PROFILE'], ['joined', 'JOINED'], ['status', 'STATUS']] : type === 'recruiters' ? [['name', 'RECRUITER'], ['company', 'COMPANY'], ['email', 'EMAIL'], ['jobs', 'JOBS'], ['status', 'STATUS']] : type === 'companies' ? [['name', 'COMPANY'], ['industry', 'INDUSTRY'], ['size', 'SIZE'], ['jobs', 'JOBS'], ['status', 'STATUS']] : [['title', 'JOB POSTING'], ['company', 'COMPANY'], ['recruiter', 'RECRUITER'], ['posted', 'POSTED'], ['deadline', 'DEADLINE'], ['status', 'STATUS']]
      return <><AdminDataNotice portal={portal} /><div className="page-heading"><div><div className="overline">PLATFORM ADMINISTRATION</div><h1>{pageTitles[type]}</h1><p>{type === 'candidates' ? 'Review accounts, profile status, and privacy requests.' : type === 'recruiters' ? 'Verify employer accounts and manage recruiter access.' : type === 'companies' ? 'Verify organization profiles and review their postings.' : 'Moderate job listings, reported content, and expired postings.'}</p></div><span className="muted-count">{filtered.length} records</span></div><section className="panel admin-entity-panel"><div className="admin-entity-toolbar"><div className="table-search"><Search size={15} /><input value={query} onChange={event => { setQuery(event.target.value); pagination.setPage(1) }} placeholder={`Search ${pageTitles[type].toLowerCase()}...`} /></div><ModernSelect value={filter} onChange={event => { setFilter(event.target.value); pagination.setPage(1) }}><option>All</option>{statusOptions.map(status => <option key={status}>{status}</option>)}</ModernSelect><button className="button outline compact" onClick={() => { setQuery(''); setFilter('All'); pagination.setPage(1) }}>Clear filters</button></div><div className="table-scroll"><table><thead><tr>{fields.map(([, label]) => <th key={label}>{label}</th>)}<th>ACTIONS</th></tr></thead><tbody>{pagination.items.map(record => <tr key={record.id}>{fields.map(([key]) => <td key={key}>{key === 'status' ? <StatusBadge status={record[key]} /> : key === 'name' && ['candidates', 'recruiters', 'companies'].includes(type) ? <button className="admin-text-action" onClick={() => setSelected(record)}>{record[key]}</button> : key === 'title' && type === 'jobs' ? <button className="admin-text-action" onClick={() => setSelected(record)}>{record[key]}</button> : record[key]}</td>)}<td><div className="admin-row-actions">{type === 'recruiters' && record.status === 'Pending Approval' && <><button className="button primary compact" onClick={() => updateStatus(record, 'Active')}>Approve</button><button className="button outline compact" onClick={() => updateStatus(record, 'Rejected')}>Reject</button></>}{type === 'companies' && record.status === 'Pending Verification' && <button className="button primary compact" onClick={() => updateStatus(record, 'Verified')}>Verify</button>}{type === 'jobs' && record.status === 'Reported' && <><button className="button primary compact" onClick={() => updateStatus(record, 'Active')}>Approve</button><button className="button outline compact" onClick={() => updateStatus(record, 'Deactivated')}>Remove</button></>}{type !== 'jobs' && type !== 'companies' && <button className="button outline compact" onClick={() => updateStatus(record, record.status === 'Active' ? 'Suspended' : 'Active')}>{record.status === 'Active' ? 'Suspend' : 'Reactivate'}</button>}{(type === 'companies' || type === 'jobs') && record.status !== 'Reported' && <ModernSelect aria-label={`Update status for ${record.name || record.title}`} value={record.status} onChange={event => updateStatus(record, event.target.value)}>{statusOptions.map(status => <option key={status}>{status}</option>)}</ModernSelect>}{type === 'candidates' && record.status === 'Deletion Requested' && <button className="button outline compact" onClick={() => setSelected({ ...record, showDeletion: true })}>Review request</button>}</div></td></tr>)}</tbody></table></div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} />{!filtered.length && <EmptyState title={`No ${pageTitles[type].toLowerCase()} found`} body="Try changing the search or status filter." />}</section>{selected && <AdminRecordModal type={type} record={selected} onClose={() => setSelected(null)} onResolve={status => { const request = portal.deletionRequests.find(item => item.candidateId === selected.id); if (request) portal.resolveDeletion(request.id, status); setSelected(null) }} />}</>
}

function AdminRecordModal({ type, record, onClose, onResolve }) {
  const isCandidate = type === 'candidates'
  return <div className="recruiter-modal-backdrop" onClick={onClose}><section className="panel admin-record-modal" onClick={event => event.stopPropagation()}><button className="recruiter-modal-close" onClick={onClose} aria-label="Close record"><X size={18} /></button><div className="overline">{record.showDeletion ? 'PRIVACY REQUEST' : isCandidate ? 'CANDIDATE ACCOUNT' : type === 'recruiters' ? 'RECRUITER ACCOUNT' : type === 'companies' ? 'COMPANY PROFILE' : 'JOB LISTING'}</div><h2>{record.name || record.title}</h2><p>{record.showDeletion ? `Confirm the account deletion request from ${record.name}. This removes the local preview record and its consent entry.` : isCandidate ? `${record.email} · ${record.designation} · ${record.location}` : type === 'recruiters' ? `${record.email} · ${record.company} · ${record.jobs} postings · Joined ${record.joined}` : type === 'companies' ? `${record.industry} · ${record.size} employees · ${record.location} · ${record.jobs} job postings · ${record.status}` : `${record.company} · ${record.recruiter} · ${record.location} · Expires ${record.deadline}`}</p>{record.showDeletion ? <div className="admin-record-actions"><button className="button outline" onClick={() => onResolve('Declined')}>Decline request</button><button className="button primary" onClick={() => onResolve('Completed')}><Trash2 size={14} /> Complete deletion</button></div> : <button className="button outline" onClick={onClose}>Close</button>}</section></div>
}

export function AdminApplications() {
  const portal = useAdminPortal('applications')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [job, setJob] = useState('All')
  const rows = portal.applications.filter(item => {
    return `${item.candidateName} ${item.company} ${item.role}`.toLowerCase().includes(query.toLowerCase()) && (status === 'All' || item.status === status) && (job === 'All' || item.jobId === job)
  })
  const pagination = useDataPagination(rows, 25)
  return <><AdminDataNotice portal={portal} /><div className="page-heading"><div><div className="overline">PLATFORM MONITORING</div><h1>Applications</h1><p>Monitor application flow across organizations without changing recruiter decisions.</p></div><span className="muted-count">{rows.length} applications</span></div><div className="application-status-grid admin-status-grid">{applicationStatuses.map(item => <div key={item}><span>{item}</span><b>{portal.applications.filter(application => application.status === item).length}</b></div>)}</div><section className="panel admin-entity-panel"><div className="admin-entity-toolbar"><div className="table-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Candidate, company or role" /></div><ModernSelect value={job} onChange={event => setJob(event.target.value)}><option>All</option>{portal.jobs.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</ModernSelect><ModernSelect value={status} onChange={event => setStatus(event.target.value)}><option>All</option>{applicationStatuses.map(item => <option key={item}>{item}</option>)}</ModernSelect></div><div className="table-scroll"><table><thead><tr><th>CANDIDATE</th><th>ROLE</th><th>COMPANY</th><th>APPLIED</th><th>STATUS</th></tr></thead><tbody>{pagination.items.map(item => <tr key={item.id}><td>{item.candidateName}</td><td>{item.role}</td><td>{item.company}</td><td>{item.date}</td><td><StatusBadge status={item.status} /></td></tr>)}</tbody></table></div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} />{!rows.length && <EmptyState title="No applications match" body="Adjust the filters to review more application activity." />}</section></>
}

export function AdminInterviews() {
  const portal = useAdminPortal('interviews')
  const pagination = useDataPagination(portal.interviews, 25)
  return <><AdminDataNotice portal={portal} /><div className="page-heading"><div><div className="overline">PLATFORM MONITORING</div><h1>Interviews</h1><p>Monitor interview schedules and overall hiring pipeline activity.</p></div></div><div className="candidate-stats compact-stats admin-interview-stats">{[['Total interviews', portal.interviews.length], ['Upcoming', portal.interviews.filter(item => item.status === 'Scheduled').length], ['Completed', portal.interviews.filter(item => item.status === 'Completed').length], ['Interview scheduled applications', portal.statusCounts?.['Interview Scheduled'] ?? portal.applications.filter(item => item.status === 'Interview Scheduled').length]].map(([label, value]) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}</span></div><strong>{value}</strong></div>)}</div><section className="panel admin-entity-panel"><div className="panel-heading"><div><h2>Interview schedule</h2><p>Read-only system-wide schedule.</p></div></div><div className="table-scroll"><table><thead><tr><th>CANDIDATE</th><th>ROLE</th><th>COMPANY</th><th>TYPE</th><th>DATE</th><th>STATUS</th></tr></thead><tbody>{pagination.items.map(item => <tr key={item.id}><td>{item.candidate}</td><td>{item.role}</td><td>{item.company}</td><td>{item.type}</td><td>{item.date}</td><td><StatusBadge status={item.status} /></td></tr>)}</tbody></table></div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} /></section></>
}

export function AdminTalentPool() {
  const portal = useAdminPortal('talentPool')
  const candidates = portal.talentPool.map(record => ({ record, candidate: portal.candidates.find(item => item.id === record.candidateId) })).filter(item => item.candidate)
  const pagination = useDataPagination(candidates, 25)
  return <><div className="page-heading"><div><div className="overline">PRIVACY & RETENTION</div><h1>Talent pool</h1><p>Monitor candidate consent and remove records that are no longer permitted.</p></div></div><div className="application-status-grid admin-status-grid"><div><span>Records</span><b>{portal.talentPool.length}</b></div><div><span>Active consent</span><b>{portal.talentPool.filter(item => item.consent).length}</b></div><div><span>Review due</span><b>{portal.talentPool.filter(item => item.status === 'Review due').length}</b></div><div><span>Consent missing</span><b>{portal.talentPool.filter(item => !item.consent).length}</b></div></div><section className="panel"><div className="panel-heading"><div><h2>Consent and retention records</h2><p>Remove expired or unconsented candidate data.</p></div></div><div className="table-scroll"><table><thead><tr><th>CANDIDATE</th><th>CONSENT</th><th>RETENTION UNTIL</th><th>STATUS</th><th /></tr></thead><tbody>{pagination.items.map(({ record, candidate }) => <tr key={record.candidateId}><td>{candidate.name}</td><td>{record.consent ? 'Granted' : 'Not recorded'}</td><td>{record.retentionUntil}</td><td><StatusBadge status={record.status} /></td><td><button className="button outline compact" onClick={() => portal.removeTalentRecord(candidate.id)}><Trash2 size={13} /> Remove</button></td></tr>)}</tbody></table></div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} /></section><section className="panel admin-deletion-requests"><div className="panel-heading"><div><h2>Account deletion requests</h2><p>Review candidate privacy requests.</p></div></div>{portal.deletionRequests.map(request => <div className="admin-approval-row" key={request.id}><span className="admin-alert-icon rose"><Trash2 size={15} /></span><span><b>{portal.candidates.find(item => item.id === request.candidateId)?.name || 'Candidate record'}</b><small>{request.reason} · {request.date}</small></span><StatusBadge status={request.status} /><button className="button primary compact" onClick={() => portal.resolveDeletion(request.id, 'Completed')}>Delete data</button></div>)}</section></>
}

export function AdminReports() {
  const [range, setRange] = useState('30 days')
  const days = range === '7 days' ? 7 : range === '90 days' ? 90 : range === '12 months' ? 365 : 30
  const portal = useAdminPortal('reports', { days })
  const [company, setCompany] = useState('All companies')
  const filteredJobs = portal.jobs.filter(job => company === 'All companies' || job.company === company)
  const csv = [['Job', 'Company', 'Applications', 'Status'], ...filteredJobs.map(job => [job.title, job.company, job.applications, job.status])].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
  const exportCsv = () => { const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); link.download = 'artizent-platform-report.csv'; link.click(); URL.revokeObjectURL(link.href) }
  const statusCounts = portal.statusCounts || {}
  const appCount = portal.stats?.totalApplications ?? (portal.applications.length || 1)
  const selected = statusCounts.Selected ?? portal.applications.filter(item => item.status === 'Selected').length
  const interviewed = (statusCounts['Interview Scheduled'] ?? portal.applications.filter(item => item.status === 'Interview Scheduled').length) + selected
  const shortlisted = statusCounts.Shortlisted ?? portal.applications.filter(item => ['Shortlisted', 'Interview Scheduled', 'Selected'].includes(item.status)).length
  return <><AdminDataNotice portal={portal} /><div className="page-heading"><div><div className="overline">PLATFORM ANALYTICS</div><h1>Reports & Analytics</h1><p>Platform growth and hiring conversion at a glance.</p></div><div className="admin-report-actions"><ModernSelect value={range} onChange={event => setRange(event.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option><option>12 months</option></ModernSelect><button className="button primary" onClick={exportCsv}><ArrowDownToLine size={14} /> Export CSV</button></div></div><div className="admin-stats-grid">{[['Candidate registrations', portal.stats?.totalCandidates ?? portal.candidates.length], ['Recruiter registrations', portal.stats?.totalRecruiters ?? portal.recruiters.length], ['Active jobs', portal.stats?.activeJobs ?? portal.jobs.filter(item => item.status === 'Active').length], ['Closed jobs', portal.stats?.closedJobs ?? portal.jobs.filter(item => item.status === 'Closed').length]].map(([title, value]) => <div className="stat-card" key={title}><span>{title}</span><b>{value}</b></div>)}</div><div className="admin-dashboard-grid"><section className="panel admin-analytics-panel"><div className="panel-heading"><div><h2>Job postings and applications</h2><p>{range} trend · live database records</p></div><BarChart3 size={18} /></div><AdminTrendChart range={range} mode="hiring" portal={portal} /></section><section className="panel admin-conversion-card"><div className="panel-heading"><div><h2>Hiring conversion</h2><p>Across current platform applications.</p></div></div><div><span>Interview to selection</span><b>{interviewed ? Math.round(selected / interviewed * 100) : 0}%</b></div><div><span>Shortlisting rate</span><b>{appCount ? Math.round(shortlisted / appCount * 100) : 0}%</b></div></section></div><section className="panel admin-analytics-panel admin-interview-trends"><div className="panel-heading"><div><h2>Interview and selection trends</h2><p>{range} trend · live database records</p></div><BarChart3 size={18} /></div><AdminTrendChart range={range} mode="interviews" portal={portal} /></section><section className="panel admin-entity-panel"><div className="panel-heading"><div><h2>Company-wise hiring activity</h2><p>Applications and active postings by organization.</p></div><ModernSelect value={company} onChange={event => setCompany(event.target.value)}><option>All companies</option>{portal.companies.map(item => <option key={item.id}>{item.name}</option>)}</ModernSelect></div><div className="table-scroll"><table><thead><tr><th>COMPANY</th><th>ACTIVE JOBS</th><th>APPLICATIONS</th><th>SELECTED</th></tr></thead><tbody>{portal.companies.filter(item => company === 'All companies' || item.name === company).map(item => <tr key={item.id}><td>{item.name}</td><td>{item.activeJobs ?? filteredJobs.filter(job => job.company === item.name && job.status === 'Active').length}</td><td>{item.applications ?? portal.applications.filter(application => application.company === item.name).length}</td><td>{item.selected ?? portal.applications.filter(application => application.company === item.name && application.status === 'Selected').length}</td></tr>)}</tbody></table></div></section></>
}

export function AdminAuditLogs() {
  const portal = useAdminPortal('auditLogs')
  const [query, setQuery] = useState('')
  const logs = portal.auditLogs.filter(log => `${log.action} ${log.actor} ${log.entity}`.toLowerCase().includes(query.toLowerCase()))
  const pagination = useDataPagination(logs, 25)
  return <><div className="page-heading"><div><div className="overline">SECURITY & GOVERNANCE</div><h1>Audit logs</h1><p>Review important administrative and platform actions.</p></div><span className="muted-count">{logs.length} events</span></div><section className="panel admin-entity-panel"><div className="admin-entity-toolbar"><div className="table-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search actions, users or records" /></div></div><div className="table-scroll"><table><thead><tr><th>ACTION</th><th>ACTOR</th><th>ENTITY</th><th>TIMESTAMP</th></tr></thead><tbody>{pagination.items.map(log => <tr key={log.id}><td><span className="admin-audit-action"><Activity size={14} />{log.action}</span></td><td>{log.actor}</td><td>{log.entity}</td><td>{log.time}</td></tr>)}</tbody></table></div><DataPagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onPageChange={pagination.setPage} />{!logs.length && <EmptyState title="No matching audit events" body="Try a different search term." />}</section></>
}

export function AdminSettings({ notify }) {
  const portal = useAdminPortal('settings')
  const [category, setCategory] = useState('')
  const [skill, setSkill] = useState('')
  const [permissions, setPermissions] = useState(portal.settings.permissions)
  const addListItem = (field, value, setter) => {
    const trimmed = value.trim()
    if (!trimmed || portal.settings[field].includes(trimmed)) return
    portal.patchSettings(field, [...portal.settings[field], trimmed])
    setter('')
    notify?.(`${field === 'categories' ? 'Job category' : 'Skill'} added.`)
  }
  const toggleSetting = (section, key) => {
    const next = { ...portal.settings[section], [key]: !portal.settings[section][key] }
    if (section === 'permissions') setPermissions(next)
    portal.patchSettings(section, next)
    notify?.('Platform setting updated.')
  }
  return <><div className="page-heading"><div><div className="overline">PLATFORM CONFIGURATION</div><h1>Settings</h1><p>Manage portal categories, role permissions, and notification rules.</p></div><span className="admin-secure-label"><ShieldCheck size={14} /> Admin only</span></div><div className="admin-settings-grid"><section className="panel admin-settings-card"><div className="panel-heading"><div><h2>Job categories</h2><p>Available across role postings.</p></div></div><form className="admin-add-setting" onSubmit={event => { event.preventDefault(); addListItem('categories', category, setCategory) }}><input value={category} onChange={event => setCategory(event.target.value)} placeholder="Add a category" /><button className="button primary compact">Add</button></form><div className="admin-token-list">{portal.settings.categories.map(item => <button key={item} onClick={() => portal.patchSettings('categories', portal.settings.categories.filter(value => value !== item))}>{item} <X size={13} /></button>)}</div></section><section className="panel admin-settings-card"><div className="panel-heading"><div><h2>Skills directory</h2><p>Common skills candidates can add to profiles.</p></div></div><form className="admin-add-setting" onSubmit={event => { event.preventDefault(); addListItem('skills', skill, setSkill) }}><input value={skill} onChange={event => setSkill(event.target.value)} placeholder="Add a skill" /><button className="button primary compact">Add</button></form><div className="admin-token-list">{portal.settings.skills.map(item => <button key={item} onClick={() => portal.patchSettings('skills', portal.settings.skills.filter(value => value !== item))}>{item} <X size={13} /></button>)}</div></section><section className="panel admin-settings-card"><div className="panel-heading"><div><h2>Role permissions</h2><p>Recruiter workspace controls.</p></div></div>{Object.entries(permissions).map(([key, enabled]) => <label className="admin-setting-toggle" key={key}><span>{key.replaceAll(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase())}</span><input type="checkbox" checked={enabled} onChange={() => toggleSetting('permissions', key)} /></label>)}</section><section className="panel admin-settings-card"><div className="panel-heading"><div><h2>Data retention policy</h2><p>Review candidate talent-pool records after this period.</p></div></div><label className="admin-retention-control"><span>Retention period</span><input type="number" min="1" max="60" value={portal.settings.retentionMonths || 12} onChange={event => portal.patchSettings('retentionMonths', Number(event.target.value))} /><small>months</small></label></section><section className="panel admin-settings-card"><div className="panel-heading"><div><h2>Platform notifications</h2><p>Events that should raise an admin alert.</p></div></div>{Object.entries(portal.settings.notifications).map(([key, enabled]) => <label className="admin-setting-toggle" key={key}><span>{key.replaceAll(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase())}</span><input type="checkbox" checked={enabled} onChange={() => toggleSetting('notifications', key)} /></label>)}</section></div></>
}

