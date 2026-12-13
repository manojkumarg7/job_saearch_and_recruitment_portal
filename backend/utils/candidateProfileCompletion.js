const COMPLETION_FIELDS = 9

export function candidateProfileCompletion({ fullName = '', email = '', phone = '', candidateProfile = {} } = {}) {
  const completed = [
    fullName,
    email,
    phone,
    candidateProfile.headline,
    candidateProfile.about,
    candidateProfile.skills,
    Number(candidateProfile.experience) > 0,
    candidateProfile.education,
    candidateProfile.resume,
  ].filter(value => Array.isArray(value) ? value.length > 0 : typeof value === 'boolean' ? value : String(value ?? '').trim().length > 0).length

  return Math.round((completed / COMPLETION_FIELDS) * 100)
}
