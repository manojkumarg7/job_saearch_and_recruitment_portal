# Artizent technical documentation

This folder documents the implementation currently present in this repository. It distinguishes working backend-backed flows from browser-only preview behavior and from UI or service methods without a matching server route.

## Contents

| File | Subject |
|---|---|
| [01 Project overview](01-project-overview.md) | Product purpose, scope, users, use cases |
| [02 Technology stack](02-technology-stack.md) | Implemented languages, frameworks and libraries |
| [03 System architecture](03-system-architecture.md) | Client/server/database and role diagrams |
| [04 Frontend architecture](04-frontend-architecture.md) | React application structure, routes and state |
| [05 Backend architecture](05-backend-architecture.md) | Express startup, middleware, route/controller design |
| [06 Database design](06-database-design.md) | Mongoose collections, fields, indexes, relationships |
| [07 API documentation](07-api-documentation.md) | Server routes, roles, inputs and responses |
| [08 HR module](08-hr-module.md) | Recruiter workflows and implementation limits |
| [09 Candidate module](09-candidate-module.md) | Candidate workflows and implementation limits |
| [10 Admin module](10-admin-module.md) | Admin access, monitoring and current limitations |
| [11 Authentication and security](11-authentication-security.md) | Cookies, JWT, authorization and CORS |
| [12 Business workflows](12-business-workflows.md) | End-to-end workflows and sequence diagrams |
| [13 Folder structure](13-folder-structure.md) | Important repository files and directories |
| [14 Deployment and DevOps](14-deployment-devops.md) | Vercel, Render, Atlas and environment configuration |
| [15 Local setup](15-local-setup-guide.md) | Prerequisites and commands |
| [16 Troubleshooting](16-troubleshooting.md) | Common implementation-specific errors |
| [17 Future enhancements](17-future-enhancements.md) | Clearly separated recommendations |

## Documentation basis

Documentation was checked against the source under `frontend/src` and `backend`, route declarations, Mongoose schemas, package manifests, environment examples, and Vercel rewrite configuration. The API service definition is the server route source of truth; a frontend service call alone does not mean an endpoint exists.

**Important implementation distinction:** backend authentication is the default when `VITE_DEMO_AUTH=false`. When explicitly enabled, Candidate/Recruiter preview accounts and role data use browser storage. A separate local Admin demo login is also available in that preview mode. It is not production authentication or database storage. Admin read endpoints are connected to MongoDB in backend-auth mode, but several Admin UI mutations and some Admin service methods do not have corresponding server routes. See [Admin module](10-admin-module.md).

No secret values or real user records are included here. Environment examples use placeholders or local-only values already present in the checked-in example files.
