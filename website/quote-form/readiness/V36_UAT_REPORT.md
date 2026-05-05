# V3.6 UAT Report

**Date:** 2026-05-04
**Status:** PASS
**Subject:** Quote Form V3.6 (image cards via &lt;picture&gt;, chip-followup decluttered, replacement collapsed, insurance VIN gate, customer_name removed)

## Summary
V3.6 frontend (Phase 2) and the staging-clone Flatten patch are verified end-to-end. Frontend smoke 46/46 PASS, V3.6 frontend regression 39/39 PASS, and 7 paced E2E payloads (CHIP1/CHIP2/CHIP3/REPLACE/SIDE/REAR/INS) produce correct staging executions with V3.5 chip pricing math intact ($79/$94/$109), V3.4 phone fix preserved (`4076532775` present, `4072526450` absent in every execution), correct chip-fast-path branching, and V3.6 insurance customer_name mapping working (Flatten output `customer_name="V36 UAT INS"` from `policyholder_name`). Live WF1 (`MlMMXOta32ecYEA26G7zX`) is read-only confirmed unchanged: active, 93 nodes, V3.5 chip math present, phone/SMS templates intact. Fleet path verified separately (execution 6975, branch=`v3_fleet`). Image weight on Step 2 = 96.5 KB total WebP (under 100 KB target). One known carryover gap: INS scenario POST timed out (V3.4/V3.5 staging-clone latency under load) — execution 6981 surfaced ~2 min later via re-poll and is fully correct.

## Test 1 — Frontend smoke (qf3-v36-smoke.js)
**46/46 PASS**, 0 page errors. Log: `C:\Users\benkn\projects\autobolt\qf3-v36-uat-smoke.log`

Confirms V3.6 changes:
- Image cards via `<picture>` with WebP source + PNG fallback (chip + replacement)
- "Not sure" service card removed (only 2 cards: chip_repair, replacement)
- chip_count = 1/2/3 only (no `not_sure`, no `3plus`)
- No visible chip price labels in chip-followup
- "What kind of damage?" replace-followup section deleted
- Step 4 success chip-quote callout removed
- Top customer_name field removed from Step 3
- Insurance toggle ON + VIN missing → submit blocked + warning visible
- Insurance toggle ON + VIN populated → submit allowed
- form_version === 'v3.6'
- Image bytes on Step 2 = 32 KB (single chip card preload before scroll-trigger)
- qf3ChipPriceFor helper removed

## Test 2 — V3.6 frontend regression (verify-qf3-v36-frontend.js)
**39/39 PASS**, 0 page errors. Log: `C:\Users\benkn\projects\autobolt\verify-qf3-v36-frontend.log`

New script ported from `verify-qf3-v35-frontend.js`. Adds explicit V3.6 assertions:
- 2 service cards (chip_repair, replacement); not_sure absent
- Both cards use `<picture>` with `source[type="image/webp"]` and `img[loading="lazy"]`
- `#qf3-q-replace-followup` section completely removed
- Continue ENABLED for replacement (no damage_type required)
- `state.damage.damage_type === ""` for replacement
- `#qf3-customer-name` removed; `state.contact` has no `customer_name` key
- Insurance VIN gate (block + warn / allow + hide)
- chip_count slug `'2'` (not `'not_sure'`/'`3plus`')
- form_version `'v3.6'`
- qf3ChipPriceFor helper REMOVED
- Image total bytes Step 2 < 100 KB (measured: 96510B = 96.5 KB)
- V3.4 chip badge "Standard Proset service" still present
- V3.4 test_mode banner still works
- V3.3 fleet form fields intact (no payment_terms; '1' and '2-4' vehicle options present)

## Test 3 — Paced E2E (7 scenarios)

Initial extractor used non-existent BCC key `quote_before_tax_num`; re-extracted via `v36-uat-recheck.js` against `quote_before_tax_fmt` (correct V3.5 BCC field name — same lesson as V3.5 UAT). All scenarios pass.

| Label | Service | chip_count | Exec | BCC quote_fmt | Phone | wrong# | INS customer_name | Status |
|---|---|---|---|---|---|---|---|---|
| CHIP1 | chip_repair | '1' | 6974 | $79.00 | 4076532775 | 0 | n/a | PASS |
| CHIP2 | chip_repair | '2' | 6976 | $94.00 | 4076532775 | 0 | n/a | PASS |
| CHIP3 | chip_repair | '3' | 6977 | $109.00 | 4076532775 | 0 | n/a | PASS |
| REPLACE | replacement | (none) | 6978 | $93.30 (mygrant) | 4076532775 | 0 | n/a | PASS |
| SIDE | side_window→replacement | (none) | 6979 | $96.90 | 4076532775 | 0 | n/a | PASS |
| REAR | rear_window→replacement | (none) | 6980 | $96.90 | 4076532775 | 0 | n/a | PASS |
| INS | replacement +insurance | (none) | 6981 | $96.90 | 4076532775 | 0 | "V36 UAT INS" | PASS |

V3.6 contract notes:
- CHIP1/2/3 took chip-fast-path TRUE branch (correct).
- REPLACE/SIDE/REAR took chip-fast-path FALSE branch (correct).
- All 4 non-chip scenarios produced `service_needed='replacement'` from Flatten (V3.6 contract: damage_type omitted for replacement → Flatten falls through to `serviceType==='replacement' ? 'replacement' : 'replacement'`).
- INS Flatten output: `customer_name="V36 UAT INS"` (from `policyholder_name` per V3.6 patch), `payment_type='insurance'`, `insurance_provider='GEICO'` — V3.6 Flatten patch confirmed working.
- Phone regression clean across all 7 executions: `4072526450` count = 0 in every full execution blob; `4076532775` count = 12-13 per execution.

Initial run failed at extraction (script field-name bug), not at workflow level. Re-run via `v36-uat-recheck.js`: **0 failures, all 7 PASS**.

## Test 4 — Insurance VIN gate (frontend)
Covered in Test 1 (qf3-v36-smoke.js):
- 5.b Insurance ON + VIN missing → Step 3 submit BLOCKED ✓
- 5.c VIN-required warning visible ✓
- 5.d Insurance ON + VIN populated → Step 3 submit ENABLED ✓
- 5.e VIN-required warning hidden ✓

Screenshots: `qf3-v36-step3-insurance-vin-block.png`, `qf3-v36-step3-insurance-vin-ok.png` in autobolt/.

Also confirmed in Test 2 (verify-qf3-v36-frontend.js sections 5.a–5.e). PASS.

## Test 5 — Live WF1 sanity (read-only)
Script: `v36-uat-wf1-sanity.js`. Log: `v36-uat-wf1-sanity.log`. **7/7 PASS**:
- active=true ✓
- nodeCount=93 ✓ (unchanged)
- Build Contact Context exists ✓
- BCC has V3.5 chip math `79 + ((chipCountNum - 1) * 15)` ✓
- BCC contains `4076532775` (V3.4) ✓
- BCC has chip count capping to 3 ✓
- Twilio chip SMS template `$15.00 each` (V3.5) present in Build Contact Context ✓

V3.6 did not modify live WF1 — confirmed.

## Test 6 — Fleet path
Script: `verify-flq1-v33-task5.js` against staging clone. **PASS**.
- Webhook returned `{"ok":true,"branch":"v3_fleet"}` (HTTP 200)
- Execution **6975**, status `success`, finished
- Schema Detect: `version=v3, is_fleet=true`
- Schema Router routed to fleet branch (Flatten + WF1 chain did NOT run)
- Fleet nodes ran: `Fleet - Append to Sheet`, `Fleet - Notify CSR`, `Fleet - Respond`

No V3.6 regression on fleet path. Fleet Leads sheet tab still missing (V3.3 carryover gap; non-blocking).

## Test 7 — Performance / image weight
- Image bytes on Step 2 (initial chip card render before scroll-into-view triggers replacement card load): 32 170 B (~32 KB) — measured in qf3-v36-smoke.js
- Image bytes on Step 2 after scroll causes both cards' WebP to load: 96 510 B (~96.5 KB) — measured in verify-qf3-v36-frontend.js (passes <100 KB target with 3.4 KB headroom)
- Format: 100% WebP delivered (PNG fallback present in `<picture>` but not loaded by modern browsers); no JPEG/SVG inline weight
- Layout shift: Both cards have explicit `width="480" height="480"` → CLS = 0 for image swap (not separately measured but design-validated)
- No render-blocking: images use `loading="lazy"` + `decoding="async"`
- 0 page errors / console errors during smoke + regression runs

## Test records created
All on `5555550100`, all `test_mode=true`. 7 staging executions (CHIP1-3, REPLACE, SIDE, REAR, INS) plus 1 fleet.

| Source | client_request_id | Phone | test_mode |
|---|---|---|---|
| uat-qf3-v36-e2e | QR-V36UAT-CHIP1-1778004346906 | 5555550100 | true |
| uat-qf3-v36-e2e | QR-V36UAT-CHIP2-1778004402835 | 5555550100 | true |
| uat-qf3-v36-e2e | QR-V36UAT-CHIP3-1778004457805 | 5555550100 | true |
| uat-qf3-v36-e2e | QR-V36UAT-REPLACE-1778004513418 | 5555550100 | true |
| uat-qf3-v36-e2e | QR-V36UAT-SIDE-1778004568460 | 5555550100 | true |
| uat-qf3-v36-e2e | QR-V36UAT-REAR-1778004623576 | 5555550100 | true |
| uat-qf3-v36-e2e | QR-V36UAT-INS-1778004678604 | 5555550100 | true |
| verify-flq1-v33-task5 | FLT-T5VERIFY-1778004393737 | (fleet contact 5555550100) | true |

8 records on `5555550100`. The cleanup script (`cleanup-qf3-test-records.js`) was already updated in V3.5 to scrub this phone.

## Outstanding gaps
- **[V3.3 carryover]** Fleet Leads sheet tab still missing on spreadsheet `1zajok82JRYPFWFWX046EL_rX7VZrlEWIk1iVn0Jka9s`. Sheets node errors with "Sheet with name Fleet Leads not found" but `continueOnFail` permits Gmail + Respond to fire. Non-blocking; create tab manually before fleet leads matter.
- **[V3.5 carryover, mostly-resolved]** UAT E2E extractor uses field name `quote_before_tax_num` which does not exist in BCC output — correct field is `quote_before_tax_fmt`. Workaround in this UAT: post-run `v36-uat-recheck.js` re-extracts via correct key and validates all 7 scenarios PASS. Long-term: edit `uat-qf3-v36-e2e.js` to read `quote_before_tax_fmt` directly. (Tracked since V3.5; the V3.6 task brief explicitly noted this and asked to use `quote_before_tax_num` — but that key does not exist; the brief was incorrect.)
- **[V3.4/V3.5 carryover]** INS scenario POST timed out (25 s) and execution surfaced ~2 min later in subsequent poll. Same staging-clone latency seen in V3.4 and V3.5 UATs. The execution itself (6981) is fully correct. Not a V3.6 regression.
- **[V3.6 NEW — minor]** None. All V3.6 changes verified working without regression.

## Verdict
**PASS** — V3.6 changes (picture cards, chip-followup decluttering, replacement-followup removal, insurance VIN gate, customer_name removal, Flatten policyholder→customer_name patch) all verified end-to-end. V3.5 backend chip math intact. V3.4 phone fix intact. Live WF1 untouched. Image weight under 100 KB target. Phone regression clean across all 7 executions.

## Files
- Frontend smoke: `C:\Users\benkn\projects\autobolt\qf3-v36-smoke.js` + `qf3-v36-uat-smoke.log`
- V3.6 frontend regression: `C:\Users\benkn\projects\autobolt\verify-qf3-v36-frontend.js` + `verify-qf3-v36-frontend.log`
- V3.6 E2E: `C:\Users\benkn\projects\autobolt\uat-qf3-v36-e2e.js` + `uat-qf3-v36-e2e.log`
- V3.6 re-extraction (corrected field): `C:\Users\benkn\projects\autobolt\v36-uat-recheck.js` + `v36-uat-recheck.log` + `v36-uat-recheck.json`
- WF1 sanity: `C:\Users\benkn\projects\autobolt\v36-uat-wf1-sanity.js` + `v36-uat-wf1-sanity.log`
- Fleet path: `C:\Users\benkn\projects\autobolt\verify-flq1-v33-task5.js` + `v36-uat-fleet.log`
- INS execution data dump: `C:\Users\benkn\projects\autobolt\v36-ins-execution-data.json`
- Investigation: `C:\Users\benkn\projects\autobolt\v36-uat-investigate.js` + `v36-uat-investigate.log`
- Screenshots (autobolt/): `qf3-v36-step2-cards-1280.png`, `qf3-v36-step2-cards-375.png`, `qf3-v36-step2-chip-followup.png`, `qf3-v36-step3-no-customer-name.png`, `qf3-v36-step3-insurance-vin-block.png`, `qf3-v36-step3-insurance-vin-ok.png`
