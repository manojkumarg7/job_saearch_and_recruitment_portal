const accountSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    fullName: { type: 'string' },
    email: { type: 'string', format: 'email' },
    phone: { type: 'string' },
    role: { type: 'string', enum: ['candidate', 'recruiter', 'admin'] },
    candidateProfile: { type: 'object' },
    recruiterProfile: { type: 'object' },
    createdAt: { type: 'string', format: 'date-time' },
  },
}

const errorResponse = {
  type: 'object',
  properties: { message: { type: 'string' } },
}

const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Artizent Recruitment Portal API',
    version: '1.0.0',
    description: 'Authentication and account endpoints for Candidate and HR Recruiter accounts.',
  },
  servers: [{ url: 'https://job-saearch-and-recruitment-portal.onrender.com/api', description: 'Deployed Artizent API' }],
  tags: [{ name: 'Authentication' }],
  components: {
    securitySchemes: {
      sessionCookie: { type: 'apiKey', in: 'cookie', name: 'artizent_session' },
    },
    schemas: {
      Account: accountSchema,
      Error: errorResponse,
      CandidateProfile: {
        type: 'object',
        properties: {
          skills: { type: 'array', items: { type: 'string' } },
          experience: { type: 'number', minimum: 0 },
          education: { type: 'array', items: { type: 'string' } },
          resume: { type: 'string' },
          preferredLocations: { type: 'array', items: { type: 'string' } },
        },
      },
      RecruiterProfile: {
        type: 'object',
        properties: {
          company: { type: 'string' },
          designation: { type: 'string' },
          phone: { type: 'string' },
          verificationStatus: { type: 'string', enum: ['pending', 'verified', 'rejected'], default: 'pending' },
        },
      },
      JobInput: {
        type: 'object', required: ['title', 'companyName', 'description', 'location'],
        properties: {
          title: { type: 'string' }, companyName: { type: 'string' }, description: { type: 'string' },
          requiredSkills: { type: 'array', items: { type: 'string' } }, qualifications: { type: 'array', items: { type: 'string' } },
          responsibilities: { type: 'array', items: { type: 'string' } }, minExperience: { type: 'number' }, maxExperience: { type: 'number' },
          location: { type: 'string' }, workMode: { type: 'string', enum: ['remote', 'hybrid', 'office'] },
          employmentType: { type: 'string', enum: ['full_time', 'part_time', 'contract', 'internship'] },
          minSalary: { type: 'number' }, maxSalary: { type: 'number' }, education: { type: 'string' }, openings: { type: 'integer' },
          status: { type: 'string', enum: ['draft', 'published', 'closed'] }, applicationDeadline: { type: 'string', format: 'date-time' },
        },
      },
      ApplicationInput: { type: 'object', required: ['jobId'], properties: { jobId: { type: 'string' }, resume: { type: 'string' }, coverLetter: { type: 'string' } } },
      InterviewInput: {
        type: 'object', required: ['applicationId', 'interviewType', 'scheduledDate'],
        properties: { applicationId: { type: 'string' }, interviewType: { type: 'string', enum: ['technical', 'hr', 'managerial', 'other'] }, scheduledDate: { type: 'string', format: 'date-time' }, scheduledTime: { type: 'string' }, meetingLink: { type: 'string' }, interviewerName: { type: 'string' } },
      },
      FeedbackInput: {
        type: 'object', required: ['recommendation'],
        properties: { technicalRating: { type: 'integer', minimum: 1, maximum: 5 }, communicationRating: { type: 'integer', minimum: 1, maximum: 5 }, overallRating: { type: 'integer', minimum: 1, maximum: 5 }, comments: { type: 'string' }, recommendation: { type: 'string', enum: ['select', 'reject', 'next_round'] } },
      },
    },
  },
  paths: {
    '/recruiter/company-profile': {
      get: { tags: ['Recruiter'], summary: 'Get the signed-in recruiter company profile', security: [{ cookieAuth: [] }], responses: { 200: { description: 'Company profile' } } },
      put: { tags: ['Recruiter'], summary: 'Update the signed-in recruiter company profile', security: [{ cookieAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string' }, website: { type: 'string', format: 'uri' }, industry: { type: 'string' }, size: { type: 'string' }, location: { type: 'string' }, about: { type: 'string', maxLength: 5000 } } } } } }, responses: { 200: { description: 'Updated company profile' }, 400: { description: 'Invalid profile fields' }, 401: { description: 'Authentication required' } } },
    },
    '/auth/register/candidate': {
      post: {
        tags: ['Authentication'], summary: 'Register a Candidate',
        description: 'Creates a Candidate account. The server assigns the role; public registration cannot create Admin accounts.',
        requestBody: { required: true, content: { 'application/json': { schema: {
          type: 'object', required: ['fullName', 'email', 'password'],
          properties: {
            fullName: { type: 'string', minLength: 2 }, email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 8 }, phone: { type: 'string' }, candidateProfile: { $ref: '#/components/schemas/CandidateProfile' },
          },
        } } } },
        responses: {
          201: { description: 'Candidate account created; session cookie set.', content: { 'application/json': { schema: { type: 'object', properties: { user: { $ref: '#/components/schemas/Account' } } } } } },
          400: { description: 'Invalid or missing registration fields.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          409: { description: 'Email is already registered.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          503: { description: 'Database or JWT configuration unavailable.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/register/recruiter': {
      post: {
        tags: ['Authentication'], summary: 'Register an HR Recruiter',
        description: 'Creates a Recruiter account with verificationStatus set to pending. The server assigns the role.',
        requestBody: { required: true, content: { 'application/json': { schema: {
          type: 'object', required: ['fullName', 'email', 'password'],
          properties: {
            fullName: { type: 'string', minLength: 2 }, email: { type: 'string', format: 'email' }, password: { type: 'string', minLength: 8 }, phone: { type: 'string' }, recruiterProfile: { $ref: '#/components/schemas/RecruiterProfile' },
          },
        } } } },
        responses: {
          201: { description: 'Recruiter account created; session cookie set.', content: { 'application/json': { schema: { type: 'object', properties: { user: { $ref: '#/components/schemas/Account' } } } } } },
          400: { description: 'Invalid or missing registration fields.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          409: { description: 'Email is already registered.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          503: { description: 'Database or JWT configuration unavailable.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'], summary: 'Sign in',
        requestBody: { required: true, content: { 'application/json': { schema: {
          type: 'object', required: ['email', 'password', 'role'],
          properties: { email: { type: 'string', format: 'email' }, password: { type: 'string' }, role: { type: 'string', enum: ['candidate', 'recruiter', 'admin'] } },
        } } } },
        responses: {
          200: {
            description: 'Authenticated; HTTP-only session cookie set.',
            content: { 'application/json': { schema: { type: 'object', properties: { user: { $ref: '#/components/schemas/Account' } } } } },
          },
          400: { description: 'Missing credentials or role.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          401: { description: 'Invalid credentials.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          403: { description: 'Role mismatch or inactive account.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          503: { description: 'Database or JWT configuration unavailable.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Authentication'], summary: 'Get the signed-in account', security: [{ sessionCookie: [] }],
        responses: {
          200: {
            description: 'Current authenticated account.',
            content: { 'application/json': { schema: { type: 'object', properties: { user: { $ref: '#/components/schemas/Account' } } } } },
          },
          401: { description: 'Session is missing, invalid, or expired.', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Authentication'], summary: 'Sign out', security: [{ sessionCookie: [] }],
        responses: { 200: { description: 'Session cookie cleared.' } },
      },
    },
    '/jobs': {
      get: {
        tags: ['Jobs'], summary: 'List jobs available to the signed-in role', security: [{ sessionCookie: [] }],
        parameters: [
          { in: 'query', name: 'q', schema: { type: 'string' } }, { in: 'query', name: 'location', schema: { type: 'string' } },
          { in: 'query', name: 'workMode', schema: { type: 'string', enum: ['remote', 'hybrid', 'office'] } }, { in: 'query', name: 'employmentType', schema: { type: 'string', enum: ['full_time', 'part_time', 'contract', 'internship'] } },
          { in: 'query', name: 'company', schema: { type: 'string' } }, { in: 'query', name: 'department', schema: { type: 'string' } },
          { in: 'query', name: 'industry', schema: { type: 'string' } }, { in: 'query', name: 'education', schema: { type: 'string' } },
          { in: 'query', name: 'skill', schema: { type: 'string' } }, { in: 'query', name: 'minExperience', schema: { type: 'number' } },
          { in: 'query', name: 'maxExperience', schema: { type: 'number' } }, { in: 'query', name: 'minSalary', schema: { type: 'number' } },
          { in: 'query', name: 'postedWithinDays', schema: { type: 'integer', minimum: 0 } }, { in: 'query', name: 'sort', schema: { type: 'string', enum: ['relevance', 'newest', 'popular', 'trending'] } },
        ],
        responses: { 200: { description: 'Paginated jobs with live application counts.' }, 401: { description: 'Authentication required.' } },
      },
      post: {
        tags: ['Jobs'], summary: 'Create a job as the authenticated recruiter', security: [{ sessionCookie: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/JobInput' } } } },
        responses: { 201: { description: 'Job created and linked to the recruiter.' }, 400: { description: 'Invalid job data or missing company profile.' }, 403: { description: 'Recruiter or Admin role required.' } },
      },
    },
    '/jobs/recruiter/my-jobs': {
      get: { tags: ['Jobs'], summary: 'List jobs owned by the recruiter', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Recruiter job list with application counts.' }, 403: { description: 'Recruiter or Admin role required.' } } },
    },
    '/jobs/{id}': {
      get: { tags: ['Jobs'], summary: 'Get a job by ID', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Job details.' }, 404: { description: 'Job not found.' } } },
      put: {
        tags: ['Jobs'], summary: 'Update an owned job', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/JobInput' } } } },
        responses: { 200: { description: 'Job updated.' }, 403: { description: 'Job belongs to another recruiter.' } },
      },
      delete: { tags: ['Jobs'], summary: 'Delete an owned job and its related applications, interviews, likes, and saved-job records', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Job and related records deleted.' }, 403: { description: 'Job belongs to another recruiter.' } } },
    },
    '/applications': {
      post: {
        tags: ['Applications'], summary: 'Apply to a published job', security: [{ sessionCookie: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ApplicationInput' } } } },
        responses: { 201: { description: 'Application saved.' }, 409: { description: 'Candidate already applied to this job.' } },
      },
    },
    '/applications/my': { get: { tags: ['Applications'], summary: 'List my applications', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Candidate application history.' } } } },
    '/applications/recruiter': { get: { tags: ['Applications'], summary: 'List applications for my jobs', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Recruiter application pipeline.' } } } },
    '/interviews': {
      get: { tags: ['Interviews'], summary: 'List interviews visible to the current role', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Role-scoped interviews.' } } },
      post: {
        tags: ['Interviews'], summary: 'Schedule an interview', security: [{ sessionCookie: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/InterviewInput' } } } },
        responses: { 201: { description: 'Interview scheduled and application status updated.' }, 403: { description: 'Recruiter may only schedule interviews for their own jobs.' } },
      },
    },
    '/interviews/{id}/feedback': {
      post: {
        tags: ['Interviews'], summary: 'Submit interview feedback', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/FeedbackInput' } } } },
        responses: { 201: { description: 'Feedback saved and interview marked completed.' }, 409: { description: 'Feedback already exists for this interview.' } },
      },
    },
    '/candidate/me': {
      get: { tags: ['Candidate'], summary: 'Get candidate profile', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Candidate account and profile.' } } },
      patch: {
        tags: ['Candidate'], summary: 'Update candidate profile', security: [{ sessionCookie: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CandidateProfile' } } } },
        responses: { 200: { description: 'Candidate profile saved.' }, 403: { description: 'Candidate role required.' } },
      },
    },
    '/candidate/dashboard': { get: { tags: ['Candidate'], summary: 'Get candidate application metrics', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Database-calculated candidate counts and recent applications.' } } } },
    '/candidate/engagement': { get: { tags: ['Candidate'], summary: 'List saved and liked published jobs', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Candidate-owned liked and saved jobs with live like counts.' }, 403: { description: 'Candidate role required.' } } } },
    '/candidate/jobs/{jobId}/like': {
      put: { tags: ['Candidate'], summary: 'Like a published job', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'jobId', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Job liked; returns updated like count.' }, 404: { description: 'Job is not open.' } } },
      delete: { tags: ['Candidate'], summary: 'Unlike a job', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'jobId', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Like removed; returns updated like count.' } } },
    },
    '/candidate/jobs/{jobId}/save': {
      put: { tags: ['Candidate'], summary: 'Save a published job', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'jobId', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Job saved.' } } },
      delete: { tags: ['Candidate'], summary: 'Remove a saved job', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'jobId', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Saved job removed.' } } },
    },
    '/recruiter/jobs/{jobId}/likes': { get: { tags: ['Recruiter'], summary: 'View candidate engagement for an owned job', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'jobId', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Like count and limited candidate profile fields.' }, 404: { description: 'Job not owned by this recruiter.' } } } },
    '/notifications': { get: { tags: ['Notifications'], summary: 'List notifications for the signed-in account', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Notifications scoped to the current user and unread count.' } } } },
    '/notifications/{id}/read': { patch: { tags: ['Notifications'], summary: 'Mark an owned notification as read', security: [{ sessionCookie: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Notification marked read.' }, 404: { description: 'Notification not found.' } } } },
    '/notifications/read-all': { patch: { tags: ['Notifications'], summary: 'Mark all current user notifications read', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Notifications marked read.' } } } },
    '/recruiter/dashboard': { get: { tags: ['Recruiter'], summary: 'Get recruiter hiring metrics', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Database-calculated recruiter counts, jobs and recent applications.' } } } },
    '/recruiter/candidates': { get: { tags: ['Recruiter'], summary: 'Search candidate profiles', security: [{ sessionCookie: [] }], parameters: [{ in: 'query', name: 'q', schema: { type: 'string' } }, { in: 'query', name: 'skill', schema: { type: 'string' } }, { in: 'query', name: 'location', schema: { type: 'string' } }], responses: { 200: { description: 'Paginated candidate profiles.' } } } },
    '/admin/dashboard': { get: { tags: ['Admin'], summary: 'Get platform-wide metrics', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Database-calculated platform totals.' }, 403: { description: 'Admin role required.' } } } },
    '/admin/overview': { get: { tags: ['Admin'], summary: 'Get registered candidates, recruiters, companies, jobs, applications and interviews', security: [{ sessionCookie: [] }], responses: { 200: { description: 'Current platform records from MongoDB.' }, 403: { description: 'Admin role required.' } } } },
  },
}

export default swaggerDocument
