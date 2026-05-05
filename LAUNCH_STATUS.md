# Launch Status

**As of:** 2026-05-04 (post-V3.8b)
**Verdict:** **READY FOR OWNER REAL-PHONE UAT — production cutover BLOCKED on owner approval.**

---

## Current state

| | |
|---|---|
| Quote form version | **V3.8b** |
| Local review URL | http://prosetautoglass.local/quote-request-2/ |
| Live customer URL | https://prosetautoglass.com/quote-request-2/ (still legacy, pre-V3) |
| Staging webhook | `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging` |
| Live webhook | `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead` |

The V3.x staging form has been verified end-to-end across 8 release cycles. Live customers still see the legacy form because the cutover (form action swap) has not been approved.

---

## What's done

- All eight planned V3.x revisions delivered (V3.1 → V3.8b)
- Submit-state hang resolved (V3.8 + V3.8b)
- Live WF1 patches applied: V3.4 phone correction, V3.5 chip pricing math
- Staging clone fully wired with Schema Detect → Schema Router → Flatten + telephony guards
- Encoding mojibake cleaned across all three form sources (`qf3_append.php`, `flq1_append.php`, `proset-runner.php`)
- Branded chip-repair / replacement card images optimized (96.5KB total Step 2 image weight, CLS=0)
- Inline VIN decode on Step 3 for insurance leads
- 52 ZIPs covered in the service-area map
- Frontend smoke 37–46 of 46 PASS depending on revision
- Live WF1 sanity verified across each revision (active, 93 nodes, V3.4/V3.5 patches preserved)

---

## Submit-hang root cause + fix (post-mortem)

### Symptoms
Owner submitted the staging form. Button entered "Transmitting quote" state and never reached SUCCESS or ERROR.

### Root cause
1. Staging clone's Schema Router fanned `v3_consumer` output to BOTH `Default - Respond` (terminal) AND the WF1 chain in parallel. n8n's `responseMode: 'responseNode'` with parallel branches sometimes holds the webhook connection open until the entire chain completes.
2. The WF1 chain hung at `Send Customer Ack SMS` because Twilio rejected the synthetic test phone `5555550100` and the executor retried.
3. Accumulated `running` executions filled the n8n queue and saturated the container.
4. The owner's frontend had no timeout, so `fetch()` never resolved — button stuck on "Transmitting" indefinitely.

### Fixes
- **V3.8 frontend:** 15s `AbortController` + resilient response parser + fallback error copy referencing 407-653-2775.
- **V3.8 backend:** replaced terminal-parallel `Default - Respond` with two pass-through `Respond` nodes (one per consumer branch) that fire FIRST in the chain, then continue downstream. Webhook now closes in ~1s regardless of chain duration.
- **V3.8b backend:** added telephony guards (`Gate Ack SMS` extended, `Gate Chip Repair SMS` new) that bail when `test_mode === true` OR phone last-10 is `5555550100`. Test submissions now finish in ~1.0s `status=success` instead of 168s `status=error`. No more accumulation possible.
- **Emergency tooling:** `automation/n8n/patch-scripts/v38-emergency-n8n-restore.js` SSH-restarts the n8n container if a future incident occurs.

### Verification
- Webhook responds in ~750–1500ms with `{"ok":true,"status":"received","branch":"v3_consumer","client_request_id":...}`
- 5/5 form flow types reach SUCCESS state in <5 seconds in Playwright UAT
- 0 occurrences of `4072526450` in any extracted execution
- Live WF1 untouched; all V3.4/V3.5 patches intact
- V3.7 frontend regression: 37/37 PASS

---

## Recommended final tests before cutover

These are the owner real-phone UAT steps that unblock production. None are automated — they require a human submitting from a real phone the owner controls.

1. **Walk the staging URL** http://prosetautoglass.local/quote-request-2/
   - Confirm the new windshield image cards render (chip + replacement)
   - Confirm header icon shows the windshield silhouette (not the old generic shape)
   - Walk Step 1 → Step 4 across each path: chip repair, windshield replacement, side window, rear window, insurance with inline VIN
   - Verify no white/cream stripe between sections
   - Verify Step 4 review cards render clean separators (no `Â·` artifacts)
   - Confirm submit reaches SUCCESS state cleanly each time (no hang)
2. **Submit one chip-repair quote from a real phone (the owner's personal mobile, not 407-653-2775)** to the staging URL:
   - Confirm SMS arrives with correct chip price and references **407-653-2775** (not 4072526450)
   - Confirm CSR notification email arrives
   - Confirm a row appears in the master leads spreadsheet
3. **Submit one insurance quote from a real phone, using the inline VIN decode flow:**
   - Skip VIN on Step 1 (manual entry). Toggle insurance ON on Step 3. Type VIN, click Decode VIN. Confirm decode succeeds and submit unblocks.
   - Confirm Insurance Approval Email reaches CSR with VIN + carrier + deductible + policyholder_name visible
   - Confirm Customer Quote Email shows correct deductible and carrier
4. **Submit a ZIP test from each major service-area city** to confirm green-vs-orange helper:
   - Sanford 32771 → ✓ green
   - Daytona 32114 → ✓ green
   - Kissimmee 34741 → ✓ green
   - The Villages 32159 → ✓ green
   - Out-of-area (e.g. NYC 10001) → orange "call to confirm" warning, but still submittable
5. **Approve test-record cleanup** by running `node testing/cleanup/cleanup-qf3-test-records.js --archive` (after first running `--inventory` to confirm count).
6. **Pick the cutover path:**
   - **(a) Staging-clone-permanent (recommended):** swap the form action of `/quote-request-2/` from `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead` to `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging`. Staging clone has all V3.0–V3.8b patches; live WF1 stays as a safety net for any direct integrations.
   - **(b) WF1-native (separate plan):** port Schema Detect + Schema Router + Flatten + Respond pass-through into live WF1, then retire the staging clone. Higher engineering cost; consolidates onto one workflow.

---

## Carry-forward gaps (non-blocking)

| Item | Notes |
|---|---|
| `Fleet Leads` spreadsheet tab missing | Fleet branch's Sheets append silently fails (`continueOnFail`); Gmail + Respond still fire. Create the tab manually before fleet leads start arriving in volume. |
| Staging clone executions API takes 25s+ to surface for some payloads | Pre-existing latency. UAT polling occasionally times out. Customer-facing experience unaffected (V3.8 decoupling). |
| Test phone `5555550100` Twilio rejection | Now bypassed by V3.8b telephony guard. No accumulation possible. |
| Header SVG geometry may want owner iteration | The windshield silhouette is recognizable but the exact path can be tuned if a different style is preferred. |

---

## Production cutover gates (summary)

- [ ] Owner walks staging URL, confirms each flow reaches SUCCESS
- [ ] Owner submits one chip-repair quote from real phone — SMS/email correct, references 407-653-2775
- [ ] Owner submits one insurance quote using inline VIN decode — Insurance Approval Email correct
- [ ] Owner approves `cleanup-qf3-test-records.js --archive`
- [ ] Owner picks cutover path (a) or (b)
- [ ] (Engineering action) execute the chosen cutover

Until every box above is checked, **production stays as-is**.
