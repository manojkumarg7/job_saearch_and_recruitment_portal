# 10. Admin module

## Sign-in and route protection

Admin routes are guarded in the frontend and protected by backend role middleware. Public registration rejects the admin role. Backend login supports either a static environment-configured Admin identity or an Admin account in MongoDB. Static Admin auth checks configured email/password, issues a signed token with a staticAdmin claim and does not require an Admin document; normal seeded Admin accounts are stored in `admins`.

The Admin shell hides the local-preview banner in the current UI. Admin data screens call `GET /api/admin/dashboard` and `GET /api/admin/overview` when browser demo auth is disabled.

## Current capabilities

- **Dashboard:** database-calculated totals for candidates, recruiters, companies, jobs, active jobs, applications, interviews, selections and pending recruiter approvals; overview charts and recent activity are rendered from available records.
- **Candidates, Recruiters, Companies, Jobs:** table views with search/status filtering and detail modal views, populated from the overview endpoint.
- **Applications and Interviews:** read-oriented platform monitoring pages, populated from overview records.
- **Reports:** platform analytics and company activity derived from the dashboard/overview data.
- **Audit logs and settings:** screens exist in the frontend. Server-side audit/settings collections and routes are not present in the inspected API.

Admin can also access certain shared backend routes: job routes allow Admin, application list routes allow Admin, interviews allow Admin, and recruiter candidate search/profile and shortlist listing allow Admin. These shared permissions do not imply an Admin CRUD management API for every entity.

## Permissions and restrictions confirmed by source

| Action | Current backend support |
|---|---|
| Read platform dashboard and overview | Admin-only GET endpoints |
| List all applications/interviews | Shared API routes allow Admin and return unscoped records unless optional filters supplied |
| Read jobs across platform | Admin job route can list all statuses and read details |
| Create/update/delete jobs | Shared job routes allow Admin; ownership restriction is bypassed for Admin |
| Schedule/update interviews / submit feedback | Shared interview routes allow Admin; application/interview ownership helper treats Admin as allowed |
| Suspend/reactivate candidate or recruiter | No Admin mutation route/controller is mounted |
| Approve/reject recruiter or verify company | No Admin mutation route/controller is mounted |
| Update application decisions as platform admin | Status route allows Admin if application ID is known |
| Persist Admin settings/audit logs/deletion requests | No matching backend routes/models are present |

The Admin UI has controls for some of these operations. In backend-auth mode, the current Admin hook’s status functions update local React state and do not call a server mutation. Therefore those controls should not be represented as durable MongoDB admin actions. In preview auth mode, they may update browser-local preview data.

## Unavailable/partial areas

- Frontend adminService contains calls to `/api/users` and recruiter status paths, but the backend has no users router or those status endpoints.
- Company entities are derived from recruiter profiles and job names in adminOverview; there is no Company Mongoose model/collection.
- Talent Pool administration, retention expiry and deletion requests have no backend collection/API in this version.
- Reports, audit-log and system-settings pages are UI features without dedicated server analytics/audit/settings APIs.
- Admin does not have a separate platform authorization/permission configuration system. Backend Admin role is a single role gate.
