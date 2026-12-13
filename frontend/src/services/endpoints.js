const resource = (name) => `/${name}`

export const endpoints = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    registerCandidate: '/auth/register/candidate',
    registerRecruiter: '/auth/register/recruiter',
    logout: '/auth/logout',
    currentUser: '/auth/me',
  },
  jobs: resource('jobs'),
  applications: resource('applications'),
  candidates: resource('candidates'),
  recruiters: resource('recruiters'),
  interviews: resource('interviews'),
  talent: resource('talent-pool'),
  users: resource('users'),
}
