# Recommended Task Queue

Audit date: 2026-05-06

This queue is ordered to reduce production risk before feature work. Do not deploy, send SMS/email, create Square records, or modify production data while executing these tasks unless the owner explicitly approves that exact action.

## Phase 0 - Freeze And Protect

| Priority | Task | Acceptance criteria |
| --- | --- | --- |
| P0 | Freeze live-send feature work until direct-send gates exist. | Dispatch/Tech SMS actions are treated as production-risk and are not manually tested against live customers. |
| P0 | Create a private issue/task for credential rotation. | Issue lists variable names and file paths only, no values. |
| P0 | Enable GitHub secret scanning and push protection on the systems/app repos once app source is in Git. | Secret scanning is enabled; push protection blocks new secrets. |
| P0 | Add a redacted local secret scan script. | Script prints file/line/category only and never prints matched secret values. |

## Phase 1 - Secrets And Environment Hygiene

| Priority | Task | Acceptance criteria |
| --- | --- | --- |
| P0 | Rotate Dispatch exposed credentials. | `sessionSecret`, `BOOKING_PROXY_KEY`, `BOOKING_LINK_SECRET`, `JOB_FEED_KEY`, `TECH_ACCESS_KEY`, `RESOURCE_PROXY_KEY`, `TWILIO_ACCOUNT_SID`, and `TWILIO_AUTH_TOKEN` are moved to env vars and rotated. |
| P0 | Rotate Tech exposed credentials. | `sessionSecret`, `JOB_FEED_KEY`, `TECH_ACCESS_KEY`, `RESOURCE_PROXY_KEY`, `TWILIO_ACCOUNT_SID`, and `TWILIO_AUTH_TOKEN` are moved to env vars and rotated. |
| P0 | Rotate Booking exposed credentials. | `BOOKING_LINK_SECRET`, `BOOKING_PROXY_KEY`, and `OWNER_PREVIEW_KEY` are moved to env vars and rotated. |
| P0 | Add `.env.example` files for Dispatch, Tech, Booking, Boss Up, and Safelite. | Every required env name is documented with placeholders only. |
| P1 | Remove `.vercel/` metadata from any future app-source import. | `.gitignore` excludes `.vercel/`; project metadata is not committed unless intentionally approved. |

## Phase 2 - Live-Send And Sandbox Gates

| Priority | Task | Acceptance criteria |
| --- | --- | --- |
| P0 | Add server-side SMS gate to Dispatch and Tech. | `SMS_SEND_MODE=disabled` blocks Twilio. `sandbox` logs or redirects to approved internal test number. `live` requires production env and explicit allow flag. |
| P0 | Block automated test phones from live send routes. | `5555550100` and known owner/test numbers cannot trigger Twilio unless owner-UAT mode is explicitly enabled. |
| P1 | Add Gmail/email send gate. | n8n and Safelite email paths have `EMAIL_SEND_MODE` or equivalent. Sandbox sends only to approved internal inboxes. |
| P1 | Add Drive upload sandbox mode. | Tech and Safelite can upload to a sandbox folder or skip upload in tests. |
| P1 | Locate and gate Square integration. | Source of Square calls is identified. All non-production paths use Square sandbox or no-op mode. |
| P1 | Add n8n write-mode guard for local scripts. | Patch/setup scripts require explicit `--target` and support `--dry-run` where practical. |

## Phase 3 - Source Control And Repo Structure

| Priority | Task | Acceptance criteria |
| --- | --- | --- |
| P0 | Put sibling app source under version control after sanitization. | Dispatch, Tech, Booking, Boss Up, and Safelite have Git history or are imported into a sanitized monorepo. |
| P1 | Add per-app README files. | Each app documents stack, local setup, env vars, safe test commands, deploy path, and live-send risks. |
| P1 | Add Safelite package manifest. | Safelite has declared dependencies for Express, Playwright, Google APIs, multer, nodemailer, pdf parsing, and any parser helpers. |
| P1 | Add deployment runbooks to `deployment/`. | Boss Up, Vercel apps, n8n, and Safelite have sanitized rollback/deploy checklists. |

## Phase 4 - Tests Before Refactors

| Priority | Task | Acceptance criteria |
| --- | --- | --- |
| P0 | Add secret-scan CI. | CI fails on literal secret patterns and prints no values. |
| P1 | Add build CI for all apps. | Dispatch, Tech, Booking, Boss Up, and Safelite install/build in a clean environment. |
| P1 | Add mocked API route tests. | Dispatch/Tech/Booking/Boss Up route handlers are tested without live n8n/Twilio/Gmail/Square/Drive. |
| P1 | Add UI smoke tests with network mocks. | Dispatch board, Tech job detail, Booking flow, and Boss Up core tabs render with mocked data. |
| P1 | Add Safelite fixture tests. | Synthetic referral PDFs parse and invoice PDFs generate without live Drive/Gmail. |
| P2 | Centralize quote-form test helper. | All n8n staging E2E scripts share pacing, test-mode payload builder, and execution polling logic. |

## Phase 5 - Fix Fragile/Outdated Code

| Priority | Task | Acceptance criteria |
| --- | --- | --- |
| P1 | Fix Boss Up deploy env-file drift. | `deploy.sh` and `DEPLOY.md` include the required env-file behavior; preflight confirms required env names are present. |
| P1 | Resolve Safelite `/form` auth documentation drift. | Code and docs agree whether `/safelite/form` is public or token-gated; tests enforce it. |
| P1 | Fix cleanup inventory output path. | `cleanup-qf3-test-records.js --inventory` writes inside the systems repo or to an explicit `--output` path, not the website rebuild workspace. |
| P2 | Normalize encoding/mojibake. | Add UTF-8 check; fix corrupted visible copy only after snapshot tests exist. |
| P2 | Reconcile Square docs/source. | Docs accurately state whether Square is implemented in Booking, n8n, or planned. |
| P2 | Replace hardcoded n8n URLs with env-driven clients. | Apps can target local mock, staging, or production explicitly. |

## Phase 6 - Incremental Refactors

Start this phase only after Phase 1 and Phase 4 have enough coverage to catch regressions.

| Priority | Task | Acceptance criteria |
| --- | --- | --- |
| P2 | Split Dispatch `src/App.jsx`. | Extract pure job model, API client, storage, and UI panels without behavior change. |
| P2 | Split Tech `src/App.jsx`. | Extract closeout model, photo upload client, SMS/review controls, and job detail components. |
| P2 | Split Boss Up large Tax page. | Extract route/mileage/materials/payments clients and pure tax summaries. |
| P2 | Split Safelite route module. | Extract auth middleware, parser, PDF generator, Drive client, email client, and route definitions. |

## Suggested First PRs

1. Documentation-only audit PR.
   - Files: `APP_SYSTEM_AUDIT.md`, `RISK_MAP.md`, `TESTING_PLAN.md`, `RECOMMENDED_TASK_QUEUE.md`.
   - No app source changes.

2. Secret scan and env docs PR.
   - Add redacted scanner.
   - Add per-app `.env.example` files.
   - Do not include real values.

3. Credential rotation PR.
   - Replace hardcoded secrets with env vars.
   - Coordinate actual rotations outside Git.
   - Add deployment env setup notes.

4. Live-send gate PR.
   - Add SMS/email/Drive/Square disabled-by-default gates.
   - Add mocked tests proving disabled mode does not call providers.

5. Safelite reproducibility PR.
   - Add manifest/lockfile.
   - Add token-gating tests.
   - Add synthetic PDF fixtures.

6. Boss Up deploy preflight PR.
   - Fix env-file drift.
   - Add deployment checklist test/preflight.

## Definition Of Done For Future App Work

Any future app feature touching customers, vendors, payments, files, or operational records should include:

- Env-driven integration configuration.
- Disabled/sandbox default in local and CI.
- Unit tests for pure logic.
- Mocked provider tests for API routes.
- A manual QA checklist that identifies whether live SMS/email/Square/Drive/n8n writes are involved.
- A rollback note.
- No secret values in code, logs, docs, commits, or PR text.
