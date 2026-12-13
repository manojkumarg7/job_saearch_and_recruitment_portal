# 15. Local setup guide

## Prerequisites

- Node.js compatible with Vite 8 (use a current supported Node release).
- npm.
- MongoDB local instance or an Atlas database and a connection URI.
- Git.

## Install dependencies

Run commands from the repository root:

```powershell
cd backend
npm install
cd ../frontend
npm install
```

## Configure backend

Copy `backend/.env.example` to `backend/.env` and set local/private values. Do not commit the resulting file. Required for normal backend auth:

- `PORT=5000` (optional locally)
- `MONGO_URI` valid MongoDB URI
- `JWT_SECRET` at least 32 characters
- `CLIENT_URL=http://localhost:5173` for local frontend

Static Admin sign-in requires `ADMIN_EMAIL` and `ADMIN_PASSWORD`. For seed scripts, also set `SEED_USER_PASSWORD` and an Admin password that meets the script minimum. Never use example placeholder values as production credentials.

## Configure frontend

For local Vite development, `frontend/.env.development` in this repository points to `http://localhost:5000/api` and has demo auth disabled. Verify the setting matches your local backend. The Vite configuration enables React; it does not proxy API calls, so the browser talks to the backend origin and CORS must allow it.

## Run locally

Open two terminals:

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`). Backend logs should report MongoDB connection and API port. Check `http://localhost:5000/api/health` for database connectivity.

## Optional seed data

`npm run seed` in backend adds deterministic sample candidates, recruiters, jobs, applications, interviews and feedback; it requires `SEED_USER_PASSWORD` and configured Admin credentials. It upserts its stable sample ids and preserves unrelated records. `npm run seed:admin` creates or updates the Admin account specified by environment. Review the scripts before running them against any non-development database.

## Verify the flow

1. Open the frontend and register a Candidate or Recruiter.
2. Confirm role-specific redirect and navigation.
3. Open profile and save a change.
4. As a recruiter, create/publish a job.
5. As a candidate, search and apply to a published job.
6. As the owning recruiter, view the application and update its status.
7. Inspect notifications, interviews and database records where applicable.
8. Refresh the browser to verify cookie-based session restoration.

The API docs are available at `/api/docs`. Do not use demo-auth mode when verifying MongoDB persistence: it stores browser demo accounts in sessionStorage and selected portal data in browser storage.
