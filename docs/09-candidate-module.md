# 9. Candidate module

## Account and session

Candidates register with name, email, password and optional phone through `POST /api/auth/register/candidate`. The route fixes the role to candidate. Login selects the requested role and verifies it against the real account role. On success the API sets an HTTP-only session cookie; refresh uses `GET /api/auth/me`.

## Candidate profile

The Profile page loads `GET /api/candidate/me` and updates through `PATCH /api/candidate/me`. Backend persists core account fields and the embedded candidateProfile in the Candidate account document in MongoDB’s `candidates` collection. Profile fields include headline, about, experience, education, skills, current/previous company, designation, location, preferred locations, salary expectation, notice period and resume data/name.

The server recalculates profileCompletion on read/update/registration. The UI also derives a live percentage from required profile fields to reflect edits before saving. Resume upload is currently read in the browser and sent as a JSON data URL; the profile UI rejects files larger than 2 MB. There is no external file store.

## Job discovery and application

| Feature | User workflow | Backend |
|---|---|---|
| Search jobs | Search by text and filter by location, company, skill, experience, salary, mode, employment type, education, industry, department or date | GET `/api/jobs` with query filters and pagination |
| Recommendations | View roles ranked from candidate profile and job requirements | GET `/api/jobs/recommended`; simple recommendation service, not ML |
| Job details | Open a published role, see job details and engagement/application counts | GET `/api/jobs/:id` |
| Save/like | Toggle saved and liked roles | PUT/DELETE `/api/candidate/jobs/:jobId/save` and `/like` |
| Apply | Submit to a published job before deadline; duplicate applications are rejected | POST `/api/applications` stores candidate, job, recruiter and resume/cover letter |
| Track applications | View own roles, dates and statuses | GET `/api/applications/my` |
| Interviews | View own scheduled interviews | GET `/api/interviews` filtered by authenticated candidate |
| Notifications | View updates and mark one/all read | `/api/notifications` endpoints |

Statuses include applied, under_review, shortlisted, interview_scheduled, selected and rejected. Candidate pages map backend status values into readable labels.

## Persistence and browser behavior

With backend auth (the default build setting), candidate profile, saved/liked jobs, applications, interviews and notifications use API data. A browser preview mode exists when `VITE_DEMO_AUTH=true`; demo accounts and portal data then use browser storage/sample data and do not represent MongoDB persistence. Do not use that mode to validate production database behavior.

## Gaps

- Forgot-password page explicitly reports password reset unavailable because no reset endpoint is implemented.
- Application cancellation/withdrawal is not implemented by current API routes.
- Resume storage is embedded base64 text in MongoDB, not object storage or a resumable file service.
- Notifications are in-app only; email or SMS delivery is not configured.
