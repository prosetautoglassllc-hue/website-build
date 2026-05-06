# Proset Auto Glass Testing Plan

Audit date: 2026-05-06

No tests were run during the audit. This plan separates safe static checks from actions that can contact customers, vendors, Twilio, Gmail, Square, Drive, n8n, or production data.

## 1. Global Safety Rules

Do not run any test that can send live SMS, send live email, create a live Square invoice, upload to production Drive folders, or modify production Sheets/n8n/database records unless the owner explicitly approves that exact action.

Default safe mode:

- `test_mode: true`
- Synthetic phone only: `5555550100`
- No live Twilio
- No live Gmail
- No live Square
- No production Drive uploads
- No production Sheet writes
- No production workflow mutation

For any workflow/app test that touches n8n staging, keep at least 25 seconds between submits and avoid bulk `includeData=true` execution fetches.

## 2. Safe Static Checks

These are safe because they do not invoke app workflows or external sends.

| Area | Safe command | Notes |
| --- | --- | --- |
| Systems repo status | `git status --short --branch` | Read-only. |
| File inventory | `rg --files --glob '!node_modules/**' --glob '!dist/**' --glob '!build/**'` | Read-only. |
| Secret pattern scan | Use a redacted scanner that prints file and line only, never matched values. | Required before any PR. |
| Dispatch build | `npm.cmd run build` from Dispatch app | Compile-only. Do not click UI send actions during manual preview. |
| Tech build | `npm.cmd run build` from Tech app | Compile-only. Do not test send/upload actions without mocks. |
| Booking build | `npm.cmd run build` from Booking app | Compile-only. Square implementation is unclear. |
| Boss Up lint/build | `npm.cmd run lint`, `npm.cmd run build` | API routes should not be invoked by build, but verify env handling separately. |

## 3. Do Not Run Without Approval

| Script/action | Why |
| --- | --- |
| Any Dispatch/Tech SMS button or `api/twilio-send.js` path | Can send live Twilio SMS. |
| `testing/playwright/uat-qf3-*.js` | Posts to active n8n staging and may create Sheets/execution records. Requires test-mode confirmation. |
| `automation/n8n/patch-scripts/patch-*.js` without dry-run/target review | Can modify active workflows. |
| `automation/n8n/patch-scripts/v38-emergency-n8n-restore.js` | SSH restart of n8n container. Emergency only. |
| `testing/cleanup/cleanup-qf3-test-records.js --archive` | Writes to Sheets via n8n. Owner approval required. |
| `testing/cleanup/cleanup-qf3-test-records.js --inventory` | Read-only for Sheets, but currently writes an inventory file into the website rebuild workspace. Fix output path first or pass a future safe output option. |
| Safelite `prod-sample-test.js` | Name indicates production/sample live behavior. |
| Safelite `verify_876052_live.js` | Name indicates live verification. |
| Safelite `deploy-vps.js` or Boss Up `deploy.sh` | Deployment. Not part of audit. |
| Any Square invoice/payment action | Could create live Square records until sandbox mode is confirmed. |

## 4. Existing Coverage

### Systems Repo / Quote Form

Existing scripts:

- `testing/playwright/qf3-v34-smoke.js`
- `testing/playwright/qf3-v35-smoke.js`
- `testing/playwright/qf3-v37-smoke.js`
- `testing/playwright/verify-qf3-v33-task3.js`
- `testing/playwright/verify-qf3-v35-frontend.js`
- `testing/playwright/verify-qf3-v36-frontend.js`
- `testing/playwright/uat-qf3-v34-e2e.js`
- `testing/playwright/uat-qf3-v35-e2e.js`
- `testing/playwright/uat-qf3-v36-e2e.js`
- `testing/playwright/uat-qf3-v37-e2e.js`
- `testing/playwright/uat-qf3-v38-manual-submit.js`
- `testing/playwright/v38-quick-submit-verify.js`

Strengths:

- Test-mode contract is documented.
- Synthetic phone is documented.
- Pacing is documented and implemented in current UAT scripts.
- V3.8b telephony guard is documented.

Gaps:

- No root test runner.
- Tests are standalone scripts, not CI.
- Some older scripts target older V3 states.
- Tests contact active n8n staging and can create operational records.

### Dispatch App

Existing:

- Build script only.
- No test script.

Recommended coverage:

- Unit tests for job status transitions, pricing/tax calculations, date scheduling, and row mapping.
- Mocked API route tests for `api/jobs.js`, `api/resources.js`, `api/booking-*`, and `api/twilio-send.js`.
- Playwright UI tests with mocked `/api/*` routes.
- SMS send route tests that prove `SMS_SEND_MODE=disabled` blocks real sends.

### Tech App

Existing:

- Build script only.
- No test script.

Recommended coverage:

- Unit tests for closeout required-photo logic, ADAS requirements, status transitions, and review/care gating.
- Mocked API route tests for job feed, photo upload, review scheduling, and Twilio send.
- Mobile viewport Playwright tests with mocked APIs.
- Upload tests using synthetic images and sandbox Drive folder only.

### Boss Up OS

Existing:

- Lint/build scripts.
- No test script.

Recommended coverage:

- Unit tests for `lib/pricing.ts`, `lib/route-utils.ts`, `lib/weather.ts`, `lib/coaching.ts`, and data reducers.
- Mocked Next route-handler tests for `app/api/proset/*`.
- Test that missing `PROSET_JOB_KEY` fails closed with a useful error.
- Deployment preflight test that confirms Docker env file is loaded.

### Safelite Invoice Builder

Existing:

- Manual and live-looking scripts.
- Python test PDF helper.
- No isolated package manifest in Safelite folder.

Recommended coverage:

- Add a Safelite `package.json` and lockfile.
- Add fixture referral PDFs with synthetic data.
- Unit test parser extraction and mismatch/acknowledgment behavior.
- Mock Google Drive and Gmail.
- Generate PDF to temp folder only and compare metadata/text, not binary bytes.
- Add route tests for token gating:
  - `/safelite/form`
  - `/safelite/lookup`
  - `/safelite/parse-referral`
  - `/safelite/generate`
  - `/safelite/drive-auth/status`

### Booking App

Existing:

- Build script only.
- No test script.

Recommended coverage:

- Token generation/validation tests.
- Short-link store tests using in-memory and mock Upstash modes.
- Mocked n8n booking request/slots/list tests.
- Reconcile Square integration first, then add Square sandbox tests if Square is active.

## 5. Safe Test Architecture To Add

Add shared env flags across all apps:

```text
APP_ENV=local|staging|production
SMS_SEND_MODE=disabled|sandbox|live
EMAIL_SEND_MODE=disabled|sandbox|live
DRIVE_UPLOAD_MODE=disabled|sandbox|live
SQUARE_MODE=sandbox|production
N8N_WRITE_MODE=disabled|staging|production
TEST_MODE_REQUIRED=true
```

Expected behavior:

- Local and CI default to disabled/sandbox.
- Live mode requires production env plus a server-side allow flag.
- UI test submissions cannot override server-side send mode.
- Test phone `5555550100` is blocked from live sends at every layer.
- Owner/public numbers are blocked from automated tests unless a special owner-UAT flag is set.

## 6. CI Proposal

Phase 1 CI:

1. Redacted secret scan.
2. Install/build each app.
3. Lint Boss Up.
4. Run unit tests once added.

Phase 2 CI:

1. Mocked API contract tests.
2. Playwright UI tests with network interception.
3. Safelite PDF fixture tests.

Phase 3 CI:

1. Optional staging n8n tests behind manual approval.
2. Required pacing helper.
3. No live Twilio/Gmail/Square/Drive.

## 7. Pre-PR Verification For Documentation-Only Audit

Before opening the audit PR:

- Confirm only these docs changed:
  - `APP_SYSTEM_AUDIT.md`
  - `RISK_MAP.md`
  - `TESTING_PLAN.md`
  - `RECOMMENDED_TASK_QUEUE.md`
- Run a redacted secret scan on the new docs.
- Confirm no secret values appear in the docs.
- Confirm no app source, env files, workflow exports, or website files changed.
