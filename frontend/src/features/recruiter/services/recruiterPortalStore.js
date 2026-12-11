import { candidates as sampleCandidates } from '../../../data/mockData'

const demoCandidates = sampleCandidates.map(([name, designation, location, score, initials, color], index) => ({
  id: `candidate-${index + 1}`, name, designation, location, score, initials, color,
  experience: ['6 years', '5 years', '4 years', '7 years', '5 years', '3 years', '6 years', '5 years', '4 years', '8 years'][index],
  currentCompany: ['Stripe', 'Figma', 'Notion', 'Headspace', 'Airbnb', 'Dropbox', 'Asana', 'Webflow', 'Intercom', 'GitHub'][index],
  skills: [['Product design', 'Figma', 'Design systems'], ['UX research', 'Prototyping', 'Interviews'], ['Product design', 'Figma', 'SaaS'], ['Visual design', 'Research', 'Figma'], ['Product design', 'Prototyping', 'Research']][index % 5],
  currentCtc: ['$145k', '$132k', '$125k', '$138k', '$140k', '$118k', '$155k', '$128k', '$135k', '$160k'][index],
  expectedCtc: ['$165k', '$150k', '$148k', '$155k', '$160k', '$135k', '$175k', '$150k', '$155k', '$180k'][index],
  noticePeriod: ['30 days', 'Immediate', '60 days', '30 days', '15 days'][index % 5],
  preferredLocation: ['Remote · United States', 'New York, NY', 'San Francisco, CA', 'Remote · United States', 'Austin, TX'][index % 5],
  previousCompany: ['Headspace', 'IDEO', 'Square', 'Asana', 'Dropbox', 'Adobe', 'Miro', 'Canva', 'Webflow', 'Atlassian'][index],
  industry: ['Technology', 'Design Tools', 'SaaS', 'Technology', 'Fintech'][index % 5],
  education: ['BFA, Interaction Design', 'MS, Human Computer Interaction', 'BS, Design', 'BA, Visual Communication', 'BFA, Graphic Design'][index % 5],
  employmentType: 'Full-time', updatedDays: [1, 2, 3, 5, 7, 8, 12, 14, 20, 30][index],
  resumeName: `${name.replace(' ', '-')}-Resume.pdf`, consent: index < 4,
}))

const sampleJobs = [
  { id: 'rjob-1', title: 'Senior Product Designer', company: 'Studio North', status: 'Active', location: 'Remote · US', workMode: 'Remote', employmentType: 'Full-time', salary: '$140k–$180k', openings: 2, applications: 42, department: 'Design', skills: ['Product design', 'Figma', 'SaaS'], experienceMin: 5, experienceMax: 8, posted: 'Today', description: 'Lead product design for a growing collaboration platform.', deadline: '2027-01-30' },
  { id: 'rjob-2', title: 'Product Marketing Manager', company: 'Studio North', status: 'Active', location: 'New York, NY', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$125k–$155k', openings: 1, applications: 36, department: 'Marketing', skills: ['Go-to-market', 'B2B', 'SaaS'], experienceMin: 4, experienceMax: 7, posted: '2 days ago', description: 'Shape product positioning and go-to-market strategy.', deadline: '2027-02-15' },
  { id: 'rjob-3', title: 'UX Researcher', company: 'Studio North', status: 'Draft', location: 'San Francisco, CA', workMode: 'Hybrid', employmentType: 'Full-time', salary: '$120k–$150k', openings: 1, applications: 0, department: 'Design', skills: ['Research', 'Interviews', 'Prototyping'], experienceMin: 3, experienceMax: 6, posted: 'Draft', deadline: '2027-02-28' },
  { id: 'rjob-4', title: 'Frontend Engineer', company: 'Studio North', status: 'Closed', location: 'Remote · US', workMode: 'Remote', employmentType: 'Full-time', salary: '$150k–$190k', openings: 1, applications: 28, department: 'Engineering', skills: ['React', 'TypeScript', 'Design systems'], experienceMin: 4, experienceMax: 8, posted: '2 weeks ago', deadline: '2026-12-01' },
]

const initialData = {
  jobs: sampleJobs,
  candidates: demoCandidates,
  applications: [
    { id: 'app-1', jobId: 'rjob-1', candidateId: 'candidate-1', status: 'Under Review', date: 'Dec 10, 2026', note: '' },
    { id: 'app-2', jobId: 'rjob-1', candidateId: 'candidate-2', status: 'Shortlisted', date: 'Dec 9, 2026', note: 'Strong research and prototyping skills.' },
    { id: 'app-3', jobId: 'rjob-1', candidateId: 'candidate-3', status: 'Interview Scheduled', date: 'Dec 8, 2026', note: '' },
    { id: 'app-4', jobId: 'rjob-1', candidateId: 'candidate-4', status: 'Rejected', date: 'Dec 6, 2026', note: 'Not enough product design experience.' },
    { id: 'app-5', jobId: 'rjob-2', candidateId: 'candidate-5', status: 'Applied', date: 'Dec 10, 2026', note: '' },
    { id: 'app-6', jobId: 'rjob-2', candidateId: 'candidate-6', status: 'Selected', date: 'Dec 5, 2026', note: 'Offer accepted.' },
  ],
  interviews: [
    { id: 'int-1', applicationId: 'app-3', candidateId: 'candidate-3', jobId: 'rjob-1', date: '2026-12-15T10:30', type: 'Technical', location: 'https://meet.example.com/design-review', interviewer: 'Mia Chen', status: 'Scheduled', rating: '', feedback: '' },
    { id: 'int-2', applicationId: 'app-2', candidateId: 'candidate-2', jobId: 'rjob-1', date: '2026-12-16T14:00', type: 'HR', location: 'Video call', interviewer: 'Alex Morgan', status: 'Scheduled', rating: '', feedback: '' },
  ],
  shortlist: ['candidate-2', 'candidate-3'],
  talentPool: [
    { candidateId: 'candidate-1', consent: true, savedAt: 'Dec 1, 2026', retentionUntil: 'Dec 1, 2027', feedback: 'Strong product sense and clear communication.' },
    { candidateId: 'candidate-5', consent: true, savedAt: 'Dec 5, 2026', retentionUntil: 'Dec 5, 2027', feedback: 'Thoughtful systems thinking.' },
  ],
  company: { name: 'Studio North', website: 'https://studionorth.example', industry: 'Software & Technology', size: '51–200 employees', location: 'New York, NY', about: 'We build thoughtful digital products for ambitious teams. Our people-first culture values craft, curiosity, and collaboration.' },
  notifications: [
    { id: 'rn1', title: 'New application received', body: 'Olivia Rhye applied to Senior Product Designer.', time: '2 hours ago', read: false },
    { id: 'rn2', title: 'Interview coming up', body: 'Demi Wilkinson · Product Design interview on Dec 15.', time: 'Yesterday', read: false },
    { id: 'rn3', title: 'Your UX Researcher draft is ready', body: 'Finish and publish the role when you’re ready.', time: '2 days ago', read: true },
  ],
}

const keyFor = (user) => `artizent.recruiter-portal.${user?.email || user?.name || 'recruiter'}`

export function readRecruiterPortal(user) {
  try {
    const stored = localStorage.getItem(keyFor(user))
    if (stored) return { ...initialData, ...JSON.parse(stored) }
  } catch { /* use local sample data when storage is unavailable */ }
  return { ...initialData, company: { ...initialData.company, name: user?.name ? `${user.name}'s Company` : initialData.company.name } }
}

export function writeRecruiterPortal(user, value) {
  try { localStorage.setItem(keyFor(user), JSON.stringify(value)) } catch { /* browser storage may be unavailable */ }
}
