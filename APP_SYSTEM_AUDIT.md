# Proset Auto Glass App System Audit

Audit date: 2026-05-06

Scope: internal apps and automations only. WordPress, Elementor, SEO pages, and the website rebuild were not modified or functionally audited beyond identifying the quote-form automation boundary already tracked in this repo.

No tests, live sends, deployments, live database writes, Square invoices, SMS, or email actions were run during this audit.

## 1. Repository And Workspace Structure

The configured working directory, `C:\Program Files\Git\proset`, is empty and is not a Git repository.

The actual systems repository is:

- `C:\Users\benkn\projects\proset-auto-glass-systems`
- Git branch: `main`
- Git status at audit start: clean

This repo is currently a source-of-truth and handoff repository, not a monorepo containing all app source. It contains:

| Path | Purpose |
| --- | --- |
| `apps/README.md` | Pointer document for app source locations and high-level contracts. |
| `automation/n8n/` | n8n architecture docs, sanitized topology export, patch scripts, verifiers, emergency restore script. |
| `testing/` | Quote-form Playwright smoke/UAT scripts and cleanup tooling. |
| `docs/` | Business process, messaging, insurance, and service-area notes. |
| `deployment/` | Present but empty. |
| `website/quote-form/` | Quote form source/readiness artifacts. Out of scope for this app-system audit except where it touches n8n and tests. |
| `.env.example` | Sanitized environment variable inventory. |
| `SECURITY_AND_SECRETS.md` | Repo secret-handling policy and scan guidance. |

Sibling local app source directories found during the audit:

| App/source | Local path | Git status |
| --- | --- | --- |
| Boss Up OS | `C:\Users\benkn\projects\boss-up-os` | Not a Git repo at that directory. |
| Dispatch app | `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-dispatch` | Parent workspace is not a Git repo. |
| Tech app | `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-tech` | Parent workspace is not a Git repo. |
| Booking app | `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-booking` | Parent workspace is not a Git repo. |
| Safelite invoice builder | `C:\Users\benkn\projects\autobolt\safelite` | Parent workspace is not a Git repo. |
| Shared automation scratch/workspace | `C:\Users\benkn\projects\autobolt` | Not a Git repo. |

## 2. App Map

### Dispatch App

Path: `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-dispatch`

Framework/language:

- React 18.3.1
- Vite 5.4.10
- JavaScript/JSX
- Vercel-style serverless API files under `api/`

Important files:

- `src/App.jsx` - 4,977 lines. Main dispatch board, jobs, leads, bookings, SMS actions, local persistence, tech/resource management.
- `src/BookingsPanel.jsx`
- `src/internalAuth.jsx`
- `api/_auth.js`
- `api/login.js`, `api/session.js`, `api/logout.js`
- `api/jobs.js`
- `api/n8n-sync.js`
- `api/twilio-send.js`
- `api/resources.js`
- `api/lead-lookup.js`
- `api/booking-*`

Primary integrations:

- n8n webhooks:
  - `/webhook/proset/internal-job-sync`
  - `/webhook/proset/dispatch-job-save`
  - `/webhook/proset/tech-job-feed`
  - `/webhook/proset/work-order-assign`
  - `/webhook/proset/resources`
  - `/webhook/proset/resources-save`
  - `/webhook/proset/tech-access`
  - `/webhook/proset/tech-validate`
  - `/webhook/proset/lead-lookup`
  - `/webhook/proset/lead-list`
  - `/webhook/proset/booking-list`
  - `/webhook/proset/booking-action`
- Twilio direct API through `api/twilio-send.js`.
- Google Sheets indirectly through n8n jobs/resources/booking workflows.
- Browser `localStorage` for dispatch jobs, backups, recovery snapshots, and tech profiles.

Notable audit findings:

- Multiple hardcoded credential-like values are present in source. Marked in `RISK_MAP.md` as `SECRET VALUE PRESENT — ROTATION RECOMMENDED`.
- Live Twilio sending is exposed through app API code. Gating/test-mode behavior is not evident in the API route itself.
- No `test` script exists in `package.json`; only `dev`, `build`, and `preview`.
- App source is outside the systems Git repo, so reproducibility and PR review are weak.

### Tech App

Path: `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-tech`

Framework/language:

- React 18.3.1
- Vite 5.4.10
- JavaScript/JSX
- Vercel-style serverless API files under `api/`

Important files:

- `src/App.jsx` - 2,169 lines. Mobile field-tech job feed, status changes, photo uploads, closeout, ETA/care/review SMS flows.
- `src/internalAuth.jsx`
- `api/_auth.js`
- `api/login.js`
- `api/jobs.js`
- `api/n8n-sync.js`
- `api/upload-photo.js`
- `api/schedule-review.js`
- `api/twilio-send.js`
- `api/resources.js`

Primary integrations:

- n8n webhooks:
  - `/webhook/proset/tech-job-feed`
  - `/webhook/proset/tech-validate`
  - `/webhook/proset/internal-job-sync`
  - `/webhook/proset/resources`
  - `/webhook/proset/review-sms`
  - `/webhook/proset/upload-photo`
- Twilio direct API through `api/twilio-send.js`.
- Google Drive indirectly through n8n photo upload workflow.
- Google Sheets indirectly through n8n job feed/access workflows.

Notable audit findings:

- Multiple hardcoded credential-like values are present in source. Marked in `RISK_MAP.md` as `SECRET VALUE PRESENT — ROTATION RECOMMENDED`.
- ETA, care, and review customer-message actions exist in UI and API flow. A safe test-mode gate is not evident at the app API level.
- No `test` script exists in `package.json`; only `dev`, `build`, and `preview`.
- App source is outside the systems Git repo.

### Boss Up OS

Path: `C:\Users\benkn\projects\boss-up-os`

Framework/language:

- Next.js 16.2.4 App Router
- React 19.2.4
- TypeScript
- Tailwind CSS 4
- Zustand
- PWA with service worker
- Docker deployment to Hostinger VPS

Important files:

- `app/`
- `components/`
- `lib/`
- `app/api/proset/**/route.ts`
- `Dockerfile`
- `deploy.sh`
- `DEPLOY.md`
- `AGENTS.md`

Primary integrations:

- n8n webhooks through `app/api/proset/*`:
  - `/webhook/proset/jobs` feed via `PROSET_JOB_FEED_URL`
  - `/webhook/proset/vendors`
  - `/webhook/proset/vendor-write`
  - `/webhook/proset/materials`
  - `/webhook/proset/materials-write`
  - `/webhook/proset/mileage`
  - `/webhook/proset/mileage-write`
  - `/webhook/proset/fuel`
  - `/webhook/proset/fuel-write`
  - `/webhook/proset/payments`
  - `/webhook/proset/payment-write`
  - `/webhook/proset/route-plans`
  - `/webhook/proset/route-plan-write`
  - `/webhook/proset/route-legs`
  - `/webhook/proset/route-leg-write`
- Google Maps API through `GOOGLE_MAPS_API_KEY`.
- Browser/local PWA storage through Zustand persist and localStorage-backed data manager.

Deployment findings:

- `apps/README.md` warns Docker must include `--env-file /opt/boss-up-os/.env.production.local`.
- `deploy.sh` runs `docker run` without an `--env-file`.
- `DEPLOY.md` also shows docker run examples without `--env-file`.
- This is a high-risk doc/code drift because missing env values can cause blank dashboards or broken API routes.

Testing:

- `package.json` provides `dev`, `dev:network`, `build`, `start`, `start:network`, and `lint`.
- No formal test script was found.

### Safelite Invoice Builder

Path: `C:\Users\benkn\projects\autobolt\safelite`

Framework/language:

- Node.js CommonJS
- Express route module
- Playwright for HTML-to-PDF generation
- `pdf-parse` and `pdfjs-dist` for referral parsing
- Python helper `make_test_pdf.py`
- Google APIs and nodemailer references in route code

Important files:

- `safelite-routes.js` - 1,796 lines. Main route module.
- `safelite-routes-vps-current.js` - deployed/current comparison snapshot.
- `form.html`
- `invoice-template.html`
- `manual-checks.js`
- `test-safelite.js`
- `prod-sample-test.js`
- `verify_876052_live.js`
- `create-safelite-sheet.js`
- `create-safelite-workflows.js`
- `deploy-vps.js`
- `deploy-drive-oauth.js`
- `setup-drive-oauth.js`
- `send-ops-email.js`

Routes extracted from `safelite-routes.js`:

- `GET /safelite/form`
- `GET /safelite/lookup`
- `POST /safelite/parse-referral`
- `POST /safelite/generate`
- `GET /safelite/temp/:id/:file`
- `POST /safelite/cleanup/:id`
- `GET /safelite/drive-auth/start`
- `GET /safelite/drive-auth/callback`
- `GET /safelite/drive-auth/status`

Access control:

- `safelite-routes.js` reads `SAFELITE_ACCESS_TOKEN`, `SAFELITE_ADMIN_TOKEN`, and `SAFELITE_N8N_SECRET`.
- `router.use('/safelite', requireToken)` is present before `/safelite/form`, so current code appears to token-gate all `/safelite/*` routes.
- This conflicts with `apps/README.md`, which says `/form` is public and other routes are token-gated.

Dependency finding:

- The Safelite folder has no `package.json`.
- The parent `autobolt/package.json` declares `axios`, `dotenv`, `express`, `form-data`, `playwright`, `ssh2`, and related packages.
- The Safelite route code requires additional runtime modules that are not declared in the parent package manifest, including `googleapis`, `multer`, `nodemailer`, `pdf-parse`, and `pdfjs-dist`.
- Local `node_modules` did not contain those modules at audit time.

Testing/safety:

- Safelite has several scripts with names that imply production/live behavior, including `prod-sample-test.js` and `verify_876052_live.js`.
- These should not be run without explicit safe-mode confirmation.

### Booking App

Path: `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-booking`

This app was audited because the broader system context mentions Square and booking.

Framework/language:

- React 18.3.1
- Vite 5.4.10
- JavaScript/JSX
- Vercel-style serverless API files under `api/`

Important files:

- `src/App.jsx` - 954 lines.
- `api/booking-request.js`
- `api/booking-slots.js`
- `api/booking-access.js`
- `api/_booking-token.js`
- `api/_short-link-store.js`
- `api/short-link-create.js`
- `api/short-link-redirect.js`
- `vercel.json`

Primary integrations:

- n8n webhooks:
  - `/webhook/proset/booking-request`
  - `/webhook/proset/booking-slots`
  - `/webhook/proset/booking-list`
- Short-link storage via Vercel KV or Upstash Redis env vars:
  - `KV_REST_API_URL`
  - `KV_REST_API_TOKEN`
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
  - `BOOKING_SHORTLINK_REST_URL`
  - `BOOKING_SHORTLINK_REST_TOKEN`
- `vercel.json` rewrites `/b/:code` to `/api/short-link-redirect?code=:code`.

Square finding:

- The systems docs mention a Square-backed booking app and `.env.example` includes Square variables.
- Current `proset-booking` source/package scan did not show a Square SDK dependency or direct Square references.
- Square may live in n8n or be planned/outdated documentation. This should be reconciled before treating Square as implemented.

Security finding:

- Hardcoded credential-like booking token values are present in `api/_booking-token.js`. Marked in `RISK_MAP.md` as `SECRET VALUE PRESENT — ROTATION RECOMMENDED`.

## 3. Shared Systems And Data Stores

### n8n

Instance:

- `https://n8n.srv1325345.hstgr.cloud`
- Version documented as 2.9.4 as of 2026-05.
- Runs on Hostinger VPS in Docker.
- REST API uses `X-N8N-API-KEY`.

Core workflow groups:

- Live lead intake WF1: `POST /webhook/proset/lead`
- Staging quote-form clone: `POST /webhook/proset/lead-v3-staging`
- VIN decode proxy: `POST /webhook/proset/vin-decode`
- Quote delivery WF2: `POST /webhook/send-quote-submit`
- Internal dispatch/tech workflows
- Booking workflows
- Safelite queue/log workflows

Patch scripts:

- `automation/n8n/patch-scripts/patch-wf1-proset-phone-number.js`
- `automation/n8n/patch-scripts/patch-chip-pricing-v35.js`
- `automation/n8n/patch-scripts/patch-flatten-v36-insurance-name.js`
- `automation/n8n/patch-scripts/patch-staging-respond-passthrough-v38.js`
- `automation/n8n/patch-scripts/patch-staging-test-mode-telephony-guard-v38b.js`
- `automation/n8n/patch-scripts/qf3-n8n-setup.js`
- `automation/n8n/patch-scripts/qf3-n8n-add-flatten-node.js`
- `automation/n8n/patch-scripts/qf3-test-flatten-staging.js`
- `automation/n8n/patch-scripts/verify-chip-pricing-v35.js`
- `automation/n8n/patch-scripts/verify-wf1-phone-fix.js`
- `automation/n8n/patch-scripts/v38-emergency-n8n-restore.js`

Risk note: some patch scripts have no `--dry-run` option and contain workflow write calls. See `RISK_MAP.md`.

### Google Sheets

The master spreadsheet is represented by `SHEETS_DOC_ID`.

Documented tabs:

- `proset master leads`
- `Quotes`
- `Bookings`
- `Jobs`
- `TechAccess`
- `Safelite Queue`
- `Safelite Log`
- `Fleet Leads` planned/missing

Access is primarily through n8n Google Sheets OAuth credentials, not direct app credentials.

### Gmail

Gmail is handled through n8n OAuth for quote, CSR, and workflow notifications. Safelite route code also references nodemailer and a Safelite Gmail app password env var.

### Twilio

Twilio appears in two forms:

- n8n workflow nodes for customer/CSR lead automation.
- Direct Vercel API routes in Dispatch and Tech (`api/twilio-send.js`).

The quote-form staging clone has V3.8b test-mode telephony guards documented. The Dispatch/Tech direct send routes need their own explicit safe-mode controls.

### Google Drive

Drive appears in:

- Tech app photo upload through n8n `/webhook/proset/upload-photo`.
- Safelite invoice/referral files through Google Drive OAuth in `safelite-routes.js`.

### VIN/NHTSA Decode

VIN decode is documented as an active n8n proxy:

- `POST /webhook/proset/vin-decode`

The quote form uses this for inline decode. Dispatch/Tech store/display VINs but no direct NHTSA client was found in those app source folders.

### PDF/Invoice Generation

Safelite uses:

- `form.html`
- `invoice-template.html`
- Playwright
- Express routes under `/safelite`
- PDF parser helpers for referral PDFs

Quote generation and customer quote delivery are handled through n8n/WF2, Gmail, Twilio, and Sheets.

### Playwright And Vendor Lookup Scripts

Present:

- Quote-form Playwright smoke/UAT scripts under `testing/playwright/`.
- Safelite uses Playwright for PDF generation and has manual/live verification scripts.
- The `autobolt` workspace contains many vendor, VPS, n8n, and Playwright utility scripts outside this systems repo.

## 4. Current Test Coverage

Formal automated test coverage is limited.

Systems repo:

- No root `package.json`.
- Quote-form test scripts are standalone Playwright/Node scripts, not a formal test suite.
- Testing docs require `test_mode: true`, synthetic phone `5555550100`, and pacing of at least 25 seconds between staging submissions.

Dispatch app:

- No `test` script.
- `npm run build` is available but was not run during this audit.

Tech app:

- No `test` script.
- `npm run build` is available but was not run during this audit.

Booking app:

- No `test` script.
- `npm run build` is available but was not run during this audit.

Boss Up OS:

- `npm run lint` and `npm run build` are available.
- No formal test suite was found.

Safelite:

- Standalone manual/test scripts exist.
- Some scripts appear live-production oriented and should not be run without a confirmed safe mode.
- Missing local dependency declarations make local repeatability uncertain.

## 5. High-Level Findings

1. The systems repo is a good handoff/audit hub but does not contain the actual app source.
2. The highest immediate risk is hardcoded secret material in the sibling Vercel app source directories.
3. Dispatch and Tech contain direct Twilio-send API routes without an obvious app-level test/sandbox gate.
4. Boss Up deployment docs and deploy script conflict with the documented need for `--env-file`.
5. Safelite code/docs conflict on `/safelite/form` public vs token-gated access.
6. Safelite local dependencies are not fully declared.
7. Several n8n patch scripts can modify workflows and do not all expose dry-run mode.
8. Quote-form test mode is well documented, but similar safe-mode patterns are missing or not obvious in the internal apps.
9. Encoding/mojibake appears across many docs and source files, making copy and UI verification fragile.
10. Large single-file app surfaces increase regression risk and make isolated testing harder.

## 6. Recommended Phasing

Use `RECOMMENDED_TASK_QUEUE.md` as the working queue. In short:

1. Freeze live-send work until secrets and direct-send gates are fixed.
2. Rotate exposed credentials and move all app secrets to environment variables.
3. Add explicit sandbox/test-mode controls to Twilio, Gmail, Drive, Square, and n8n write paths.
4. Add minimal build/lint/secret-scan CI for every app.
5. Bring app source under version control with sanitized `.env.example` files.
6. Refactor the largest app files only after tests and safety gates exist.
