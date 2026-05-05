# Agent Handoff — Proset Auto Glass Systems

This is the most important document in the repository. If you're a new agent or developer continuing this work, read it end to end before touching anything.

---

## 1. Business identity

**Proset Auto Glass** is a mobile auto-glass company based around Sanford, Florida, serving Central Florida.

- **Services:** windshield replacement, side/door glass replacement, rear/back glass replacement, windshield chip repair, ADAS recalibration coordination
- **Public phone:** **407-653-2775**
- **Website:** prosetautoglass.com
- **Operational service area:** ~60 mile radius from Sanford, FL — includes Daytona, The Villages, Kissimmee, Orlando, Apopka, and surrounding Central Florida areas

### Branding
Always write the brand as **Proset Auto Glass** — capital P, rest lowercase in "Proset". Avoid overusing the owner's name as the face of the company in public copy. The owner wants the brand to feel professional, scalable, and not owner-dependent.

### Tone
Customer-facing copy should be **professional, friendly, fast, transparent, mobile-friendly, customer-first**. Never pushy. Plain language. Make insurance / payment / scheduling steps easy to understand.

### Long-term goal
Build Proset into a highly trusted, automated, mobile auto-glass operation with strong local SEO, efficient quoting, smooth insurance handling, and systems that scale beyond the owner doing everything manually.

---

## 2. Current website / hosting setup

| Layer | Provider |
|---|---|
| Domain | GoDaddy |
| Web hosting | SiteGround (legacy WordPress) |
| VPS (n8n + apps) | Hostinger — `148.230.86.178` |
| WordPress local dev | LocalWP (`http://prosetautoglass.local/`) |

The owner plans to eventually consolidate more onto Hostinger but decided to keep the current setup for now and focus on the website + quote form build.

---

## 3. n8n setup

n8n runs on the Hostinger VPS in Docker.

- **Public URL:** `https://n8n.srv1325345.hstgr.cloud`
- **Version:** 2.9.4 (as of 2026-05)
- **SSL:** nginx (Traefik is running but unbound)
- **API auth:** `X-N8N-API-KEY` JWT — non-expiring token, stored in `.env` as `N8N_API_KEY`
- **Encryption key location on VPS:** `/var/lib/docker/volumes/n8n_data/_data/config`

See [`automation/n8n/docs/workflow-architecture.md`](automation/n8n/docs/workflow-architecture.md) for the full workflow inventory and the staging-clone topology.

### Two paths through n8n today

```
Live form (current production)
prosetautoglass.com/quote-request-2/  →  POST /webhook/proset/lead   →  Live WF1  →  full chain
                                                                                     (chip pricing, vendor lookup,
                                                                                      Twilio, Gmail, Sheets)

Staging form (V3.0–V3.8b dev)
prosetautoglass.local/quote-request-2/  →  POST /webhook/proset/lead-v3-staging
                                            →  Schema Detect  →  Schema Router
                                                                  ├─ v3_fleet → Fleet handler
                                                                  ├─ v3_consumer → Respond v3 → Flatten → WF1 chain
                                                                  └─ v2_default → Respond v2 → WF1 chain
```

The cutover decision the owner has not yet made: switch the live form's POST URL from `/proset/lead` to `/proset/lead-v3-staging` (option a, recommended) or port the Schema Detect + Flatten layer into live WF1 (option b, separate plan).

---

## 4. Apps overview

| App | Hosting | Purpose |
|---|---|---|
| Boss Up OS | `boss.prosetautoglass.com` (Docker on Hostinger VPS, port 4000) | Owner's internal OS / dashboard. Next.js 16 PWA. **Critical:** Docker run must include `--env-file /opt/boss-up-os/.env.production.local` or env vars vanish. |
| Dispatch App | Vercel | CSR job-management UI. Auth via `x-proset-job-key` header on n8n webhooks. |
| Tech App | Vercel | Field-tech access control + job feed. Access codes managed via n8n `Tech Access` workflows. |
| Safelite Invoice Builder | VPS port 8080 (`/safelite/form` is public, token-gated) | PDF generation for Safelite chip-repair / replacement invoices. Token: env var `SAFELITE_FORM_ACCESS_TOKEN`. |

Source for these apps lives in the owner's working directories; this repo is intentionally light on app sources to keep secrets out. See `apps/` for pointer docs.

---

## 5. Quote form V3.x — current status

The new quote form has been through 8 major revisions since the rebuild started. **Live customers still see the old form** (pre-V3 WordPress page). The V3.x staging form lives only on LocalWP and posts to the staging clone.

### Versions delivered

| Version | Headline | Reference |
|---|---|---|
| V3.0 | Initial nested-payload form, image-card vehicle picker | (pre-readiness-doc) |
| V3.1 | Owner UAT revision pass | implicit in V3.2 |
| V3.2 | Polish (insurance review wrapping, premium success, etc.) | implicit in V3.3 |
| V3.3 | Workflow alignment + test hygiene + fleet improvements | [PHASE_5...V33](website/quote-form/readiness/PHASE_5_QUOTE_FORM_V33_CUTOVER_READINESS.md) |
| V3.4 | Twilio number fix (4072526450 → 4076532775), service-area expansion, chip card emphasis | [V34](website/quote-form/readiness/PHASE_5_QUOTE_FORM_V34_CUTOVER_READINESS.md) |
| V3.5 | Chip pricing $79 + $15/additional, max 3 chips, removed friction questions | [V35](website/quote-form/readiness/PHASE_5_QUOTE_FORM_V35_CUTOVER_READINESS.md) |
| V3.6 | SVG → image cards, removed visible chip pricing, removed "What kind of damage?", insurance-only name + VIN required | [V36](website/quote-form/readiness/PHASE_5_QUOTE_FORM_V36_CUTOVER_READINESS.md) |
| V3.7 | Inline insurance VIN decode, encoding mojibake fix, white-divider fix, header SVG | [V37](website/quote-form/readiness/PHASE_5_QUOTE_FORM_V37_CUTOVER_READINESS.md) |
| V3.8 | Submit-state webhook decoupling (fixes "Transmitting quote" hang) | [V38](website/quote-form/readiness/PHASE_5_QUOTE_FORM_V38_CUTOVER_READINESS.md) |
| V3.8b | Telephony guard against test-mode submissions saturating n8n | (folded into V38 readiness doc) |

### What the V3.x form does

- VIN-first option with NHTSA decode → `state.vehicle.{year,make,model,trim,vin,body_type}` populated
- Manual year/make/model fallback (expanded directory; trim optional)
- Body auto-mapping (sedan/suv/pickup/cargo_van/box_truck/semi_truck)
- Step 2 windshield/side/rear glass selection, with branded image cards for chip-repair vs replacement
- Chip repair flow: 1/2/3 chips required; chip pricing happens silently in the backend
- Insurance toggle on Step 3; when on, requires `policyholder_name` AND `vehicle.vin`
- Inline VIN decode on Step 3 if customer skipped VIN on Step 1 and turned on insurance
- Service-area ZIP map (52 ZIPs, ~60mi from Sanford); out-of-area is non-blocking warn
- Fleet quote routing (`lead_type='fleet'` → separate Sheets + Gmail handler chain)
- Test-mode submit guard so no test submission triggers live Twilio/ElevenLabs

---

## 6. Workflow status

- **Live WF1 (`<LIVE_WF1>`):** active, 93 nodes. Patched in V3.4 (phone fix), V3.5 (chip pricing math). Untouched since V3.5.
- **Staging clone (`<STAGING_CLONE>`):** active, 102 nodes. Patched continuously through V3.3 → V3.8b. Source-of-truth for the V3.x form's backend.
- **VIN Decode Proxy:** active. NHTSA proxy returning `{ok, year, make, model, trim, body_class, raw_body_class}`.

All patch scripts are in [`automation/n8n/patch-scripts/`](automation/n8n/patch-scripts/) and are idempotent. Each saves a backup before any PUT.

---

## 7. Launch status

**Production cutover is BLOCKED on owner real-phone UAT.** No engineering blockers remain. See [`LAUNCH_STATUS.md`](LAUNCH_STATUS.md) for the unblock checklist.

---

## 8. Rules — what NOT to break

These are non-negotiable. Multiple revisions have validated each one.

1. **Never modify live WF1 without backup + idempotent patch script + diff verification.** Live WF1 serves real customer leads RIGHT NOW. Any unsafe edit = real customer impact.
2. **Never deploy V3.x to production.** The deploy gate is owner real-phone UAT.
3. **Never use owner phones (`4076532775` or `4072526450`) for automated test submissions.** Use synthetic `5555550100`.
4. **Always use `test_mode: true` in test payloads.** This routes to dedupe-bypass and (V3.8b) bypasses live Twilio.
5. **Never let `4072526450` reach a customer.** It's the prior wrong-number bug. Tests must verify 0 occurrences.
6. **`_elementor_version=3.21.0` is required on every Elementor build of the form page.** Page renders blank white otherwise.
7. **Never commit secrets.** `.env`, OAuth credentials, Twilio tokens, Square tokens, ElevenLabs keys, n8n API keys, SSH passwords. See [`SECURITY_AND_SECRETS.md`](SECURITY_AND_SECRETS.md).
8. **Pace n8n staging E2E tests ≥25s between submits.** Bursts saturate the container (V3.4 + V3.8 incidents both originated this way).

---

## 9. Insurance handling rules

For insurance claims (`insurance.filing_claim === true`):

- **Required fields:** `policyholder_name`, `carrier`, `deductible`, `policy_number`, **VIN**
- **Optional:** `claim_number` (customer may not have filed yet), `date_of_loss`
- VIN is required because correct glass + claim details depend on it.
- Florida comprehensive policyholders may have $0 out-of-pocket windshield replacement. Customers have the right to choose their shop. Messaging avoids legal overclaiming but can confidently explain that Proset can help with paperwork.

---

## 10. Chip-repair policy

- Chip repair is a **structural** repair, not cosmetic. The damaged area usually remains visible — especially in certain light or angles. Chips with legs or spread may stay more noticeable after repair.
- Pricing (background — not displayed in form):
  - 1 chip = $79 + tax
  - Each additional chip at the same appointment = +$15 + tax
  - Maximum supported chip-repair quote = 3 chips
- The math lives in n8n WF1 `Build Contact Context` Code node (V3.5). Defaults to 1 chip = $79 when `chip_count` is missing/non-numeric — preserves backwards compatibility for old-form leads.
- Do not display chip pricing inside the form UI unless the owner specifically approves. Pricing logic must keep working in the background regardless.

---

## 11. Replacement / install messaging

- Typical install time without recalibration: ~1–2 hours.
- ADAS recalibration may be required depending on vehicle features. Around 40% of customers need it. Roughly $150 cost to Proset historically, handled via a third party.
- **Do not casually waive recalibration** for liability reasons. Company policy is careful and liability-aware.

---

## 12. Known test phone numbers

- `4076532775` — owner / public Proset number. Use for owner-supervised real-phone UAT only.
- `4072526450` — prior wrong-number bug (V3.4 fixed). Should not appear customer-facing.
- `5555550100` — synthetic test phone. **All automated UAT must use this.** V3.8b telephony guards explicitly bypass live Twilio for it.

See [`testing/known-test-numbers.md`](testing/known-test-numbers.md).

---

## 13. Known submit-hang root cause (V3.8b)

If the staging form's submit ever stalls on "Transmitting quote" again, here is the V3.8 / V3.8b post-mortem:

- **V3.8 frontend fix:** 15-second `AbortController` timeout + resilient response parser (accepts `ok`, `success`, `status:'received'`, `branch`, `client_request_id`, or any 2xx with empty body). Plus fallback error copy referencing 407-653-2775.
- **V3.8 backend fix:** Schema Router's parallel-fan-out to `Default - Respond` had n8n's webhook hold the connection open until the full WF1 chain finished. Replaced with two pass-through Respond nodes (`Respond v3 (received)`, `Respond v2 (received)`) that fire FIRST in the chain, then continue downstream. Webhook closes in ~1s regardless of chain duration.
- **V3.8b backend fix:** Even with V3.8, every test submission (`test_mode:true`, fake phone `5555550100`) was firing live Twilio. Twilio rejected the bogus phone, n8n retried, executions piled up `running`, container saturated (V3.4 incident pattern). `Gate Ack SMS` and new `Gate Chip Repair SMS` Code nodes now bail when `test_mode === true` OR phone last-10 is `5555550100`. No accumulation possible.

If you see the same symptom: first check `https://n8n.srv1325345.hstgr.cloud/healthz`. If timing out, run `automation/n8n/patch-scripts/v38-emergency-n8n-restore.js` to SSH-restart the container.

---

## 14. Test-and-delete process for staging

Every staging submission creates a row somewhere (Sheets, n8n executions). Long-term, those need to be cleaned up so they don't pollute analytics or reach the owner via test-mode SMS.

- `testing/cleanup/cleanup-qf3-test-records.js` scans the master spreadsheet for known test phones (`4076532775`, `4072526450`, `5555550100`).
- Modes: `--inventory` (read-only count), `--dry-run` (preview), `--archive` (mark/move records).
- Default is dry-run for safety. Owner approval required before `--archive`.

The TEST_PHONES list in this script is canonical. Keep it in sync with [`testing/known-test-numbers.md`](testing/known-test-numbers.md).

---

## 15. SEO direction (for future content / city-page work)

Proset wants to rank strongly in:

- Sanford, Lake Mary, Orlando, Apopka, Oviedo, Winter Park, Maitland (immediate)
- Daytona, Kissimmee, The Villages, DeLand, Deltona, Mt Dora, Tavares, Eustis, Leesburg (extended ~60mi)

Local SEO, landing pages, Google Business Profile optimization, and service-area pages are important ongoing work post-launch.

---

## 16. What to do first as a new agent

1. **Read this whole document.** Especially sections 8 (rules) and 13 (submit-hang post-mortem).
2. **Read [`LAUNCH_STATUS.md`](LAUNCH_STATUS.md)** to know exactly where the launch stands.
3. **Walk the staging form yourself** at `http://prosetautoglass.local/quote-request-2/` — submit a test (use phone `5555550100`!), watch network + console, confirm SUCCESS state appears.
4. **Read [`TODO_NEXT_AGENT.md`](TODO_NEXT_AGENT.md)** — that's the queued next-best-actions list.
5. **Don't start changing things** until you have a clear understanding of the V3.x state machine. The form is one PHP file (`runner/qf3_append.php`) that emits Elementor JSON. The build pipeline is the bash script `run.sh build-quote-form-v3` (or the existing `qf3-direct.php` helper if LocalWP shell isn't available).
6. **Always start by running an idempotent verifier first** (e.g. `verify-chip-pricing-v35.js`) before making any change. They tell you the staging clone's current state.

---

## 17. What to ask the owner

If you don't know:

- Whether the production cutover decision has been made (`a` staging-clone-permanent vs `b` WF1-native)
- Whether the chip-repair pricing should change again
- Whether to add a new feature to the form
- Whether to clean up test records

…ask. The owner reviews each version. Don't deploy or cut over without explicit approval.
