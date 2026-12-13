# 1. Project overview

## What Artizent does

Artizent is a job search and recruitment portal that brings three participants into one application:

- Candidates maintain a professional profile, find roles and track applications.
- HR recruiters publish roles and manage candidate applications through a hiring pipeline.
- Administrators view platform-level accounts, jobs, hiring activity and reports.

In business terms, it reduces the handoffs between posting a job, discovering applicants, reviewing them and scheduling interviews. In technical terms, it is a React single-page application backed by an Express REST API and MongoDB, with role-scoped pages and API authorization.

## Business problem

Recruitment work is often split across job boards, spreadsheets, email and separate applicant tracking tools. That makes it difficult to keep job details, candidate profiles, application status and interview information synchronized. Artizent provides a shared workflow and stores core records in MongoDB so candidate and recruiter views can reflect the same job and application records.

## Objectives

1. Let recruiters create, publish, update and close vacancies.
2. Let candidates search published vacancies and submit applications.
3. Maintain application status and interview records through a hiring pipeline.
4. Give candidates and recruiters role-specific dashboards and profile tools.
5. Provide administrators read views for platform records and metrics.
6. Enforce authentication and ownership checks in the API, not only in the UI.

## Users and use cases

| User | Main use cases |
|---|---|
| Candidate | Register, sign in, complete a profile, search or view jobs, save/like roles, apply, review status, view interviews and notifications |
| HR Recruiter | Register, sign in, maintain company profile, post/manage jobs, search candidates, shortlist, review applications, update status, schedule interviews and submit feedback |
| Admin | Sign in, inspect platform totals and overview records, review platform activity, and use the server-side permissions available to Admin |

## Scope present in source

The repository contains role-based navigation and dashboard pages for all three roles; candidate job search and application flows; recruiter job, candidate, application, interview, shortlist, talent-pool and reporting screens; admin dashboard, entity, application, interview, talent-pool, reports, audit-log and settings screens; a REST API; Mongoose schemas; cookie/JWT auth; and seed scripts.

The amount of backend support differs by feature. Candidate profiles, jobs, applications, interviews, recruiter company profiles, shortlists, notifications and admin read endpoints have concrete API routes. Some Admin frontend actions use in-memory/local state in API mode and are not persisted because matching Admin mutation endpoints are absent. The talent-pool frontend service references a path that is not mounted by the current server. These gaps are called out rather than described as complete functionality.

## Business vocabulary

- **Job**: a vacancy owned by a recruiter and assigned a draft, published or closed status.
- **Application**: one candidate’s application to one job, owned by the recruiter who posted that job.
- **Shortlist**: recruiter-candidate association stored separately from application status.
- **Interview**: a scheduled conversation linked to an application and its candidate/recruiter.
- **Role account**: Candidate, Recruiter or Admin account stored in its role collection.
- **Preview mode**: optional browser-only demo functionality enabled by a frontend build variable; it is not production authentication or database storage.
