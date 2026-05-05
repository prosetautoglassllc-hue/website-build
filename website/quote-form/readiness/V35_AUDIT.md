# V3.5 Phase 1 Audit Report

**Date:** 2026-05-04
**Scope:** Read-only discovery for V3.5 Quote Form revision (chip-repair flow restructure)
**Source files inspected:**
- `C:\Users\benkn\projects\proset-website-rebuild\runner\qf3_append.php` (2860 lines, V3.4)
- `C:\Users\benkn\projects\proset-website-rebuild\runner\flq1_append.php` (669 lines)
- `C:\Users\benkn\projects\proset-website-rebuild\runner\qf3_assets.php` (PNG card pipeline)
- Live: `https://prosetautoglass.com/quote-request-2/` (HTTP 200, 128,403 bytes)
- n8n WF1 `MlMMXOta32ecYEA26G7zX` (Proset Lead Intake, 93 nodes, active)
- n8n WF1 staging `p4A1JQQZWgYUkHkV` (Proset - Lead Intake v3 STAGING, 100 nodes, active)

---

## 1. Local/staging chip flow current state

### 1a. Windshield service cards
**File:** `runner\qf3_append.php` lines **1156–1175**
**Container:** `<div class="qf3-q-windshield" id="qf3-q-windshield">` (revealed when `glass_area === 'windshield'`)
**Group selector:** `<div class="qf3-radio-group qf3-service-cards" data-state-key="service_type">`

Three cards rendered as `<label class="qf3-radio qf3-service-card">`:

| Value | Header | Sub-copy | Notes |
|---|---|---|---|
| `chip_repair` | "Windshield chip repair" | "Quick same-day fix for rock chips, bullseye, or star damage. Starts at $79 + tax." | V3.4 marked as `qf3-service-card--primary` with `qf3-service-badge` "Standard Proset service" |
| `replacement` | "Windshield replacement" | "For cracks, long lines, shattered glass, or damage that can't be safely repaired." | |
| `not_sure` | "Not sure" | "Send the request and we'll help confirm the best option." | |

The cards are **text-only** today — there are NO inline SVGs and NO images. CSS at lines 1009–1024 styles them as text cards with the V3.4 yellow primary highlight on chip_repair.

### 1b. Chip followup section (CURRENT STATE — to be restructured in V3.5)
**File:** `runner\qf3_append.php` lines **1176–1198**
**Container:** `<div class="qf3-q-chip-followup" id="qf3-q-chip-followup" hidden>` — revealed only when `service_type === 'chip_repair'`

It contains **three** questions, all marked `(optional)`:

1. **Helper text (note):** line 1177
   ```html
   <p class="qf3-q-note">Chip repairs are structural repairs, not cosmetic. A small mark may still be visible after the repair.</p>
   ```
   Style at line 1001: italic, 11px, slate-gray.

2. **"How many chips? (optional)"** — lines 1178–1184
   `<div class="qf3-radio-group" data-state-key="chip_count">`
   - `value="1"`     → "1 chip"
   - `value="2"`     → "2 chips"
   - `value="3plus"` → "3+ chips"     ← V3.5 will replace with `value="3"` "3 chips"
   - `value="not_sure"` → "Not sure"

3. **"Where is the chip? (optional)"** — lines 1185–1191 ← **V3.5 will REMOVE entirely**
   `<div class="qf3-radio-group" data-state-key="chip_location">`
   - `value="driver"`    → "Driver side"
   - `value="passenger"` → "Passenger side"
   - `value="center"`    → "Center"
   - `value="not_sure"`  → "Not sure"

4. **"Is the chip smaller than a quarter? (optional)"** — lines 1192–1197
   `<div class="qf3-radio-group" data-state-key="chip_size_confirmed">`
   - `value="yes"` / `value="no"` / `value="not_sure"`
   (Decision pending — see Section 8.)

### 1c. State shape — `qf3State.damage`
**File:** `runner\qf3_append.php` line **340**
```js
damage: {
  glass_area: null, service_type: null, damage_type: null,
  chip_count: null, chip_location: null, chip_size_confirmed: null,
  side: null, window_position: null, condition: null,
  features: [], pickup_rear_glass_type: null, photo_url: null
}
```
Form version self-reports: `form_version: 'v3.3'` at line 343.

Reset references (need to be updated when removing `chip_location`):
- Line 1487–1489 (glass_area change handler)
- Lines 1525–1529 (service_type change handler when not chip_repair)
- Line 1532 (clear DOM inputs in chip-followup)

### 1d. Step 4 review summary — chip rendering
**File:** `runner\qf3_append.php` lines **2275–2299**

```js
if (d.glass_area === 'windshield') {
  if (d.service_type === 'chip_repair') {
    metaParts.push('Chip repair');
    var bits = [];
    if (d.chip_count) {
      var ccMap = { '1': '1 chip', '2': '2 chips', '3plus': '3+ chips', 'not_sure': 'count TBD' };
      bits.push(ccMap[d.chip_count] || d.chip_count);
    }
    if (d.chip_location) bits.push(d.chip_location + ' side');             // ← REMOVE in V3.5
    if (d.chip_size_confirmed === 'yes') bits.push('< quarter size');
    if (bits.length) metaParts.push(bits.join(' · '));
  }
```
**Action for V3.5:**
- Drop the `chip_location` line.
- Update `ccMap` to add `'3': '3 chips'` (and remove or keep `'3plus'` for legacy compat).

### 1e. Step 4 success state — chip pricing displayed?
**File:** `runner\qf3_append.php` lines **2178–2181, 2391–2436**

Submit button label:
```html
<span class="qf3-submit-label">Send my quote request</span>
<span class="qf3-submit-id">REQ · QR-XXXX-2026 →</span>
```
On success (line 2423):
```js
labelEl.innerHTML = "Request sent — we'll contact you shortly";
idEl.textContent = (window.qf3State.client_request_id || 'QR-???') + ' · LOGGED';
```

**The success state shows NO dollar amount.** No `$79`, no `quote_total`, no chip pricing breakdown. The customer is told "we'll contact you shortly" and the price is delivered out-of-band by SMS/email from WF1's Twilio chip SMS node.

The only `$79` reference in the entire form is the marketing copy on the chip_repair card sub-text (line 1163: "Starts at $79 + tax.").

### 1f. Existing PNG cards
**Source dir:** `C:\Users\benkn\projects\proset-website-rebuild\assets\vehicle-selection\cards\`
**Pipeline:** `runner\qf3_assets.php` `qf3_ensure_card_assets()` copies → `wp-content/uploads/quote/cards/<file>`
**Probe of live:** `https://prosetautoglass.com/wp-content/uploads/quote/cards/glass-windshield.png` → **HTTP 404**. The cards are NOT yet deployed to the live VPS (which is consistent with the V3 cutover not having happened).

24 PNGs in source dir — all VEHICLE/GLASS-AREA cards, **none for chip flow:**
```
box-truck-{rear-window,side-window,thumb,windshield}.png
cargo-van-{rear-window,side-window,thumb,windshield}.png
pickup-{rear-window,side-window,thumb,windshield}.png
sedan-{rear-window,side-window,thumb,windshield}.png
semi-truck-{rear-window,side-window,thumb,windshield}.png
suv-{rear-window,side-window,thumb,windshield}.png
```
Recommendation honored: **inline SVG for V3.5 chip cards** (no PNG additions needed).

### 1g. Fleet form (flq1) — chip references
**File:** `runner\flq1_append.php`
The only `chip` reference is in a banned-phrases list at line 644 (`'perfect chip repair'`). **No chip flow to maintain.** flq1 is unaffected by V3.5.

---

## 2. Live site chip flow (https://prosetautoglass.com/quote-request-2/)

- **HTTP code:** 200, 128,403 bytes
- **Form version:** **OLD pre-V3 form**, NOT QF3. Form ID is `<form id="prosetQuoteForm">`.
- **Webhook URL the live form posts to:** `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead` (this is the live WF1, NOT the staging path `/proset/lead-v3-staging`).
- **State shape:** Old form uses `state.region`, `state.damageType` (values like `"Chip(s)"`, `"Crack"`), with a JS function:
  ```js
  if (state.region === "front" && state.damageType === "Chip(s)") return "chip_repair";
  ```
  → maps to `service_type: "chip_repair"` or `"replace"` before posting. The flat post still includes legacy field names `damage_type`, `glass_position`, `service_needed`, etc.
- **Live form does NOT send** `chip_count`, `chip_location`, or `chip_size_confirmed` — those are V3-only fields.
- **Live form is V3 yet?** **NO.** The V3 cutover has not happened. Customers today see the old form. (`mi_version = '10.1.3'` is the MonsterInsights plugin string — not a form version. Form is identifiable by `<form id="prosetQuoteForm">` markup, region/damageType state shape, and absence of any qf3 selectors.)

---

## 3. Live n8n WF1 (`MlMMXOta32ecYEA26G7zX`) chip pricing

### 3a. Chip Repair Fast Path? (Switch trigger)
Node name: **`Chip Repair Fast Path?`** (`n8n-nodes-base.if`)
Condition (boolean, single):
```
{{ /chip/i.test(($json.damage_type || "").toString())
   || /chip/i.test(($json.service_needed || "").toString()) }}
```
Triggers on regex `/chip/i` against either `damage_type` or `service_needed`. The current Flatten layer normalizes both to `'chip'` / `'chip repair'` for chip_repair leads.

### 3b. Chip pricing — hardcoded in `Build Contact Context` (Code node)
This is the ONLY pricing calculation for chips. Relevant block:
```js
const isChipRepair = /chip/i.test(safe(lead.damage_type)) || /chip/i.test(safe(lead.service_needed));

let beforeNum = toNum(lead.final_quote_before_tax ?? lead.quote_before_tax ?? lead.mygrant_price ?? lead.pilkington_price);
let taxNum    = beforeNum != null ? round2(beforeNum * 0.07) : null;
let afterNum  = beforeNum != null ? round2(beforeNum + taxNum) : null;

if (isChipRepair) {
  beforeNum = 79;                   // ← HARDCODED first-chip base
  taxNum    = round2(beforeNum * 0.07);   // 5.53
  afterNum  = round2(beforeNum + taxNum); // 84.53
}
// ...
const chipNote = 'First chip is $79.00 plus 7% FL tax. Additional chips are $10.00 each at appointment.';

const manualSmsText = isChipRepair
  ? ('Hi ' + customerNameSms + ', your Proset Auto Glass quote. Chip repair pricing: '
     + 'first chip ' + quoteBeforeFmt + ' before tax ('
     + quoteAfterFmt + ' after 7% FL tax). '
     + 'Additional chips are $10.00 each at appointment. '
     + 'Book here: ' + square + '. Thank you! - Proset Auto Glass')
  : (...);

return [{ json: {
  ...lead,
  chip_repair_selected: isChipRepair ? 'Yes' : 'No',
  chip_pricing_note:    isChipRepair ? chipNote : (lead.chip_pricing_note || ''),
  ...
  manual_sms_text: manualSmsText,
}}];
```

### 3c. Pricing facts
| Quantity | Logic | Today's behavior |
|---|---|---|
| 1st chip base | hardcoded `79` | $79.00 + tax = $84.53 |
| **Additional chips** | NOT computed in WF1 | mentioned in SMS copy as "$10.00 each at appointment" — **NOT charged via the flow today** |
| Tax | `* 0.07` (7% FL) | applied |
| `chip_count` | **NOT consumed anywhere** | Flatten passes it through to the sheet but no WF1 logic reads it |

### 3d. Where each V3 chip field is consumed in WF1
Searched all 93 WF1 nodes:

| Field | Consumed in WF1? | Location |
|---|---|---|
| `chip_count` | **NO** | Zero references. Flatten layer (in staging) exports it for sheet logging only. |
| `chip_location` | **NO** | Zero references. Removing it from the form is **safe** for n8n. |
| `chip_size_confirmed` | **NO** | Zero references. Removing it from the form is safe for n8n. |

This is a very strong "safe to remove" signal — none of the three followup fields drive any pricing or routing logic in WF1 today.

### 3e. Customer Quote Email — chip-aware?
Node name: **`Customer Quote Email`**. Searched the email body for `chip` — **zero matches**. The Customer Quote Email is the standard non-chip path; the chip path in WF1 short-circuits BEFORE this node fires. Chip leads are notified via the Twilio SMS + CSR email, not Customer Quote Email.

### 3f. Twilio Chip SMS template (exact body)
Node name: **`Send Twilio SMS (Chip Repair)`**, type `n8n-nodes-base.twilio`.
- `from`: `+18446814195`
- `to`: derived from phone, normalized to `+1XXXXXXXXXX`
- `message` (n8n expression):
```
{{ (($json.manual_sms_text || "").toString().trim()
    || ("Hi " + ($json.customer_name_safe || "there")
        + ", this is Ben with Proset Auto Glass. "
        + "Chip repair pricing: first chip $79.00 before tax "
        + "($84.53 after 7% FL tax). "
        + "Additional chips are $10.00 each at appointment. "
        + "Book here: " + ($json.square_booking_link || "") + "."))
    + "\nReply STOP to opt out" }}
```
**Live behavior:** `manual_sms_text` is always populated by Build Contact Context (section 3b), so the fallback string is dead code. The actual SMS that goes out is the `manual_sms_text` body from Build Contact Context.

### 3g. Chip Repair CSR Email
Subject: `🔧 Chip Repair Lead | {{customer_name}} | {{phone}}`
Body lists Customer / Phone / Vehicle / Glass / Damage / Lead ID / Source. **No price displayed in CSR email.** Footer note: "✅ Twilio SMS was sent automatically. Call to follow up if needed."

---

## 4. Staging clone (`p4A1JQQZWgYUkHkV`)

- 100 nodes (vs WF1's 93). Active.
- Chip-related nodes present (same names as WF1):
  `Chip Repair Fast Path?`, `Send Twilio SMS (Chip Repair)`, `Chip Twilio Sent?`, `Restore Chip Twilio Lead Data`, `Chip Repair CSR Email`, plus shared `Build Contact Context`.
- **Diff vs WF1 for all chip nodes (Build Contact Context, Chip Repair Fast Path?, Send Twilio SMS (Chip Repair), Chip Repair CSR Email): IDENTICAL.** Pricing is inherited unchanged from WF1.
- `Flatten v3 → WF1 contract` (Code node, line-by-line confirmed) DOES pass `chip_count`, `chip_location`, `chip_size_confirmed` through:
  ```js
  chip_count:           d.chip_count || '',
  chip_location:        d.chip_location || '',
  chip_size_confirmed:  d.chip_size_confirmed === true || d.chip_size_confirmed === 'true' ? 'Yes' : 'No',
  ```
  These are appended for sheet logging; WF1 ignores extras (confirmed in Section 3d).
- **Implication:** Any change to `chip_count` slugs (`3plus` → `3`) only affects what gets logged to the spreadsheet. Pricing is unaffected.

---

## 5. Twilio chip message — exact template

(Already fully quoted in Section 3f.)

The runtime SMS body is the `manual_sms_text` string built in `Build Contact Context`:
> Hi {first_name_or_"there"}, your Proset Auto Glass quote. Chip repair pricing: first chip $79.00 before tax ($84.53 after 7% FL tax). Additional chips are $10.00 each at appointment. Book here: https://booking.prosetautoglass.com. Thank you! - Proset Auto Glass

The `\nReply STOP to opt out` suffix is appended by the Twilio node expression.

**Chip-count awareness:** None. The SMS does NOT vary by `chip_count`. It always says "first chip $79.00" and "Additional chips are $10.00 each at appointment". V3.5 spec wants per-count totals (1=$79, 2=$94, 3=$109) — this is a NEW capability.

---

## 6. Step 4 form-side quote display

**The form does NOT display a $ amount on submit.** Confirmed by reading `qf3_step4()` HTML (lines 2128–2204) and `qf3_step4_js()` submit handler (lines 2391–2436):

- Pre-submit: button reads "Send my quote request"
- Post-submit success: label flips to **"Request sent — we'll contact you shortly"**
- No DOM placeholder for chip pricing exists in step 4 today.

So the V3.5 spec item "Add chip pricing: $79 first chip + $15 each additional + tax (1=$79, 2=$94, 3=$109)" is a NEW UI addition — there is nothing to update, only to add. This means the form WILL need to do its own pricing math if we want to show a number on the chip card or in the review/success state.

---

## 7. Test scripts referencing `chip_location` / `chip_size_confirmed`

Searched both repos. All hits in active scripts (excluding node_modules + WF1 backup JSON):

| File | Lines | What it asserts |
|---|---|---|
| `autobolt\verify-wf1-phone-fix.js` | 103, 104 | Sends `chip_count: '1', chip_size_confirmed: true` (no chip_location) |
| `autobolt\verify-qf3-v33-task3.js` | 109 | `chip_count:'2', chip_location:'driver', chip_size_confirmed:'yes'` |
| `autobolt\uat-qf3-v34-refire-abe.js` | 50 | `chip_count: '1', chip_location: 'driver', chip_size_confirmed: true` |
| `autobolt\uat-qf3-v34-fetch.js` | 66, 67 | Asserts `flatten_chip_count`, `flatten_chip_location` are present in flatten output |
| `autobolt\uat-qf3-v34-e2e.js` | 75–77 | `chip_count: '1', chip_location: 'driver', chip_size_confirmed: true` |
| `autobolt\qf3-test-flatten-staging.js` | 38–40, 144 | `chip_count:'1', chip_location:'driver_view', chip_size_confirmed:true`; later asserts these survive flatten |
| `autobolt\qf3-n8n-add-flatten-node.js` | 175–177 | This is the SETUP script that wrote the Flatten node code; it sets the field defaults |
| `proset-website-rebuild\runner\proset-runner.php` | 25368, 26214, 26221, 26516, 26517, 26554, 26555, 27314, 27315 | This is the aggregated bundled output (proset-runner.php is the published runner combining all _append.php). These lines are auto-derived from qf3_append.php and will update when qf3 is rebuilt. |
| `proset-website-rebuild\backups\backup-2026-05-05-*.json` | various | Snapshots — historical, no action |
| `autobolt\n8n-workflow-templates\wf1-staging-backup-pre-v34-20260505-043201.json` | snapshot | Pre-V3.4 backup — no action |

**Action for V3.5:** Update the 6 active autobolt test scripts to remove `chip_location` from payloads and update `chip_count` slugs (`3plus` → `3`). Also update `qf3-n8n-add-flatten-node.js` (the flatten setup script) if we want to drop `chip_location` from the flatten output — though leaving it as `chip_location: ''` is harmless since WF1 doesn't read it.

---

## 8. Critical findings

### Blockers / risks
1. **None of the three V3 chip fields (`chip_count`, `chip_location`, `chip_size_confirmed`) is consumed by WF1 pricing or routing.** They're only logged to the Google Sheet via the staging Flatten node. **Removing `chip_location` is safe** for n8n. **Restructuring `chip_count` slugs is safe** for n8n routing (regex `/chip/i` fires off `damage_type`, not count).
2. **Sheet logging.** If the spreadsheet has a `chip_location` column, removing the field will leave it blank — not break anything. If the spreadsheet has `chip_count` formulas keyed off the literal `'3plus'`, those will break when we send `'3'`. Unknown without inspecting spreadsheet schema.
3. **Live form is the OLD pre-V3 form, not QF3.** This audit's V3-related flow exists only in staging. So the "remove `chip_location`" change carries zero risk for live customers — it only affects the staging form path. Live customers continue posting `damageType: "Chip(s)"` to the live `/proset/lead` webhook regardless.
4. **`chip_size_confirmed` decision** — should V3.5 keep or remove? Audit input:
   - WF1: not consumed at all.
   - Staging Flatten: passed through as `'Yes'`/`'No'` to sheet only.
   - Form Step 4 review: line 2287 displays `'< quarter size'` if `'yes'`.
   - V3.5 user spec says "remove or restructure" — recommend **REMOVE entirely** (consistent with the "honest copy / simpler chip flow" goal). Zero downstream consumers.

### Pricing-logic constraints
- The single source of truth for chip pricing is **WF1 `Build Contact Context` jsCode (line 35: `beforeNum = 79`)**. Hardcoded.
- The "$10.00 each additional" copy is in the SMS template only; not actually charged.
- V3.5 wants $15/additional (1=$79, 2=$94, 3=$109). This requires:
  - Updating `Build Contact Context` to compute `beforeNum` from `chip_count`.
  - Updating the SMS template `chipNote` and `manual_sms_text` strings.
  - Decision: do we change the price-per-additional from $10 to $15? (User spec says $15.) This is a business-pricing change, not just UI.

### Cutover risks (live vs staging)
- Cutover today would change customer-facing copy (chip helper text, card design). Pricing remains $79 base on staging today, same as live WF1. Once we add per-count logic, both `/proset/lead` (live) and `/proset/lead-v3-staging` (staging clone) routes through `Build Contact Context` — they share the node. So a chip-pricing change in WF1 affects BOTH live old-form leads AND staging new-form leads simultaneously.
- The old form does NOT send `chip_count`, so a chip-count-aware Build Contact Context must default safely to 1 chip when the field is missing/blank.

---

## 9. Recommended implementation plan summary

| V3.5 item | Recommended path |
|---|---|
| **1. Restructure chip-repair flow (cleaner cards, illustrations in bordered boxes)** | Edit `qf3_append.php` lines 1156–1175 (service cards) — keep three cards but add inline-SVG slot to each. Reuse `.qf3-service-card` styles at lines 1009–1023. No PHP function changes; pure markup + CSS. |
| **2. Remove "Where is the chip?" question (chip_location)** | (a) Delete lines 1185–1191 in `qf3_append.php`. (b) Delete `chip_location: null` from state init at line 340. (c) Delete chip_location resets at lines 1488, 1526. (d) Remove chip_location summary line 2286. (e) (Optional cleanup) Drop `chip_location` from staging Flatten node — but harmless to leave. (f) Update 5 autobolt test scripts (Section 7). **Zero n8n WF1 changes needed.** |
| **3. Restructure "How many chips?" to 1/2/3/Not sure** | Change line 1182 `value="3plus"` → `value="3"`, label `"3+ chips"` → `"3 chips"`. Update ccMap at line 2283 to add `'3': '3 chips'` (keep `'3plus'` mapping for back-compat with sheet history if you like). |
| **4. Replace misleading helper text** | Edit line 1177 `<p class="qf3-q-note">` to honest copy, e.g. "Repair restores structural integrity. The chip mark may remain visible after repair — repair improves safety, not appearance." |
| **5. Add chip pricing display ($79 + $15/additional + tax)** | Two layers needed: <br/>**(a) Form-side preview** — add a small price line to the chip_repair card subtitle and/or in the chip-followup section that updates based on `chip_count` selection. Compute `total = 79 + 15*(count-1)` then `* 1.07`. Pure JS, no backend dependency. <br/>**(b) Backend WF1 update** — modify `Build Contact Context` jsCode lines 28–47 to read `lead.chip_count` (mapping `'1'/'2'/'3'/'3plus'/'not_sure'` → numeric count, default 1) and compute `beforeNum = 79 + 15 * (n - 1)`. Update `chipNote` and `manual_sms_text` strings to match. **This is one node edit in WF1, applies to both live and staging.** |
| **6. Inline SVG illustrations for service cards** | Build 3 minimal SVGs (chip starburst, crack line, question mark) and inline in lines 1162, 1167, 1172. No asset pipeline change. The 24 existing PNG cards in `assets/vehicle-selection/cards/` are unaffected (different feature — vehicle selection). |
| **7. Full local-vs-live inspection** | Already done in this audit. Live form is OLD pre-V3, posts to `/proset/lead`; staging form is V3.4 (qf3_append.php), posts to `/proset/lead-v3-staging`. Both routes funnel through the same WF1 chip pricing logic via `Build Contact Context`. Cutover from old form to V3 is a separate, gated decision documented in `PHASE_5_QUOTE_FORM_V33_CUTOVER_READINESS.md`. |

### Cleanest sequence
1. Form-only edits to `qf3_append.php` (items 1, 2, 3, 4, 6 above).
2. Defer chip_size_confirmed decision: recommend remove in same PR as item 2.
3. Update 6 autobolt test scripts to drop `chip_location`, update `chip_count` slugs.
4. WF1 `Build Contact Context` patch (item 5b) — single Code node, can be done via API patch script in autobolt/. Will affect old-form leads too, but old form doesn't send `chip_count` so default-to-1 keeps current behavior intact.
5. Form-side pricing JS (item 5a) — local-only display; no backend change required for the math.
6. Validate against staging webhook with the 6 updated test scripts before any cutover.
