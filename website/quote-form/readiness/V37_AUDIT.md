# V3.7 Phase 1 Audit

**Source:** `C:\Users\benkn\projects\proset-website-rebuild\runner\qf3_append.php` (2,852 lines, May 5 build)
**Mirror:** `runner\proset-runner.php` (28,549 lines)
**Method:** read-only static inspection. Playwright screenshots were attempted but skipped — Chromium binary is not installed (`npx playwright install` would be needed). Findings below are byte-level from source.

---

## Area 1 — Step 1 VIN decode logic

### VIN input (Step 1 Vehicle entry)
- **Markup:** `runner/qf3_append.php:248`
  ```html
  <input class="qf3-vin-input" id="qf3-vin" placeholder="Enter VIN" maxlength="17" autocomplete="off">
  ```
- **Decode button:** line `249`
  ```html
  <button class="qf3-vin-decode" id="qf3-vin-go" type="button">DECODE <span class="qf3-arrow">&rarr;</span></button>
  ```
- **Status line:** line `252` — `<div class="qf3-vin-status" id="qf3-vin-status"></div>`. Class swaps between `qf3-vin-loading` / `qf3-vin-success` / `qf3-vin-error` and is visible only when one of those is set (CSS rules `runner/qf3_append.php:135-140`).

### VIN normalize / filter
- `vinFilter(s)` at `runner/qf3_append.php:804` — uppercase, strip illegal characters, max 17.
- Wired on `input` event: line `815-820`.

### Decode handler (anonymous click listener)
- **Lines `runner/qf3_append.php:837-906`** (the decoder is an inline anonymous arrow inside the wrapping IIFE that starts at line ~336; it is **not a named, reusable function** today — this is the key constraint for V3.7 reuse).
- **Endpoint:** `https://n8n.srv1325345.hstgr.cloud/webhook/proset/vin-decode` (line `848`). POST with `Content-Type: application/json`, body `{ "vin": "<17-char>" }`. Matches project memory (KMt05wq53JbXbGJT — Proset VIN Decode Proxy).
- **Response shape:** `{ ok, error?, year, make, model, trim, body_class, raw_body_class }`.

### Validation gate (Step 1 Continue button)
- `qf3CheckStep1Validity()` at `runner/qf3_append.php:677-684`. Requires `vehicle.year && vehicle.make && vehicle.model`. **VIN is NOT required to advance Step 1** — it is a shortcut, not a gate. (The Step 3 V3.6 insurance path is the only place VIN is required, see below.)

### Success callback — what gets populated
Lines `854-899`:
1. `window.qf3State.vehicle.vin = v` (raw 17-char VIN)
2. `qf3DetectBodyType(make, model, body_class)` → `vehicle.body_type` + `vehicle.body_type_source` ('vin_decode' / 'model_lookup' / 'make_default' / 'unknown')
3. `qf3UpdatePreviewBodyClass()` redraws the visible body-class label
4. Cascading select-dispatch with staggered `setTimeout` (80 / 160 / 240 ms) so year→make→model→trim cascade can rebuild option lists between steps. Uses `ensureOption(sel, val)` (line `820-835`) to inject options the static cascade may not contain.
5. Adds `is-autofilled` class to all four selects (line `893`)
6. Status line becomes:
   ```js
   vinStatus.innerHTML = String.fromCharCode(0x2713) + ' DECODED &middot; ' + year + ' ' + make + ' ' + model
                       + (trim ? ' &middot; ' + trim : '') + ' &middot; BODY: ' + bodyClass;
   ```
   Note this success path uses HTML entities `&middot;` (correct, no mojibake).

### Failure handling
- HTTP-level error (catch): line `901-904` — `' Network error: <msg> ... fill manually below'` with class `qf3-vin-error` (orange).
- Soft failure (`data.ok === false`): line `855-858` — `' Decode failed: <error> ... fill manually below'`.
- Both leave state untouched and the manual cascade visible. Continue stays disabled until manual selection picks year+make+model.

### V3.6 "Go back to Step 1" warning (to be replaced in V3.7)
- **Element:** `runner/qf3_append.php:1789-1792`
  ```html
  <div class="qf3-helper" id="qf3-ins-vin-warn"
       style="display:none;color:#E07A00;background:rgba(224,122,0,.08);
              border:1px solid rgba(224,122,0,.40);border-radius:6px;
              padding:10px 12px;margin-top:6px">
    <b>VIN required for insurance claims.</b> Enter your VIN on Step 1 (or scan it from your dashboard) before submitting.
    <a href="#" id="qf3-ins-vin-back" style="color:#F2C200;text-decoration:underline">Go back to Step 1</a>
  </div>
  ```
- **Visibility toggle:** `qf3CheckStep3Validity()` at `runner/qf3_append.php:2019-2042`. Sets `warn.style.display = insVinMissing ? 'block' : 'none'` whenever insurance path lacks `vehicle.vin`.
- **"Go back" link handler:** `runner/qf3_append.php:2007-2013`
  ```js
  insVinBack.addEventListener('click', function(e) {
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('qf3:edit-step', { detail: { step: 1 } }));
  });
  ```

### Recommended Step 3 inline implementation (V3.7)

**The current decode handler is not factored as a reusable function.** Step 1 — refactor first; otherwise we duplicate the n8n call + cascade logic.

Sketch:

```js
// In Step 1 IIFE, expose a globally callable decoder.
window.qf3DecodeVin = function (vin, opts) {
  // opts: { onSuccess, onError, onLoading, populateSelects, statusEl }
  vin = (vin || '').toUpperCase();
  if (vin.length !== 17) {
    opts.onError && opts.onError({ reason: 'length', length: vin.length });
    return Promise.resolve({ ok: false, error: 'length' });
  }
  opts.onLoading && opts.onLoading(vin);
  return fetch('https://n8n.srv1325345.hstgr.cloud/webhook/proset/vin-decode', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vin: vin })
  })
  .then(function (r) { return r.json(); })
  .then(function (data) {
    if (!data.ok) { opts.onError && opts.onError(data); return data; }
    window.qf3State.vehicle.vin = vin;
    var detected = window.qf3DetectBodyType(data.make, data.model, data.body_class);
    window.qf3State.vehicle.body_type = detected.type;
    window.qf3State.vehicle.body_type_source = detected.source;
    if (opts.populateSelects) { /* original cascade-dispatch block */ }
    window.qf3UpdatePreviewBodyClass && window.qf3UpdatePreviewBodyClass();
    opts.onSuccess && opts.onSuccess(data);
    return data;
  })
  .catch(function (err) { opts.onError && opts.onError({ reason: 'network', message: err.message }); });
};
```

Then on Step 3 insurance pane, replace the helper at `runner/qf3_append.php:1789-1792` with an inline VIN field that reuses the decoder (no `populateSelects` since selects don't exist on Step 3):

```html
<div class="qf3-field qf3-fields-full" id="qf3-ins-vin-field" style="display:none">
  <label class="qf3-field-label" for="qf3-ins-vin-input">
    VIN <span class="req">REQUIRED FOR INSURANCE</span>
  </label>
  <div class="qf3-vin-input-wrap">
    <input type="text" id="qf3-ins-vin-input" class="qf3-input is-mono" maxlength="17" placeholder="17 characters">
    <button type="button" class="qf3-vin-decode" id="qf3-ins-vin-decode">DECODE <span class="qf3-arrow">&rarr;</span></button>
  </div>
  <div class="qf3-vin-status" id="qf3-ins-vin-status"></div>
</div>
```

```js
var vinFld = document.getElementById('qf3-ins-vin-field');
var vinInp = document.getElementById('qf3-ins-vin-input');
var vinBtn = document.getElementById('qf3-ins-vin-decode');
var vinSt  = document.getElementById('qf3-ins-vin-status');

// Show inline VIN whenever insurance path is on AND no VIN yet
function syncStep3VinField() {
  var i = (window.qf3State && window.qf3State.insurance) || {};
  var v = (window.qf3State && window.qf3State.vehicle) || {};
  vinFld.style.display = (i.filing_claim && !v.vin) ? 'block' : 'none';
}
// pre-populate if user already entered VIN on Step 1
if (window.qf3State.vehicle.vin) vinInp.value = window.qf3State.vehicle.vin;

vinBtn.addEventListener('click', function () {
  window.qf3DecodeVin(vinInp.value, {
    populateSelects: false,
    onLoading: function (v) {
      vinSt.textContent = String.fromCharCode(0x25EF) + ' DECODING ' + v + '...';
      vinSt.className = 'qf3-vin-status qf3-vin-loading';
    },
    onSuccess: function (data) {
      vinSt.innerHTML = String.fromCharCode(0x2713) + ' DECODED &middot; '
        + (data.year || '?') + ' ' + (data.make || '?') + ' ' + (data.model || '?');
      vinSt.className = 'qf3-vin-status qf3-vin-success';
      window.qf3CheckStep3Validity();   // re-evaluates Continue + hides field
    },
    onError: function (e) {
      vinSt.textContent = String.fromCharCode(0x2717) + ' ' + (e.reason === 'length'
        ? 'VIN must be exactly 17 characters — entered ' + e.length
        : 'Decode failed — ' + (e.message || e.error || 'unknown'));
      vinSt.className = 'qf3-vin-status qf3-vin-error';
    }
  });
});
```

The existing `#qf3-ins-vin-warn` block (1789-1792) and its `#qf3-ins-vin-back` handler (2007-2013) get **deleted** in favor of the inline field. `qf3CheckStep3Validity()` already handles `if (!v.vin) ok = false` — it just stops toggling the warn block and toggles `vinFld` instead.

---

## Area 2 — Encoding bug (Â · / Ã artifacts on review cards)

### Files containing pre-existing mojibake `Â·` (bytes `c3 82 c2 b7`)

| File | Line | Context | Bytes (selected) |
|---|---|---|---|
| `runner/qf3_append.php` | 2243 | `sedan: 'SEDAN Â· 4-DR',` (body-class label map for Step 4) | `c3 82 c2 b7` |
| `runner/qf3_append.php` | 2254 | `vehicleMetaEl.textContent = bcText + ' Â· ' + vinText;` | `c3 82 c2 b7` |
| `runner/qf3_append.php` | 2276 | `metaParts.push('Chip repair Â· ' + ccMap[d.chip_count]);` | `c3 82 c2 b7` |
| `runner/qf3_append.php` | 2289 | `if (d.window_position) line += (line ? ' Â· ' : '') ...` | `c3 82 c2 b7` |
| `runner/qf3_append.php` | 2290 | `if (d.condition) line += (line ? ' Â· ' : '') ...` | `c3 82 c2 b7` |
| `runner/qf3_append.php` | 2305 | `damageMetaEl.textContent = metaParts.join(' Â· ') ...` | `c3 82 c2 b7` |
| `runner/qf3_append.php` | 2325 | `contactMetaEl.textContent = ... + ' Â· ' + prefText;` | `c3 82 c2 b7` |
| `runner/qf3_append.php` | 2354 | `'REQ Â· ' + (s.client_request_id ...) + ' â†→'` (NB: line 2354 has ALSO a triple-mojibake right-arrow) | `c3 82 c2 b7` then `c3 a2 e2 80 a0 e2 80 99` |
| `runner/proset-runner.php` | mirrored 9 occurrences | same string literals | same bytes |

Total: **8 mojibake `Â·` literals in qf3_append.php; 9 in proset-runner.php** (the runner has one extra because the file also contains the comment headers).

### Files containing broken right-arrow `â†→` mojibake (bytes `c3 a2 e2 80 a0 e2 80 99` = original `→` U+2192 double-encoded)

| File | Line | Context |
|---|---|---|
| `runner/qf3_append.php` | 7 | `// 4-step wizard: Vehicle â†→ Damage â†→ Contact â†→ Review` (comment) |
| `runner/qf3_append.php` | 475 | `// V3.1 Task 2 â€" make+model â†→ body_type lookup table ...` (comment) |
| `runner/qf3_append.php` | 1587 | `// Phone, email, ZIP→city auto-detect ...` (comment) |
| `runner/qf3_append.php` | 2354 | **`' â†→';` — visible to user**, trailing of REQ-id line on review card |
| `runner/qf3_append.php` | 2669 | `plog( '→ task_build_quote_form_v3 START ...' );` (PHP log only, not user-visible) |
| `runner/qf3_append.php` | 2847 | `out( '  Architecture: 4-step wizard (Vehicle → Damage → Contact → Review)' );` (PHP log only) |
| `runner/proset-runner.php` | mirrored | same |

The single user-visible offender is **line 2354**.

### Files with mojibake em-dash `â€"` (bytes `c3 a2 e2 82 ac e2 80 9d`)
- These appear primarily in PHP comments and a few CSS comments (e.g. `runner/qf3_append.php:98` `/* Quote Form V3 â€" Step 1 (Vehicle) */`). They are **not** rendered to the user since CSS comments and PHP comments are stripped before output.

### JS functions that build review-card content

All located in `qf3_step4_js()` (begins around line 2160). The review-card render function is one large IIFE — the relevant block is `runner/qf3_append.php:2230-2360`:

| Span | Builds |
|---|---|
| 2238-2255 | Vehicle card (`vehicleMetaEl.textContent`) — uses `Â·` separator |
| 2270-2305 | Damage card (`damageMetaEl.textContent`) — uses `Â·` separator + `metaParts.join(' Â· ')` |
| 2310-2325 | Contact card (`contactMetaEl.textContent`) — uses `Â·` separator |
| 2350-2354 | Header request-id line (`idEl.textContent`) — uses `Â·` AND broken `→` |

### File encoding metadata
- `qf3_append.php` first bytes are `0d 0a 2f 2f` (CRLF + `//`). **No BOM.** File is an "append" fragment that gets concatenated into `proset-runner.php`.
- `proset-runner.php` first bytes are `3c 3f 70 68` (`<?ph`). **No BOM.** (Per project memory there was a UTF-8 BOM issue with the mirror process; appears to have been resolved at the file level — but the mojibake content already inside got bundled in.)
- File contents are intended to be UTF-8 but contain double-encoded sequences from a previous edit cycle (likely an editor that read the bytes as Windows-1252 and re-saved as UTF-8).

### Hypothesized root cause

A previous edit pass (or paste-from-Word / paste-from-design-tool) inserted real `·` (U+00B7, two bytes `c2 b7`). A later editor opened the file declaring Windows-1252, saw `c2 b7` as `Â·` (two characters `Â` U+00C2 + `·` U+00B7), and on save re-encoded those two characters to UTF-8 producing `c3 82 c2 b7`. Same mechanism produced the mangled `→` (`e2 86 92` → reread as Latin-1 → re-saved as `c3 a2 e2 80 a0 e2 80 99`).

When the browser fetches the page (served as UTF-8 by WordPress), it decodes those bytes as `Â·` literally. Result: review cards show "VEHICLE Â· VIN 5YJ..." instead of "VEHICLE · VIN 5YJ...".

The reason the **Step 1 success line is fine** is it uses `&middot;` HTML entity (line 897-898) — entities are encoding-agnostic. The reason **review cards are broken** is they use literal `Â·` strings inside JS string literals.

### Recommended cleanup

**Option A — preferred — replace literal middle-dot with HTML entity equivalent and switch to `innerHTML`**
The Step 4 builders use `.textContent`. Switching to `.innerHTML` for these short, fully-controlled strings is safe (no user input flows through any of these specific `metaEl.textContent` lines — they concatenate state-derived values that are themselves constrained to short identifiers / dropdown values). Then use `&middot;` / `&rarr;` entities, which the source file can hold as plain ASCII bytes.

```diff
- vehicleMetaEl.textContent = bcText + ' Â· ' + vinText;
+ vehicleMetaEl.innerHTML   = bcText + ' &middot; ' + vinText;
```

**Caveat:** state values feed into `bcText`, `vinText`, `metaParts`, etc. Any value that legitimately can include user text (e.g. `prefText` derived from `c.preferred_contact`, or VIN itself) must first be sanitized. VIN is already filtered to `[A-HJ-NPR-Z0-9]`. `bcText`, `prefText`, condition / position labels are all from internal maps. The only borderline value is `vinText` which embeds raw VIN — safe.

**Option B — use Unicode escape** (also clean, no innerHTML changes needed)
```js
var DOT = '·';   // middle dot
vehicleMetaEl.textContent = bcText + ' ' + DOT + ' ' + vinText;
```
Define one constant near the top of `qf3_step4_js()` and use it everywhere. This stays in `.textContent` and avoids any sanitization concern.

**Option C — replace separator with hyphen `-` or pipe `|`**
Cleanest source-wise but changes visual design (`·` is intentional). Not recommended.

**Recommendation: Option B (Unicode escape).** Same visual; smallest diff; avoids the textContent → innerHTML change; immune to future re-encoding cycles.

Plus separately fix line 2354's `â†→` to `→` or `&rarr;` (depending on chosen approach).

---

## Area 3 — White divider bar

No literal `<hr>` or class named `qf3-divider` exists. The most likely "white divider" the user is seeing comes from a few places:

### CSS rules with white / near-white fill that produce visible stripes against the dark `#0D0D0D` form body

| File:Line | Rule | Where it shows |
|---|---|---|
| `runner/qf3_append.php:957` | `.qf3-vehicle-banner { background:#FFFFFF; ...max-width:620px; padding:12px 18px }` | **Step 2 only** — a centered white pill at the top of Step 2 saying "Vehicle: 2024 Honda Civic [Change vehicle ←]". On a dark step it reads as a bright stripe. |
| `runner/qf3_append.php:973` | `.qf3-step-2 .qf3-vehicle-card { background:#FFFFFF; ... }` | Step 2 vehicle picker cards (only shown when body-class unknown) |
| `runner/qf3_append.php:986` | `.qf3-step-2 .qf3-glass-card { background:#FFFFFF; ... }` | Step 2 windshield/side/back picker — three large white cards |
| `runner/qf3_append.php:1003` | `.qf3-radio,.qf3-checkbox { background:#FFFFFF; ... }` | Step 2 chip-count radio buttons |
| `runner/qf3_append.php:1011` | `.qf3-service-card { background:#FFFFFF; ... }` | Step 2 service cards (chip repair / replacement) |
| `runner/qf3_append.php:2434` | `.qf3-tcard { background:#fff; ... }` | Step 4 trust cards (Google rating etc.) |
| `runner/qf3_append.php:2431` | `.qf3-footer { background:#F5F0E8; padding:70px 28px 40px }` | **Footer** — a beige stripe always visible at the bottom of every step. **Strong candidate for "the random white divider bar".** |
| `runner/qf3_append.php:980` | `.qf3-vehicle-thumb { background-color:#FBF8F2 }` | Step 2 thumb backgrounds (cream, not white) |

### Hypothesis
The "white divider bar" the brief mentions is most likely **the footer (`.qf3-footer` at 2431)** — it is `#F5F0E8` (warm beige) on top of `#0D0D0D` (near-black). It spans full width and is 70px+ padded; it can read at-a-glance as a "white stripe" on the page. **Or** it could be **`.qf3-vehicle-banner`** which is a true `#FFFFFF` pill on Step 2 that, depending on how V3.6 collapsed steps, may now appear stranded.

A secondary candidate is the `border-bottom:1px dotted rgba(255,255,255,.08)` on `.qf3-header` line 18 + `.qf3-stepnav border-bottom:1px dotted rgba(242,194,0,.12)` line 35 — these are subtle dotted lines and shouldn't read as "white", but worth keeping in mind.

### Action
Without screenshots, recommend: **for V3.7, capture a screenshot first** to confirm which element the user means before touching CSS. If it's the footer, options:
- darken footer to `background:#14181D` (matches `.qf3-rv-card:hover`)
- or remove `padding:70px 28px 40px` magnitude (currently >100px combined top+bottom, a big bright slab)
- or change to a thin `border-top` only with no background

If it's `.qf3-vehicle-banner`, change `background:#FFFFFF` → `background:rgba(242,194,0,.08)` so it harmonizes with the gold accent.

**Note: screenshots were not captured.** Chromium binary at `C:\Users\benkn\AppData\Local\ms-playwright\chromium_headless_shell-1208\` is missing. To unblock: `cd C:/Users/benkn/projects/autobolt && npx playwright install chromium`. Then re-run a screenshot pass.

---

## Area 4 — Header icon next to "Proset"

### Source
- **HTML:** `runner/qf3_append.php:62-65`
  ```html
  <a href="#" class="qf3-brand">
    <div class="qf3-brand-mark"></div>
    <div class="qf3-brand-name">PRO<span>SET</span></div>
  </a>
  ```
- **CSS:** `runner/qf3_append.php:24-26`
  ```css
  .qf3-brand-mark{
    width:30px;height:30px;background:#F2C200;border-radius:5px;
    position:relative;overflow:hidden;
    box-shadow:0 6px 18px rgba(242,194,0,.30);flex-shrink:0
  }
  .qf3-brand-mark::before{
    content:'';position:absolute;inset:6px;
    border:1.5px solid #0D0D0D;border-radius:2px
  }
  .qf3-brand-mark::after{
    content:'';position:absolute;left:50%;top:6px;bottom:6px;
    width:1.5px;background:#0D0D0D
  }
  ```

### What it depicts
A 30×30 yellow rounded square with a smaller dark rounded square inside it, and a vertical line bisecting the inner square. Visually: it reads as **a window pane with a vertical mullion** — or, more abstractly, a generic "split-square" placeholder logo. There is nothing brand-specific about it (no glass-shape implication strong enough to register, no Proset wordmark cue), and the brief is right that it "doesn't feel aligned with the auto-glass niche."

It is **CSS-only** (no `<img>`, no SVG, no icon font). Nothing to download or unlink.

### Recommended replacement
Best path: replace the two `::before/::after` pseudo-elements with an inline SVG of a windshield silhouette (or a simple "shield + crack" mark). Inline SVG keeps the asset zero-network and easy to color via `currentColor`.

Concept (windshield arch with vertical wiper sweep):
```html
<div class="qf3-brand-mark">
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <!-- windshield trapezoid -->
    <path d="M5 7c2-3 12-3 14 0l-1 9H6L5 7z" stroke="#0D0D0D" stroke-width="2" stroke-linejoin="round"/>
    <!-- wiper arc -->
    <path d="M9 14l3-5 4 5" stroke="#0D0D0D" stroke-width="1.5" stroke-linecap="round"/>
  </svg>
</div>
```
And drop the `::before` / `::after` pseudo-element rules. Keep the yellow background + radius + shadow on `.qf3-brand-mark` — those are doing the brand-color work.

Alternative: a simple, geometric **"gem / crystal"** icon (3 facets) — reads as glass without being literal.

### Screenshots
Not captured (Chromium not installed). Recommend capturing both `qf3-v37-audit-header-1280.png` and `qf3-v37-audit-header-375.png` to confirm visual interpretation before committing to a replacement.

---

## Critical findings

1. **VIN decoder is not a reusable function.** It is an inline anonymous click handler inside the Step 1 IIFE. **V3.7 must refactor it to a named, globally-exposed function before the Step 3 inline reuse is feasible** — otherwise we will copy ~70 lines of fetch + cascade dispatch.

2. **Mojibake is not limited to review cards.** Line 2354's review-summary REQ-id line embeds *both* `Â·` and a triple-mojibake right-arrow `â†→`. Other broken arrows live in PHP/CSS comments (not user-visible) — but a single fix-pass should replace ALL of them so the next mirror pass cannot accidentally double-encode again.

3. **The mirror script `autobolt/qf3-mirror-to-runner.js` itself may be re-introducing mojibake.** Both files contain the same broken bytes — meaning either they were broken in the source first, or the mirror reads with one encoding and writes with another. Worth auditing the mirror script's read/write encodings (likely `fs.readFileSync(...)` without `'utf8'` flag returning a Buffer that is then concatenated with strings, producing the corruption).

4. **No real "divider" element exists.** The "white divider bar" in the brief is most plausibly either the beige `#F5F0E8` `.qf3-footer` (line 2431) or the `#FFFFFF` `.qf3-vehicle-banner` (line 957) on Step 2. Cannot confirm without screenshots — Chromium needs to be installed first.

5. **Step 1 VIN is not gated.** `qf3CheckStep1Validity` only checks year+make+model. So Step 3 inline VIN must remain a Step-3-only requirement (only when `insurance.filing_claim === true`).

---

## Implementation plan summary

### Item 1 — Step 3 inline VIN field
1. Refactor Step 1 VIN handler into `window.qf3DecodeVin(vin, opts)` (lines 837-906 → named function).
2. Delete `#qf3-ins-vin-warn` block (1789-1792) + its handler (2007-2013).
3. Insert new inline VIN field inside Step 3 insurance section.
4. Update `qf3CheckStep3Validity()` (2019-2042) to toggle the new field's visibility instead of the old warn block. VIN-required logic at line 2028 stays unchanged.
5. Pre-fill the new input with `window.qf3State.vehicle.vin` if Step 1 VIN was already entered (avoid duplicate work for users who came via VIN shortcut).

### Item 2 — Encoding cleanup
1. Define `var QF3_DOT = '·';` and `var QF3_RARROW = '→';` constants near the top of `qf3_step4_js()`.
2. Replace all 8 `Â·` literals in qf3_append.php with `' ' + QF3_DOT + ' '` (or `' · '` directly).
3. Replace line 2354's broken `â†→` with `QF3_RARROW`.
4. Re-run `autobolt/qf3-mirror-to-runner.js`.
5. **Audit the mirror script** to ensure UTF-8 read/write — fix if it's the source of corruption.
6. Optional: also clean PHP/CSS comment mojibake (lines 7, 98, 475, 1587, 2669, 2847, etc.) for hygiene.

### Item 3 — White divider
1. Install Chromium (`npx playwright install chromium` from `C:/Users/benkn/projects/autobolt`).
2. Take labeled screenshots of all 4 steps + the seam between hero/Step area and footer.
3. Confirm the user means the footer vs. the Step 2 vehicle banner.
4. Apply darkening: most likely **change `.qf3-footer` from `#F5F0E8` to `#14181D` or `#0F1318`**, or alternatively shrink padding from `70px 28px 40px` to something less slab-like.

### Item 4 — Header icon
1. Replace the two pseudo-elements at lines 25-26 with an inline SVG inside the `.qf3-brand-mark` div (line 63).
2. Use a windshield-silhouette SVG (sketch above). Keep yellow background, border-radius, shadow.
3. Verify on both desktop and mobile (mobile reduces brand-mark area only via `flex-shrink:0`; SVG scales via `viewBox`).

### Files touched
Only `runner/qf3_append.php` for source edits; `runner/proset-runner.php` updates via `autobolt/qf3-mirror-to-runner.js` after each change. No DB writes, no n8n workflow changes, no Elementor JSON manipulation in Phase 1 (the V3.6 page already serves V3 markup via the runner pipeline).
