# Apps

The four Proset internal apps. Sources are intentionally NOT in this repo — they live in their own working directories with their own `.env`. This doc points at where to find them.

## Boss Up OS — `boss.prosetautoglass.com`

- **Purpose:** owner's internal OS / dashboard
- **Stack:** Next.js 16 PWA, Docker
- **Hosting:** Hostinger VPS, port 4000 (containerized)
- **Source location (owner local):** `C:\Users\benkn\projects\boss-up-os\`
- **Critical:** Docker run MUST include `--env-file /opt/boss-up-os/.env.production.local` or env vars vanish and the dashboard renders blank.
- **Diagnostic:** `docker inspect boss-up-os | grep PROSET` to verify env loaded.
- **Not in this repo because:** has its own `.env.production.local`, deployment is via separate `deploy-boss-up-os.js` script (in owner's autobolt working dir), and the app code is its own coherent project.

## Dispatch App — `dispatch.prosetautoglass.com`

- **Purpose:** CSR job-management UI
- **Stack:** Vercel (React/Vite)
- **Source location (owner local):** `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-dispatch\`
- **Auth contract:** webhooks to n8n need `x-proset-job-key` header. 401 from n8n means header missing, not n8n auth issue.
- **n8n workflows powering it:** `Proset - Internal Dispatch & Tech Sync`, `Proset - Dispatch Job Save` (see `automation/n8n/docs/workflow-architecture.md`)

## Tech App

- **Purpose:** field-tech access control + job feed
- **Stack:** Vercel (React/Vite)
- **Source location (owner local):** `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-tech\`
- **Access control:** managed via n8n `Proset - Tech Access List` / `Proset - Tech Access Save` / `Proset - Tech Code Validate` workflows, backed by the `TechAccess` tab in the master spreadsheet.

## Booking App

- **Purpose:** customer self-booking with Square integration
- **Stack:** Vercel + Square SDK
- **Source location (owner local):** `C:\Users\benkn\projects\autobolt\proset-vercel-apps\proset-booking\`
- **Has its own `.env.local` and `.env.production.local`** — Square access token lives there.

## Safelite Invoice Builder

- **Purpose:** PDF generation for Safelite chip-repair / replacement invoices
- **Stack:** Express server + Playwright (HTML→PDF) + Python parser for referral PDFs
- **Hosting:** VPS port 8080
- **Source location (owner local):** `C:\Users\benkn\projects\autobolt\safelite\` (and deployed copy at `/opt/glass-playwright/` on VPS)
- **Auth:** `/form` endpoint is public (no token in URL); other routes require `SAFELITE_FORM_ACCESS_TOKEN` (env-driven; value lives in `/opt/glass-playwright/.env` on the VPS — owner password vault).
- **Capabilities:** referral PDF parsing, mismatch/acknowledgment handling, packet generation, email/logging.
- **Important:** does NOT hardcode chip repair at $79 unless explicitly intended by the invoice workflow — Proset's quote form pricing logic is separate (lives in n8n WF1 Build Contact Context).

## Why these aren't in this repo (yet)

Each app has its own `.env.production.local`, its own deployment pipeline, and a substantial codebase that's coherent on its own. To bring them in safely would require:

1. A dedicated sanitization pass per app (each has hardcoded API keys + tokens scattered across files)
2. A separate `apps/<app-name>/` subtree per app with its own README and `.env.example`
3. Verification that no `.env*` or credential JSON sneaks through
4. CI/CD considerations if these apps deploy independently

The owner can task a future agent with that work as a separate project. This repo's V3.x quote form scope is already a coherent slice.

## Until then — for a future agent who needs to work on these apps

1. Locate the source in the owner's working directories
2. Read the app's own README / AGENTS.md / CLAUDE.md (each has them)
3. Reference `automation/n8n/docs/workflow-architecture.md` here for the n8n workflows the app talks to
4. Reference [`SECURITY_AND_SECRETS.md`](../SECURITY_AND_SECRETS.md) before adding any source from these apps to git history
