# 6. Database design

MongoDB connection is selected by `MONGO_URI` or fallback `MONGODB_URI`. Database name comes from the connection URI; the checked-in example uses a local database name, while deployment must supply its own Atlas URI. Mongoose pluralizes model names to collection names.

## Collections

### Account collections

`Candidate` → `candidates`, `Recruiter` → `recruiters` and `Admin` → `admins` use `models/roleAccount.js`. Shared fields:

| Field | Type | Required / default | Notes |
|---|---|---|---|
| fullName | String | Required, 2–120 chars | Trimmed |
| email | String | Required, unique, lowercase | Trimmed, max 254 |
| password | String | Required, min 8, select false | bcryptjs pre-save hook hashes modified values |
| phone | String | Empty by default, max 32 | Trimmed |
| role | String | Required and immutable | One of candidate/recruiter/admin for each model |
| isActive | Boolean | true | Authentication and search status |
| candidateProfile | Embedded document | Candidate-only, default object | Fields below |
| recruiterProfile | Embedded document | Recruiter-only, default object | Fields below |
| createdAt / updatedAt | Date | Mongoose timestamps | Not explicitly declared in schema |

The legacy `User` model in `models/User.js` has a combined candidate/recruiter/admin role enum and the same general account/profile shape. Auth middleware checks role collections first, then this legacy collection for old accounts.

### Embedded candidateProfile

| Field | Type | Default / validation |
|---|---|---|
| skills | [String] | Empty array |
| experience | Number | 0, min 0 |
| currentCompany, previousCompany, currentDesignation | String | Empty, trimmed |
| industry, employmentType | String | Empty, trimmed |
| headline | String | Empty, max 180 |
| about | String | Empty, max 5000 |
| expectedSalary | String | Empty |
| currentCTC, expectedCTC | Number | Optional, min 0 |
| noticePeriod, location | String | Empty, trimmed |
| preferredLocations | [String] | Empty array |
| education | [String] | Empty array |
| resume | String | Empty; current frontend stores a data URL string |
| resumeName | String | Empty, max 255 |
| profileCompletion | Number | 0, min 0, max 100 |
| talentPoolConsent | Boolean | false |

Candidate profile is embedded in the Candidate account document (one-to-one).

### Embedded recruiterProfile

Fields: `company`, `companyName`, `designation`, `phone`, `companyWebsite`, `industry`, `companySize`, `companyLocation`, `companyAbout`, `verificationStatus` and `companyVerificationStatus`. Strings default empty and are trimmed; `companyAbout` max 5000. Verification fields use pending/verified/rejected enums and default pending. It is embedded in the Recruiter account.

### Recruitment records

| Collection | Fields and rules | Relationships / indexes |
|---|---|---|
| `jobs` | title (required, max 160), companyName (required, max 160), recruiterId (required), description (required), responsibilities/requiredSkills/qualifications arrays, min/maxExperience (>=0), location (required, indexed), workMode (remote/hybrid/office), employmentType (full_time/part_time/contract/internship), min/maxSalary (>=0), education, industry, department, openings (>=1, default 1), status (draft/published/closed, default draft), postedAt, applicationDeadline, timestamps | recruiterId → Recruiter. Indexes: status+postedAt; status+location+employmentType; text index over title/companyName/description/requiredSkills |
| `applications` | candidateId, jobId, recruiterId (all required refs), resume, coverLetter (max 5000), status enum applied/under_review/shortlisted/interview_scheduled/selected/rejected (default applied), recruiterNotes (max 5000), rejectionReason (max 2000), appliedAt (default now), timestamps | Refs Candidate, Job, Recruiter. Unique candidateId+jobId; index recruiterId+status+appliedAt |
| `interviews` | applicationId, candidateId, recruiterId refs; interviewType enum technical/hr/managerial/other; scheduledDate; scheduledTime, meetingLink, interviewerName; status scheduled/completed/cancelled; timestamps | Refs Application, Candidate, Recruiter. Individual reference fields are indexed |
| `feedbacks` | interviewId, applicationId, interviewerId refs; technicalRating, communicationRating, overallRating (1–5); comments (max 5000); recommendation select/reject/next_round | Unique interviewId+interviewerId; timestamps |
| `recruitershortlists` | recruiterId and candidateId refs; timestamps | Unique recruiterId+candidateId; both fields indexed |
| `joblikes` | candidateId and jobId refs; timestamps (createdAt only) | Unique candidateId+jobId; jobId+createdAt index |
| `savedjobs` | candidateId and jobId refs; timestamps (createdAt only) | Unique candidateId+jobId; candidateId+createdAt index |
| `notifications` | userId, userRole enum, type enum, title (required, max 160), message (required, max 500), href, isRead (false), timestamps | userId, userRole, isRead indexes; compound userId+userRole+createdAt |

Feedback is stored separately; the current interview feedback controller marks the interview completed after feedback is created.

## Relationships

```mermaid
erDiagram
  RECRUITER ||--o{ JOB : posts
  CANDIDATE ||--o{ APPLICATION : submits
  JOB ||--o{ APPLICATION : receives
  RECRUITER ||--o{ APPLICATION : owns
  APPLICATION ||--o{ INTERVIEW : schedules
  CANDIDATE ||--o{ INTERVIEW : attends
  RECRUITER ||--o{ INTERVIEW : conducts
  INTERVIEW ||--o{ FEEDBACK : receives
  RECRUITER ||--o{ RECRUITER_SHORTLIST : maintains
  CANDIDATE ||--o{ RECRUITER_SHORTLIST : appears_in
  CANDIDATE ||--o{ JOB_LIKE : creates
  JOB ||--o{ JOB_LIKE : receives
  CANDIDATE ||--o{ SAVED_JOB : creates
  JOB ||--o{ SAVED_JOB : saved_as
```

Account profile objects are embedded; recruitment activity is held in referenced collections. Notifications are polymorphic: userId references an account identifier and userRole distinguishes the target collection.

## Sample documents (fictional)

```json
{
  "_id": "665000000000000000000001",
  "fullName": "Jordan Example",
  "email": "jordan@example.test",
  "phone": "555-0100",
  "role": "candidate",
  "isActive": true,
  "candidateProfile": {
    "skills": ["React", "Node.js"],
    "experience": 4,
    "headline": "Full-stack engineer",
    "education": ["BSc Computer Science"],
    "profileCompletion": 67
  }
}
```

Passwords and live credentials are intentionally omitted. MongoDB document ids in examples are illustrative only.
