# Proset n8n Workflow Architecture

This document describes the n8n workflow stack that powers Proset Auto Glass automation. Workflow IDs and credential IDs are placeholders here — the real IDs live in the running n8n instance and the owner's notes.

## n8n instance

- Host: `https://n8n.srv1325345.hstgr.cloud` (Hostinger VPS)
- Version: 2.9.4 (as of 2026-05)
- SSL: handled by nginx (not Traefik)
- Encryption key: stored in `/var/lib/docker/volumes/n8n_data/_data/config` on the VPS
- Public REST API: enabled. Auth via `X-N8N-API-KEY` JWT.

## Quote / lead workflows

| Symbolic ref | Name | Webhook | Status |
|---|---|---|---|
| `<LIVE_WF1>` | Live WF1 — Lead Intake (production) | `POST /webhook/proset/lead` | Active |
| `<STAGING_CLONE>` | Proset - Lead Intake v3 STAGING | `POST /webhook/proset/lead-v3-staging` | Active (V3.0–V3.8b dev path) |
| `<WF2>` | PricingResponse | `POST /webhook/send-quote-submit` | Active |
| `<WF3>` | Outcome Buttons (CSR email actions) | (CSR-side) | Active |
| `<WF4>` | VIN Quick Quote | `POST /webhook/proset/vin-quick-quote` | Active |
| `<VIN_DECODE>` | Proset - VIN Decode Proxy (NHTSA) | `POST /webhook/proset/vin-decode` | Active |
| `<SMS_AI>` | SMS Action (AI) | (n8n trigger) | Active |

## Internal app workflows

| Name | Webhook |
|---|---|
| Proset - Internal Dispatch & Tech Sync | `POST /webhook/proset/internal-job-sync` |
| Proset - Dispatch Job Save | `POST /webhook/proset/dispatch-job-save` |
| Proset - Tech Job Feed | `GET /webhook/proset/tech-job-feed` |
| Proset - Tech Access List | `GET /webhook/proset/tech-access` |
| Proset - Tech Code Validate | `POST /webhook/proset/tech-validate` |
| Proset - Tech Access Save | `POST /webhook/proset/tech-access` |

## Staging clone (`<STAGING_CLONE>`) topology

The staging clone is a structural copy of the live WF1 with three insertions:

1. **`Schema Detect`** (Code node) — at the top of the chain. Reads the inbound payload, sets `schema_version` (`v3` if `client_request_id` is present, else `v2`) and `is_fleet`.
2. **`Schema Router`** (Switch v3.2) — routes by `schema_version` + `is_fleet`:
   - Output 0 (`v3_fleet`) → Fleet handler chain (Sheets append + Gmail notify + Respond)
   - Output 1 (`v3_consumer`) → V3.8 fix: `Respond v3 (received)` (pass-through) → `Flatten v3 → WF1 contract` → original WF1 chain
   - Output 2 (`v2_default`) → `Respond v2 (received)` (pass-through) → original WF1 chain (no flatten)
3. **`Flatten v3 → WF1 contract`** (Code node, V3.3 Task 4) — translates V3 nested payload (`vehicle.year`, `contact.phone`, `damage.glass_area`, etc.) into the flat top-level keys WF1 expects (`vehicle_year`, `phone`, `glass_position`, etc.). Maps `insurance.policyholder_name → customer_name` for insurance leads (V3.6 patch).

V3.8 changed the Respond pattern from terminal-parallel to pass-through-first so the webhook closes its connection within ~1s regardless of how long the WF1 chain takes downstream.

V3.8b added telephony guards (`Gate Ack SMS` and `Gate Chip Repair SMS`) that bail when `test_mode === true` OR phone last-10 is the synthetic test number. This prevents test submissions from filling the n8n executor queue with hung Twilio retries.

## WF2 architecture (quote delivery)

```
POST send-quote-submit
  → Normalize → Lookup Lead Row (Sheets) → Build Quote Context (FL 7% tax)
  → Phone? → ElevenLabs Outbound Call
  → Text?  → Twilio SMS
  → Customer Quote Email → CSR Copy
  → Set Quote Sent → Upsert Quotes → Update Lead Row → Respond Success
```

## Live WF1 chip-repair pricing (V3.5)

Inside `Build Contact Context` (Code node), chip-repair pricing math:

```js
// V3.5 chip pricing: $79 first chip + $15 each additional. Cap at 3.
let chipCountRaw = lead.chip_count;
if (chipCountRaw === undefined || chipCountRaw === null || chipCountRaw === '') {
  try { chipCountRaw = $('Flatten v3 → WF1 contract').first().json.chip_count; } catch (e) { chipCountRaw = ''; }
}
let chipCountNum = parseInt((chipCountRaw || '').toString(), 10);
if (!chipCountNum || isNaN(chipCountNum) || chipCountNum < 1) chipCountNum = 1;
if (chipCountNum > 3) chipCountNum = 3;
beforeNum = 79 + ((chipCountNum - 1) * 15);
taxNum = round2(beforeNum * 0.07);
afterNum = round2(beforeNum + taxNum);
```

Backwards-compatible: a lead with no `chip_count` (e.g. an old-form direct submission) defaults to 1 chip = $79 — identical to the pre-V3.5 hardcoded behavior.

## Sanitized topology snapshot

`./exports-sanitized/staging-clone-topology.json` contains a structural snapshot of the staging clone (node names, types, connections) with all credential IDs and parameter values stripped.

## Sheets integration

| Spreadsheet | Symbolic ref | Sheet/tab |
|---|---|---|
| Master leads / quote spreadsheet | `<SHEETS_DOC_ID>` (env var `SHEETS_DOC_ID`) | `proset master leads` (gid 485856642) |
| | | `Quotes` (gid 33787888) |
| | | `Bookings` (gid 1914152068) |
| | | `Jobs` (gid 44442698) |
| | | `TechAccess` (gid 873949433) |
| | | `Safelite Queue` |
| | | `Safelite Log` |
| | | `Fleet Leads` (planned — not yet created; fleet append silently no-ops via `continueOnFail`) |

OAuth tokens for Sheets are managed inside n8n credentials (referenced by symbolic credential IDs — see `.env.example`).

## Gmail integration

CSR notification emails (chip repair, insurance approval, dedupe blocked, manual SMS fallback, etc.) all use a single n8n Gmail OAuth2 credential. Customer Quote Email also flows through this credential. Token managed inside n8n.

## Twilio integration

| Number | Purpose |
|---|---|
| `+18446814195` | Toll-free AI front-desk (ElevenLabs agent) |
| `+18105436793` | Local Michigan backup number |
| `<PROSET_PUBLIC_PHONE>` (`+14076532775`) | Customer-facing business line, referenced inside SMS templates |

The wrong number `4072526450` was previously hardcoded inside `Build Contact Context` as `proset_phone_safe`; corrected to `4076532775` in V3.4 (see `automation/n8n/patch-scripts/patch-wf1-proset-phone-number.js`).

## ElevenLabs integration

AI front-desk agent on the toll-free number above. Used for outbound calls when customer prefers phone contact. Telephony guard (V3.8b) ensures test-mode submissions don't trigger a real outbound call.

## Patch / verify script index

See `../patch-scripts/`. Each script is idempotent (re-running detects current state and no-ops if already applied) and saves a backup to a `*-backup-pre-*.json` file before any PUT.

| Script | Purpose | Lifecycle |
|---|---|---|
| `qf3-n8n-setup.js` | Provisions VIN-decode proxy + staging clone | V3.3 Task 4 baseline |
| `qf3-n8n-add-flatten-node.js` | Inserts Flatten v3 → WF1 contract node | V3.3 Task 4 |
| `patch-wf1-proset-phone-number.js` | Corrects `proset_phone_safe` literal | V3.4 |
| `patch-chip-pricing-v35.js` | Replaces hardcoded `$79` with chip_count-aware math | V3.5 |
| `patch-flatten-v36-insurance-name.js` | Maps `policyholder_name → customer_name` for insurance | V3.6 |
| `patch-staging-respond-passthrough-v38.js` | Webhook respond pass-through (fixes Transmitting hang) | V3.8 |
| `patch-staging-test-mode-telephony-guard-v38b.js` | Bypasses live Twilio for test_mode submissions | V3.8b |
| `v38-emergency-n8n-restore.js` | SSH to VPS + diagnose + restart n8n container | Emergency only |
| `verify-wf1-phone-fix.js` | Asserts `proset_phone_safe='4076532775'` in execution data | V3.4 verifier |
| `verify-chip-pricing-v35.js` | Asserts chip pricing math 1=$79, 2=$94, 3=$109 | V3.5 verifier |
| `qf3-test-flatten-staging.js` | Asserts Flatten outputs flat WF1-shape fields | V3.3 verifier |

All scripts read connection details from environment (`.env`) — see `.env.example` at repo root.
