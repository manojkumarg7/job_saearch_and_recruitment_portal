# 3. System architecture

## Runtime view

The deployed web client is a Vite-built React SPA. It calls the Express API using a centralized Axios instance with credentials enabled. Production Vercel rewrites `/api/*` requests to the Render service; the API mounts routes under `/api`. The API reads and writes MongoDB through Mongoose.

```mermaid
flowchart LR
  Browser[Candidate / Recruiter / Admin browser]
  SPA[React SPA on Vercel]
  Proxy[Vercel rewrite /api/*]
  API[Express API on Render]
  DB[(MongoDB Atlas)]
  Browser --> SPA
  SPA -->|Axios with credentials| Proxy
  Proxy -->|preserves /api path| API
  API -->|Mongoose| DB
```

In local development, Vite serves the UI and `VITE_API_URL` points to the backend origin or its `/api` base. The backend accepts credentialed origins from `CLIENT_URL` plus localhost origins outside production.

## Frontend architecture

```mermaid
flowchart TD
  Main[main.jsx] --> App[App / AuthProvider]
  App --> Routes[AppRoutes]
  Routes --> Guard[Guard by auth state and role]
  Guard --> Shell[DashboardLayout / PortalShell]
  Shell --> Workspace[WorkspacePage]
  Workspace --> Candidate[Candidate pages and hooks]
  Workspace --> Recruiter[Recruiter pages and hooks]
  Workspace --> Admin[Admin pages and hooks]
  Pages --> Services[Feature API services]
  Services --> Axios[Central apiClient]
```

See [Frontend architecture](04-frontend-architecture.md) for routing and state details.

## Backend architecture

```mermaid
flowchart TD
  Start[server.js] --> Env[dotenv, CORS, JSON and cookie parsing]
  Env --> Health[Health and docs]
  Env --> AuthRoutes[/api/auth]
  Env --> DBGate[MongoDB gate for /api]
  DBGate --> Routers[Candidate, Admin, Jobs, Applications, Recruiter, Interviews, Notifications]
  Routers --> AuthMW[authMiddleware]
  AuthMW --> RoleMW[roleMiddleware]
  Routers --> Controllers
  Controllers --> Models[Mongoose models]
  Models --> Mongo[(MongoDB)]
  Routers --> ErrorMW[Central error middleware]
```

## Authentication and role authorization

Backend login verifies the role account and password, signs a JWT and sets the `artizent_session` cookie. The auth middleware verifies signature, issuer and audience, then loads the role model (or legacy User model). Route middleware checks allowed roles; controller-level ownership checks further restrict recruiter operations to their own records.

```mermaid
sequenceDiagram
  participant U as Browser user
  participant UI as React AuthPage
  participant API as Express auth route
  participant DB as MongoDB account collection
  U->>UI: Submit email, password and selected role
  UI->>API: POST /api/auth/login with credentials
  API->>DB: Find role account and compare bcrypt password
  DB-->>API: Account
  API-->>UI: User payload and HTTP-only JWT cookie
  UI->>UI: AuthProvider stores role in memory and redirects
  UI->>API: GET /api/auth/me on refresh
  API->>DB: Verify cookie and load account
  API-->>UI: Restored user
```

When `VITE_DEMO_AUTH=true`, the frontend may use sessionStorage-based demo accounts instead of API auth; the Admin demo path is browser-only. It is not a backend authorization mechanism.

## Role authorization overview

```mermaid
flowchart LR
  Token[Verified session token] --> User[Load account and active flag]
  User --> Role{Role}
  Role -->|candidate| CandidateRoutes[/Candidate APIs/]
  Role -->|recruiter| RecruiterRoutes[/Recruiter APIs/]
  Role -->|admin| AdminRoutes[/Admin APIs/]
  CandidateRoutes --> CandidateScope[Candidate records scoped to token user]
  RecruiterRoutes --> RecruiterScope[Recruiter records scoped to token user]
  AdminRoutes --> AdminAccess[Admin-only router]
```

## Error handling

Controllers pass unexpected errors to one Express error handler. It maps Mongoose validation errors to 400, cast errors to 400, duplicate keys to 409, explicit status errors to their status, and hides unexpected exception details behind a generic 500 response. Axios converts common network, timeout and server responses to user-facing messages. Pages display inline errors, empty states, notifications or loading states as implemented.
