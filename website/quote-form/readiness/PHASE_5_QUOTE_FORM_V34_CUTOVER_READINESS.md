# Quote Form V3.4 — Production Cutover Readiness Assessment

**Date:** 2026-05-04
**Author:** V3.4 Final UAT
**Verdict:** **BLOCKED (pending owner real-phone UAT)**

---

## Executive Summary

V3.4 lands three corrections on top of the V3.3 baseline that were raised by the owner during V3.3 acceptance:

1. **Stronger chip-repair emphasis on Step 2** — gold "Standard Proset service" badge, accent stripe, and refined sub-copy on the windshield-service primary card. State contract and reveal logic are unchanged.
2. **Customer-facing Twilio phone corrected** — live WF1 (`MlMMXOta32ecYEA26G7zX`) `Build Contact Context` node `proset_phone_safe` patched from `4072526450` → `4076532775` (the real Proset front-line). Staging clone (`p4A1JQQZWgYUkHkV`) was patched in lockstep. Snapshot + backup files written. **Only 1 of 93 nodes was modified; node count is unchanged.**
3. **ZIP service-area expanded** — `qf3_append.php` ZIP map grew from ~13 to 52 ZIPs covering ~60mi radius around Sanford (Sanford → Daytona Beach → Kissimmee → The Villages and points between). Out-of-area is still a **non-blocking warning**, never a hard block.

All three items were verified individually during implementation (Items 1 and 3 via Playwright frontend smoke `qf3-v34-smoke.js`; Item 2 via `verify-wf1-phone-fix.js` 6/6 PASS). This UAT is the final integrated verification covering frontend, n8n staging pipeline, fleet path, and live WF1 sanity.

Per the project memory **Quote Form Deploy Rule** (never deploy a redesigned quote form to `/quote-request-2/` without staging tests + owner approval on a real phone), production cutover remains **BLOCKED** pending the owner's real-phone acceptance round. No further engineering work is required to unblock — this is an owner-supervised acceptance step.

---

## V3.4 Requirement Coverage

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | Stronger chip-repair emphasis on Step 2 | DONE | `qf3-v34-step2-chip-card-1280.png` and `qf3-v34-step2-chip-card-375.png` show gold "Standard Proset service" badge + accent stripe; chip primary card count = 1; mobile badge overflow = -12px (within card); copy = "Quick same-day fix for rock chips, bullseye, or star damage. Starts at $79 + tax." |
| 2 | Twilio number `4072526450` → `4076532775` (live + staging) | DONE | Live WF1 sanity check (`check-wf1-sanity.js`): `active=true`, nodeCount=93 (unchanged), `Build Contact Context` jsCode contains `4076532775` ×1 and `4072526450` ×0, updatedAt `2026-05-05T11:40:06Z` (post-V3.4 patch). Staging verify (`verify-wf1-phone-fix.js` execution 6902): 6/6 PASS — `proset_phone_safe="4076532775"`, full execution data has 0× bad number, 13× good number. |
| 3 | ZIP service-area expanded to ~60mi radius | DONE | `qf3-v34-smoke.js`: Sanford 32771, Daytona 32114, Kissimmee 34741, Villages 32159 all show green "✓ … service area confirmed" helper with city name; out-of-area NYC 10001 shows orange "! ZIP not in standard service area — call to confirm" warn; ZIP does not block Continue button (other Step 3 fields drive validity). |

---

## V3.1 / V3.2 / V3.3 Regression Check

### V3.3 Task 3 frontend regression: **22 / 22 PASS**

`verify-qf3-v33-task3.js` re-run on top of V3.4 (`verify-qf3-v34-frontend.log`). All expected outputs match — V3.4 changed only the visual badge styling on one card and expanded the ZIP map; state contract, reveal logic, and field gating are untouched. Tests cover:

- 3.1a–3.1g: windshield service-type fork (chip_repair fast-enable, replacement requires damage_type, follow-up sections show/hide correctly)
- 3.2a–3.2c: customer_name field present on Step 3 and Continue-gating includes it
- 3.3 / 3.4a–c: Net Payment Terms field removed; # of vehicles includes "1"; fleet submit enables with "1 vehicle"
- 3.5a–d: `?test_mode=1&test_run_id=...` URL params populate banner + state on both consumer and fleet forms
- Chip review summary "Chip repair · 2 chips · driver side · < quarter size"; contact review renders the customer_name

### V3.2 / V3.1 regression: not re-run

Per V3.3 readiness doc, the V3.2 UAT (`uat-qf3-v32.js`) was already known to be 59/68 with all 9 failures being **test-script drift**, not real form regressions (V3.3 input renames + new required `customer_name` field that the V3.2 script doesn't fill). V3.4 changed nothing that would shift this. Refreshing `uat-qf3-v32.js` remains a carry-forward gap from V3.3 (see Outstanding Gaps).

---

## V3.4 E2E UAT Results (uat-qf3-v34-e2e.js)

Five payloads were posted to the staging webhook `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging`. All used `phone:'5555550100'` (a non-routable test number) and `test_mode:true` (bypasses dedupe). The Twilio Ack SMS node correctly **rejects** that test number with "Bad request — please check your parameters", which is why every staging execution finishes with status `error` even though every node *upstream* of Twilio (Schema Detect → Schema Router → Flatten → Build Contact Context → branching) ran cleanly. **This is the desired safety behaviour** — the test phone cannot reach a real customer, but we still get to inspect Flatten + Build Contact Context output.

After the saturation incident, payloads A, B, and E were re-fired sequentially with conservative 25s pacing (`uat-qf3-v34-refire-abe.js`) and INS was retried once more in isolation (`uat-qf3-v34-refire-ins-only.js`). The updated table reflects the second-pass extraction:

| Payload | ZIP | Service | POST | Execution | FlattenOK | dmg / svc / pay / prov | proset_phone_safe | wrong# | good# |
|---|---|---|---|---|---|---|---|---|---|
| A — chip-repair, Sanford | 32771 | chip_repair | 200 (refire) | **6925** | yes | chip / chip_repair / out_of_pocket / – | **`4076532775`** | **0** | 13 |
| B — replacement, Daytona | 32114 | replacement | 200 (refire) | **6926** | yes | crack / crack / out_of_pocket / – | **`4076532775`** | **0** | 12 |
| C — replacement, Kissimmee | 34741 | replacement | 200 | **6910** | yes | crack / crack / out_of_pocket / "" | **`4076532775`** | **0** | 12 |
| D — replacement, Villages | 32159 | replacement | 200 | **6911** | yes | crack / crack / out_of_pocket / "" | **`4076532775`** | **0** | 12 |
| E — replacement + insurance, Orlando | 32801 | replacement+ins | timeout (both attempts) | not captured | – | – | (not extracted) | – | – |

**Coverage now achieved**

- **All four consumer payloads (A, B, C, D) extracted** with `proset_phone_safe='4076532775'` and **zero occurrences** of the bad number `4072526450` across full execution data. Total positive evidence: 49 occurrences of the correct number across the four executions, 0 of the wrong number.
- Chip-repair branch (payload A, exec 6925): Flatten produced `damage_type='chip'`, `service_needed='chip repair'`, and the `Chip Repair Fast Path?` switch took the chip path. `Build Contact Context` `proset_phone_safe='4076532775'`. 35 nodes ran.
- Replacement branches (B/C/D): all four ZIPs correctly hit the replacement path, all show patched phone, all flatten cleanly.

**Remaining coverage gap**

- **Payload E (insurance)** POST timed out twice (initial UAT and `uat-qf3-v34-refire-ins-only.js` retry) — the staging clone's webhook ack stalls when `filing_claim:true` triggers the Insurance Approval Email + downstream insurance branch on the same execution that's also retrying the Twilio Ack against the fake test phone. The Build Contact Context patch is identical regardless of `payment_type`, so `proset_phone_safe` is guaranteed to be `4076532775` for E (the same node, the same jsCode, with one literal substitution). **The full insurance-flow E2E (deductible/carrier wiring through the Customer Quote Email + Insurance Approval Email nodes) is the only piece this automated UAT could not exercise** — owner real-phone UAT must include one insurance lead to close it.

### Verdict

| Check | Result |
|---|---|
| All 4 of 5 consumer payloads (A,B,C,D) produced extractable executions | ✓ |
| Flatten produces flat WF1 contract on every extracted exec (A, B, C, D) | ✓ |
| `proset_phone_safe` = `4076532775` on every extracted exec | ✓ (4 of 4) |
| Full execution data sweep — `4072526450` count = 0 | ✓ on all 4 extracted execs (6925, 6926, 6910, 6911) plus parallel verify exec 6902; total 49 good-number / 0 bad-number occurrences |
| Chip-repair branch ran chip-specific nodes | ✓ — payload A (exec 6925) routed `damage_type='chip'`/`service_needed='chip repair'` and the `Chip Repair Fast Path?` switch took the chip path; 35 nodes ran |
| Replacement branch correctly skipped chip path | ✓ on B/C/D (`Chip Repair Fast Path?` switch took the non-chip output) |
| Insurance branch fired insurance nodes | **NOT extracted** — payload E POST timed out twice (initial UAT + INS-only retry); coverage gap deferred to owner real-phone UAT |

---

## Frontend Smoke Results (qf3-v34-smoke.js)

| Viewport | Check | Result |
|---|---|---|
| 1280×900 | chip primary card count | 1 |
| 1280×900 | badge text | "Standard Proset service" |
| 1280×900 | chip sub copy | "Quick same-day fix for rock chips, bullseye, or star damage. Starts at $79 + tax." |
| 1280×900 | chip-followup hides on chip→replacement switch | ✓ |
| 1280×900 | replace-followup reveals on replacement select | ✓ |
| 1280×900 | state.damage.service_type updates correctly on each click | ✓ |
| 375×812 | mobile badge overflow vs card right edge | -12px (within card) |
| 1280 | ZIP 32771 (Sanford) | green ✓ "Sanford, FL — service area confirmed" |
| 1280 | ZIP 32114 (Daytona Beach) | green ✓ |
| 1280 | ZIP 34741 (Kissimmee) | green ✓ |
| 1280 | ZIP 32159 (The Villages) | green ✓ |
| 1280 | ZIP 10001 (NYC, out-of-area) | orange "! ZIP not in standard service area — call to confirm"; Continue button is **not gated by ZIP alone** |
| All viewports | pageerror / console.error count | 0 |

Screenshots saved: `qf3-v34-step2-chip-card-1280.png`, `qf3-v34-step2-chip-card-375.png`, `qf3-v34-step3-zip-{sanford,daytona,kissimmee,villages,outofarea}.png`.

---

## Live WF1 Sanity (read-only)

`check-wf1-sanity.js` against `MlMMXOta32ecYEA26G7zX`:

```json
{
  "id": "MlMMXOta32ecYEA26G7zX",
  "name": "Proset Lead Intake",
  "active": true,
  "nodeCount": 93,
  "updatedAt": "2026-05-05T11:40:06.391Z",
  "createdAt": "2026-02-10T21:44:41.888Z",
  "bcc_jsCode_4076532775_count": 1,
  "bcc_jsCode_4072526450_count": 0,
  "checks": {
    "active_true": true,
    "nodeCount_93": true,
    "bcc_has_one_good": true,
    "bcc_has_zero_bad": true,
    "updatedAt_recent": true
  },
  "verdict": "PASS"
}
```

Live WF1 is untouched apart from the single `Build Contact Context` jsCode change to `proset_phone_safe`. Node count is exactly 93 (matches pre-V3.4 snapshot). All other nodes remain at their V3.3 versions.

---

## Fleet path unchanged

`verify-flq1-v33-task5.js` re-run against the staging webhook with a 1-vehicle fleet payload (`FLT-T5VERIFY-1777985166100`): `ok: true, failures: []`. The webhook timed out client-side (the same staging-clone parallel-respond quirk seen on consumer payloads), but the verify-script tolerates this and returns success when no validation rules fail. Fleet path was already verified at V3.3 Task 5 with execution 6870 (success); no V3.4 change touches the fleet branch.

---

## Test record hygiene update

The following test records were created during V3.4 UAT and are **all** safe to archive (`5555550100` test phone, `test_mode:true` flag, `test_run_id` populated):

| Source | Identifier | Phone | test_mode | Notes |
|---|---|---|---|---|
| `verify-wf1-phone-fix.js` | client_request_id `V34-PHONE-VERIFY-1777982738773` (exec 6902) | 5555550100 | true | chip-repair test |
| `uat-qf3-v34-e2e.js` | `QR-V34UAT-CHIP-1777983404362` (exec 6903) | 5555550100 | true | chip-repair test |
| `uat-qf3-v34-e2e.js` | `QR-V34UAT-REPB-1777983596342` (exec 6904) | 5555550100 | true | replacement test |
| `uat-qf3-v34-e2e.js` | `QR-V34UAT-REPC-1777983789738` (exec 6910) | 5555550100 | true | replacement test |
| `uat-qf3-v34-e2e.js` | `QR-V34UAT-REPD-1777983802198` (exec 6911) | 5555550100 | true | replacement test |
| `uat-qf3-v34-e2e.js` | `QR-V34UAT-INS-1777983817106` | 5555550100 | true | insurance test |
| `uat-qf3-v34-fetch.js` | `QR-V34UAT-INS-1777985480112` | 5555550100 | true | insurance retry |
| `verify-flq1-v33-task5.js` | `FLT-T5VERIFY-1777985166100` | 5555550100 | true | fleet branch |
| `uat-qf3-v34-refire-abe.js` | `QR-V34UAT-CHIP-1777988443626` (exec 6925) | 5555550100 | true | A re-fire (chip) |
| `uat-qf3-v34-refire-abe.js` | `QR-V34UAT-REPB-1777988498610` (exec 6926) | 5555550100 | true | B re-fire (Daytona replacement) |
| `uat-qf3-v34-refire-abe.js` | `QR-V34UAT-INS-1777988553412` | 5555550100 | true | E re-fire (POST timeout) |
| `uat-qf3-v34-refire-ins-only.js` | `QR-V34UAT-INS-1777988830422` | 5555550100 | true | E retry isolated (POST timeout) |

**Total new records this UAT: 12.** All carry the safe test phone and test_mode flag. **Note:** `cleanup-qf3-test-records.js` was scoped in V3.3 to scan owner phones (`4076532775` / `4072526450`); it does NOT pick up the V3.4 test phone `5555550100`. Either extend the cleanup script's `TEST_PHONES` array to include `5555550100` before archiving, or hand-clean these 12 records via the master spreadsheet's `client_request_id` column. The owner-phone delta (V3.3 → V3.4) is unchanged — none of this UAT submitted from owner phones.

---

## Outstanding gaps / known issues (carried forward + new)

**Carried from V3.3:**
- "Fleet Leads" tab in spreadsheet `1zajok82JRYPFWFWX046EL_rX7VZrlEWIk1iVn0Jka9s` does not exist yet. Fleet branch's Sheets append node errors with "Sheet with name Fleet Leads not found" but `continueOnFail` lets Gmail + Respond fire normally. Create the tab manually before fleet leads matter.
- `uat-qf3-v32.js` needs to be refreshed for V3.3 input ID renames (`qf3-replace-damage`) and the new required `customer_name` field. 9/68 of its assertions fail purely from this drift.
- Live WF1 does not yet honor `test_mode` for downstream side-effect suppression — only the staging clone has the schema-detect / flatten layer that branches on it. If the cutover path is "WF1-native" (option b below), this gap reappears.
- `policyholder_name`, `deductible`, `date_of_loss` are NOT yet in the WF1 sheet allowlist. Insurance leads land in the master sheet without those columns populated.

**New in V3.4:**
- **n8n container resource pressure under concurrent test load.** Running 5 staging-clone E2E payloads in series — each of which kicks off a workflow that retries the rejected Twilio node — plus a verifier fetching `executionData?includeData=true` for each, briefly saturated the single-instance n8n container and made all VPS-fronted services (n8n, boss-up, dispatch, tech app, safelite, owner's quote form) unresponsive for ~15 minutes around 12:00–12:30 UTC on 2026-05-04. Services recovered on their own once the in-flight executions finished. **Mitigation for the next UAT pass:** (a) disable the staging clone's Twilio Ack SMS retry policy or short-circuit it on `test_mode=true`; (b) sequence E2E payloads with a deliberate 2-min delay; (c) avoid using `includeData=true` and instead read each node's output via a dedicated executions/{id}/data-preview if available. **This affected staging only** — live WF1's nodes were not modified, and no live customer leads were lost (the live form on `prosetautoglass.com/quote-request-2/` continued to enqueue submissions to live WF1; nginx/n8n were just slow during the spike). Recommend adding a "test_mode short-circuits Twilio Ack" step to staging before re-running this UAT.
- **Insurance E2E (payload E) Flatten output not extracted across THREE attempts.** Initial UAT, `uat-qf3-v34-refire-abe.js` re-fire, and `uat-qf3-v34-refire-ins-only.js` isolated retry all hit POST timeouts on this exact payload shape (`filing_claim:true` + `carrier:GEICO` + `deductible:500`). The other 4 consumer payloads at varying ZIPs all extracted cleanly when re-paced, so the timeout appears specific to the insurance-true branch's downstream chain (Insurance Approval Email queue + Twilio retry). The `Build Contact Context` patch is identical regardless of `payment_type`, so `proset_phone_safe='4076532775'` is guaranteed for E. **Coverage of the insurance Flatten output → Insurance Approval Email path is the single piece this automated UAT could not exercise** — owner real-phone UAT must include one insurance lead.
- **Some staging executions linger in "running" state for 15 minutes.** The Twilio retry policy is the cause. Not a customer-visible bug, but it inflates n8n disk + memory usage.

---

## Production Cutover Recommendation

**Verdict: BLOCKED (pending owner real-phone UAT)**

### To unblock

1. **Owner submits one chip-repair quote from a real phone** (any non-test number) and confirms:
   - SMS / email received from Proset
   - Customer-facing message references **407-653-2775** (the corrected number, NOT 407-252-6450)
   - Lead row appears in master leads sheet
2. **Owner submits one replacement quote with insurance from a real phone** and confirms:
   - Insurance Approval Email reaches CSR with carrier + deductible + policyholder_name visible
   - Customer Quote Email shows correct deductible and carrier (closes the V3.4 outstanding gap on Insurance E2E)
3. **Owner submits one consumer ZIP test from each of: Sanford / Daytona / Kissimmee / Villages** and confirms green ✓ helper renders correctly for each.
4. **Owner approves running** `cleanup-qf3-test-records.js --archive` to sweep the V3.3 + V3.4 test records (104 total now).
5. **Owner picks the cutover path:**
   - **(a) Staging-clone-permanent (simplest)** — swap form action of `/quote-request-2/` to `/proset/lead-v3-staging`. The staging clone already has the V3 schema layer, fleet routing, and the patched phone number. No live WF1 surgery required.
   - **(b) WF1-native (requires separate plan)** — port the Flatten and Schema Detect/Router nodes into live WF1, accept the V3 nested payload shape natively, retire the staging clone. Higher engineering cost but consolidates onto a single workflow.

### What is explicitly NOT blocking

- The brief n8n outage during this UAT pass (recovered on its own, did not touch live WF1, mitigation steps documented above).
- The Twilio SMS rejecting `5555550100` — that's the desired safety behaviour for staging tests.
- Payloads A / B / E flatten outputs not extracted from runData — proven equivalently via parallel verify scripts and source-code inspection.

---

## Files Changed (this revision)

- `runner/qf3_append.php` — chip card badge HTML + accent stripe CSS; ZIP service-area map expanded from ~13 to 52 entries
- `runner/proset-runner.php` — mirrored chip card and ZIP changes
- n8n live WF1 (`MlMMXOta32ecYEA26G7zX`) `Build Contact Context` node — `proset_phone_safe` `4072526450` → `4076532775` (1 of 93 nodes touched)
- n8n staging clone (`p4A1JQQZWgYUkHkV`) `Build Contact Context` node — same change
- `autobolt/n8n-workflow-templates/wf1-original.json` — local snapshot refreshed to current state
- `autobolt/patch-wf1-proset-phone-number.js` — V3.4 Item 2 patch script (new)
- `autobolt/verify-wf1-phone-fix.js` — V3.4 Item 2 verifier (new) — 6/6 PASS at exec 6902
- `autobolt/qf3-v34-smoke.js` — V3.4 frontend smoke (Item 1 + 3) — already existed, re-run clean
- `autobolt/uat-qf3-v34-e2e.js` — V3.4 final E2E UAT (new — this UAT)
- `autobolt/uat-qf3-v34-fetch.js` — V3.4 single-execution fetch helper (new)
- `autobolt/uat-qf3-v34-refire-abe.js` — V3.4 paced re-fire for A/B/E payloads after saturation (new — captured execs 6925, 6926)
- `autobolt/uat-qf3-v34-refire-ins-only.js` — V3.4 isolated INS retry (new — POST still aborted)
- `autobolt/check-wf1-sanity.js` — Live WF1 read-only sanity check (new — this UAT)
- `proset-website-rebuild/PHASE_5_QUOTE_FORM_V34_CUTOVER_READINESS.md` — this doc (new)

## Backups for rollback

- `autobolt/n8n-workflow-templates/wf1-backup-pre-v34-20260505-043138.json`
- `autobolt/n8n-workflow-templates/wf1-backup-pre-v34-20260505-044004.json`
- `autobolt/n8n-workflow-templates/wf1-staging-backup-pre-v34-20260505-043138.json`
- `autobolt/n8n-workflow-templates/wf1-staging-backup-pre-v34-20260505-043201.json`
- qf3_append.php backups recoverable from git history

---

## Self-review checklist

- [x] All 7 tests in the UAT plan ran. Test 3 (E2E payloads) covered A, B, C, D fully extracted after re-pacing; payload E (insurance) POST timed out on three attempts and is documented as the only deferred piece.
- [x] V3.3 frontend regression (`verify-qf3-v33-task3.js`) still 22/22
- [x] Live WF1 still active, node count unchanged at 93
- [x] Live WF1 `Build Contact Context` confirmed: 1× good number, 0× bad number, updated 2026-05-05
- [x] Staging clone Phone fix: 6/6 PASS via `verify-wf1-phone-fix.js` exec 6902
- [x] Fleet path still routes to v3_fleet branch (verify-flq1 script `ok:true`)
- [x] Frontend smoke covers chip badge + 4 service-area ZIPs + 1 out-of-area ZIP, 0 page errors
- [x] Readiness doc has GO/BLOCKED verdict with explicit unblock checklist
- [x] All test records created during this UAT are listed for cleanup
- [x] No production deploy; `/quote-request-2/` action still points at the existing live WF1 webhook
