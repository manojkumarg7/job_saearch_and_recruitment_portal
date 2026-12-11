import { applications as sampleApplications, candidates as sampleCandidates, jobs as sampleJobs, recruiters as sampleRecruiters } from '../../../data/mockData'

const candidateStatuses = ['Active', 'Active', 'Active', 'Suspended', 'Active', 'Active', 'Deletion Requested', 'Active', 'Active', 'Active']
const candidates = sampleCandidates.map(([name, designation, location, score, initials], index) => ({
  id: `candidate-${index + 1}`, name, email: `${name.toLowerCase().replaceAll(' ', '.')}@example.test`, designation, location, score, initials,
  joined: `Dec ${11 - index}, 2026`, profileStatus: index % 3 === 0 ? 'Complete' : 'In progress', status: candidateStatuses[index],
  consent: index < 6, retentionUntil: index < 6 ? `Dec ${10 + index}, 2027` : '—', experience: `${3 + index % 5} years`,
}))
const recruiters = sampleRecruiters.map((item, index) => ({
  id: `recruiter-${index + 1}`, name: item.contact, email: `${item.contact.toLowerCase().replaceAll(' ', '.')}@${item.name.toLowerCase().replaceAll(' ', '')}.example`, company: item.name,
  jobs: item.jobs, status: index === 1 ? 'Pending Approval' : item.status === 'Pending' ? 'Pending Approval' : 'Active', joined: `Dec ${11 - index}, 2026`,
}))
const companies = [...new Set([...sampleRecruiters.map(item => item.name), ...sampleJobs.map(item => item.company)])].map((name, index) => ({
  id: `company-${index + 1}`, name, industry: ['Technology', 'Fintech', 'Design Software', 'SaaS'][index % 4], size: ['51–200', '201–500', '11–50'][index % 3], location: ['United States', 'New York, NY', 'Remote'][index % 3], status: index === 2 ? 'Pending Verification' : 'Verified', jobs: sampleJobs.filter(job => job.company === name).length + (index % 4),
}))
const jobs = sampleJobs.map((job, index) => ({ ...job, id: `platform-job-${job.id}`, company: job.company, recruiter: sampleRecruiters[index % sampleRecruiters.length].contact, status: index === 8 ? 'Reported' : index === 7 ? 'Closed' : index === 6 ? 'Expired' : 'Active', posted: `Dec ${11 - index}, 2026`, deadline: `Dec ${20 + index}, 2026`, applications: 18 + index * 7, reported: index === 8 }))
const initialState = {
  candidates,
  recruiters,
  companies,
  jobs,
  applications: [...sampleApplications, ...sampleApplications].map((item, index) => ({ id: `application-${index + 1}`, role: item.role, company: item.company, status: item.status, candidateId: `candidate-${index % candidates.length + 1}`, jobId: `platform-job-${index % jobs.length + 1}`, date: `Dec ${11 - index}, 2026` })),
  interviews: [
    { id: 'interview-1', candidate: 'Phoenix Baker', role: 'UX Researcher', company: 'Figma', type: 'Technical', date: 'Dec 15, 2026 · 10:30 AM', status: 'Scheduled' },
    { id: 'interview-2', candidate: 'Olivia Rhye', role: 'Product Designer', company: 'Linear', type: 'Managerial', date: 'Dec 16, 2026 · 2:00 PM', status: 'Scheduled' },
    { id: 'interview-3', candidate: 'Candice Wu', role: 'Product Designer', company: 'Notion', type: 'HR', date: 'Dec 10, 2026 · 11:00 AM', status: 'Completed' },
  ],
  talentPool: [
    { candidateId: 'candidate-1', consent: true, retentionUntil: 'Dec 1, 2027', status: 'Active' },
    { candidateId: 'candidate-2', consent: true, retentionUntil: 'Dec 18, 2026', status: 'Review due' },
    { candidateId: 'candidate-4', consent: false, retentionUntil: '—', status: 'Consent missing' },
  ],
  deletionRequests: [{ id: 'request-1', candidateId: 'candidate-7', reason: 'Account deletion request', date: 'Dec 10, 2026', status: 'Open' }],
  auditLogs: [
    { id: 'audit-1', action: 'Recruiter verification requested', actor: 'Mia Chen', entity: 'Studio North', time: 'Dec 11, 2026 · 9:42 AM' },
    { id: 'audit-2', action: 'Job posting reported', actor: 'System', entity: 'Brand Designer · Notion', time: 'Dec 11, 2026 · 8:16 AM' },
    { id: 'audit-3', action: 'Candidate account suspended', actor: 'Admin', entity: 'Lana Steiner', time: 'Dec 10, 2026 · 4:50 PM' },
    { id: 'audit-4', action: 'Job published', actor: 'Sam Rivera', entity: 'Senior Product Designer', time: 'Dec 10, 2026 · 2:14 PM' },
  ],
  settings: {
    categories: ['Engineering', 'Design', 'Marketing', 'People', 'Sales'],
    skills: ['React', 'Product design', 'Figma', 'Data analysis', 'Recruiting'],
    retentionMonths: 12,
    notifications: { recruiterApprovals: true, reportedJobs: true, deletionRequests: true, retentionAlerts: true },
    permissions: { recruitersCanCloseJobs: true, recruitersCanContactCandidates: true, requireCompanyVerification: true },
  },
}

const keyFor = (user) => `artizent.admin-portal.${user?.email || 'admin'}`

export function readAdminPortal(user) {
  try {
    const stored = localStorage.getItem(keyFor(user))
    if (stored) return { ...initialState, ...JSON.parse(stored) }
  } catch { /* use sample data when browser storage is unavailable */ }
  return initialState
}

export function writeAdminPortal(user, data) {
  try { localStorage.setItem(keyFor(user), JSON.stringify(data)) } catch { /* browser storage may be unavailable */ }
}

export function appendAudit(logs, action, actor, entity) {
  return [{ id: `audit-${Date.now()}`, action, actor, entity, time: new Date().toLocaleString() }, ...logs]
}
