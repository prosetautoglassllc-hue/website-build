# Changelog

Quote form V3.x revision history. Most recent at top.

> Each version's full readiness/UAT report lives in `website/quote-form/readiness/`.

---

## V3.8b — 2026-05-04
**Telephony guard against test-mode saturation.** After V3.8 fixed the customer-facing submit hang, owner UAT revealed that test_mode submissions were still firing live Twilio (which rejected the synthetic test phone), causing executor accumulation that eventually saturated the n8n container. V3.8b extends `Gate Ack SMS` and inserts a peer `Gate Chip Repair SMS` node — both bail when `test_mode === true` OR phone last-10 is `5555550100`. Test submissions now complete in 1.0s `status=success` instead of 168s `status=error`.
- Modified: staging clone (`p4A1JQQZWgYUkHkV`)
- Patch script: `automation/n8n/patch-scripts/patch-staging-test-mode-telephony-guard-v38b.js`

## V3.8 — 2026-05-04
**Submit-state webhook decoupling.** Customer-facing submit was stuck on "Transmitting quote" indefinitely because the staging clone's parallel-fan-out to `Default - Respond` + the WF1 chain held the webhook connection open until the chain finished. V3.8 replaced the terminal-parallel respond with two pass-through nodes (`Respond v3 (received)`, `Respond v2 (received)`) that fire FIRST in the chain. Webhook now closes in ~1s. Frontend got a 15s `AbortController` timeout, resilient response parser, and fallback error copy referencing 407-653-2775.
- Modified: `runner/qf3_append.php` (Step 4 submit handler), staging clone (Schema Router connections + 2 new respond nodes)
- Smoke: 5/5 form flows reach SUCCESS in <5s (was hanging indefinitely)
- Patch script: `automation/n8n/patch-scripts/patch-staging-respond-passthrough-v38.js`

## V3.7 — 2026-05-04
**Inline insurance VIN decode + encoding cleanup + header icon + white divider.** Four owner-flagged corrections.
- VIN decoder refactored into `window.qf3DecodeVin(vin, opts)`. Step 3 inline VIN block replaces V3.6's "Go back to Step 1" warning when insurance toggle is on and VIN is empty.
- Encoding mojibake (`Â·`) at 8 review-card locations + 1 right-arrow fixed via byte-level patch + `QF3_DOT`/`QF3_RARROW` JS constants.
- White divider was Step 2's Elementor section `background_color: #FBF8F2`; changed to `#0D0D0D` matching other steps.
- Header brand mark replaced from CSS pseudo-element split-square to inline windshield silhouette SVG.
- Smoke: 37/37 PASS

## V3.6 — 2026-05-04
**Pre-launch cleanup.** Branded image cards (PNG+WebP via `<picture>`), removed "Not sure" service-type, hidden chip pricing labels (logic stays in WF1), max 3 chips, removed "What kind of damage?" friction step, removed top customer_name, insurance route now requires VIN. Backend Flatten patch maps `insurance.policyholder_name → customer_name` for insurance leads.
- Image weight: 96.5KB total (under 100KB target), CLS=0
- Modified: `runner/qf3_append.php`, staging clone Flatten node
- Smoke: 46/46 PASS

## V3.5 — 2026-05-04
**Chip-repair flow restructure + pricing logic.** Step 2 windshield service cards with inline SVG illustrations; chip count restructured to 1/2/3/not_sure; honest helper copy ("structural repair, not cosmetic"); chip pricing math added ($79 first chip + $15 each additional, capped at 3) in `Build Contact Context` of BOTH staging clone AND live WF1 — backwards-compatible (default to 1 chip when chip_count missing). Twilio SMS template updated "$10/additional" → "$15/additional".
- Live WF1 patched: 2 of 93 nodes
- Verifier: 1=$79, 2=$94, 3=$109, not_sure=$79, no chip_count=$79 (5/5 PASS)
- Patch script: `automation/n8n/patch-scripts/patch-chip-pricing-v35.js`

## V3.4 — 2026-05-04
**Twilio number fix + service-area expansion + chip card emphasis.**
- Live WF1 `Build Contact Context` patched: `proset_phone_safe` `4072526450` → `4076532775`. 12+ occurrences of correct number across executions, 0 of bad number.
- ZIP service-area map expanded from ~13 to 52 ZIPs covering ~60mi from Sanford (Sanford → Daytona → Kissimmee → Villages and points between). Out-of-area is non-blocking warn.
- Step 2 chip-repair card got gold "Standard Proset service" badge + accent stripe.
- Modified: live WF1 (`MlMMXOta32ecYEA26G7zX`), `runner/qf3_append.php`

## V3.3 — 2026-05-04
**Workflow alignment + test hygiene + fleet improvements.** The audit revealed the V3.x form was sending nested payloads but live WF1 expected flat. Inserted `Flatten v3 → WF1 contract` Code node in the staging clone (Option A from `WORKFLOW_ALIGNMENT_V3.3.md`). Frontend changes: stronger chip emphasis, fleet 1-vehicle option, removed Net Payment Terms, test_mode banner, customer_name field on Step 3.
- Test record inventory: 95 records on owner phones flagged for cleanup
- Patch script: `automation/n8n/patch-scripts/qf3-n8n-add-flatten-node.js`

## V3.2 — earlier
Polish: insurance review wrapping, premium success state, photo upload callout, fleet callout, viewport QA.

## V3.1 — earlier
Owner UAT revision pass. VIN decode improvements, expanded vehicle directory, trim optional, manual fallback, body auto-mapping.

## V3.0 — earlier
Initial vehicle glass-selection experience using PNG reference assets. Image-card vehicle picker. Multi-step form structure (Step 1 vehicle, Step 2 glass area + damage, Step 3 contact + insurance, Step 4 review + submit).

---

## Backend cumulative state (live WF1, as of V3.8b)

| Patch | Date | Node touched | Effect |
|---|---|---|---|
| V3.4 phone fix | 2026-05-04 | Build Contact Context | `proset_phone_safe` corrected |
| V3.5 chip pricing | 2026-05-04 | Build Contact Context, Send Twilio SMS (Chip Repair) | Chip count → price math, SMS wording |

Live WF1 has been touched **twice** during the V3.x cycle, each time as a single-node parameter edit with pre-PUT backup. Node count remains 93 (unchanged from baseline).

## Backend cumulative state (staging clone)

| Patch | Date | Effect |
|---|---|---|
| Initial provisioning | 2026-05-04 | Cloned from live WF1, added Schema Detect + Schema Router + Fleet handler |
| V3.3 Flatten insertion | 2026-05-04 | Added `Flatten v3 → WF1 contract` Code node on v3_consumer branch |
| V3.4 phone fix | 2026-05-04 | Mirrored from live WF1 |
| V3.5 chip pricing | 2026-05-04 | Mirrored from live WF1 |
| V3.6 Flatten insurance customer_name | 2026-05-04 | Map `insurance.policyholder_name → customer_name` for insurance leads |
| V3.8 respond pass-through | 2026-05-04 | Replaced `Default - Respond` (terminal) with `Respond v3 (received)` + `Respond v2 (received)` (pass-through) |
| V3.8b telephony guard | 2026-05-04 | Extended `Gate Ack SMS`; added `Gate Chip Repair SMS` |

Current staging clone node count: 102.
