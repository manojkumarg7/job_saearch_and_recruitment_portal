# 7. API reference

All application routes below are mounted under `/api`. Production Vercel rewrites `/api/:path*` to the Render backend while preserving the prefix. JSON responses are shown schematically; controller responses may contain additional Mongoose fields. Authenticated requests use the `artizent_session` cookie (Axios sets credentials).

## Public/session API

| Method and path | Access | Input | Success |
|---|---|---|---|
| GET `/health` | Public | — | `{status,database,uptime}`; 200 connected, 503 degraded |
| GET `/` | Public | — | API running message |
| GET `/docs.json` | Public | — | OpenAPI JSON |
| GET `/docs` | Public | — | Swagger UI |
| POST `/auth/register/candidate` | Public | `fullName,email,password` required; optional phone,candidateProfile | 201 `{user}` and session cookie |
| POST `/auth/register/recruiter` | Public | `fullName,email,password` required; optional phone,recruiterProfile | 201 `{user}` and session cookie; recruiter verification starts pending |
| POST `/auth/register` | Public compatibility route | Same shape plus role candidate/recruiter | 201; Admin is rejected |
| POST `/auth/login` | Public | `email,password,requestedRole` (role alias accepted) | 200 `{user}` and session cookie |
| GET `/auth/me` | Authenticated | — | 200 `{user}` |
| POST `/auth/logout` | Public/session clear | — | 200 signed-out message and clears cookie |

Registration/login can return 400 validation, 401 credentials/account not found, 403 role mismatch/inactive or 409 duplicate email. Auth setup/database errors use 503. Static Admin credentials configured in backend environment can issue a static Admin JWT without a database account; other Admin accounts use the Admin collection.

## Candidate APIs

Candidate routes require Candidate role unless noted.

| Method and path | Purpose / input | Result |
|---|---|---|
| GET `/candidate/me` | Current profile | `{user}` with embedded candidateProfile |
| PATCH `/candidate/me` | Updates fullName/name, email, phone and allowed profile fields: skills, experience, companies, designation, industry, employmentType, headline, about, CTC/salary, noticePeriod, location(s), education, resume/name, consent | `{user}`; profile completion is recalculated |
| GET `/candidate/dashboard` | Application counts and recent applications | `{stats,recentApplications}` |
| GET `/candidate/engagement` | Candidate’s published saved/liked jobs | ids and job records |
| PUT `/candidate/jobs/:jobId/like` | Like open job | `{jobId,liked,likeCount}` |
| DELETE `/candidate/jobs/:jobId/like` | Remove like | `{jobId,liked,likeCount}` |
| PUT `/candidate/jobs/:jobId/save` | Save open job | `{jobId,saved}` |
| DELETE `/candidate/jobs/:jobId/save` | Unsave job | `{jobId,saved}` |

## Job APIs

Job reads require a signed-in Candidate, Recruiter or Admin. Recruiter listings are scoped to recruiter ownership; candidates see published jobs.

| Method and path | Purpose / input | Result |
|---|---|---|
| GET `/jobs` | Search/filter/paginate jobs | Query: q, location, company, education, industry, department, workMode, employmentType, skill, minExperience, maxExperience, minSalary, postedWithinDays, sort, page, limit; response jobs and pagination |
| GET `/jobs/recommended` | Candidate recommendations | `{jobs}` ranked using candidate profile |
| GET `/jobs/recruiter/my-jobs` | Recruiter’s owned jobs | Optional status/page/limit; jobs include application/like counts |
| GET `/jobs/:id` | Job details and engagement counts | `{job}`; 400 invalid ID, 404 hidden/not found, 403 recruiter not owner |
| POST `/jobs` | Recruiter/Admin create | Job fields in database schema; company required or inferred from recruiter profile; 201 `{job}` |
| PUT `/jobs/:id` | Recruiter/Admin update owned job; Admin may manage across owners | Partial job fields; 200 `{job}` |
| PATCH `/jobs/:id/publish` | Sets status to published | 200 updated job |
| DELETE `/jobs/:id` | Delete owned job | Transaction removes interviews, applications, likes, saved jobs then job; result includes deleted application count |

Job status values are draft, published and closed. Supported work modes are remote, hybrid and office; employment types are full_time, part_time, contract and internship. Some UI labels use human-readable variants and are adapted by frontend services.

## Application APIs

| Method and path | Allowed role | Input | Result |
|---|---|---|---|
| POST `/applications` | Candidate | `jobId` required; optional coverLetter,resume | 201 application; 400 invalid/closed/deadline, 404 job unavailable, 409 duplicate |
| GET `/applications/my` | Candidate, Admin | Optional page/limit; Admin may use candidateId | Applications populated with job and recruiter |
| GET `/applications/recruiter` | Recruiter, Admin | Optional page,limit,status,jobId; Admin may use recruiterId | Applications populated with candidate/job/recruiter |
| PATCH `/applications/:id/status` | Recruiter, Admin | `status` plus optional recruiterNotes/rejectionReason | Updates owned application; first transition to rejected requires a reason; candidate gets an in-app status notification when status changes |

Allowed target statuses for updates: under_review, shortlisted, interview_scheduled, selected, rejected. Applied is the initial status and is not accepted as an update target.

## Recruiter APIs

| Method and path | Role | Input / behavior |
|---|---|---|
| GET `/recruiter/company-profile` | Recruiter | Returns current company profile |
| PUT `/recruiter/company-profile` | Recruiter | name required; optional website, industry, size, location, about (max 5000) |
| GET `/recruiter/jobs/:jobId/likes` | Recruiter | Owned job’s count and limited public candidate details |
| GET `/recruiter/candidates` | Recruiter/Admin | q, skill, location, minExperience, maxExperience, page, limit; active candidate profiles |
| GET `/recruiter/candidates/:candidateId` | Recruiter/Admin | Active candidate profile; personal fields limited by projection |
| GET `/recruiter/shortlist` | Recruiter/Admin | Recruiter’s saved shortlist; Admin may provide recruiterId |
| POST `/recruiter/shortlist/:candidateId` | Recruiter | Add active candidate; duplicate is idempotent |
| DELETE `/recruiter/shortlist/:candidateId` | Recruiter | Remove candidate from current recruiter’s shortlist |
| GET `/recruiter/dashboard` | Recruiter/Admin | Role-scoped hiring counts, jobs and recent applications |

## Interview and notification APIs

| Method and path | Role | Input / result |
|---|---|---|
| GET `/interviews` | Candidate, Recruiter, Admin | Optional page,limit,status; result scope depends on role |
| POST `/interviews` | Recruiter/Admin | applicationId, interviewType, scheduledDate required; optional time, meetingLink, interviewerName; creates interview and moves application to interview_scheduled |
| PUT `/interviews/:id` | Recruiter/Admin | Updates allowed interview fields; only owner or Admin; reschedule creates candidate notification |
| POST `/interviews/:id/feedback` | Recruiter/Admin | Ratings/comments/recommendation; creates feedback and completes interview |
| GET `/notifications` | Any authenticated role | Optional limit; returns current user’s notifications/unread count |
| PATCH `/notifications/:id/read` | Any authenticated role | Mark own notification read |
| PATCH `/notifications/read-all` | Any authenticated role | Mark all own notifications read |

## Admin APIs

| Method and path | Role | Behavior |
|---|---|---|
| GET `/admin/dashboard` | Admin | Platform totals and approval count |
| GET `/admin/overview` | Admin | Candidate, recruiter, company, job, application and interview overview records |

## Error conventions

Common statuses: 400 invalid input/ID, 401 missing or invalid session, 403 wrong role or ownership, 404 record not found, 409 duplicate/unique constraint, 503 database/auth setup unavailable, 500 unexpected server failure. Error JSON is `{message}`. Some optional notifications are best-effort; the core resource write can succeed even if notification creation fails.

## Controller ownership and endpoint status notes

| Route(s) | Server handler | Database work / notable responses |
|---|---|---|
| `GET /`, `GET /api/health`, `GET /api/docs.json`, `GET /api/docs` | `server.js` | Health reads Mongoose connection state; docs serve OpenAPI object/UI |
| All `/api/auth/*` routes | `authController.js`; readiness gates in `authRoutes.js` | Register: 201, 400, 403 role, 409 duplicate, 503 setup/db. Login: 200, 400, 401 credentials, 403 role/inactive, 503 setup/db. Me: 200 or 401/503. Logout: 200 |
| `GET/PATCH /api/candidate/me`, `GET /api/candidate/dashboard` | `candidateController.js` | Candidate account read/update; typical 400 invalid profile/email, 401, 403, 409 email conflict, 500 validation/storage errors |
| `GET /api/candidate/engagement`, candidate `/like` and `/save` routes | `engagementController.js` | Reads/writes JobLike and SavedJob. Invalid ID 400, unavailable published job 404, auth 401/403 |
| All `/api/jobs` routes | `jobController.js` | Job reads/writes plus counts/related cleanup. Invalid IDs 400, missing 404, non-owner 403, validation 400; create returns 201; delete uses Mongo transaction |
| All `/api/applications` routes | `applicationController.js` | Application creation/query/update. Invalid job/application ID 400, closed/deadline 400, missing 404, non-owner 403, duplicate 409; create returns 201 |
| All `/api/recruiter` routes | `recruiterController.js` and `engagementController.recruiterJobLikes` | Profile and shortlist writes/reads, candidate search and dashboard. Invalid IDs 400, missing candidates/jobs 404, permission 403, invalid profile 400 |
| All `/api/interviews` routes | `interviewController.js` | Interview/Feedback writes and scoped reads. Invalid ID/date/type 400, missing record 404, ownership 403, duplicate feedback 409; create/feedback return 201 |
| All `/api/notifications` routes | `notificationController.js` | Query or update only records matching current user ID and role. Invalid ID 400, not owned/not found 404 |
| `GET /api/admin/dashboard`, `GET /api/admin/overview` | `adminController.js` | Aggregates/counts and overview reads across account/job/application/interview collections. Admin router returns 401 or 403 before controller if session/role is invalid |

Protected endpoints first pass through authentication middleware; a missing or invalid session is 401, and a role mismatch is 403. Unexpected errors use the shared `{message}` response and 500 status. Notifications are best-effort side effects in several controllers; failure to create one is logged but does not roll back the primary write.

### Example request shapes (fictional)

```json
{ "fullName": "Jordan Example", "email": "jordan@example.test", "password": "example-only", "phone": "555-0100" }
```

```json
{ "email": "jordan@example.test", "password": "example-only", "requestedRole": "candidate" }
```

```json
{ "title": "Frontend Engineer", "companyName": "Example Studio", "description": "Build product interfaces", "location": "Remote", "status": "published", "requiredSkills": ["React", "CSS"] }
```

```json
{ "jobId": "665000000000000000000010", "coverLetter": "I am interested in this role." }
```

Examples are illustrative only and use a placeholder password and dummy identifiers. Never use real credentials in API docs or shared logs.

## Frontend calls without a matching current server route

`adminService` includes `/users` and recruiter status mutation paths; no users router is mounted in the inspected backend. `talentService` calls `/talent-pool`, but no talent-pool route is mounted. Do not treat these as available API endpoints until backend routes/controllers are implemented.
