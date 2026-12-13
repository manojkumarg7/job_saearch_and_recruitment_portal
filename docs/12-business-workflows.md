# 12. End-to-end business workflows

## HR / recruiter hiring workflow

```mermaid
sequenceDiagram
  participant H as Recruiter
  participant UI as Recruiter portal
  participant API as Express API
  participant DB as MongoDB
  H->>UI: Register / sign in
  UI->>API: Auth request
  API->>DB: Create or load Recruiter
  API-->>UI: User + session cookie
  H->>UI: Create and publish vacancy
  UI->>API: POST /api/jobs
  API->>DB: Save Job with recruiterId
  API-->>UI: Job record
  UI->>API: GET /api/applications/recruiter
  API->>DB: Query applications scoped to recruiter
  H->>UI: Review, shortlist, update status
  UI->>API: PATCH application status / shortlist endpoint
  API->>DB: Update Application / RecruiterShortlist
  API-->>UI: Updated record and candidate notification attempt
```

Recruiter company details are embedded in the Recruiter document. Jobs are separate documents. Candidate applications reference the job, candidate and recruiter. Interview scheduling creates an Interview record and changes application status.

## Candidate application workflow

```mermaid
sequenceDiagram
  participant C as Candidate
  participant UI as Candidate portal
  participant API as Express API
  participant DB as MongoDB
  C->>UI: Register or sign in
  UI->>API: POST /api/auth/register/candidate or /login
  API->>DB: Create/load Candidate
  API-->>UI: Session cookie and safe user
  C->>UI: Complete profile
  UI->>API: PATCH /api/candidate/me
  API->>DB: Save embedded candidateProfile
  C->>UI: Search published jobs
  UI->>API: GET /api/jobs with filters
  API->>DB: Query published Job records
  C->>UI: Apply
  UI->>API: POST /api/applications
  API->>DB: Create Application
  API-->>UI: Application and notification attempt
```

## Admin monitoring workflow

```mermaid
sequenceDiagram
  participant A as Admin
  participant UI as Admin portal
  participant API as Express API
  participant DB as MongoDB
  A->>UI: Sign in as Admin
  UI->>API: POST /api/auth/login
  API->>DB: Validate Admin account, or use configured static Admin
  API-->>UI: Admin role + cookie
  UI->>API: GET /api/admin/dashboard and /overview
  API->>DB: Aggregate platform collections
  API-->>UI: Counts and overview records
  A->>UI: Review platform pages
  UI->>API: Read routes allowed to Admin
  API-->>UI: Platform data
```

The dashboard/overview are database-backed. Several visible Admin management buttons do not currently call persistent server mutation routes; see [Admin module](10-admin-module.md).

## Data lifecycle summary

1. An account is stored in its role collection.
2. Recruiters create jobs linked by recruiterId.
3. Candidates create application records linked to candidateId, jobId and recruiterId.
4. Recruiter actions update application status or create shortlist association records.
5. Interviews and feedback link to applications.
6. Notification documents are generated for selected events and queried by account id and role.

Demo mode changes this lifecycle: accounts and selected portal state may be in sessionStorage/localStorage and do not follow this MongoDB workflow.
