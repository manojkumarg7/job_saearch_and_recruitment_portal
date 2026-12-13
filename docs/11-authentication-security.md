# 11. Authentication and security

## Registration and passwords

Public registration routes are Candidate and Recruiter only. The controller normalizes email, validates a minimum eight-character password and rejects duplicate email across role collections and the legacy User collection. Account schemas hash modified passwords using bcryptjs with 12 rounds. Password fields are excluded from normal queries and omitted from safe user responses.

Admin cannot be publicly registered. A protected seed script can create/update an Admin document using backend environment variables. Separately, when backend Admin environment credentials are configured, login can issue a static Admin token without MongoDB account lookup.

## Login, token and cookie

Successful backend login validates the requested role, checks password and active state, then signs a JWT with user id, role, issuer, audience and configured expiry (default seven days). The token is set as an HTTP-only `artizent_session` cookie. Cookie settings:

| Environment | HttpOnly | Secure | SameSite | Path | Lifetime |
|---|---:|---:|---|---|---|
| Development | Yes | No | Lax | / | 7 days |
| Production | Yes | Yes | None | / | 7 days |

Production SameSite=None requires Secure and enables the Vercel/Render cross-origin cookie request. Frontend Axios sets `withCredentials: true`; Express CORS sets `credentials: true` for approved origins.

## Session restoration and logout

On initial application load, AuthProvider calls `GET /api/auth/me`. The backend verifies the cookie and loads the account. The UI keeps role/name state in memory. Logout posts to `/api/auth/logout` and clears the cookie; local UI auth state is cleared even if the API is unreachable.

The Axios interceptor excludes login, registration and `/auth/me` 401s from the global unauthorized event to avoid a startup restore response racing with login. Other 401s trigger a guarded current-user check; the provider clears the UI user only after explicit unauthorized validation.

## Authorization and data access

- Frontend `Guard` prevents navigation to role pages for the wrong role.
- Backend `authMiddleware` verifies signed token and current account active state.
- Backend `roleMiddleware` enforces router roles.
- Controllers apply owner filters/ownership checks to recruiter job, application, interview, shortlist and profile operations.
- Candidate job applications and saved/liked job records are scoped to the authenticated candidate.
- Notification queries are scoped by both account ID and role.

Never rely on a frontend-selected role to grant authority. Server login verifies the actual account role; API access uses JWT claims and a database-loaded account (except the explicitly configured static Admin path).

## Input validation and error handling

Mongoose schemas enforce enumerations, required values, sizes, bounds and indexes. Controllers validate IDs and specific fields. Server error middleware converts validation/cast/duplicate errors to client errors and returns a generic message for unexpected 500s.

## Security considerations and limits

- The manual Cookie parser decodes values; malformed cookie input returns 400.
- CORS is allow-listed by `CLIENT_URL` in production; localhost is additionally accepted only outside production.
- API JSON body limit is 3 MB. Candidate profile UI limits resume files to 2 MB before base64 expansion.
- No CSRF token mechanism is present. Cookie SameSite is Lax locally and None in production; cross-origin state-changing calls rely on CORS and cookie policy.
- No rate limiting, account lockout, email verification, password reset, MFA, audit persistence or outbound email service appears in the current source.
- Local Admin demo credentials are frontend build-time behavior when demo auth is enabled; browser-only roles/data are not secure authentication and must never substitute for backend authorization in production.
- Secrets and credentials belong in deployment environment settings, not source control or client bundles.
