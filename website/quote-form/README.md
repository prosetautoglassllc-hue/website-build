# Quote Form V3.x

The customer-facing quote form. Single-file source-of-truth at `runner/qf3_append.php`.

## Files

- `runner/qf3_append.php` — entire V3.x form: CSS, HTML, JS, Elementor build hooks. ~3000+ lines.
- `runner/flq1_append.php` — fleet quote form (separate, simpler single-page).
- `runner/qf3_assets.php` — idempotent asset upload helper (uploads chip-card PNGs to WP).
- `assets/chip-cards/` — optimized image cards (chip + replacement; 480px PNG + 480px/960px WebP).
- `readiness/` — V3.1 → V3.8b cutover readiness reports, UAT reports, audits, alignment docs.

## Architecture

The form is a 4-step Elementor-page form:

1. **Step 1 — Vehicle:** VIN-first decode (NHTSA proxy via n8n) OR manual year/make/model fallback. Body auto-mapping. Optional trim.
2. **Step 2 — Glass area + damage:** windshield/side/rear cards. For windshield, cards split into chip-repair vs replacement (with branded illustrations as of V3.6). Chip count required (1/2/3) when chip-repair is selected.
3. **Step 3 — Contact + insurance:** phone, ZIP, preferred contact (required). Insurance toggle reveals carrier/deductible/policy_number/policyholder_name + inline VIN field if VIN was skipped on Step 1.
4. **Step 4 — Review + submit:** review cards summarize the lead. Submit posts to the staging webhook with 15s `AbortController` timeout (V3.8). Success state appears on `{ok:true}` or any 2xx response.

## State shape

`window.qf3State` lives on the page and serves as the payload root:

```js
window.qf3State = {
  step: 1,
  client_request_id: 'QR-XXXX-2026',
  lead_type: 'consumer' | 'fleet',
  submitted_at: ISO8601,
  test_mode: false,
  test_run_id: null,
  test_owner: null,

  vehicle: {
    year, make, model, trim, vin,
    body_type, body_type_source, manual_vehicle_entry
  },

  damage: {
    glass_area: 'windshield' | 'side_window' | 'rear_window',
    service_type: 'chip_repair' | 'replacement',  // V3.6 removed 'not_sure'
    damage_type: 'chip' | '' (replacement),
    side, window_position, condition,
    features: [],
    pickup_rear_glass_type, photo_url,
    chip_count: '1' | '2' | '3'   // V3.6 removed 'not_sure' and '3plus'
  },

  contact: {
    // V3.6 removed customer_name from standard path
    phone, email, zip, city_detected,
    preferred_contact: 'text' | 'phone' | 'email',
    preferred_date
  },

  insurance: {
    filing_claim,
    policyholder_name,         // required when filing_claim
    carrier, deductible,
    policy_number,             // required when filing_claim
    claim_number,              // optional
    date_of_loss               // optional
  },

  source: { page_url, source_city, user_agent, form_version: 'v3.8' },
  fleet: null | { ... }
};
```

## Build pipeline

The PHP file emits Elementor JSON via `task_build_quote_form_v3` inside the runner. Build process:

1. Edit `runner/qf3_append.php` (the source of truth).
2. Run `node automation/n8n/patch-scripts/qf3-mirror-to-runner.js` to mirror into `proset-runner.php` (the bundled file wp-cli runs).
3. From LocalWP shell: `bash run.sh build-quote-form-v3` (or run `proset-runner.php` directly via php.exe + `qf3-direct.php` helper if Site Shell isn't available).
4. Build self-check verifies `_elementor_version=3.21.0` ✓ — page renders blank otherwise.

## Submit flow (V3.8)

```js
fetch('https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging', {
  method: 'POST',
  signal: AbortController({ timeout: 15000 }),
  body: JSON.stringify(window.qf3State),
  headers: { 'Content-Type': 'application/json' }
})
.then(res => res.json())
.then(body => {
  // V3.8 resilient parser:
  const ok = body?.ok === true || body?.success === true ||
             body?.status === 'received' || !!body?.branch ||
             !!body?.client_request_id || (res.ok && !body);
  if (ok) showSuccessState();
  else showFallbackError();
})
.catch(err => {
  // AbortError or network failure
  showFallbackError(); // "We couldn't confirm... call/text 407-653-2775"
});
```

The webhook returns `{ok:true, status:"received", branch:"v3_consumer", client_request_id:...}` in ~1 second (V3.8 pass-through respond pattern). Backend WF1 chain runs async after.

## Service-area ZIP map

52 ZIPs covering Sanford, Lake Mary, Orlando metro, Apopka, Oviedo, Winter Park, Maitland, Deltona, DeLand, Kissimmee, St. Cloud, Daytona Beach + Volusia East, Edgewater, Titusville, The Villages, Lake County (Mt Dora, Tavares, Eustis, Leesburg), and northern Polk (Davenport, Haines City). Out-of-area ZIPs show an orange non-blocking warn.

The map lives in `runner/qf3_append.php` near line ~1873 (`QF3_ZIP_CITY` JS constant).

## Cutover

The form is ready for production cutover. **Production launch is BLOCKED on owner real-phone UAT.** See `../../LAUNCH_STATUS.md` for the unblock checklist.
