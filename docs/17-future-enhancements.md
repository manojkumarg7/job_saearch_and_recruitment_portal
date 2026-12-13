# 17. Future enhancements (not implemented)

The following are recommendations, not current features.

## Persistence and Admin operations

- Add protected server endpoints for recruiter approval, candidate/recruiter activation, company verification, deletion requests, settings and audit logging.
- Connect Admin screens to those endpoints and show optimistic states only after the database confirms the write.
- Add persistent talent-pool membership, consent timestamps, retention expiry, access/removal workflows and audit trails.

## Candidate and recruiter workflow

- Add candidate application withdrawal and clear application history pagination APIs.
- Add a dedicated recruiter analytics API with date range aggregation and export controls.
- Add candidate messaging or email notifications only after defining privacy, consent and delivery semantics.
- Implement separate resume object storage with authenticated download links, malware scanning, retention and size/type validation instead of embedding base64 in account documents.

## Security and operations

- Add password reset with expiring, single-use tokens and a verified email delivery provider.
- Add email verification, login rate limiting, account lockout policy, MFA for Admin, CSRF defenses appropriate to cookie auth, and persisted audit events.
- Add API contract/integration tests for role checks, ownership, cookie behavior, filters and Mongo persistence.
- Add request logging with correlation IDs, metrics, alerting, backups and a documented Atlas recovery process.
- Add indexes only after query-plan review and load testing.

## Scalability and frontend quality

- Add server-side pagination to every data-heavy screen. Some UI currently fetches up to 100 records and filters client-side.
- Virtualize long lists if page sizes grow and monitor chart/query performance.
- Split frontend bundles with route-level dynamic imports; Vite currently warns that the main JavaScript chunk exceeds 500 kB.
- Add explicit loading/error/retry patterns consistently to each role page.
- Add a formal OpenAPI generation/contract process so Swagger stays synchronized with routes and controllers.
- Add deployment-as-code (for example, a reviewed Render blueprint) only when its configuration is maintained alongside service changes.
