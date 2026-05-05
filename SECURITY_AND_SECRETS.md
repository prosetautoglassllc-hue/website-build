# Security and Secrets

This is a private repository, but treat it as if it were public. **Never commit a credential.**

---

## What is excluded from this repo

The `.gitignore` blocks the following classes of files:

- `.env`, `.env.local`, `.env.production`, anything matching `.env.*` (except `.env.example`)
- `*.pem`, `*.key`, `*.crt`, `*.p12`, `*.pfx`
- `credentials/`, `secrets/`, `tokens/`, `oauth/`
- Google service account JSONs (`google-service-account*.json`)
- Twilio / Square / n8n / Stripe credential JSONs (any `*-credentials*.json` not ending in `.example.json`)
- WordPress `wp-config.php`
- Hostinger / SiteGround / GoDaddy session files
- n8n raw workflow exports (`wf1-original.json`, `wf1-staging-overlay.json`, any `*-backup-pre-*.json`) — these often have credential IDs baked in
- Database dumps, customer-data exports, lead exports
- Cleanup logs and UAT result JSONs that may contain real lead phone/email data
- Browser cookies, session files, screenshots that may include real customer info

---

## What's safe in this repo

- Symbolic credential / workflow IDs (`<LIVE_WF1>`, `<STAGING_CLONE>`, `<NODE_ID:Build_Contact_Context>`)
- Public business contact info (phone, email)
- Public test phone numbers (`5555550100`, the prior wrong-number `4072526450`, the owner number `4076532775` — all already documented across owner UAT correspondence)
- Sanitized topology snapshots (`automation/n8n/exports-sanitized/`)
- Architecture documentation
- Source code that reads credentials from `.env` (never inlines them)
- VPS hostname/IP `148.230.86.178` — already public-facing
- n8n public URL `n8n.srv1325345.hstgr.cloud`

---

## What needs to be manually recreated when standing up a fresh local environment

After cloning this repo on a new machine, the following must be set up manually:

1. **Copy `.env.example` to `.env`** and fill in real values:
   - `N8N_API_KEY` — get from n8n UI → Settings → API
   - `VPS_SSH_PASSWORD` — from owner password vault
   - `TWILIO_ACCOUNT_SID` + `TWILIO_AUTH_TOKEN` — from Twilio console
   - `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID` — from ElevenLabs console
   - `SQUARE_ACCESS_TOKEN`, `SQUARE_LOCATION_ID` — from Square dashboard
   - `BOSS_UP_INTERNAL_API_KEY` — from Boss Up OS env
   - `SAFELITE_FORM_ACCESS_TOKEN` — from VPS `/opt/glass-playwright/.env`
2. **`npm install`** in any subfolder that has a `package.json`. The `node_modules/` directory is ignored.
3. **WordPress / LocalWP** is not in this repo. Stand up a fresh LocalWP site, then:
   - Install Elementor + the theme used in production
   - Run the `runner/proset-runner.php` script via wp-cli to build the `/quote-request-2/` page (generates the Elementor JSON)
   - Set `_elementor_version=3.21.0` (this is critical — page renders blank otherwise)
4. **n8n credentials** are stored inside n8n itself (encrypted with the encryption key in `/var/lib/docker/volumes/n8n_data/_data/config`). They are not exported. After n8n is fresh, recreate them by hand: Gmail OAuth2, Google Sheets OAuth2 (×2 — `account 2` and one alternate), Twilio API, ElevenLabs HTTP credential.

---

## How to add a new system / file safely

1. **Before adding any new file**, run a content scan for typical secret patterns:
   ```bash
   grep -nE '(password|secret|token|api[_-]?key|client[_-]?secret|private[_-]?key|Bearer|Authorization|BEGIN PRIVATE KEY|refresh[_-]?token|access[_-]?token)' <new-file>
   ```
2. **If the file references a credential**, route it through `process.env.<NAME>` and add the placeholder to `.env.example`.
3. **If the file is a sample/template that needs to show structure**, save it as `<name>.example.json` or `<name>.example.md` with `YOUR_*` placeholders. The `.gitignore` allows `*.example.json` through.
4. **If the file is an n8n workflow export**, sanitize it before commit:
   - Strip `credentials.<credName>.id` and `credentials.<credName>.name` (replace with `<CRED_ID>` / `<CRED_NAME>`)
   - Strip any literal API keys, OAuth tokens, or webhookIds you don't want public
   - Or skip the export entirely and just use the symbolic topology in `automation/n8n/exports-sanitized/staging-clone-topology.json` as a model.

---

## Pre-push secret scan

Before any `git push`, run a structural scan from the repo root. The script `scripts/secret-scan.sh` (TODO — owner can add) wraps the patterns below; until then, run inline:

```bash
# Generic structural scan — flags any line that looks like an embedded credential
grep -rnE '(password|passwd|api[_-]?key|client[_-]?secret|access[_-]?token|refresh[_-]?token|private[_-]?key|BEGIN [A-Z ]+PRIVATE KEY|Bearer\s+[A-Za-z0-9+/=._-]{30,})' . \
  --include='*.js' --include='*.json' --include='*.md' --include='*.php' --include='*.sh' --include='*.env*' 2>/dev/null \
  | grep -vE '\.example\.|node_modules|\.gitignore'

# JWT shape — any 3-segment dot-separated base64url string is suspicious
grep -rnE '\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b' . \
  --include='*.js' --include='*.json' --include='*.md' --include='*.php' --include='*.sh' --include='*.env*' 2>/dev/null \
  | grep -vE 'node_modules|\.gitignore'

# Twilio Account SID shape (AC + 32 hex)
grep -rnE '\bAC[0-9a-f]{32}\b' . --include='*.js' --include='*.json' --include='*.md' --include='*.env*' 2>/dev/null | grep -v node_modules

# ElevenLabs API key shape (sk_ + 40+ alphanumeric)
grep -rnE '\bsk_[A-Za-z0-9]{40,}\b' . --include='*.js' --include='*.json' --include='*.md' --include='*.env*' 2>/dev/null | grep -v node_modules

# Generic 32+ hex run not in node_modules — common token shape
grep -rnE '\b[0-9a-f]{32,}\b' . --include='*.js' --include='*.json' --include='*.md' --include='*.env*' 2>/dev/null | grep -v node_modules | head -20
```

All scans must return zero hits (or only known-safe hits like file-content hashes) before pushing.

The owner's local "known-bad-strings" wordlist (the literal historical credentials that have appeared in past leaks) is intentionally NOT in this repo — paste it into the scan command from a local note when running pre-push verification, never commit it.

If you find a hit:
1. Sanitize the file (replace the literal with `process.env.<NAME>` or `<PLACEHOLDER>`)
2. Re-run the scan
3. If a secret was already committed in a prior commit, it's history is contaminated — rotate the credential immediately.

---

## GitHub-side hygiene

- The repo MUST be private.
- Enable **GitHub Secret Scanning** under repo Settings → Code security and analysis → Secret scanning → Enable.
- Enable **Push Protection** (blocks pushes that contain detected secrets).
- Do NOT add CI/CD that exposes secrets in logs without redaction.
- Use environment-protected secrets if you add GitHub Actions later.

---

## No real customer data policy

This repo MUST NOT contain:

- Real customer phone numbers (other than the owner's public 407-653-2775 and the synthetic test 5555550100)
- Real customer email addresses
- Real customer street addresses, ZIP codes that identify a specific lead, VIN numbers from real submissions
- Raw exports of the master leads spreadsheet
- Production logs that include lead data
- n8n execution dumps with `runData` (those embed customer payloads)

The cleanup log `cleanup-qf3-test-records.log` explicitly contains test-phone records — that's why `.gitignore` blocks `*-cleanup.log`.

If you need to reference a specific lead in documentation, use `<CLIENT_REQUEST_ID>` or a hash, never the raw phone/email.

---

## What to do if a secret leaks

1. **Revoke the secret immediately:**
   - n8n API key → n8n UI → Settings → API → revoke + create new
   - Twilio token → Twilio console → API keys → rotate
   - ElevenLabs key → ElevenLabs dashboard → rotate
   - Google OAuth → revoke from Google Cloud console
   - SSH password → change on VPS (`passwd` as root)
2. Update `.env` everywhere it's used.
3. If the secret was committed: even after rotation, **rewrite the affected git history** (`git filter-repo` or BFG Repo-Cleaner) and force-push to GitHub. Notify any clones.
4. Add a CHANGELOG note explaining the rotation date so other agents know.

---

## Audit trail

Every patch script in `automation/n8n/patch-scripts/` saves a backup file before any PUT, with a timestamped filename like `wf1-backup-pre-v34-{ts}.json` or `staging-backup-pre-v38b-{ts}.json`. These backup files **do** contain credential IDs and are explicitly excluded by `.gitignore` — they live in the operator's local working directory only.
