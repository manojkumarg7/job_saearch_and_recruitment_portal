# 16. Troubleshooting

| Symptom | Likely implementation cause | Checks |
|---|---|---|
| API says database unavailable | Mongo not connected or URI/network access invalid | Render logs, MONGO_URI presence, Atlas network access/database user, `/api/health` |
| Backend exits before listening | Startup awaits Mongo connection | Check startup error and connection string; server intentionally does not start if connectDB fails |
| CORS error in browser | Frontend origin not in CLIENT_URL or credentials mismatch | Include exact Vercel origin (no path) in CLIENT_URL; production uses credentialed CORS |
| Login works but refresh signs out | Cookie not set/sent, origin/rewrite mismatch, SameSite/Secure or stale frontend env | Check browser cookie attributes, withCredentials, Vercel rewrite, Render NODE_ENV and CLIENT_URL; test GET /api/auth/me |
| “No account found” | Wrong role collection/email or wrong requested role | Login role must match real account role; public registration writes Candidate or Recruiter collections |
| Duplicate email | Email is unique across role collections/legacy User | Use existing account or another email; duplicate key is mapped to 409 |
| Candidate profile seems reset | Demo auth enabled, save request failed, wrong user/session, or profile response mapping | Confirm VITE_DEMO_AUTH=false, PATCH /candidate/me response, subsequent GET /candidate/me, same candidate email |
| Resume filename becomes generic | Old API data had resume but no filename field | New writes store resumeName; older records may only display “Resume uploaded” |
| Job does not appear to candidates | Job is draft/closed or deadline passed | Candidate listing queries published roles only; check status and deadline |
| Recruiter cannot edit/delete a job | Job belongs to a different recruiter or ID invalid | API verifies recruiterId ownership; Admin is the only bypass |
| Duplicate application | Unique index on candidateId+jobId | One application per candidate/job pair |
| Admin action reverts after refresh | Current Admin mutation UI has no matching backend write route | Dashboard/overview are live reads; Admin entity status/approval UI needs server mutation endpoint to persist |
| Talent pool API 404 | Frontend service references an unmounted API | No backend talent-pool router/controller exists in current source |
| Password reset unavailable | Forgot-password page explains no endpoint is implemented | No reset-token model, email workflow or reset route is present |
| Render service responds slowly once | Service may be waking from inactivity; Axios timeout is 60 seconds | Retry; frontend displays a network/timeout message |
| Vercel deep link returns 404 | SPA fallback rewrite missing or changed | Ensure second rewrite to /index.html remains in frontend/vercel.json |
| Swagger differs from behavior | OpenAPI declaration may lag route/controller implementation | Treat route files/controllers as actual behavior; update Swagger when API contracts change |
