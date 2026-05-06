# App Security Remediation Plan

Phase: 2 safety planning only

Date: 2026-05-06

Scope: documentation and read-only planning for Proset Auto Glass internal apps and automations. This plan does not authorize credential rotation, code changes, live sends, production data writes, deployments, Git remote changes, or PR creation.

## 1. Credential Rotation Plan

Do not paste or repeat any secret values during this work. Track only system names, environment variable names, sanitized placeholders, and file paths.

### Affected Systems

Systems identified during the audit:

- Dispatch app
- Tech app
- Booking app
- Boss Up OS
- Safelite invoice builder
- n8n
- Twilio
- Gmail
- Google Drive
- Square
- Vercel
- Google Sheets
- Upstash or Vercel KV

### Likely Credentials To Rotate

| System | Likely items to rotate | Current evidence to review |
| --- | --- | --- |
| Dispatch app | Session secret, booking proxy key, booking link secret, job feed key, tech access key, resource proxy key, Twilio Account SID/Auth Token if embedded or shared. | `proset-dispatch/api/_auth.js`, `api/booking-action.js`, `api/booking-link.js`, `api/booking-list.js`, `api/jobs.js`, `api/login.js`, `api/resources.js`, `api/twilio-send.js`. |
| Tech app | Session secret, job feed key, tech access key, resource proxy key, Twilio Account SID/Auth Token if embedded or shared. | `proset-tech/api/_auth.js`, `api/jobs.js`, `api/login.js`, `api/resources.js`, `api/twilio-send.js`, `api/upload-photo.js`. |
| Booking app | Booking link secret, booking proxy key, owner preview key, short-link store token if configured. | `proset-booking/api/_booking-token.js`, `api/_short-link-store.js`. |
| Boss Up OS | Internal job/API key, n8n base/feed URL credentials, Google Maps API key if exposed or over-broad. | `boss-up-os/app/api/proset/**`, `/opt/boss-up-os/.env.production.local`. |
| Safelite invoice builder | Safelite access token, admin token, n8n shared secret, Drive OAuth client/refresh token, Gmail app password, Drive folder credentials. | `autobolt/safelite/safelite-routes.js`, `deploy-drive-oauth.js`, `setup-drive-oauth.js`, VPS env. |
| n8n | n8n API key, workflow shared headers, webhook secrets, credential bindings if exposed, long-lived OAuth credentials if contaminated. | `automation/n8n/**`, n8n UI credentials, VPS n8n config. |
| Twilio | Auth token/API key and any webhook/auth credentials used by direct app routes or n8n. | Twilio console, Dispatch/Tech env migration. |
| Gmail | OAuth credential or app password used by n8n/Safelite. | n8n credentials, Safelite env. |
| Google Drive | OAuth client secret and refresh token used by Safelite and upload workflows. | Safelite env, n8n Drive/Sheets credentials. |
| Square | Access token and location/config values if active. | Booking/n8n/Square console. |
| Upstash or Vercel KV | REST URL/token if used for booking short links. | Booking env and Vercel project settings. |

### Safest Rotation Order

1. Inventory current credential names and consumers without printing values.
2. Add or confirm environment variable placeholders in `.env.example` documents.
3. Add disabled-by-default safety gates before rotating live-send providers.
4. Rotate non-send internal app secrets first:
   - session secrets
   - booking link/proxy keys
   - resource/job/tech access shared keys
5. Rotate storage credentials:
   - Upstash or Vercel KV tokens
   - Google Maps key if needed
6. Rotate Drive/Gmail credentials:
   - Drive OAuth refresh tokens
   - Gmail OAuth/app-password credentials
7. Rotate Twilio credentials after SMS safety gates are installed and verified in disabled/sandbox mode.
8. Rotate n8n API key and workflow shared secrets after all scripts and apps have env-based configuration.
9. Rotate Square credentials last, unless Square exposure is confirmed, because payment workflows require extra owner verification.
10. Update production/staging/local env stores in a controlled window.
11. Verify each app in read-only or sandbox mode before enabling any live mode.

### What Could Break During Rotation

| System | Possible breakage |
| --- | --- |
| Dispatch app | Login sessions invalidated, job feed 401s, booking actions fail, Twilio send route fails, tech/resource saves fail. |
| Tech app | Tech code login fails, job feed returns empty/401, photo uploads fail, ETA/care/review SMS fails. |
| Booking app | Booking links fail validation, short links fail to resolve, owner preview access fails, booking requests fail. |
| Boss Up OS | Dashboard API routes return 401/500, route/tax/vendor data fails, Google Maps estimates fail, app may render blank if env is missing. |
| Safelite invoice builder | Form access blocked, PDF generation route unauthorized, Drive upload fails, Gmail send fails, n8n callbacks fail. |
| n8n | Patch/verifier scripts fail, apps receive 401 from webhooks, workflow credentials need rebinding. |
| Twilio | All SMS sends fail until new credentials are deployed everywhere. |
| Gmail | Quote/CSR/Safelite emails fail until OAuth/app password is updated. |
| Google Drive | Uploads/folder creation fail. |
| Square | Payment/booking invoice actions fail or point at wrong environment. |

## 2. Environment Variable Migration Plan

Every hardcoded credential-like value should move to an environment variable. Use placeholders only in `.env.example`.

### Proposed Variable Names

#### Shared

```text
APP_ENV=local
PROSET_N8N_BASE_URL=https://n8n.example.invalid
PROSET_JOB_KEY=YOUR_PROSET_JOB_KEY
PROSET_RESOURCE_PROXY_KEY=YOUR_PROSET_RESOURCE_PROXY_KEY
PROSET_TECH_ACCESS_KEY=YOUR_PROSET_TECH_ACCESS_KEY
```

#### Dispatch App

```text
DISPATCH_SESSION_SECRET=YOUR_DISPATCH_SESSION_SECRET
DISPATCH_BOOKING_PROXY_KEY=YOUR_DISPATCH_BOOKING_PROXY_KEY
DISPATCH_BOOKING_LINK_SECRET=YOUR_DISPATCH_BOOKING_LINK_SECRET
DISPATCH_JOB_FEED_KEY=YOUR_DISPATCH_JOB_FEED_KEY
DISPATCH_RESOURCE_PROXY_KEY=YOUR_DISPATCH_RESOURCE_PROXY_KEY
DISPATCH_TECH_ACCESS_KEY=YOUR_DISPATCH_TECH_ACCESS_KEY
TWILIO_ACCOUNT_SID=YOUR_TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN=YOUR_TWILIO_AUTH_TOKEN
TWILIO_FROM_NUMBER=YOUR_TWILIO_FROM_NUMBER
```

#### Tech App

```text
TECH_SESSION_SECRET=YOUR_TECH_SESSION_SECRET
TECH_JOB_FEED_KEY=YOUR_TECH_JOB_FEED_KEY
TECH_RESOURCE_PROXY_KEY=YOUR_TECH_RESOURCE_PROXY_KEY
TECH_ACCESS_KEY=YOUR_TECH_ACCESS_KEY
TWILIO_ACCOUNT_SID=YOUR_TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN=YOUR_TWILIO_AUTH_TOKEN
TWILIO_FROM_NUMBER=YOUR_TWILIO_FROM_NUMBER
```

#### Booking App

```text
BOOKING_LINK_SECRET=YOUR_BOOKING_LINK_SECRET
BOOKING_PROXY_KEY=YOUR_BOOKING_PROXY_KEY
BOOKING_OWNER_PREVIEW_KEY=YOUR_BOOKING_OWNER_PREVIEW_KEY
BOOKING_PUBLIC_URL=https://booking.example.invalid
BOOKING_SHORTLINK_API_BASE_URL=https://booking.example.invalid
BOOKING_SHORTLINK_REST_URL=YOUR_SHORTLINK_STORE_URL
BOOKING_SHORTLINK_REST_TOKEN=YOUR_SHORTLINK_STORE_TOKEN
KV_REST_API_URL=YOUR_KV_REST_API_URL
KV_REST_API_TOKEN=YOUR_KV_REST_API_TOKEN
UPSTASH_REDIS_REST_URL=YOUR_UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN=YOUR_UPSTASH_REDIS_REST_TOKEN
```

#### Boss Up OS

```text
BOSS_UP_SESSION_SECRET=YOUR_BOSS_UP_SESSION_SECRET
BOSS_UP_INTERNAL_API_KEY=YOUR_BOSS_UP_INTERNAL_API_KEY
PROSET_JOB_FEED_URL=https://n8n.example.invalid/webhook/proset/tech-job-feed
PROSET_JOB_KEY=YOUR_PROSET_JOB_KEY
PROSET_N8N_BASE=https://n8n.example.invalid
GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
```

#### Safelite Invoice Builder

```text
SAFELITE_ACCESS_TOKEN=YOUR_SAFELITE_ACCESS_TOKEN
SAFELITE_ADMIN_TOKEN=YOUR_SAFELITE_ADMIN_TOKEN
SAFELITE_N8N_SECRET=YOUR_SAFELITE_N8N_SECRET
SAFELITE_DRIVE_CLIENT_ID=YOUR_SAFELITE_DRIVE_CLIENT_ID
SAFELITE_DRIVE_CLIENT_SECRET=YOUR_SAFELITE_DRIVE_CLIENT_SECRET
SAFELITE_DRIVE_REFRESH_TOKEN=YOUR_SAFELITE_DRIVE_REFRESH_TOKEN
SAFELITE_DRIVE_FOLDER_ID=YOUR_SAFELITE_DRIVE_FOLDER_ID
SAFELITE_DRIVE_ROOT_FOLDER_NAME=YOUR_SAFELITE_DRIVE_ROOT_FOLDER_NAME
SAFELITE_DRIVE_OAUTH_CLIENT_ID=YOUR_SAFELITE_DRIVE_OAUTH_CLIENT_ID
SAFELITE_DRIVE_OAUTH_CLIENT_SECRET=YOUR_SAFELITE_DRIVE_OAUTH_CLIENT_SECRET
SAFELITE_DRIVE_REDIRECT_URI=YOUR_SAFELITE_DRIVE_REDIRECT_URI
SAFELITE_DRIVE_LOGIN_HINT=YOUR_SAFELITE_DRIVE_LOGIN_HINT
SAFELITE_GMAIL_APP_PASS=YOUR_SAFELITE_GMAIL_APP_PASS
```

#### n8n, Gmail, Drive, Square

```text
N8N_BASE_URL=https://n8n.example.invalid
N8N_API_KEY=YOUR_N8N_API_KEY
N8N_LIVE_WF1_ID=YOUR_LIVE_WF1_ID
N8N_STAGING_CLONE_ID=YOUR_STAGING_CLONE_ID
N8N_VIN_DECODE_ID=YOUR_VIN_DECODE_ID
N8N_SHEETS_CRED_ID=YOUR_N8N_SHEETS_CRED_ID
N8N_GMAIL_CRED_ID=YOUR_N8N_GMAIL_CRED_ID
N8N_TWILIO_CRED_ID=YOUR_N8N_TWILIO_CRED_ID
SHEETS_DOC_ID=YOUR_SHEETS_DOC_ID
SQUARE_ACCESS_TOKEN=YOUR_SQUARE_ACCESS_TOKEN
SQUARE_LOCATION_ID=YOUR_SQUARE_LOCATION_ID
SQUARE_ENVIRONMENT=sandbox
```

### Environment Separation

#### Local

- Defaults must be disabled or sandbox.
- `.env.local` stays untracked.
- Local values may point to mock URLs.
- Live-send mode must be disabled.
- Drive uploads should use no-op or sandbox folder.
- Square must use sandbox only.

#### Staging

- Uses staging n8n endpoints and staging/sandbox provider credentials.
- Requires `test_mode: true` for automated test payloads.
- Test phone/email allowlists must be active.
- Staging should never write to production payment systems.

#### Production

- Uses production env stores only.
- Live-send modes require explicit production confirmation variables.
- Rotation must happen in a controlled maintenance window.
- Production env changes must be recorded with date, system, and variable names only.

## 3. Live-Send Safety Gate Plan

### Common Gate Variables

```text
TEST_MODE_REQUIRED=true
SMS_SEND_MODE=disabled
EMAIL_SEND_MODE=disabled
DRIVE_UPLOAD_MODE=disabled
SQUARE_MODE=sandbox
N8N_WRITE_MODE=disabled
LIVE_SEND_CONFIRMATION=not-approved
TEST_PHONE_ALLOWLIST=5555550100
TEST_EMAIL_ALLOWLIST=qa@example.invalid
OWNER_UAT_ALLOWLIST=
```

### Twilio SMS

Recommended controls:

- Require `test_mode: true` for any automated or staging test.
- Allow test sends only to `TEST_PHONE_ALLOWLIST`.
- Add a server-side denylist for known test/owner numbers unless owner-UAT mode is enabled.
- Add `SMS_SEND_MODE=disabled|sandbox|live`.
- `disabled`: return a dry-run response and do not call Twilio.
- `sandbox`: send only to allowlisted internal test numbers or log a dry-run event.
- `live`: require `APP_ENV=production`, `SMS_SEND_MODE=live`, and `LIVE_SEND_CONFIRMATION=owner-approved`.
- Never allow the browser/client to force live mode.
- Logs may include provider name, route name, message type, job ID, last 4 digits of recipient, and dry-run/live flag.
- Logs must not include Twilio tokens, full phone numbers, Authorization headers, or full message bodies containing PII.

### Gmail/Email

Recommended controls:

- Add `EMAIL_SEND_MODE=disabled|sandbox|live`.
- Require `test_mode: true` for staging tests.
- In sandbox, rewrite recipients to `TEST_EMAIL_ALLOWLIST`.
- In disabled mode, write a sanitized dry-run event only.
- In live mode, require production env and explicit owner approval flag.
- Logs may include template name, intended recipient domain, dry-run/live flag, and workflow ID.
- Logs must not include Gmail OAuth tokens, app passwords, raw MIME bodies, full customer email addresses, or attachments with real data.

### Square

Recommended controls:

- Add `SQUARE_MODE=sandbox|production`.
- Local and staging must default to `sandbox`.
- Add `SQUARE_WRITE_MODE=disabled|sandbox|live`.
- Test requests must include `test_mode: true`.
- Live invoice/payment creation requires owner approval and production confirmation.
- Use idempotency keys and record only sanitized references.
- Logs may include action type, sandbox/live flag, amount bucket, and Square object ID after creation.
- Logs must not include access tokens, card/payment data, full customer contact data, or raw Square API responses.

### Google Drive Uploads

Recommended controls:

- Add `DRIVE_UPLOAD_MODE=disabled|sandbox|live`.
- Disabled mode stores no file and returns dry-run metadata.
- Sandbox mode writes only to a dedicated test folder.
- Live mode requires production env and owner approval.
- Use synthetic files for tests.
- Logs may include job ID, file type, sandbox/live flag, folder alias, and Drive file ID.
- Logs must not include OAuth tokens, refresh tokens, raw file contents, customer images, or unrestricted folder URLs in public docs.

### n8n-Triggered Workflows

Recommended controls:

- Add `N8N_WRITE_MODE=disabled|staging|production` for scripts and app-side write proxies.
- Automated tests must target staging clone only unless owner approves production.
- n8n patch scripts should require explicit `--target`.
- All write scripts should support `--dry-run` or an equivalent preview mode.
- Live workflow mutation requires backup, diff output, owner approval, and post-change verification.
- Logs may include workflow name, symbolic ID, route, dry-run/live flag, and sanitized status.
- Logs must not include API keys, credential IDs if considered sensitive, webhook secrets, execution payloads with PII, or OAuth data.

## 4. Git And Source-Control Plan

The sibling source folders should be brought under Git only after a sanitization pass.

### Candidate Source Folders

- `C:\Users\benkn\projects\boss-up-os`
- `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-dispatch`
- `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-tech`
- `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-booking`
- `C:\Users\benkn\projects\autobolt\safelite`

### Backup Steps

1. Create a timestamped local archive outside Git before sanitization.
2. Record archive path in a private local note, not in the repo.
3. Do not include `.env`, `.vercel`, `node_modules`, logs, screenshots with PII, generated PDFs, or customer exports in the archive destined for Git.
4. Preserve a copy of current production env variable names in a private owner vault note, not in source control.

### Secret Scan Before First Commit

Run a redacted scan before any first commit:

- Generic credential keywords.
- Long token-like strings.
- Twilio SID shape.
- JWT shape.
- Private key blocks.
- OAuth refresh/access token names.
- `.env` and credential filenames.

The scan output should include file path, line number, and category only. It must never print matched values.

### `.gitignore` Recommendations

Every app repo should ignore:

```text
.env
.env.*
!.env.example
node_modules/
dist/
build/
.next/
.vercel/
coverage/
playwright-report/
test-results/
*.log
*.zip
*.bak
*.backup
credentials/
secrets/
tokens/
oauth/
*.pem
*.key
*.crt
*.p12
*.pfx
google-service-account*.json
*-credentials*.json
*-token*.json
customer-data/
lead-exports/
database-dumps/
*.pdf
screenshots-private/
```

Use exceptions only for sanitized examples:

```text
!.env.example
!*.example.json
```

### Rollback Strategy

- Keep the original unsanitized local folder untouched until the sanitized repo builds.
- Use branches for each app import.
- First commit should be "sanitized baseline" only.
- Second commit can add docs and `.env.example`.
- Third commit can add tests or safety gates.
- Do not rewrite or delete the original folder until owner confirms the sanitized repo works.
- If a secret is committed, stop, rotate the credential, rewrite history before any push, and re-run the scanner.

## 5. Codex-Safe Task List

### Safe For Codex Now

- Write documentation and read-only plans.
- Create sanitized `.env.example` drafts with placeholders only.
- Create redacted secret-scan scripts that do not print values.
- Inventory file paths, package manifests, route names, and env var names.
- Draft Git import checklists.
- Draft test plans and mocked test matrices.
- Review docs for contradictions.

### Safe After Owner Approval

- Commit this new documentation file locally.
- Add `.env.example` files to app folders.
- Add redacted secret-scan tooling.
- Add non-live build/lint scripts.
- Add mocked unit tests.
- Add disabled-by-default live-send gates.
- Add Safelite package manifest.
- Bring sanitized app source into Git.

### Requires Manual Owner Action

- Rotate Twilio credentials.
- Rotate Gmail OAuth or app-password credentials.
- Rotate Google Drive OAuth credentials.
- Rotate Square credentials.
- Rotate n8n API key or workflow shared secrets.
- Update Vercel project environment variables.
- Update VPS production env files.
- Approve any real-phone owner UAT.
- Approve any production deployment.

### Should Not Be Automated

- Opening production provider consoles and rotating credentials without owner present.
- Sending live customer SMS or emails.
- Creating live Square invoices/payments.
- Editing production Sheets records.
- Running cleanup archive mode without owner approval.
- Deploying to production.
- Force-pushing or rewriting Git history without an explicit incident response decision.
- Exposing raw secrets in chat, logs, docs, commits, or PR descriptions.

## 6. Execution Order

Start with the lowest-risk read-only tasks.

1. Confirm current branch and Git status.
2. Review the existing audit docs.
3. Create per-app credential inventory using names only.
4. Create per-app `.env.example` drafts with placeholders only.
5. Add or draft a redacted secret scanner.
6. Run the redacted scanner in report-only mode.
7. Review scanner output and classify findings by system.
8. Draft owner rotation checklist with no values.
9. Add disabled-by-default safety gate design for SMS/email/Drive/Square/n8n writes.
10. Get owner approval for code-level safety gate implementation.
11. Implement safety gates in local code only, with tests and no live sends.
12. Add mocked tests proving disabled/sandbox modes do not call providers.
13. Get owner approval for credential rotation window.
14. Rotate non-send internal app secrets first.
15. Rotate storage and map credentials.
16. Rotate Drive/Gmail credentials.
17. Rotate Twilio credentials after SMS gates are verified.
18. Rotate n8n API key and shared workflow secrets.
19. Rotate Square credentials after sandbox/live mode is verified.
20. Verify each app in disabled or sandbox mode.
21. Owner performs any required real-phone or provider-console checks manually.
22. Only after all above steps, consider production deploys with explicit owner approval.

## Non-Negotiable Guardrails

- Do not modify app code during this planning phase.
- Do not rotate credentials during this planning phase.
- Do not run live sends.
- Do not touch production data.
- Do not deploy.
- Do not add a Git remote.
- Do not open a PR.
- Do not expose secrets.
- Documentation only.
