# 5. Backend architecture

## Startup

`backend/server.js` loads dotenv, configures CORS, JSON parsing and simple cookie parsing, registers health/docs endpoints and API routers, and starts listening only after `connectDB()` succeeds. `config/db.js` uses `MONGO_URI` (or legacy `MONGODB_URI`), logs connection status and exposes disconnect/status functions. The API health route returns 200 when MongoDB is connected and 503 otherwise.

The API prefix is `/api`. Authentication routes are mounted before the general database gate so login can return a clear service-unavailable response; non-auth API traffic is rejected with 503 if MongoDB is disconnected.

## Request pipeline

1. CORS validates the request origin and allows credentials.
2. Express parses JSON (up to 3 MB).
3. Middleware parses the Cookie header into `req.cookies`.
4. Auth routes handle login/register/current user/logout.
5. A database-ready gate checks Mongoose state for other `/api` requests.
6. Resource routers invoke `authMiddleware` and, where needed, `roleMiddleware`.
7. Controllers validate, scope and call Mongoose models.
8. A shared error handler formats errors.

## Route and controller map

| Router | Prefix | Main responsibilities |
|---|---|---|
| authRoutes | `/api/auth` | Registration, login, current account and logout |
| candidateRoutes | `/api/candidate` | Candidate profile, dashboard and job engagement |
| jobRoutes | `/api/jobs` | Search, detail, recommendation, creation, ownership-based updates/deletion |
| applicationRoutes | `/api/applications` | Apply, list candidate/recruiter applications, update stage |
| recruiterRoutes | `/api/recruiter` | Company profile, candidate search/profile, shortlist, dashboard and job likes |
| interviewRoutes | `/api/interviews` | Schedule/list/update interview and feedback |
| notificationRoutes | `/api/notifications` | List and mark notifications read |
| adminRoutes | `/api/admin` | Admin dashboard metrics and overview records |

## Authorization model

`authMiddleware` accepts the HTTP-only `artizent_session` cookie or Bearer token, verifies JWT signature, issuer and audience, resolves the account and rejects inactive/missing accounts. A special static Admin token is validated against configured Admin environment values. `roleMiddleware` rejects users outside allowed roles. Controllers additionally check ownership for recruiter jobs, applications, interviews and candidate-related actions.

## Data ownership

- Jobs store `recruiterId` and recruiter routes filter by the authenticated recruiter.
- Applications store `candidateId`, `jobId` and `recruiterId`. Recruiters see applications for their jobs; candidates see their own.
- Shortlists are scoped to recruiter-candidate pairs.
- Saved jobs and likes are scoped to the candidate and job.
- Notifications carry `userId` and `userRole` and are queried for the current account.

## Operational behavior and limitations

The API contains a centralized error handler, paginated reads in high-volume endpoints, MongoDB indexes and notification creation. Notifications are in-app database records, not outbound email. No dedicated file upload route or cloud file storage is configured.

The Admin router currently exposes only dashboard and overview GET routes. Other server routes allow some Admin roles to read cross-user data or manage jobs/interviews, but there are no Admin-specific CRUD endpoints for suspending accounts or verifying recruiters/companies. Corresponding frontend update functions may only change local view state in backend mode. See [Admin module](10-admin-module.md).

Swagger UI is mounted at `/api/docs`; the raw OpenAPI document is served at `/api/docs.json`. Its server declaration is a deployment URL and should be kept aligned with the actual service when deployments change.
