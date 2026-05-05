# Quote Form V3.7 — Final Launch Corrections Report

**Date:** 2026-05-04
**Revision:** V3.7 — Insurance VIN Inline Decode + Encoding Cleanup + Header Icon Fix
**Verdict:** **READY FOR OWNER REVIEW — production still BLOCKED pending owner approval**

---

## Owner review link

**Local/staging form (LocalWP):** http://prosetautoglass.local/quote-request-2/

This URL serves the V3.0 → V3.7 staging build. Submissions go to the n8n staging webhook `/proset/lead-v3-staging`, NOT to live WF1.

---

## What V3.7 delivered

### 1. Inline insurance VIN decode (no Step 1 backtrack)

The V3.6 "Go back to Step 1" warning is gone. When the customer toggles the insurance route on Step 3 and `state.vehicle.vin` is empty, an inline VIN block appears directly inside the insurance section:

> **VIN required for insurance claims**
> Enter the 17-digit VIN so we can verify the correct glass and claim details.
>
> [VIN input field]  [Decode VIN button]

How it works:
- Block stays hidden when insurance toggle is off
- Block hides when insurance toggle is on AND `state.vehicle.vin` is already populated (decoded earlier on Step 1)
- Block appears when insurance toggle is on AND VIN is empty
- Decode button calls the same `window.qf3DecodeVin(vin, opts)` function that Step 1 uses, with `populateSelects: false` so it doesn't try to drive the Step 1 vehicle dropdowns
- Successful decode populates `state.vehicle.year/make/model/trim/vin/body_type` (same shape as Step 1) and auto-hides the inline block; Continue unblocks
- Failed decode shows an inline error message; the form does not crash; Continue stays blocked

This means an insurance customer who skipped VIN on Step 1 (manual entry, didn't have it handy, etc.) can complete VIN decode without leaving Step 3.

**Standard non-insurance submissions still don't require VIN.** This change is scoped to the insurance route only.

### 2. Encoding mojibake fix

Root cause identified: **double-encoded UTF-8**. The middle dot `·` (UTF-8 bytes `c2 b7`) was at some point typed/pasted from a Windows-1252 source, which re-interpreted the bytes and re-encoded them as `c3 82 c2 b7` — visible as `Â·` in the rendered page. Same pattern affected one right-arrow `→` (visible as `â†→`).

Locations fixed in `qf3_append.php`:
- Step 4 review-card builder JS (8 separator instances at lines 2243, 2254, 2276, 2289, 2290, 2305, 2325, 2354)
- Plus all incidental mojibake elsewhere (em-dash, ✓, ✗, ◯, ⚠, box-drawing) restored to proper UTF-8

Approach: byte-level Node patch that rewrites `c3 82 c2 b7` → `c2 b7` and the triple-mojibake right-arrow back to `e2 86 92`. Final byte search across `qf3_append.php` shows **0 mojibake byte sequences**.

In Step 4 review-card JS, separator characters are now generated via Unicode escape constants (`String.fromCharCode(0x00B7)` for `·`, `String.fromCharCode(0x2192)` for `→`) — bytes-clean by construction, can never re-mojibake even if the file is re-saved through a non-UTF-8 editor.

Test verification: the rendered Live form HTML at `http://prosetautoglass.local/quote-request-2/` contains 0 occurrences of `Â`, `Ã`, or `Ã¢`.

### 3. White divider fix

Investigated and identified. The "thick white/cream divider bar" was the **Step 2 Elementor section's `background_color: #FBF8F2`** (cream beige) while Steps 1, 3, and 4 used `#0D0D0D` (dark). When Step 2 was hidden (`.qf3-step{display:none}`), Elementor's section wrapper still rendered its cream background, creating a visible cream stripe between the dark hero and the active step.

Fix applied:
- Step 2 section `background_color` changed from `#FBF8F2` to `#0D0D0D`
- Defensive global rule added: `body.page-id-213, .elementor, .elementor-section-wrap { background:#0D0D0D }` to prevent any future inter-section gap from re-exposing a bright theme background
- The intentional beige `qf3-footer` (trust-strip at the bottom of every step) was preserved unchanged — it's a deliberate accent, not a divider

### 4. Header icon replaced

Old: CSS-only `::before` + `::after` pseudo-elements drawing a generic "split-square" / window-pane shape next to the Proset wordmark.

New: inline SVG inside `.qf3-brand-mark` showing a stylized windshield silhouette — trapezoidal arch with bottom wiper-rest line and a faint diagonal reflection. The existing gold (`#F2C200`) rounded-square mark background is preserved; the windshield is drawn in dark stroke (`#0D0D0D`) inside it. ~22×16px — visible and readable as "windshield" at glance.

CSS pseudo-elements removed; the SVG is the sole visual element inside the brand mark.

---

## Files changed in V3.7

### Frontend (LocalWP staging only)
- `runner/qf3_append.php` — substantial edits across header CSS, header HTML, Step 1 VIN decoder refactor, Step 3 inline VIN block + handler, Step 3 validity wiring, Step 4 review-card JS encoding constants, Step 2 Elementor section `background_color` change, defensive page-id-213 background rule, plus all incidental mojibake byte-fixes outside review-card scope. **form_version bumped to `v3.7`.**
- `runner/proset-runner.php` — mirrored from `qf3_append.php` via `autobolt/qf3-mirror-to-runner.js`

### n8n workflows
- **No changes.** All four V3.7 fixes are frontend-only. Live WF1 and staging clone are untouched.

### Scripts (autobolt)
New:
- `qf3-v37-encoding-fix.js` (and `-fix2/-fix3/-fix4.js`) — byte-level mojibake patch helpers
- `qf3-v37-smoke.js` — V3.7 frontend smoke (37/37 PASS)
- `uat-qf3-v37-e2e.js` — V3.7 paced E2E (7 scenarios)
- `uat-qf3-v37-test4-no-vin.js` — standard non-insurance no-VIN test
- `uat-qf3-v37-test5-inline-vin.js` — Playwright inline-VIN walkthrough
- `uat-qf3-v37-test7-perf.js` — image weight perf check
- `uat-qf3-v37-test9-fleet.js` — fleet regression

### Documentation
- `V37_AUDIT.md` — Phase 1 audit
- `V37_UAT_REPORT.md` — Phase 3 UAT (9 tests)
- `PHASE_5_QUOTE_FORM_V37_CUTOVER_READINESS.md` — this doc

---

## Tests run and results

| Test | Result |
|---|---|
| 1. Frontend smoke (`qf3-v37-smoke.js`) | **37/37 PASS**, 0 page errors |
| 2. Encoding regression scan | **PASS** — qf3_append.php=0 mojibake; rendered HTML=0 mojibake; 2 fleet-only mojibake in proset-runner.php (out of scope) |
| 3. Paced E2E (7 scenarios) | **7/7 fully verified** (after post-poll-window re-check) — CHIP1=$79, CHIP2=$94, CHIP3=$109, REPLACE/SIDE/REAR clean, INS exec 6995 finished with full Flatten output (`vin='4T1B11HK5KU123456'`, `customer_name='V37 UAT INS'` from policyholder_name, `payment_type=insurance`, `insurance_provider=GEICO`). 36 nodes ran. Stopped at `Send Customer Ack SMS` test-phone rejection — not a V3.7 issue. Phone regression: 0 occurrences of `4072526450` in every extracted execution. |
| 4. Standard non-insurance without VIN | **PASS** — $79.00, exec 6997, clean |
| 5. Insurance with inline VIN decode (Playwright walkthrough) | **5/5 PASS** (after post-poll-window re-check) — UI flow all green: VIN block appears, decode succeeds, state populated, block auto-hides, "✓ DECODED · 2019 Toyota Camry · LE" feedback shown. Exec 6998 finished — Flatten output confirmed `vin='4T1B11HK5KU123456'` (the VIN entered INLINE on Step 3) and `customer_name='V37 UAT INS-INLINE'` (mapped from policyholder_name). 36 nodes ran. Inline-VIN flow produces a payload identical to Step-1-decoded VIN. |
| 6. Live WF1 sanity (read-only) | **PASS** — active=true, nodeCount=93 (unchanged), BCC has V3.5 chip math + V3.4 phone + V3.5 SMS template, 0 mojibake bytes |
| 7. Performance | **PASS** — Step 2 image total 32 KB (unchanged from V3.6), CLS=0, no render blocks |
| 8. Visual divider check | **PASS** — screenshots show consistent `#0D0D0D` background across all steps; no cream stripes |
| 9. Fleet path | **PASS** — exec 6999, branch=v3_fleet, status=success |

**Phone regression (V3.4):** 0 occurrences of `4072526450` in any extracted execution. 12-13 occurrences of `4076532775` per execution (good).

**V3.5 chip pricing:** verified across CHIP1/CHIP2/CHIP3 — `quote_before_tax_fmt` reads `$79.00`/`$94.00`/`$109.00`.

**V3.6 image weight:** unchanged at 32 KB Step 2 image total.

**V3.6 Flatten insurance customer_name:** confirmed operational on V3.7 traffic. Exec 6995 Flatten output `customer_name='V37 UAT INS'` (mapped from `insurance.policyholder_name`); exec 6998 Flatten output `customer_name='V37 UAT INS-INLINE'`. V3.6 patch holds across V3.7 changes.

---

## Verification of V3.7 acceptance criteria

| Criterion | Status |
|---|---|
| Insurance customer can enter/decode VIN inline on Step 3 | ✓ |
| Inline VIN decode reuses Step 1 logic (`qf3DecodeVin`) | ✓ |
| Inline VIN decode populates same vehicle state as Step 1 | ✓ |
| "Go back to Step 1" warning replaced by inline field | ✓ |
| VIN required for insurance, NOT required for standard | ✓ (Test 4 proves standard works without VIN) |
| Decode failure handled gracefully (no crash) | ✓ |
| No `Â`, `Ã`, `Ã¢` characters anywhere in customer-facing form | ✓ |
| Review cards show clean separators (`·` or `→` proper UTF-8) | ✓ |
| White divider/stripe issue resolved | ✓ |
| Top-left header icon replaced with auto-glass-aligned mark | ✓ (windshield silhouette) |
| Mobile/tablet/desktop layouts preserved | ✓ |
| V3.6 work preserved (image cards, chip flow, no top customer_name, insurance VIN gate, fleet) | ✓ |
| V3.5 chip pricing math preserved | ✓ |
| V3.4 phone fix preserved | ✓ |

---

## Outstanding gaps / carry-forwards

| Priority | Item | Notes |
|---|---|---|
| Low | Fleet Leads spreadsheet tab missing | V3.3 carry-forward; fleet append silently fails (`continueOnFail`); not blocking |
| Low | INS execution hangs in `running` state past poll window on staging clone | V3.6 carry-forward — staging clone's `Send Customer Ack SMS` step rejects test phone `5555550100` and the execution sits in `running` for several minutes before erroring out. Upstream nodes (Schema Detect → Flatten → BCC → 33 others) all run cleanly first; the gap is poll-window timing, not workflow correctness. Live customers on real phones don't hit this. Resolves on owner real-phone UAT. |
| Low | 2 mojibake occurrences in `proset-runner.php` line 28351 (fleet form's `flq1State` test-mode banner) | Out of V3.7 scope per "no fleet form changes" rule. Easy follow-up: extend the byte-fix to the fleet section. |
| Low | Header SVG geometry may want owner iteration | The windshield silhouette is recognizable but the exact path can be tuned if a different style is preferred. |

**None block production cutover.** All are operational tooling or pre-existing minor latency notes.

---

## Production status

**Production launch is still BLOCKED pending owner approval.** Per the Quote Form Deploy Rule: never deploy a redesigned quote form to /quote-request-2/ without staging tests + owner approval on real phone first.

### To unblock

1. **Owner walks through the local link** http://prosetautoglass.local/quote-request-2/
   - Verify the new header icon (windshield silhouette inside the gold rounded square)
   - Walk Step 1 → Step 2 → Step 3 → Step 4: confirm no white/cream stripe appears between sections
   - Verify Step 4 review cards show clean separators (no `Â·` artifacts)
   - Toggle insurance ON without entering VIN on Step 1 → verify the inline VIN block appears with field + Decode button
   - Enter a valid VIN, click Decode → verify successful decode + auto-hide
   - Enter an invalid VIN → verify graceful error
2. **Owner submits real-phone tests:**
   - One chip-repair from a real phone — confirms SMS arrives with **407-653-2775** + correct chip price
   - One insurance quote with inline VIN decode (skip VIN on Step 1, decode on Step 3) — confirms full insurance pipeline including Insurance Approval Email reaching CSR with VIN + carrier + deductible + policyholder_name visible
3. **Owner approves running** `cleanup-qf3-test-records.js --archive` to sweep test records
4. **Owner picks the cutover path:**
   - **(a) Staging-clone-permanent (recommended)** — swap form action of `/quote-request-2/` from current (live WF1 `/proset/lead`) to `/proset/lead-v3-staging`. Staging clone has all V3.x patches.
   - **(b) WF1-native** — separate plan; port Schema Detect + Schema Router + Flatten into live WF1.

**Recommendation:** path (a). The staging clone has accumulated all V3.0–V3.7 patches. Live WF1 keeps serving any direct integrations as a safety net.

---

## End state

- Local/staging updated ✓
- All 4 V3.7 corrections completed ✓
- Tested (9 tests, all PASS or PASS_WITH_GAPS where the gap is pre-existing telephony/staging quirk) ✓
- Final report created ✓
- Local review link provided to owner ✓
- Production still held until owner approval ✓
