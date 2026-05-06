# Proset Auto Glass Risk Map

Audit date: 2026-05-06

Severity key:

- Critical: likely secret exposure, live customer/vendor impact, or production outage risk.
- High: can cause customer impact, data corruption, or blocked recovery.
- Medium: fragile, outdated, or hard to maintain but less immediately dangerous.
- Low: hygiene issue or future improvement.

No secret values are included in this document.

## Critical Risks

| Risk | Evidence | Impact | Recommended control |
| --- | --- | --- | --- |
| Hardcoded secret material in Dispatch source | `proset-dispatch/api/_auth.js`, `api/booking-action.js`, `api/booking-link.js`, `api/booking-list.js`, `api/jobs.js`, `api/login.js`, `api/resources.js`, `api/twilio-send.js`; variable names include `sessionSecret`, `BOOKING_PROXY_KEY`, `BOOKING_LINK_SECRET`, `JOB_FEED_KEY`, `TECH_ACCESS_KEY`, `RESOURCE_PROXY_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`. | Credential leakage and unauthorized access/send risk. | SECRET VALUE PRESENT — ROTATION RECOMMENDED. Move all values to environment variables and rotate every exposed credential. |
| Hardcoded secret material in Tech source | `proset-tech/api/_auth.js`, `api/jobs.js`, `api/login.js`, `api/resources.js`, `api/twilio-send.js`, `api/upload-photo.js`; variable names include `sessionSecret`, `JOB_FEED_KEY`, `TECH_ACCESS_KEY`, `RESOURCE_PROXY_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`. | Credential leakage and unauthorized access/send risk. | SECRET VALUE PRESENT — ROTATION RECOMMENDED. Move to env vars and rotate. |
| Hardcoded booking secret material | `proset-booking/api/_booking-token.js`; variable names include `BOOKING_LINK_SECRET`, `BOOKING_PROXY_KEY`, `OWNER_PREVIEW_KEY`. | Booking-link forgery, access bypass, or owner-preview exposure. | SECRET VALUE PRESENT — ROTATION RECOMMENDED. Move to env vars, rotate, and invalidate old short links if required. |
| Direct live Twilio send routes in Dispatch/Tech | `proset-dispatch/api/twilio-send.js`, `proset-tech/api/twilio-send.js`; UI sends quote/manual/ETA/care/review messages. | A test, bug, or compromised app session can send real customer SMS. | Add server-side `SMS_SEND_MODE=disabled|sandbox|live`, require explicit live allowlist, log dry-run messages, and block test numbers from Twilio. |
| Sibling app source is outside version control | `boss-up-os`, `autobolt`, and `proset-vercel-apps` are not Git repos at audited paths. | No reliable PR review, rollback, branch comparison, or clean history for app changes. | Put each app in Git or import sanitized app folders into a controlled monorepo after secret removal. |

## High Risks

| Risk | Evidence | Impact | Recommended control |
| --- | --- | --- | --- |
| Boss Up deploy omits required env file | `apps/README.md` says Docker must include `--env-file /opt/boss-up-os/.env.production.local`; `boss-up-os/deploy.sh` runs `docker run` without `--env-file`; `DEPLOY.md` examples also omit it. | Production dashboard/API routes can render blank or fail silently after deploy. | Update deploy docs/script after approval. Add a preflight that verifies required env names are loaded. |
| Safelite access-control docs conflict with code | `apps/README.md` says `/form` is public; `safelite-routes.js` has `router.use('/safelite', requireToken)` before `GET /safelite/form`. | Operators may share or test the wrong URL/access method; security assumptions are unclear. | Decide desired behavior, document it, and add an auth test for `/safelite/form`, `/generate`, `/parse-referral`, and Drive auth routes. |
| Safelite local dependency manifest is incomplete | Safelite code requires `googleapis`, `multer`, `nodemailer`, `pdf-parse`, `pdfjs-dist`, but no Safelite `package.json` exists and parent `autobolt/package.json` does not declare them. | Local run, deploy, or recovery may fail depending on machine/global/VPS state. | Add a Safelite `package.json` or update the owning manifest with exact dependencies and lockfile. |
| n8n patch scripts can write to active workflows | Multiple scripts call n8n workflow write endpoints. Some have no dry-run references, including staging patches and setup scripts. | Accidental production/staging workflow mutation or downtime. | Standardize every write script with `--dry-run`, explicit target, backup, diff output, and final confirmation. |
| Cleanup script writes outside systems repo in inventory mode | `testing/cleanup/cleanup-qf3-test-records.js` writes inventory Markdown to `C:/Users/benkn/projects/proset-website-rebuild/...` when inventory mode is enabled. | A read/inventory action unexpectedly touches the website rebuild workspace and violates separation of concerns. | Change output path to the systems repo or require `--output`. Do not run until approved. |
| Safelite scripts include live/prod-oriented names | `prod-sample-test.js`, `verify_876052_live.js`, `manual-checks.js`, `deploy-vps.js`. | Easy to run a live workflow accidentally. | Prefix destructive/live scripts with guarded CLI checks, `--prod` confirmation, and dry-run defaults. |
| n8n staging tests can saturate n8n if pacing/gates regress | Documented V3.4/V3.8 incident pattern; tests require 25s pacing. | n8n queue saturation and customer-impacting automation delays. | Keep pacing, add centralized helper, and assert telephony guards before E2E. |

## Medium Risks

| Risk | Evidence | Impact | Recommended control |
| --- | --- | --- | --- |
| Large single-file app surfaces | Dispatch `src/App.jsx` 4,977 lines; Tech `src/App.jsx` 2,169 lines; Boss Up `app/tax/page.tsx` 1,791 lines; Safelite `safelite-routes.js` 1,796 lines; quote-form PHP 2,786 lines. | High merge conflict and regression risk; hard to unit test. | Refactor only after test coverage exists. Start by extracting pure transforms and API clients. |
| No formal test scripts for internal apps | Dispatch/Tech/Booking only have `dev`, `build`, `preview`; Boss Up has lint/build but no test suite. | Regressions depend on manual QA. | Add lightweight unit tests and mocked API contract tests before feature work. |
| Hardcoded n8n base URLs across apps | Dispatch, Tech, Booking, Boss Up API routes include the n8n host/path directly or as fallback. | Environment drift, staging/live confusion, harder local testing. | Use env-driven base URLs with safe defaults that fail closed outside local/dev. |
| Square implementation unclear | Docs and `.env.example` mention Square; current booking app package/source scan did not show Square SDK/direct references. | Owner may believe Square integration exists where it does not, or it may live only in n8n. | Reconcile docs with source and n8n workflow inventory. |
| Browser localStorage is used as operational state | Dispatch stores jobs and backups; Boss Up stores app data and deleted route IDs. | Stale local state can hide real data, resurrect old records, or vary by device. | Treat localStorage as cache only. Add server reconciliation and visible stale-state indicators. |
| Encoding/mojibake is visible in docs and source comments | Many files show corrupted characters in headings/comments/docs. | Customer copy and UI can regress, and future diffs are harder to read. | Add UTF-8 normalization checks and copy snapshot tests. |
| `.vercel/project.json` exists in app folders | Detected in Dispatch/Tech/Booking local source. | Not necessarily secret, but deployment metadata should not be blindly imported. | Exclude `.vercel/` from any future import unless intentionally needed. |
| Deployment folder in systems repo is empty | `deployment/` exists but has no files. | Cutover/rollback process remains scattered in docs and sibling scripts. | Add sanitized deployment runbooks after app source and secret cleanup. |

## Low Risks And Hygiene

| Risk | Evidence | Recommended control |
| --- | --- | --- |
| Systems repo has no root tooling | No root `package.json`; scripts are standalone. | Add a root `README` command matrix or a small task runner after safety gates. |
| Secret scan script is documented but not implemented | `SECURITY_AND_SECRETS.md` references future `scripts/secret-scan.sh`. | Add a cross-platform `scripts/secret-scan.ps1` or Node script. |
| App source pointer docs are partially stale | `TODO_NEXT_AGENT.md` says `apps/` is empty, but `apps/README.md` exists; Safelite/Square notes conflict with source. | Refresh docs after this audit. |

## Production-Risk Areas By Integration

### n8n

- Live WF1 remains active for production lead intake.
- Staging clone is active and receives V3 test submissions.
- Patch scripts can deactivate/activate workflows.
- Emergency restore script can restart the n8n container.

Controls needed:

- Require explicit target and dry-run for all patch scripts.
- Keep backups out of Git.
- Confirm telephony guard before any automated staging E2E.

### Twilio

- n8n has quote-form telephony guards for test mode.
- Dispatch and Tech have direct Twilio API routes with hardcoded credential material and no obvious test-mode gate.

Controls needed:

- Rotate Twilio credentials.
- Move credentials to env.
- Add `SMS_SEND_MODE`.
- Add customer/owner number denylist for automated tests.

### Gmail

- n8n Gmail OAuth handles lead/quote notifications.
- Safelite route code references Gmail app-password style email sending.

Controls needed:

- Add `EMAIL_SEND_MODE=disabled|sandbox|live`.
- Ensure sandbox sends only to owner-approved internal inboxes.

### Square

- Mentioned in environment/docs.
- Direct source references were not found in the booking app.

Controls needed:

- Locate actual Square implementation before any test.
- If used, force Square sandbox mode for all non-production runs.
- Never create live invoices during tests.

### Google Drive

- Tech photo upload goes through n8n.
- Safelite has direct Drive OAuth code.

Controls needed:

- Add Drive sandbox folder IDs.
- Add dry-run upload path for tests.
- Do not use real customer files in local tests.

### Google Sheets / Database Records

- Master operational data is stored in Google Sheets tabs.
- Cleanup script can create temporary n8n workflows and update rows if `--archive` is used.

Controls needed:

- Inventory mode only until owner approval.
- Move cleanup inventory output away from website rebuild.
- Add a test spreadsheet fixture.

### VIN/NHTSA

- VIN decode proxy is active through n8n.
- Low customer-impact risk compared with send/write systems, but bad decode can corrupt quote context.

Controls needed:

- Keep pure VIN mapping tests.
- Mock NHTSA for app tests.

### PDF/Invoice Generation

- Safelite generates PDFs and stores/uploads files.
- Missing dependencies and live scripts make recovery fragile.

Controls needed:

- Add local fixture PDFs.
- Add golden PDF metadata tests.
- Keep all generated PDFs out of Git unless synthetic fixtures.
