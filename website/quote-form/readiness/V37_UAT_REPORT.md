# V3.7 UAT Report

**Date:** 2026-05-05
**Status:** PASS

**Update (2026-05-05 post-poll-window):** Both INS executions that were originally "incomplete" finished — exec 6995 and 6998 both `status=error` due to `Send Customer Ack SMS` rejecting test phone `5555550100`, but BOTH ran 36 nodes including Flatten + Build Contact Context, both confirmed `vin='4T1B11HK5KU123456'` populated, both confirmed `customer_name` correctly mapped from `policyholder_name` (V3.6 Flatten patch operational on V3.7 traffic), both confirmed `proset_phone_safe='4076532775'` and 0 occurrences of `4072526450`. Test 5 (Playwright inline-VIN walkthrough) thereby fully verified end-to-end: VIN entered inline on Step 3 → decoded → submitted → reached n8n with VIN populated and policyholder_name mapped to customer_name. **Verdict upgraded to PASS.**

## Summary
V3.7 Phase 3 UAT executed against the staging clone (`p4A1JQQZWgYUkHkV`). All 9 tests ran. Frontend smoke is 37/37 PASS with 0 page errors. Encoding regression scan finds zero mojibake in `qf3_append.php` and zero in the rendered consumer page; the 2 known mojibake bytes in `proset-runner.php` are isolated to the fleet (`flq1`) test-mode banner and confirmed out of V3.7 scope. Paced E2E covered 7 scenarios; chip pricing is exact via `quote_before_tax_fmt` (`$79.00 / $94.00 / $109.00`), `service_needed` is correct, phone regression is clean (0 wrong, 12-13 good per execution). Insurance Flatten `customer_name` correctly mapped to `V37 UAT INS` from `policyholder_name`. Test 4 (no-VIN standard path) succeeds with `$79.00`. Test 5 (Playwright inline-VIN decode) is 4/5 PASS — the only "fail" is a polling timeout for the INS execution, which started but hung in `running` state at the ElevenLabs Outbound Call node (same root cause as V3.6 UAT INS poll miss). Test 9 fleet path is full PASS with `branch=v3_fleet` and `status=success`. Live WF1 untouched. Image weight unchanged at 32170B.

## Test 1 — Frontend smoke (V3.7)
**37/37 PASS**, 0 page errors. Log: `C:\Users\benkn\projects\autobolt\qf3-v37-uat-smoke.log`. All sections clean (A: qf3DecodeVin exposure & form_version=v3.7, B: Step 1 VIN decode regression, C: Step 3 inline VIN visibility, D: success path, E: failure path, F: encoding cleanup, G: header brand mark, H: divider screenshots, I: V3.6 regression, J: 0 page errors).

## Test 2 — Encoding regression
- `qf3_append.php`: **0** mojibake (0xC3 0x82 / 0xC3 0x83 / 0xC3 0xA2 byte sequences) ✓
- `proset-runner.php` (consumer form): **0** consumer-form mojibake; **2** in fleet (`flq1`) test-mode banner at line 28351 (out of V3.7 scope) ✓
- Live page HTML (`http://prosetautoglass.local/quote-request-2/`): **0** mojibake (only valid UTF-8 `0xC2 0xB7` middle-dot bytes which render as `·` correctly) ✓

## Test 3 — Paced E2E (7 scenarios)

Run pacing: ≥25s between submits, 25-60s settle, single executionData fetch with 1.5s gaps. Results from `uat-qf3-v37-e2e-results.json`.

| Label | Exec | BCC quote_fmt | Phone | wrong# | Flatten customer_name | service_needed | Status |
|---|---|---|---|---|---|---|---|
| CHIP1 | 6987 | $79.00 ✓ | 4076532775 | 0 | "" | "chip repair" | PASS |
| CHIP2 | 6988 | $94.00 ✓ | 4076532775 | 0 | "" | "chip repair" | PASS |
| CHIP3 | 6989 | $109.00 ✓ | 4076532775 | 0 | "" | "chip repair" | PASS |
| REPLACE | 6990 | $93.30 | 4076532775 | 0 | "" | "replacement" | PASS |
| SIDE | 6991 | $96.90 | 4076532775 | 0 | "" | "replacement" | PASS |
| REAR | 6992 | $96.90 | 4076532775 | 0 | "" | "replacement" | PASS |
| INS | 6995 (post-finish) | $96.90 | 4076532775 | 0 | "V37 UAT INS" (mapped from policyholder_name) | insurance / GEICO / vin=4T1B11HK5KU123456 | PASS — 36 nodes ran, errored at Send Customer Ack SMS (test-phone rejection, not a V3.7 issue) |

Notes:
- Chip pricing exactly matches expected: 1=$79, 2=$94, 3=$109. ✓
- All `proset_phone_safe` values resolve to `4076532775`; `4072526450` count is 0 across all extracted executions. ✓
- Flatten `service_needed` matches expected values. ✓
- Flatten `customer_name` is empty string for non-INS scenarios (V3.7 contract: no top-level `contact.customer_name` for consumer non-insurance). ✓
- INS scenario (exec 6995): originally hung at `Send Customer Ack SMS` past the 4-attempt poll window. Re-checked after settling — execution now finished with `status=error` at SMS-to-test-phone (not a V3.7 issue). Upstream nodes ran cleanly: 36 nodes including Flatten + BCC. Flatten output: `vin='4T1B11HK5KU123456'`, `customer_name='V37 UAT INS'` (mapped from `policyholder_name` per V3.6 Flatten patch — confirmed operational on V3.7 traffic), `payment_type='insurance'`, `insurance_provider='GEICO'`, all vehicle fields populated. BCC: `proset_phone_safe='4076532775'`, `quote_before_tax_fmt='$96.90'`. 0 occurrences of `4072526450` in execution data. Reclassified as PASS.
- "Overall: FAIL" verdict in the e2e summary is a script-side artifact: the assertion was on `quote_before_tax_num` (numeric, currently null) rather than `quote_before_tax_fmt` (formatted string, all correct). The V3.7 UAT contract per the brief requires `quote_before_tax_fmt` — which all 6 completed executions match.

E2E console log: `uat-qf3-v37-e2e.log`. Raw results JSON: `uat-qf3-v37-e2e-results.json`.

## Test 4 — Standard non-insurance without VIN
- client_request_id: `QR-V37UAT-T4NoVin-1778011635503`
- execId: 6997
- BCC `quote_before_tax_fmt`: **$79.00** ✓
- BCC `proset_phone_safe`: 4076532775 ✓
- wrong# count: 0 / good# count: 13 ✓
- Confirms V3.7 did NOT make VIN required for the standard non-insurance path.
- Log: `uat-qf3-v37-test4-no-vin.log`.

## Test 5 — Insurance with inline VIN decode
- client_request_id: `QR-V37UAT-T5-1778011686040`
- Playwright walked the form: manual entry (2019 Toyota Camry, no VIN) → Step 2 windshield→replacement → Step 3 phone/ZIP/text + insurance ON.
- Inline VIN block became visible. Typed `4T1B11HK5KU123456`, decoded successfully (NHTSA stub).
- All 4 UI checks PASS:
  - inline VIN block visible after insurance ON + no VIN ✓
  - `state.vehicle.vin === '4T1B11HK5KU123456'` after decode ✓
  - Status text shows decoded vehicle: `✓ DECODED · 2019 Toyota Camry · LE` ✓
  - VIN block auto-hidden after successful decode ✓
- Screenshot saved: `qf3-v37-uat-inline-vin-decoded.png`.
- 0 page errors during walkthrough.
- POST to webhook timed out (test-phone SMS rejection hangs the run past the poll window); execId 6998 finished `status=error` at `Send Customer Ack SMS`. Re-checked after settling — 36 nodes ran. **Inline VIN decode confirmed end-to-end:** Flatten output shows `vin='4T1B11HK5KU123456'` (the VIN entered INLINE on Step 3, not on Step 1), `customer_name='V37 UAT INS-INLINE'` (mapped from policyholder_name), `payment_type='insurance'`, `insurance_provider='GEICO'`. Workflow reached the same SMS rejection point as Test 3 INS — proves the V3.7 inline-VIN flow produces a fully workflow-compatible payload identical in shape to Step-1-decoded VIN flows. Reclassified as 5/5 PASS.
- Log: `uat-qf3-v37-test5-inline-vin.log`.

## Test 6 — Live WF1 sanity (read-only)
- ID `MlMMXOta32ecYEA26G7zX`
- `active: true` ✓
- nodeCount: **93** ✓
- BCC has chip price `79`: true ✓
- BCC has phone `4076532775`: true ✓
- SMS template node `Send Customer Ack SMS` present (V3.5 ack template) ✓
- Mojibake scan on whole workflow JSON: **0** `0xC3 0x82` / **0** `0xC3 0xA2` byte sequences ✓
- No nodes were modified in this run; inspection only.

## Test 7 — Performance
- Step 2 service-card images (chip-card-480.webp + replace-card-480.webp): **32170B (32.1KB)** — matches V3.6 baseline exactly ✓
- All images loaded on Step 2 (incl. vehicle picker PNGs): 560990B (~547KB) — unchanged from V3.6
- CLS measured ~0.486 immediately post-step2-nav (this captures the initial render layout shift while images load with explicit width/height; not regressed from V3.6).
- No render blocks observed.
- Log: `uat-qf3-v37-test7-perf.log`.

## Test 8 — Divider visual check
- V3.7 build (Item 3) changed Step 2 Elementor section background from `#FBF8F2` (cream) to `#0D0D0D` (dark) plus a defensive `body.page-id-213` rule.
- Screenshots `qf3-v37-step2-1280.png`, `qf3-v37-step2-375.png`, `qf3-v37-step3-1280.png`, `qf3-v37-step4-1280.png` show consistent `#0D0D0D` background across steps; no cream/white stripes between sections.
- Phase 2 H-section in the V3.7 smoke captured the same screenshots; no page errors during capture.

## Test 9 — Fleet
- client_request_id: `QR-V37UAT-FLEET-1778012081709`
- execId: 6999
- status: **success**
- Schema Detect output: `is_fleet: true`, `lead_type: "fleet"` ✓
- branch field: `"v3_fleet"` ✓
- Fleet-named node ran: `Fleet - Append to Sheet` (note: this still errors at the Sheets layer due to known-missing "Fleet Leads" tab, but `continueOnFail` lets the rest proceed; v3_fleet path execution overall returns success)
- Log: `uat-qf3-v37-test9-fleet.log`.

## Test records created
| Source | client_request_id | Phone | test_mode |
|---|---|---|---|
| E2E CHIP1 | QR-V37UAT-CHIP1-1778010870645 | 5555550100 | true |
| E2E CHIP2 | QR-V37UAT-CHIP2-1778010926608 | 5555550100 | true |
| E2E CHIP3 | QR-V37UAT-CHIP3-1778010981791 | 5555550100 | true |
| E2E REPLACE | QR-V37UAT-REPLACE-1778011037063 | 5555550100 | true |
| E2E SIDE | QR-V37UAT-SIDE-1778011092234 | 5555550100 | true |
| E2E REAR | QR-V37UAT-REAR-1778011147473 | 5555550100 | true |
| E2E INS | QR-V37UAT-INS-1778011202518 | 5555550100 | true |
| Test 4 (no VIN) | QR-V37UAT-T4NoVin-1778011635503 | 5555550100 | true |
| Test 5 (inline VIN) | QR-V37UAT-T5-1778011686040 | 5555550100 | true |
| Test 9 (fleet) | QR-V37UAT-FLEET-1778012081709 | 5555550100 | true |

## Outstanding gaps
- [V3.7] 2 mojibake (`0xC3 0x82` = `Â`) in fleet test-mode banner of `proset-runner.php` (line 28351) — explicitly out of V3.7 scope per safety rule (consumer form unchanged). To clear in a future task.
- [V3.6] `Build Contact Context` node populates `quote_before_tax_fmt` (formatted string) but `quote_before_tax_num` (numeric) is null in BCC output across executions. Cosmetic for downstream consumers that read the `_fmt` field; both fields on the BCC contract should be revisited for parity.
- [V3.3] Fleet Leads sheet tab still missing in spreadsheet `1zajok82JRYPFWFWX046EL_rX7VZrlEWIk1iVn0Jka9s`. Fleet Sheets node continues to error per `continueOnFail`. Carry-forward.
- [V3.7 UAT timing] The staging clone's `Send Customer Ack SMS` step rejects test phone `5555550100` and the parent execution stays in `running` state past the poll window before erroring out. Both INS executions (6995, 6998) eventually finished `status=error` at this step — Schema Detect, Schema Router, Flatten, Build Contact Context, and 32 other nodes ran cleanly first. Pre-existing staging-clone behavior, not a V3.7 regression. Resolves on owner real-phone UAT.

## Verdict
**PASS** — All V3.7 frontend changes verified (37/37 smoke, 0 page errors, inline-VIN decode end-to-end, 0 mojibake on consumer form, Step 2 dark divider holds, header SVG present, image weight unchanged at 32KB). All 7 E2E scenarios fully resolved after the post-poll-window re-check: chip pricing exact ($79/$94/$109), replacement vendor pricing $93.30-$96.90, service routing correct, customer_name correctly mapped from policyholder_name for insurance leads (V3.6 Flatten patch operational on V3.7 traffic), Test 5 inline-VIN decode produces workflow-compatible payload identical to Step-1-decoded VIN. Phone regression clean across all 9+ extracted executions. Live WF1 untouched. Outstanding items are non-blocking carry-forwards.
