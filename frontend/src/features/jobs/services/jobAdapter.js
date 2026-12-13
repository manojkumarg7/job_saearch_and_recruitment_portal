const typeLabels = { full_time: 'Full-time', part_time: 'Part-time', contract: 'Contract', internship: 'Internship' }
const modeLabels = { remote: 'Remote', hybrid: 'Hybrid', office: 'Work from Office' }
const titleCaseStatus = { draft: 'Draft', published: 'Active', closed: 'Closed' }

const formatMoney = (value) => value == null ? '' : `$${Number(value).toLocaleString('en-US')}`
const experienceLabel = (job) => `${job.minExperience || 0}${job.maxExperience ? `–${job.maxExperience}` : '+'} years`
const timeAgo = (date) => {
  if (!date) return 'Recently posted'
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000))
  return days === 0 ? 'Today' : days === 1 ? '1 day ago' : `${days} days ago`
}

export function mapJob(job = {}) {
  if (!job._id) return job
  return {
    id: String(job._id), title: job.title, company: job.companyName || job.recruiterId?.recruiterProfile?.companyName || '',
    recruiter: job.recruiterId, location: job.location, workMode: modeLabels[job.workMode] || job.workMode,
    employmentType: typeLabels[job.employmentType] || job.employmentType, type: typeLabels[job.employmentType] || job.employmentType,
    tags: job.requiredSkills || [], skills: job.requiredSkills || [], experience: experienceLabel(job), experienceMin: job.minExperience,
    experienceMax: job.maxExperience, salary: job.minSalary == null && job.maxSalary == null ? 'Salary not listed' : `${formatMoney(job.minSalary)}${job.minSalary != null && job.maxSalary != null ? ' – ' : ''}${formatMoney(job.maxSalary)}`,
    minSalary: job.minSalary, maxSalary: job.maxSalary, description: job.description || '', responsibilities: job.responsibilities || [],
    qualifications: job.qualifications || [], education: job.education || '', deadline: job.applicationDeadline ? new Date(job.applicationDeadline).toISOString().slice(0, 10) : '',
    openings: job.openings || 1, status: titleCaseStatus[job.status] || job.status, posted: timeAgo(job.postedAt || job.createdAt),
    postedDays: Math.max(0, Math.floor((Date.now() - new Date(job.postedAt || job.createdAt || Date.now()).getTime()) / 86400000)),
    applicationCount: job.applicationCount || 0, applications: job.applicationCount || 0,
    color: 'violet', mark: (job.companyName || 'A').slice(0, 1).toUpperCase(), department: job.department || 'Opportunity', industry: job.industry || 'Company',
    likeCount: Number(job.likeCount || 0), liked: Boolean(job.isLiked), saved: Boolean(job.isSaved),
  }
}

const moneyValues = (value) => String(value || '').match(/[\d,.]+\s*k?/gi)?.map((match) => {
  const number = Number(match.replace(/[\s,]/g, '').replace(/k$/i, ''))
  return number * (/k$/i.test(match) ? 1000 : 1)
}) || []
const lines = (value) => String(value || '').split(/\n|,/).map((item) => item.trim()).filter(Boolean)

export function toJobPayload(job = {}, status = job.status) {
  const workMode = String(job.workMode || 'office').toLowerCase()
  const employment = String(job.employmentType || job.type || 'full_time').toLowerCase().replaceAll('-', '_').replaceAll(' ', '_')
  const salaries = moneyValues(job.salary)
  return {
    title: job.title,
    companyName: job.company || job.companyName,
    description: job.description,
    requiredSkills: Array.isArray(job.skills) ? job.skills : lines(job.skills),
    minExperience: Number(job.experienceMin ?? job.minExperience ?? 0),
    maxExperience: Number(job.experienceMax ?? job.maxExperience ?? 0),
    location: job.location,
    workMode: workMode.includes('remote') ? 'remote' : workMode.includes('hybrid') ? 'hybrid' : 'office',
    employmentType: ['part_time', 'contract', 'internship'].includes(employment) ? employment : 'full_time',
    minSalary: job.minSalary ?? salaries[0],
    maxSalary: job.maxSalary ?? salaries[1],
    education: job.education || '',
    industry: job.industry || '', department: job.department || '',
    qualifications: Array.isArray(job.qualifications) ? job.qualifications : lines(job.qualifications),
    responsibilities: Array.isArray(job.responsibilities) ? job.responsibilities : lines(job.responsibilities),
    openings: Number(job.openings || 1),
    applicationDeadline: job.deadline || job.applicationDeadline || undefined,
    status: ({ active: 'published', published: 'published', draft: 'draft', closed: 'closed' })[String(status || '').toLowerCase()] || 'published',
  }
}
