# 2. Technology stack

Versions below are the package manifest ranges in the repository, not a promise about the version resolved in every deployed build.

## Frontend

| Technology | Where | Responsibility and use |
|---|---|---|
| JavaScript (ES modules, JSX) | `frontend/src` | Application components, hooks, services and route composition |
| React `^19.3` / React DOM | `frontend/src` | Component rendering, local state, effects and Context |
| Vite `^8.4` | `frontend/vite.config.js`, scripts | Dev server and production bundling; React plugin is enabled |
| React Router DOM `^7.18` | `AppRoutes.jsx`, pages | SPA routes, role guards, links and redirects |
| Axios `^1.22` | `src/services/apiClient.js` | Central API client, cookies, loading tracking and normalized errors |
| Lucide React `^0.90` | UI components and pages | Navigation and action icons |
| CSS | `src/assets/styles` | Main visual system, layouts, responsiveness and component styling |
| Tailwind CSS `^4.3` package | package manifest | Dependency is installed, but the Vite config does not register its Vite plugin and the inspected UI is styled primarily with project CSS. Do not assume Tailwind utilities are active. |
| ESLint `^10` and React Hooks plugin | `eslint.config.js` | Static linting rules |

State is handled with React Context, hooks and component state. There is no Redux, Zustand or other standalone state library. Forms use native HTML controls, React state and manual validation; no form library is present.

## Backend

| Technology | Where | Responsibility and use |
|---|---|---|
| Node.js (ES modules) | `backend/server.js` and backend modules | JavaScript runtime |
| Express `^5.3` | Server and route files | HTTP API, route mounting and error middleware |
| MongoDB | Persistence layer | Document database accessed through Mongoose |
| Mongoose `^9.13` | `backend/models`, `config/db.js` | Schemas, validation, references, indexes and database operations |
| bcryptjs `^3` | Account schemas and seed scripts | Password hashing and comparison |
| jsonwebtoken `^9` | Auth middleware and token utility | Signed role-bearing session tokens |
| cors `^2.8` | `server.js` | Origin allow-list and credentialed browser requests |
| dotenv `^18` | Server and seed scripts | Loads backend environment variables |
| swagger-jsdoc `^6`, swagger-ui-express `^5` | `config/swagger.js` and server | OpenAPI document and interactive API docs |
| Nodemon `^3` | development script | Restarts the backend during development |

## Other implementation details

- Resume files are accepted in the profile UI and represented as a base64 data URL string in JSON/MongoDB. There is no multipart uploader, object-storage integration or dedicated upload route.
- Notifications are stored in MongoDB and returned by notification routes. The source creates in-app notification records; no SMTP, transactional email provider or SMS integration is configured.
- Job recommendations are calculated by `backend/services/recommendationService.js` from candidate attributes and published jobs. No machine-learning service is integrated.
- The browser-preview auth implementation uses Web Crypto PBKDF2 to hash demo account passwords before storing them in sessionStorage. It is explicitly a temporary demonstration path.
