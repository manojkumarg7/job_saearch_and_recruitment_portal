# 4. Frontend architecture

## Entry and providers

`frontend/src/main.jsx` mounts the React application. `src/app/App.jsx` wraps the routed app with the authentication provider and application-level notification/loading behavior. `AuthProvider.jsx` owns the authenticated user, startup restoration, sign-in and sign-out, and publishes them through `AuthContext`.

## Routing and access

`AppRoutes.jsx` declares public routes for landing, login, registration and forgot-password UI. Job details and role workspaces are wrapped in `Guard`. `navGroups` in `constants/routes.js` defines role navigation and role home paths.

| Route pattern | Access |
|---|---|
| `/`, `/login`, `/register`, `/forgot-password` | Public |
| `/jobs/:id` | Candidate |
| `/candidate/*` | Candidate |
| `/recruiter/*` | Recruiter |
| `/admin/*` | Admin |
| `/recruiter/jobs/create`, `/recruiter/jobs/edit/:id` | Recruiter |
| `/recruiter/candidates/:id` | Recruiter |
| `/admin/users` | Redirects to `/admin/candidates` |

The route guard is a UI navigation boundary only. API middleware repeats authentication and role checks and is the security boundary.

## Feature organization

- `features/auth`: authentication page, hooks and auth service.
- `features/candidate`: candidate profile, dashboard, job search, application and portal hook.
- `features/jobs`: job service, API-to-UI adapter and public/detail views.
- `features/recruiter`: recruiter pages, service, state hook and optional local store.
- `features/admin`: admin pages, service, hook and optional local store.
- `features/interviews`, `features/notifications`, `features/talent-pool`: focused API services.
- `components/common`: ModernSelect, notification bell, logout control, pagination and empty states.
- `components/dashboard`: status badge and statistic card.
- `layouts/DashboardLayout.jsx`: role-specific navigation, account menu and dashboard shell.

## API layer

`src/services/apiClient.js` creates one Axios client. It derives its base from `VITE_API_URL`, appends `/api` if needed, sets `withCredentials: true` and a 60-second timeout, and dispatches global API-loading events for requests other than login. An interceptor avoids dispatching an unauthorized event for login/register/current-user restoration errors; other 401 responses trigger an auth recheck.

Feature services wrap the client: candidate, job, application, recruiter, interview, admin and notification APIs. The `endpoints.js` file includes generic endpoint names, but actual server routes are defined in `backend/routes`. A frontend service call alone does not establish that a backend path exists.

## State and data flow

There is no global server-state library. Authentication uses React Context; feature hooks load API data into local component state. Candidate and recruiter hooks use `Promise.allSettled` for collections and local updates after successful writes. Admin preview stores can use browser storage when demo mode is enabled; with backend auth, Admin overview/dashboard are loaded through the API.

For demo environments, candidate and recruiter portal stores seed or persist browser-only sample data. These stores must not be treated as the production database.

## Forms and UI

The project uses native inputs and custom validation/state, shared button classes, hand-authored CSS and Lucide icons. The shared `ModernSelect` provides custom keyboard accessible dropdown behavior. Styling is primarily in `assets/styles/App.css` and `index.css`; the source has no dedicated component library such as Material UI.

Candidate profile completion is computed in the frontend and also persisted as a backend profile field. The frontend/API service supports a resume data URL and filename; uploaded content is kept in the candidate profile document.
