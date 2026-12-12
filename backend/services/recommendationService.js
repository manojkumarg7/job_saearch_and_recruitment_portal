const normalizedSet = (values = []) => new Set(values.map((value) => String(value).trim().toLowerCase()).filter(Boolean))

export function scoreJobForCandidate(candidate, job) {
  const profile = candidate?.candidateProfile || {}
  const candidateSkills = normalizedSet(profile.skills || [])
  const jobSkills = normalizedSet(job.requiredSkills || [])
  const overlap = [...jobSkills].filter((skill) => candidateSkills.has(skill))
  const skillScore = jobSkills.size ? overlap.length / jobSkills.size : 0
  const years = Number(profile.experience || 0)
  const experienceScore = years >= Number(job.minExperience || 0) && years <= Number(job.maxExperience || Infinity) ? 1 : 0
  const preferred = normalizedSet(profile.preferredLocations || [])
  const locationScore = !preferred.size || [...preferred].some((location) => String(job.location).toLowerCase().includes(location)) ? 1 : 0
  const total = Math.round((skillScore * 65 + experienceScore * 20 + locationScore * 15))
  return { score: total, matchedSkills: overlap }
}

export function recommendJobs(candidate, jobs) {
  return jobs.map((job) => {
    const match = scoreJobForCandidate(candidate, job)
    return { ...job.toObject(), matchScore: match.score, matchedSkills: match.matchedSkills }
  }).sort((a, b) => b.matchScore - a.matchScore || new Date(b.postedAt || b.createdAt) - new Date(a.postedAt || a.createdAt))
}
