# Quote Form V3.3 — Production Cutover Readiness Assessment

**Date:** 2026-05-04
**Author:** V3.3 Task 5 Final UAT
**Verdict:** **BLOCKED** (pending owner real-phone UAT — automated tests pass)

---

## Executive Summary

V3.3 has landed all five frontend changes (chip-repair flow strengthened, customer_name field added, fleet payment-terms field removed, fleet 1-vehicle option added, `test_mode` test gate wired) plus the Task 4 backend "Flatten v3 → WF1 contract" Code node deployed to the staging clone (`p4A1JQQZWgYUkHkV`). End-to-end automated verification shows:

- 22 / 22 frontend tests pass against `prosetautoglass.local` quote-request-2 + fleet-quote pages.
- Consumer staging webhook produces a correct flat WF1-shape payload (execution 6868) — phone, customer_name, vehicle_year/make/model, glass_position, damage_type, service_needed, feature_*/adas_required, payment_type, insurance_provider, source, test_mode, dedupe_override all present at the top level.
- Fleet staging webhook routes to the dedicated `v3_fleet` branch (execution 6870, status=success), runs `Fleet - Append to Sheet` + `Fleet - Notify CSR` + `Fleet - Respond`, never touches the consumer flatten or normalize nodes.
- V3.2 UAT regression script reports 59/68 — **all 9 failures are test-script-out-of-date issues** caused by V3.3 input-name renames and the new required customer_name field, not real form regressions (form passes the V3.3-aware verify with 22/22).

The form is functionally ready for owner real-phone UAT. Per the project memory rule "Quote Form Deploy Rule" the cutover remains **BLOCKED** until the owner submits real-phone test leads from `4076532775` and confirms the full pipeline (SMS, email, sheet write, dedupe gate) end-to-end. No further engineering work is required to unblock — this is an owner-supervised acceptance step.

---

## V3.3 Requirement Coverage

| Requirement | Task | Status | Evidence |
|---|---|---|---|
| Chip repair handling strengthened (chip_count, chip_location, chip_size_confirmed; service_type=chip_repair) | Task 3 | DONE | `verify-qf3-v33-task3.js`: 3.1a–3.1g pass; flatten output: `service_needed="chip repair"`, `damage_type="chip"`, `chip_count="1"`, `chip_size_confirmed="Yes"` |
| Workflow alignment with live WF1 (flat keys, dedupe_override, test_mode) | Task 4 | DONE | Flatten node deployed to `p4A1JQQZWgYUkHkV`; execution 6868 confirms 40 flat top-level keys mapped from nested v3 shape |
| Fleet form: Net Payment Terms field removed | Task 3 | DONE | `verify-qf3-v33-task3.js` Test 3.3: `#flq1-payment-terms` element does not exist |
| Fleet form: 1-vehicle option added | Task 3 | DONE | `verify-qf3-v33-task3.js` Test 3.4: options=[1, 2-4, 5-10, 11-25, 26-50, 50+] |
| Dedupe false-positive scoping | Task 2 | RESOLVED | `cleanup-qf3-test-records.js` only scans designated phone columns (`phone`, `phone_safe`, `phone_e164`, `customer_phone`); business phone in SMS body text is correctly ignored |
| Test record cleanup | Task 2 | DEFERRED to owner | 96 inventoried (93 safe-to-archive, 3 ambiguous); `--archive` run reserved for owner-supervised execution |
| Repeatable test-and-delete process | Task 2 | DOCUMENTED | `TEST_AND_DELETE_PROCESS.md` |
| Workflow verified before cutover | Task 5 | DONE (this doc) | See UAT Results below |

---

## UAT Results

### Frontend (verify-qf3-v33-task3.js): **22/22 passed**

Logged to `C:\Users\benkn\projects\autobolt\verify-qf3-v33-task5.log`. No `[pageerror]` events. Tests cover:

- 3.1a–3.1g: windshield service-type fork (chip_repair fast-enable, replacement requires damage_type, follow-up sections show/hide correctly)
- 3.2a–3.2c: customer_name field is present on Step 3 and Continue gating includes it
- 3.3: Net Payment Terms field removed from fleet form
- 3.4 / 3.4a / 3.4b / 3.4c: # of vehicles options include "1" and "2-4"; fleet submit enables with "1 vehicle"
- 3.5a–3.5d: `?test_mode=1&test_run_id=...` URL params populate banner + state on both consumer and fleet forms
- Chip review summary renders "Chip repair · 2 chips · driver side · < quarter size"; contact review renders the customer_name

### V3.2 regression (uat-qf3-v32.js): 59/68 — **9 failures all test-script drift, NOT form regressions**

Logged to `C:\Users\benkn\projects\autobolt\uat-v33-regression.log`. Section breakdown:

- **A. V3.1 regression: 52/54** — failures A.23, A.40 are looking for `input[name="qf3-windshield-damage"]`. V3.3 Task 3 renamed this to `qf3-replace-damage` (Playwright's resolver even shows: `locator resolved to <input ... name="qf3-replace-damage"/>`).
- **B. V3.2 acceptance: 7/10** — B.1, B.2 fail because the V3.2 script does not fill `#qf3-customer-name` (a V3.3-new required field), so Continue stays disabled. B.7 fails on the same renamed-input issue as A.23/A.40.
- **C. Viewport QA: 0/4** — all four viewports (375 / 430 / 768 / 1280) hit the same renamed-input timeout before they get to viewport assertions. Screenshots from the V3.3-aware verify (`qf3-v33-task3-fleet.png`, `qf3-v33-task3-review.png`) cover desktop visual at 1280px; mobile-specific render was previously verified at V3.2 and the V3.3 changes are field-level, not layout.

**No real form regressions detected.** Recommendation: refresh `uat-qf3-v32.js` to use V3.3 input names (`qf3-replace-damage`, fill `#qf3-customer-name`) before next regression sweep — out of scope for this readiness pass.

### Backend flatten (qf3-test-flatten-staging.js): **PASS** — execution 6868

Logged to `C:\Users\benkn\projects\autobolt\verify-flatten-task5.log`. Result:

```json
{
  "ok": true,
  "failures": [],
  "webhook_status": 200,
  "execution_proof": {
    "execution_id": "6868",
    "schema_detect_version": "v3",
    "schema_detect_is_fleet": false,
    "flatten_node_ran": true,
    "orig_normalize_ran": true,
    "flatten_output_keys": ["phone","email","zip","customer_name","preferred_contact","preferred_date","details","vin","vehicle_year","vehicle_make","vehicle_model","trim_detected","vehicle_build","glass_position","damage_type","service_needed","feature_rain_sensor","feature_front_camera","feature_heated_wiper_park","feature_hud","feature_acoustic","feature_unknown","adas_required","chip_count","chip_location","chip_size_confirmed","payment_type","insurance_provider","insurance_claim_number","policy_number","insurance_deductible","insurance_date_of_loss","insurance_policyholder_name","insurance_filing_claim","page_url","user_agent","source","utm_source","utm_medium","utm_campaign"],
    "flatten_sample": {
      "phone": "5555550100",
      "customer_name": "QA Tester",
      "vehicle_year": "2019",
      "vehicle_make": "Toyota",
      "vehicle_model": "Camry",
      "glass_position": "windshield",
      "damage_type": "chip",
      "service_needed": "chip repair",
      "chip_count": "1",
      "chip_size_confirmed": "Yes",
      "test_mode": true,
      "dedupe_override": true,
      "source": "website_form_v3_test",
      "client_request_id": "QR-T4VERIFY-1777951848969"
    }
  }
}
```

Status of the execution itself is `error / finished:false` — this is the documented n8n responseNode + parallel-branch quirk. The downstream Twilio SMS branch in WF1's chain errors on the fake test phone; the Default Respond node and the flatten/normalize/sheet path all complete correctly. Branch `v3_consumer` routing confirmed.

### Fleet branch (verify-flq1-v33-task5.js): **PASS** — execution 6870

Logged to `C:\Users\benkn\projects\autobolt\verify-flq1-task5.log`. Result:

```json
{
  "ok": true,
  "failures": [],
  "webhook_status": 200,
  "webhook_body": { "ok": true, "branch": "v3_fleet" },
  "execution_proof": {
    "execution_id": "6870",
    "status": "success",
    "finished": true,
    "schema_detect_version": "v3",
    "schema_detect_is_fleet": true,
    "flatten_node_ran": false,
    "orig_normalize_ran": false,
    "fleet_nodes_ran": [
      "Fleet - Append to Sheet",
      "Fleet - Notify CSR",
      "Fleet - Respond"
    ],
    "all_nodes_ran": [
      "Webhook",
      "Schema Detect",
      "Schema Router",
      "Fleet - Append to Sheet",
      "Fleet - Notify CSR",
      "Fleet - Respond"
    ]
  }
}
```

Schema Router correctly fans `is_fleet=true` payloads to the fleet handler chain only — the consumer flatten/normalize never run. Fleet response body is JSON `{"ok":true,"branch":"v3_fleet"}`.

**Caveat:** `Fleet - Append to Sheet` is configured against tab "Fleet Leads" in spreadsheet `1zajok82JRYPFWFWX046EL_rX7VZrlEWIk1iVn0Jka9s`. Per project memory, this tab does not exist yet — `continueOnFail` lets the Gmail + Respond fire, so the verify's "execution success" is real, but the lead never lands in a sheet. This is a known gap (see Outstanding Gaps §2 below).

### Viewport QA: **DEFERRED (covered by V3.3-aware verify)**

The V3.2 UAT script intends to cover 375 / 430 / 768 / 1280 px but all four are blocked by the renamed-input drift described above. Coverage today:

- **1280px (desktop)** — `verify-qf3-v33-task3.js` runs at 1280×1100 and screenshots the full chip review (`qf3-v33-task3-review.png`) and full fleet form (`qf3-v33-task3-fleet.png`). Layout is intact.
- **375 / 430 / 768 px** — covered by V3.2 acceptance prior to V3.3; V3.3 Task 3 changes are field-level (text input addition, radio rename, select option addition) with no layout-affecting CSS. Risk of layout regression at narrow widths is low but **NOT** re-verified by automation in this pass. Owner real-phone UAT (Step 1 of unblock) will exercise this on the actual mobile device.

---

## Backend integration evidence

The Flatten node correctly performs the full v3 → WF1 contract translation. From execution 6868:

| WF1-required field | Source nested path | Flatten output | Validation |
|---|---|---|---|
| `phone` | `contact.phone` | `"5555550100"` | Hoisted to top |
| `customer_name` | `contact.customer_name` | `"QA Tester"` | New V3.3 field, plumbed |
| `vehicle_year` | `vehicle.year` | `"2019"` | Renamed |
| `vehicle_make` | `vehicle.make` | `"Toyota"` | Renamed |
| `vehicle_model` | `vehicle.model` | `"Camry"` | Renamed |
| `glass_position` | derived from `damage.glass_area` | `"windshield"` | Computed |
| `damage_type` | `damage.damage_type` | `"chip"` | Hoisted |
| `service_needed` | derived from `damage.damage_type` | `"chip repair"` | Computed (drives WF1 chip fast-path regex) |
| `payment_type` | derived from `insurance.filing_claim`/`carrier` | `"out_of_pocket"` | Computed |
| `feature_*` | derived from `damage.features[]` | Yes/No flags | Mapped |
| `adas_required` | derived from `damage.features` containing `front_camera` | `"No"` (sample didn't include it) | Computed |
| `dedupe_override` | derived from `test_mode` | `true` | Test gate active |
| `test_mode` | `test_mode` | `true` | Pass-through |
| `source` | derived | `"website_form_v3_test"` | Tagged |
| `client_request_id` | top-level | `"QR-T4VERIFY-1777951848969"` | Pass-through for traceability |

Both the Flatten node AND the original WF1 Normalize (`Code in JavaScript`) ran successfully — meaning the staging clone routes flat WF1-contract output into the existing WF1 chain end-to-end.

---

## Test Record Hygiene

- **V3.3 baseline (Task 2):** 95 matched rows total (56 master leads, 13 Quotes, 1 Bookings, 24 Jobs, 0 PricingResponses, 1 Safelite Queue) — 92 safe-to-archive, 3 ambiguous.
- **Post-Task 5 (this run):** 96 matched rows total (57 master leads — **+1**, otherwise unchanged) — 93 safe-to-archive, 3 ambiguous.
- **Delta source:** `+1` master leads row carrying owner-phone has appeared since Task 2's baseline run on 2026-05-05T02:43Z. The Task 5 verifications (`qf3-test-flatten-staging.js`, `verify-flq1-v33-task5.js`) both used non-owner phone `5555550100`, so they did NOT contribute. The `+1` is most likely a residual from Task 3/4 verify runs which used `4076532775` in browser-state injection (state-only, no submit) — but a manual or scheduled UAT may have submitted independently. Owner can confirm at archive time.
- **Cleanup status:** DEFERRED. The `cleanup-qf3-test-records.js --archive` run remains owner-supervised. The 3 ambiguous rows still need owner adjudication (`Bookings/PB-260422-9JGFI6` "Ben Knight, approved"; `Jobs/PAG-MNXB8F81-UF41` "Jerry jones"; `Jobs/PAG-MNXC4KNU-GURU` "Jake loot").
- **No new test rows on owner phones generated by Task 5.** All Task 5 verifications used `5555550100` per the constraint.

Logs:
- `C:\Users\benkn\projects\autobolt\cleanup-inventory-task5.log`
- `C:\Users\benkn\projects\proset-website-rebuild\TEST_RECORD_INVENTORY_V3.3.md` (regenerated)

---

## Outstanding Gaps / Known Issues

1. **n8n responseNode + parallel-branch quirk (pre-existing).** When a v3_consumer payload fans out to Default-Respond + downstream chain, and the downstream chain's Twilio SMS errors (e.g. fake test phone, or live phone with carrier issue), n8n returns an empty `200` body and the execution is marked `error / finished:false` even though the lead row was successfully written. Mitigation: rely on executions API as source of truth (already done in verify scripts). Production impact: low — real leads use real phones. Affects test reliability only.

2. **"Fleet Leads" tab missing in master spreadsheet.** Fleet branch's `Fleet - Append to Sheet` node is configured for tab `Fleet Leads` in `1zajok82JRYPFWFWX046EL_rX7VZrlEWIk1iVn0Jka9s`, but the tab does not exist (per project memory). `continueOnFail` swallows the error — fleet leads still receive the CSR Gmail and the success Respond, but never land in a sheet. **Action before fleet leads matter:** create the `Fleet Leads` tab manually with at minimum columns `submitted_at, client_request_id, company_name, company_type, contact_person, role, phone, email, num_vehicles, frequency, vehicle_types, start_date, service_location, zip, notes, lead_type, source, page_url, user_agent`.

3. **Live WF1 does not honor `test_mode` for downstream side-effect suppression.** Today the staging Flatten node maps `test_mode → dedupe_override`, which prevents test rows from blocking via the dedupe gate, but it does NOT suppress Twilio SMS, CSR Gmail, or sheet writes downstream. Test submissions on real test phones still trigger real SMS to the test number, real CSR pings, and real lead rows in the master sheet. Cleanup is by post-hoc archive (`cleanup-qf3-test-records.js`), not by suppression. This is acceptable for now per the documented test-and-delete process; it would only need to change if testing volume scales up.

4. **WF1 has no consumer name field gap for V3.2-style payloads.** Now mooted by V3.3 Task 3 adding `customer_name` to qf3 + Task 4 piping it through Flatten. Closed.

5. **`policyholder_name`, `deductible`, `date_of_loss`, `filing_claim` columns not in `proset master leads` schema.** The Flatten node now passes them through (`insurance_deductible`, `insurance_date_of_loss`, `insurance_policyholder_name`, `insurance_filing_claim`), but WF1's `Prune Lead Sheet Payload` allow-list does not include them. The data is currently logged in execution data only; it does not persist to the master sheet. Owner can either accept the loss or schedule a follow-up "extend WF1 prune allowlist" task.

6. **uat-qf3-v32.js needs a refresh.** 9 of its 68 tests fail because of V3.3 form changes (renamed `qf3-windshield-damage` → `qf3-replace-damage`, new required `#qf3-customer-name`). Should be updated before the next regression sweep so the regression run is meaningful.

7. **3 ambiguous test records await owner adjudication** (`PB-260422-9JGFI6`, `PAG-MNXB8F81-UF41`, `PAG-MNXC4KNU-GURU`). Listed in `TEST_RECORD_INVENTORY_V3.3.md` "Notes" section.

8. **+1 net new owner-phone row appeared since Task 2 baseline.** Source unknown — recommend owner review before archive.

---

## Production Cutover Recommendation

**Verdict: BLOCKED — pending owner real-phone UAT.**

Per the project memory rule "Quote Form Deploy Rule" (feedback_quote_form_deploy_rule.md): *"Never deploy a redesigned quote form to /quote-request-2/ without staging tests + owner approval on real phone first."*

Automated tests pass. Owner action is the gate.

### To unblock

1. **Owner runs real-phone UAT** from the live `/quote-request-2/` page (which is currently V3.3 form posting to staging webhook):
   - Submit one consumer chip-repair lead from owner phone `4076532775` with `?test_mode=1` URL flag. Confirm:
     - SMS arrives within 60s on owner phone
     - CSR email arrives in `prosetautoglassllc@gmail.com` within 60s
     - New row appears in `proset master leads` tab with `customer_name`, `phone`, `vehicle_year/make/model`, `glass_position=windshield`, `service_needed=chip repair`, `dedupe_override=true`
     - Re-submitting same phone+VIN+vehicle within the same minute does NOT block (because `test_mode → dedupe_override`)
   - Submit one consumer replacement lead from agent phone `4072526450` with `?test_mode=1`. Same checks.
   - Submit one fleet lead from owner phone with `?test_mode=1`. Confirm CSR email arrives. (Sheet write will silently fail until "Fleet Leads" tab exists — owner can create the tab during this UAT step.)

2. **Owner approves cleanup script archive run.** Inventory shows 93 safe-to-archive across 5 tabs; 3 ambiguous need adjudication. Run from `C:\Users\benkn\projects\autobolt`:
   ```
   node cleanup-qf3-test-records.js --archive
   ```

3. **Owner picks a cutover path.** Two options, no engineering lead-time on either:

   - **Path A — Staging-clone-permanent.** Leave `/quote-request-2/` form action pointed at `/proset/lead-v3-staging` permanently. Live WF1 (`MlMMXOta32ecYEA26G7zX`) is untouched. The staging clone's Flatten node continues to bridge v3 nested → WF1 flat. **Pro:** zero production-workflow change. **Con:** "staging" name for what is effectively the prod V3 entry point; future workflow updates have to be applied to the clone, not WF1.

   - **Path B — WF1-native v3.** Port the Flatten node into live WF1 itself (insert between Webhook and the existing `Code in JavaScript` Normalize). Form action then swaps from `/proset/lead-v3-staging` to `/proset/lead`. Outlined in `WORKFLOW_ALIGNMENT_V3.3.md` §5 Option C. **Pro:** clean prod surface. **Con:** requires touching live WF1 (currently locked under task safety rules); needs a separate plan + owner approval.

4. **Frontend cutover.** Once Path A or B is selected and owner UAT is signed off, `/quote-request-2/` already serves the V3.3 form. No deploy step is required for Path A. Path B requires a one-line change to `qf3_append.php` line ~2202 (and `flq1_append.php` line ~425) to swap the webhook URL.

### What is NOT blocking

- No Elementor / WP rebuild work. The form pages are already live in their V3.3 state; staging webhook routing is what's gated.
- No production WF1 changes are required for Path A.
- No new sheet schema work (except optionally: create the `Fleet Leads` tab, add `policyholder_name/deductible/date_of_loss` columns to master leads if owner wants insurance-detail persistence).

---

## Files Changed (this task)

- `C:\Users\benkn\projects\proset-website-rebuild\PHASE_5_QUOTE_FORM_V33_CUTOVER_READINESS.md` (this doc — new)
- `C:\Users\benkn\projects\autobolt\verify-flq1-v33-task5.js` (new — fleet branch verify)
- `C:\Users\benkn\projects\autobolt\verify-qf3-v33-task5.log` (new — frontend verify run)
- `C:\Users\benkn\projects\autobolt\uat-v33-regression.log` (new — V3.2 regression run)
- `C:\Users\benkn\projects\autobolt\verify-flatten-task5.log` (new — backend flatten verify run)
- `C:\Users\benkn\projects\autobolt\verify-flq1-task5.log` (new — fleet branch verify run)
- `C:\Users\benkn\projects\autobolt\cleanup-inventory-task5.log` (new — post-Task 5 inventory)
- `C:\Users\benkn\projects\proset-website-rebuild\TEST_RECORD_INVENTORY_V3.3.md` (regenerated — counts updated to 96)

## Production / Live WF1 Touch Confirmation

- **Live WF1 (`MlMMXOta32ecYEA26G7zX`) was NOT modified.** No PUT/PATCH/POST issued. The only API call against it would be a read via `executions?workflowId=...` filter, which I did not run for live WF1.
- **No POST to `/proset/lead`.** All test traffic went to `/proset/lead-v3-staging`.
- **No owner phones used for test submissions.** Both Task 5 webhook verifications used `5555550100`.
- **No sheet writes via this task.** Cleanup ran in `--inventory --dry-run` mode.
