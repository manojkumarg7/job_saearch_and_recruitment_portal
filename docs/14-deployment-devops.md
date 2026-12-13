# 14. Deployment and DevOps

## Production topology

```mermaid
flowchart LR
  User[Browser]
  Vercel[Vercel static SPA]
  Rewrite[Vercel /api rewrite]
  Render[Render Node service]
  Atlas[(MongoDB Atlas)]
  User --> Vercel
  Vercel --> Rewrite
  Rewrite --> Render
  Render --> Atlas
```

The checked-in Vercel rewrite maps `/api/:path*` to the Render API’s same `/api/:path*` path. The API base should therefore be `/api` in Vercel. The current production env example references the Render origin; production deployment can use relative `/api` because the rewrite is configured.

## Vercel frontend

Expected project root directory: `frontend`.

- Install: `npm install` or `npm ci`.
- Build: `npm run build`.
- Output: Vite `dist`.
- Environment: `VITE_API_URL=/api`, `VITE_DEMO_AUTH=false`.
- Rewrite: see `frontend/vercel.json`.

Any frontend environment variable prefixed `VITE_` is bundled into client code; it is not secret storage. Do not put private credentials there.

## Render backend

Expected service root directory: `backend`.

- Install/build command: `npm ci` (no separate compile step is present).
- Start command: `npm start` → `node server.js`.
- The server listens on `process.env.PORT`, default 5000 locally.
- Set `NODE_ENV=production` and `CLIENT_URL` to the deployed frontend origin.

Required/used variables:

| Variable | Purpose |
|---|---|
| MONGO_URI | MongoDB connection string; fallback MONGODB_URI is supported |
| JWT_SECRET | Random secret, at least 32 characters |
| JWT_EXPIRES_IN | Token expiry; default 7d |
| CLIENT_URL | Comma-separated CORS origins; deployed Vercel origin required |
| PORT | Render service port; platform supplies a value |
| NODE_ENV | Production cookie/CORS behavior |
| ADMIN_EMAIL / ADMIN_PASSWORD | Optional static Admin login; also used by seed:admin |
| ADMIN_NAME | Optional display name |
| SEED_USER_PASSWORD | Required only by sample data seed script |

Do not copy real values into docs, source, tickets or frontend variables.

## MongoDB Atlas

The backend connects through the URI in the Render environment. The database name is the path portion of the URI; it is not separately hard-coded. Atlas must allow network traffic from the Render service (commonly via Atlas network access policy) and the database user must have the needed read/write privileges. Check the backend log and `/api/health` for connection state.

## Local vs production

| Concern | Local | Production |
|---|---|---|
| Frontend | `cd frontend; npm run dev`, usually localhost:5173 | Vercel static SPA |
| VITE_API_URL | `http://localhost:5000/api` in frontend/.env.development | `/api` through Vercel rewrite |
| Backend | `cd backend; npm run dev`, port 5000 | Render Node service |
| Client CORS | Localhost allowed outside production | CLIENT_URL allow-listed |
| Cookie | HttpOnly, SameSite=Lax, Secure=false | HttpOnly, SameSite=None, Secure=true |
| Database | Local Mongo example or developer URI | MongoDB Atlas URI configured in Render |

There is no Render blueprint or Docker configuration in the repository, so service root/commands/environment must be configured in the Render dashboard.
