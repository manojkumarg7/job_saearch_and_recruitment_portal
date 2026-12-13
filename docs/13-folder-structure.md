# 13. Folder structure

The repository is split into independent frontend and backend npm projects; there is no root package manifest.

```text
frontend/
  src/
    app/                 App entry composition, routes and WorkspacePage switch
    app/providers/       AuthProvider
    assets/styles/       Global CSS and design system
    components/common/   Shared dropdown, pagination, notifications, empty state, logout
    components/dashboard/StatusBadge and StatsCard
    constants/           Roles, navigation, application statuses
    context/             AuthContext
    data/                 Frontend sample data
    features/
      admin/              Admin pages, hooks, service, browser preview store
      auth/               Auth pages, auth hook and auth services
      candidate/          Candidate pages, job search, hook and portal store
      home/               Public landing page
      interviews/         Interview API service
      jobs/               Job pages, service and mapper
      notifications/      Notification service and adapter
      recruiter/          Recruiter pages, hook, service and preview store
      talent-pool/         Talent service
    layouts/              Workspace and role portal shells
    services/             Axios API client and endpoint constants
  public/                  Static assets
  package.json, vite.config.js, vercel.json

backend/
  config/                  Mongo connection and Swagger/OpenAPI definition
  controllers/             Request handlers and persistence/business rules
  middleware/              JWT auth and role checks
  models/                  Mongoose schemas/models
  routes/                  Express route declarations
  scripts/                 Admin setup/seed script
  seed/                    Sample account and recruitment data seed
  services/                Job recommendation logic
  utils/                   JWT, cookie options and profile completion helper
  server.js                Express app, middleware, mounting, startup/shutdown
  package.json, .env.example
```

## Important files

| File | Responsibility |
|---|---|
| `frontend/src/app/AppRoutes.jsx` | Public/role routes and route guards |
| `frontend/src/app/providers/AuthProvider.jsx` | Frontend session restoration and sign-in/out |
| `frontend/src/layouts/DashboardLayout.jsx` | Candidate/Recruiter/Admin navigation |
| `frontend/src/services/apiClient.js` | Axios base URL, credentials, request events and error mapping |
| `frontend/src/features/*/services` | Feature API wrappers |
| `backend/server.js` | Express setup and route mounting |
| `backend/config/db.js` | Mongoose connect/disconnect/status |
| `backend/routes` | API paths and role middleware |
| `backend/controllers` | Request validation, authorization scope and database operations |
| `backend/models/roleAccount.js` | Shared embedded profile schemas for Candidate/Recruiter/Admin |
| `backend/middleware/authMiddleware.js` | JWT verification and account loading |
| `backend/middleware/roleMiddleware.js` | Allowed-role guard |
| `backend/config/swagger.js` | OpenAPI specification |

## Repository configuration

Frontend and backend have separate lockfiles. Vercel rewrite config is in `frontend/vercel.json`. Example env files are `frontend/.env.example` and `backend/.env.example`. There is no checked-in Render blueprint, Dockerfile, Procfile or root monorepo config in the inspected file list.
