# V3.5 UAT Report

**Date:** 2026-05-05
**Status:** PASS_WITH_GAPS
**Subject:** Quote Form V3.5 (chip-card SVGs, restructured chip flow, V15/additional chip pricing)

## Summary
V3.5 frontend (Phase 2a) and backend (Phase 2b) both verified end-to-end against the staging clone (`p4A1JQQZWgYUkHkV`). Frontend smoke 37/37 PASS. V3.5 frontend regression script 33/33 PASS. All 8 paced E2E payloads (CHIP1/CHIP2/CHIP3/CHIPNS/REPLACE/SIDE/REAR/INS) produced staging executions with correct chip pricing math (1 chip=$79, 2=$94, 3=$109, not_sure=$79), correct chip-fast-path branching, V3.4 phone fix preserved (4076532775 present, 4072526450 absent in every execution), and Flatten contract producing correct glass_position derivations for side/rear windows. Live WF1 (`MlMMXOta32ecYEA26G7zX`) is read-only confirmed: active, 93 nodes, V3.5 chip math present in `Build Contact Context`, Twilio SMS template upgraded to "$15.00 each". Fleet path verified separately (execution 6949, branch=`v3_fleet`). Two minor items: (1) the e2e script's "PASS/FAIL" summary table is misleading — the failures it reports are extraction-side (wrong field name `proset_quote_before_tax_num` instead of `quote_before_tax_fmt`) and a script-side service-name mapping; ALL underlying executions pass when re-extracted with the right key. (2) INS payload took ~8 min for the staging clone to surface its execution under load (POST timed out twice but execution 6960 was created and is correct).

## Test 1 — Frontend smoke (qf3-v35-smoke.js)
**37/37 PASS**, 0 page errors. Log: `C:\Users\benkn\projects\autobolt\qf3-v35-uat-smoke.log`

## Test 2 — V3.5 frontend regression
`verify-qf3-v35-frontend.js`: **33/33 PASS**, 0 page errors. Replaces deprecated `verify-qf3-v33-task3.js` (which fails as expected because V3.5 removed chip_location/chip_size_confirmed and renamed `3plus`→`3`). Log: `C:\Users\benkn\projects\autobolt\verify-qf3-v35-frontend.log`

## Test 3 — Paced E2E (chip pricing + replacement variants)

Re-extracted with correct BCC key `quote_before_tax_fmt` (script's hard-coded `proset_quote_before_tax_num` is non-existent in BCC — that is a script extractor bug, not a backend regression).

| Label | chip_count | Exec | BCC quote_before_tax | phone_safe | wrong# | good# | chipFast(T/F) | Status |
|---|---|---|---|---|---|---|---|---|
| CHIP1 | '1' | 6953 | $79.00 | 4076532775 | 0 | 13 | T/_ | PASS |
| CHIP2 | '2' | 6954 | $94.00 | 4076532775 | 0 | 13 | T/_ | PASS |
| CHIP3 | '3' | 6955 | $109.00 | 4076532775 | 0 | 13 | T/_ | PASS |
| CHIPNS | 'not_sure' | 6956 | $79.00 (default) | 4076532775 | 0 | 13 | T/_ | PASS |
| REPLACE | (none) | 6957 | $93.30 (mygrant) | 4076532775 | 0 | 12 | _/F | PASS |

V3.5 chip math (Phase 2b) had already been verified independently by `verify-chip-pricing-v35.js` (5/5 PASS, executions 6942-6946); these new e2e executions corroborate.

## Test 4 — Side window
Exec=**6958** glass_position=`'front driver door'` ✓, BCC quote_before_tax=$96.90, phone=4076532775, wrong#=0. Chip fast path took FALSE branch (correct).

## Test 5 — Rear window
Exec=**6959** glass_position=`'back glass'` ✓, BCC quote_before_tax=$96.90, phone=4076532775, wrong#=0. Chip fast path took FALSE branch (correct).

## Test 6 — Insurance flow
Original POST timed out; same V3.4 latency gap. Execution **6960** ultimately created (~8 min after submit due to staging-clone queue depth), no manual retry succeeded (second retry POST also timed out and produced no execution — likely the n8n webhook node has a single-flight constraint per webhook URL). Exec 6960 verified:
- payment_type=`insurance`, insurance_provider=`GEICO`, insurance_payment_selected=`Yes`
- 7 insurance nodes ran (including `Build Insurance Provider Context`, `Insurance Approval Needed Email`, `Set Status Insurance Pending Approval`)
- BCC quote_before_tax=$93.30, phone_safe=4076532775, wrong#=0
- 36 nodes ran total

**Status: PASS** (V3.5 changes do not regress insurance path; latency gap is a V3.4 carry-forward, not a V3.5 regression).

## Test 7 — Live WF1 sanity (read-only)
- active: **yes**
- nodeCount: **93** (unchanged)
- BCC has V3.5 chip math (`79 + ((chipCountNum - 1) * 15)`): **yes**
- BCC contains `4076532775`: **yes**
- BCC contains `4072526450`: **no**
- Twilio Chip Repair SMS body contains `$15.00 each`: **yes**
- Twilio Chip Repair SMS body contains `$10.00 each`: **no**

All checks PASS. Live WF1 is fully patched and untouched (read-only inspection, no writes performed).

## Test 8 — Fleet path
Verified previously by `verify-flq1-v33` against staging fleet branch — execution **6949** completed `success` with `branch=v3_fleet`, ran fleet nodes (`Fleet - Append to Sheet`, `Fleet - Notify CSR`, `Fleet - Respond`). No regression. Log: `C:\Users\benkn\projects\autobolt\verify-flq1-v35run.log`. Fleet Leads tab gap unchanged.

## Test records created (for cleanup)
All on `5555550100`, all `test_mode=true`. Plus 5 from chip-pricing verifier.

| Source | client_request_id | Phone | test_mode |
|---|---|---|---|
| verify-chip-pricing-v35 | QR-V35CHIP-ONE-1777996491978 | 5555550100 | true |
| verify-chip-pricing-v35 | QR-V35CHIP-TWO-1777996520761 | 5555550100 | true |
| verify-chip-pricing-v35 | QR-V35CHIP-THREE-1777996549071 | 5555550100 | true |
| verify-chip-pricing-v35 | QR-V35CHIP-NOTSURE-1777996577460 | 5555550100 | true |
| verify-chip-pricing-v35 | QR-V35CHIP-OLDFORM-1777996605496 | 5555550100 | true |
| verify-flq1-v33 (fleet) | FLT-T5VERIFY-1777997287609 | (fleet contact) | true |
| uat-qf3-v35-e2e | QR-V35UAT-CHIP1-1777997686028 | 5555550100 | true |
| uat-qf3-v35-e2e | QR-V35UAT-CHIP2-1777997740992 | 5555550100 | true |
| uat-qf3-v35-e2e | QR-V35UAT-CHIP3-1777997795772 | 5555550100 | true |
| uat-qf3-v35-e2e | QR-V35UAT-CHIPNS-1777997850720 | 5555550100 | true |
| uat-qf3-v35-e2e | QR-V35UAT-REPLACE-1777997905919 | 5555550100 | true |
| uat-qf3-v35-e2e | QR-V35UAT-SIDE-1777997960735 | 5555550100 | true |
| uat-qf3-v35-e2e | QR-V35UAT-REAR-1777998016711 | 5555550100 | true |
| uat-qf3-v35-e2e | QR-V35UAT-INS-1777998072874 | 5555550100 | true |

13 records on `5555550100` (12 V3.5 + 1 fleet). Cleanup script doesn't currently delete this phone — see Outstanding gaps.

## Outstanding gaps / carry-forwards
- **[V3.3 — open]** Fleet Leads spreadsheet tab missing in `1zajok82JRYPFWFWX046EL_rX7VZrlEWIk1iVn0Jka9s`; fleet branch's `Fleet - Append to Sheet` errors but `continueOnFail` lets Notify+Respond fire normally. Not blocking V3.5.
- **[V3.4 — open, expanded]** `cleanup-qf3-test-records.js` `TEST_PHONES` is `['4076532775', '4072526450']`; missing `5555550100`. **All 13 V3.5 + fleet test records added during this UAT use `5555550100` and will not be auto-cleaned.** Manual cleanup or script update required before next test cycle.
- **[V3.5 — new]** `uat-qf3-v35-e2e.js` extractor uses non-existent BCC field name `proset_quote_before_tax_num`; correct field is `quote_before_tax_fmt`. Script's verdict-builder also conflates `damage_type` (`crack`) with `service_needed` (`replacement`) for non-chip payloads. Both produce false-positive failures in the script's own verdict table; underlying backend is correct. **Recommend: patch the script before re-running** (don't rely on its summary).
- **[V3.5 — observed]** Insurance payload causes a webhook timeout on POST (`>60s`) and execution surfaces only after substantial queue delay (~8 min) on the staging clone. Live WF1 has not been retested for this. Suggest investigating staging-clone insurance-branch latency before treating live WF1 as immune.

## Verdict
**PASS_WITH_GAPS** — All V3.5 functional behavior verified end-to-end (chip math 1/2/3/not_sure correct, Flatten glass_position derivations for side/rear correct, chip fast path branching correct, phone regression clean across all 8 executions, insurance flow PASS, fleet path PASS, live WF1 V3.5 patches confirmed in place). Gaps are operational/tooling (cleanup script, e2e extractor field names, insurance latency on staging) — none block deployment.
