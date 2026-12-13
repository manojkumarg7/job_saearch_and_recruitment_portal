import { applications as sampleApplications, jobs } from '../../../data/mockData'

const keyFor = (user) => `artizent.candidate-portal.${user?.email || user?.name || 'candidate'}`

const initialState = {
  savedJobIds: ['4'],
  likedJobIds: [],
  savedJobs: [],
  likedJobs: [],
  recentlyViewedJobIds: [],
  applications: sampleApplications.map((item, index) => ({
    id: `application-${index + 1}`,
    jobId: ['1', '4', '3'][index],
    role: item.role,
    company: item.company,
    status: item.status,
    date: new Date(Date.now() - index * 86400000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
  })),
  profile: {
    name: 'Alex Morgan', email: 'alex.morgan@email.com', phone: '', location: 'San Francisco, CA',
    headline: 'Product Designer who makes complex things feel simple', about: 'Product designer with a passion for thoughtful, user-centered products.',
    skills: ['Product design', 'Figma', 'UX research', 'Prototyping'], experience: '6 years', education: 'BFA, Interaction Design',
    currentCompany: 'Independent', designation: 'Senior Product Designer', preferredLocations: ['Remote', 'San Francisco'],
    expectedSalary: '$140k – $180k', noticePeriod: '30 days', resumeName: '',
  },
  notifications: [
    { id: 'n1', title: 'Your profile is getting noticed', body: 'A recruiter viewed your profile today.', time: '2 hours ago', read: false },
    { id: 'n2', title: 'Application update', body: 'Linear moved your application to Under Review.', time: 'Yesterday', read: false },
    { id: 'n3', title: 'New roles match your skills', body: '3 Product Design opportunities were posted this week.', time: '2 days ago', read: true },
  ],
}

export function readCandidatePortal(user) {
  try {
    const saved = localStorage.getItem(keyFor(user))
    if (saved) return { ...initialState, ...JSON.parse(saved) }
  } catch { /* use the demo seed when storage is unavailable */ }
  return { ...initialState, profile: { ...initialState.profile, name: user?.name || initialState.profile.name, email: user?.email || initialState.profile.email } }
}

export function writeCandidatePortal(user, state) {
  try { localStorage.setItem(keyFor(user), JSON.stringify(state)) } catch { /* storage may be disabled */ }
}

export function readRecentlyViewedJobIds(user) {
  try { return JSON.parse(localStorage.getItem(keyFor(user)) || '{}').recentlyViewedJobIds || [] }
  catch { return [] }
}

export const candidatePortalJobs = jobs.map((job, index) => ({
  ...job,
  experience: ['5–8 years', '4–7 years', '6–9 years', '3–6 years', '5–8 years', '3–5 years', '2–5 years', '5–8 years', '3–5 years', '1–3 years'][index],
  department: ['Design', 'Engineering', 'Marketing', 'Design', 'Marketing', 'People', 'Customer Success', 'Engineering', 'Design', 'Analytics'][index],
  industry: ['Technology', 'Technology', 'Software', 'Design Tools', 'Fintech', 'Software', 'Software', 'Fintech', 'Software', 'Fintech'][index],
  education: 'Bachelor’s degree',
  workMode: job.location.includes('Remote') ? 'Remote' : job.location.includes('Hybrid') ? 'Hybrid' : 'Work from Office',
  description: `${job.company} is looking for a ${job.title} to help build thoughtful products with a collaborative team. Bring your experience, curiosity, and craft to work that makes a difference.`,
  responsibilities: ['Lead projects from discovery through launch', 'Partner with a cross-functional team', 'Use customer insights to improve the experience'],
  postedDays: [0, 0, 1, 1, 2, 3, 3, 4, 5, 7][index],
}))

export const candidatePortalDefaults = initialState
