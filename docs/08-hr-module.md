# 8. HR / recruiter module

## Account and workspace

Recruiter accounts are created through `POST /api/auth/register/recruiter`. The server assigns the recruiter role and sets verification fields to pending. Login uses the shared auth API and role must match. The recruiter shell has role-specific navigation and a dashboard showing metrics, recent applications and hiring pipeline data.

## Implemented workflows

| Function | Purpose and workflow | UI / API / data |
|---|---|---|
| Company profile | Recruiter reviews or edits company identity and profile details, then saves | Company Profile page → GET/PUT `/api/recruiter/company-profile` → embedded recruiterProfile on recruiters collection |
| Post/manage jobs | Create a draft or published job, update it, publish it, close it or delete it | Job form/list → POST/PUT/PATCH/DELETE `/api/jobs` routes → jobs collection, owned by recruiterId |
| Search candidates | Search active Candidate records by keywords, skill, location and experience; view permitted profile fields | Search Candidates → GET `/api/recruiter/candidates`; profile via GET `/api/recruiter/candidates/:candidateId` |
| Shortlist | Add/remove an active candidate from recruiter shortlist | Shortlist page → POST/DELETE `/api/recruiter/shortlist/:candidateId`; association is stored in recruitershortlists |
| Review applications | Inspect candidate/job details, store recruiter notes, update status; rejection reason required on first rejection | Applications view → GET `/api/applications/recruiter`, PATCH `/api/applications/:id/status` → applications. Status change may create candidate notification |
| Interviews | Schedule, view and update interviews; record rating, comments and recommendation | Interviews UI → POST/GET/PUT `/api/interviews` and POST `/api/interviews/:id/feedback` → interviews and feedbacks |
| Notifications | View and mark own notifications read | Notification service → GET/PATCH `/api/notifications` |
| Dashboard/reports | Display recruiter metrics from loaded jobs, applications and interviews; Reports screen summarizes loaded records | GET `/api/recruiter/dashboard` plus recruiter-scoped jobs/apps/interviews |

## Job workflow

1. Recruiter fills role fields. Backend accepts title, companyName, description, responsibilities, requiredSkills, qualifications, experience bounds, location, mode, employment type, salary, education, industry, department, openings, status and deadline.
2. A job is owned by the authenticated recruiter. If companyName is omitted, backend uses the company profile; if still absent it rejects the request.
3. Published jobs are visible to candidates. Draft and closed jobs are not returned to candidate job search.
4. Recruiter job lists include application and like counts.
5. Delete is ownership-checked and transactionally removes related interviews, applications, likes and saved-job records before the job.

## Candidate search access

Search returns active candidates and candidateProfile fields selected by the controller. A recruiter can inspect profile name, contact/profile fields and resume information returned in that profile. The backend does not implement a separate resume-file download endpoint or fine-grained field consent check in candidate search; talent-pool consent is only represented in the candidate profile schema and recruiter UI logic.

## Interview and rejection notifications

Scheduling an interview changes its application to interview_scheduled and attempts to create an in-app notification for the candidate. Rejection status changes similarly create a notification that includes the selected rejection reason. These notifications are database records, not emails.

## Implementation gaps

- Recruiter reporting is a frontend summary from the data available to the recruiter hook; there is no dedicated report/analytics API.
- The talent-pool service calls `/api/talent-pool`, but the backend does not mount that route. The recruiter portal hook’s backend initialization does not load a persistent talentPool collection/model. Do not describe talent pool persistence, consent retention/expiry, or deletion workflows as operational backend features.
- Candidate contact and messaging features are not implemented beyond viewing profile/contact fields and in-app system notifications.
- Recruiter registration/profile approval is represented in account data, but the backend currently exposes no recruiter-approval mutation endpoint for Admin.
- Application status update and shortlist are separate persisted operations; shortlist does not automatically mean application status becomes shortlisted unless the application status endpoint is also used.
