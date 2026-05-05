# Workflow Alignment Audit — V3.3

**Date:** 2026-05-04
**Scope:** Compare V3.2 staging form payload against live WF1 expectations
**Status:** Audit only — no live workflow modifications
**Auditor:** Read-only inspection of `wf1-original.json` (snapshot confirmed fresh against live API)

---

## 1. Live WF1 inventory

### 1.1 Webhook entry

| Field | Value |
|---|---|
| Workflow ID | `MlMMXOta32ecYEA26G7zX` |
| Name | (Live WF1 — Lead Intake) |
| Path | `/proset/lead` |
| Method | `POST` |
| Response mode | `lastNode` (no explicit responseNode) |
| `allowedOrigins` | `*` |
| Last `updatedAt` | `2026-04-10T02:01:02.484Z` |
| Total node count | **93** (71 in the lead intake chain) |
| Active | `true` |
| Snapshot freshness | **CURRENT** — local snapshot matches live `updatedAt` exactly |

### 1.2 Fields the workflow READS from request body

The first transformation node (Code node literally named `Code in JavaScript` — the "Normalize" stage) reads only TOP-LEVEL fields from `request.body` (alias `x = raw.body ?? raw`). The full reference set:

| Field path | Read in node | Type | Required? | Notes |
|---|---|---|---|---|
| `body.phone` (also `Phone`, `customerPhone`) | Code in JavaScript (Normalize) | string | **YES** — drives `dedupe_key` (last-10 digits) and Twilio SMS | If missing, contact key falls back to email then literal `'unknown'` |
| `body.email` | Normalize | string | recommended — fallback dedupe key, used in Customer Quote Email | |
| `body.zip` (also `ZIP`, `zip_code`) | Normalize | string | recommended | Sliced to first 5 digits |
| `body.vin` (also `VIN`) | Normalize | string | conditional — **REQUIRED** when payment is insurance (else routed to "Insurance VIN Missing Email to CSR") | Uppercased |
| `body.customer_name` (also `name`) | Normalize | string | recommended | Used in CSR email + SMS greeting |
| `body.preferred_contact` | Normalize | string | recommended (`phone`/`text`/`email`) | Routes downstream IFs |
| `body.payment_type` | Normalize | string | recommended | `/insurance|claim/i` test gates insurance branch |
| `body.insurance_provider` (also `insurance_company`, `insurer`, `carrier`) | Normalize | string | conditional with insurance | Mapped against 11-carrier catalog (GEICO, Progressive, State Farm, Allstate, USAA, Liberty Mutual, Nationwide, Travelers, Farmers, Auto-Owners, The Hartford) |
| `body.insurance_claim_number` (also `claim_number`) | Normalize + Build Insurance Provider Context | string | optional | |
| `body.policy_number` (also `insurance_policy_number`, `policy_no`) | Normalize | string | optional | |
| `body.details` | Normalize | string | optional | Free-text customer notes |
| `body.dedupe_override` / `force_new_lead` / `bypass_dedupe` | Normalize | bool-ish | optional | Bypasses 14-day dedupe gate |
| `body.service_needed` | Normalize | string | optional | Used to infer chip-repair fast-path and glass position |
| `body.glass_position` (also `glassPosition`) | Normalize | string | recommended | Free text — parsed for windshield/back/door/quarter/roof/vent/side and driver/passenger |
| `body.damage_type` | Normalize | string | recommended | `/chip/i` triggers Chip Repair Fast Path |
| `body.vehicle_year` | Normalize | string | **YES** — required for sheet cache lookup, NAGS match | |
| `body.vehicle_make` | Normalize | string | **YES** — same | Uppercased for cache key |
| `body.vehicle_model` | Normalize | string | **YES** — same | Uppercased + canonicalized |
| `body.trim_detected` (also `trim`, `vehicle_build`, `build`) | Normalize | string | optional | |
| `body.feature_rain_sensor` | Normalize | yn | optional | Yes/No normalization |
| `body.feature_front_camera` | Normalize | yn | optional | |
| `body.feature_heated_wiper_park` | Normalize | yn | optional | |
| `body.feature_hud` | Normalize | yn | optional | |
| `body.feature_acoustic` | Normalize | yn | optional | |
| `body.feature_unknown` | Normalize | yn | optional | |
| `body.adas_required` | Normalize | yn | optional | |
| `body.promo_code` | Normalize | string | optional | |
| `body.preferred_date` | Normalize | string | optional | |
| `body.cache_bypass` / `force_live_search` / `bypass_cache` | Normalize | bool-ish | optional | Forces live vendor lookup |
| `body.force_live_vin_search` / `bypass_vin_db` / `skip_vin_db` | Normalize | bool-ish | optional | Skips Sheets VIN history lookup |
| `body.utm_source` / `utm_medium` / `utm_campaign` | Normalize | string | optional | |
| `body.page_url` | Normalize | string | optional | |
| `body.user_agent` | Normalize | string | optional | Falls back to `headers['user-agent']` |
| `body.created_at` | Normalize | string | optional | Defaults to `new Date().toISOString()` |
| `body.status` | Normalize | string | optional | Defaults to `'NEW'` |
| `body.source` | Normalize | string | optional | Defaults to `'website_form'`; if contains `'test'`, dedupe is bypassed |
| `headers['x-forwarded-for'] / 'x-real-ip'` | Normalize | string | optional | IP capture |

**Fields WF1 does NOT read (not present anywhere in workflow code):** `policyholder_name`, `deductible`, `date_of_loss`, `filing_claim`, `client_request_id`, `submitted_at`, `test_mode`, `lead_type`, `body_type`, `body_class`, `glass_area`, `side`, `window_position`, `condition`, `features` (array), `pickup_rear_glass_type`, `photo_url`, `city_detected`, `source_city`, `form_version`, `manual_vehicle_entry`, `body_type_source`, `chip` (count), any `fleet.*` field.

### 1.3 Sheets writes

Spreadsheet ID: `1zajok82JRYPFWFWX046EL_rX7VZrlEWIk1iVn0Jka9s` (the master spreadsheet).

| Node | Sheet (gid) | Operation | Match column | Columns written |
|---|---|---|---|---|
| Load Sheet Price Cache | `Glass Price Cache` (gid 559750879) | read | n/a | n/a |
| Lookup Dedupe Row | `proset master leads` (gid 485856642) | read | `dedupe_key` | n/a |
| Append or update row in sheet | `proset master leads` (gid 485856642) | `appendOrUpdate` (autoMapInputData) | `dedupe_key` | All allow-listed fields from `Prune Lead Sheet Payload` (≈45 columns including `created_at`, `lead_id`, `status`, `source`, `dedupe_key`, `service_needed`, `damage_type`, `glass_position`, `glass_category`, `glass_type`, `door_position`, `door_position_label`, `vin`, `vehicle_year`, `vehicle_make`, `vehicle_model`, `trim_detected`, `vehicle_build`, all `feature_*`, `adas_required`, `payment_type`, `insurance_provider`, `insurance_provider_display`, `insurance_claim_number`, `policy_number`, `insurance_claim_url`, `insurance_glass_url`, `insurance_claim_phone`, `insurance_claim_phone_alt`, `promo_code`, `customer_name`, `preferred_contact`, `phone`, `email`, `zip`, `preferred_date`, `details`, `page_url`, `ip_address`, `user_agent`, `nags_number`, `nags_numbers_all`, `glass_decode_success`, `mygrant_price`, `pilkington_price`, `cheaper_vendor`, `price_difference`, `glass_cache_hit`, `glass_cache_source`, `glass_cache_used_key`, `fitment_year_range`) |
| VIN DB Lookup (Sheet) | `proset master leads` (read) | read | n/a | n/a |
| Lookup Historical Leads (YMM) | `proset master leads` (read) | read | n/a | n/a |
| Upsert Sheet Price Cache | `Glass Price Cache` (write) | `appendOrUpdate` | (cache key) | NAGS + vendor pricing snapshot |

### 1.4 Branching logic (chain order)

1. **Insurance VIN Missing? (Early)** — if `payment_type` matches `/insurance|claim/i` AND `vin` is empty → CSR email "Insurance VIN Missing Email to CSR" then continues to Glass Cache Lookup.
2. **Glass Cache Hit?** — if cache returned NAGS+vendor pricing → bypass live lookups.
3. **Sheet Cache Hit?** — if Sheets price cache had a fresh YMM match.
4. **Duplicate blocked?** — if dedupe_key already present in `proset master leads` within 14 days AND no `dedupe_override` → "Email Duplicate Blocked", set status `Duplicate`, halt main flow.
5. **Has VIN?** — yes → "Decode VIN Label (NHTSA)" → "Apply VIN Label"; no → "VIN DB Lookup (Sheet)" → "Build VIN DB Candidate" → "VIN DB Hit?" → "No VIN Vendor Candidates" (Mygrant/Pilkington HTTP).
6. **Insurance Payment?** — splits into "Insurance Approval Needed Email" + "Set Status Insurance Pending Approval" path (waits on `Webhook Insurance Claim Approve`) vs proceeds directly to vendor lookup.
7. **Chip Repair Fast Path?** — if `damage_type` or `service_needed` contains `chip` → flat $79+tax pricing, "Chip Repair CSR Email" + "Send Twilio SMS (Chip Repair)" → "Set Status Text".
8. **Preferred Contact Phone? / Text? / (else email)** — drives Twilio SMS vs Customer Quote Email vs Call Task Email.

### 1.5 Dedupe behavior

- **Key fields:** `dedupe_key = phone10 + '|' + vin + '|' + vehicle_year + '|' + vehicle_make.upper + '|' + vehicle_model.upper`
- **Window:** 14 days from existing row's `created_at`.
- **Strategy:** `appendOrUpdate` matches on `dedupe_key` column, so a duplicate within 14d both (a) overwrites the existing row's columns AND (b) sets `duplicate_blocked=true` to fire the duplicate email + halt downstream notifications.
- **Override:** Any of `dedupe_override`, `force_new_lead`, `bypass_dedupe` truthy, OR `customer_name`/`details`/`source` containing `test|qa|debug`, will bypass.
- **Implication:** If staging form sends nothing under `phone`/`vehicle_year`/`vehicle_make`/`vehicle_model`/`vin`, the dedupe_key collapses to `unknown||||` — every submission collides into a single row.

### 1.6 Outbound notification triggers

| Trigger | Node | To | Body fields used |
|---|---|---|---|
| Insurance + missing VIN | Insurance VIN Missing Email to CSR (Gmail) | CSR | `customer_name`, `phone`, `email`, `payment_type`, `insurance_provider`, `policy_number` |
| Dedupe blocked | Email Duplicate Blocked (Gmail) | CSR | `lead_id`, `dedupe_key`, `duplicate_existing_lead_id` |
| Insurance payment, pending approval | Insurance Approval Needed Email (Gmail) | CSR | Insurance Provider Context output (`insurance_provider_display`, `insurance_claim_phone`, `claim_url`, `glass_url`) |
| CSR pricing ready | CSR Pricing Ready Email (Gmail) | CSR | Full lead + vendor snapshot (`mygrant_price_fmt`, `pilkington_price_fmt`, `nags_number`, `glass_description`, `vehicle_label`) |
| Chip repair | Chip Repair CSR Email (Gmail) | CSR | `customer_name_safe`, `phone_e164`, `vehicle_label`, `quote_after_tax_fmt` |
| Customer text | Send Twilio SMS / Send Twilio SMS (Chip Repair) | `phone_e164` | `manual_sms_text` |
| Customer email | Customer Quote Email (Gmail) | `email_safe` | `manual_sms_text` content + insurance_summary_html |
| Call task | Call Task Email to CSR (Gmail) | CSR | `customer_name_safe`, `phone_safe`, `service_needed_safe`, `quote_total_display` |
| Manual SMS fallback | Manual SMS Email to CSR (Gmail) | CSR | `manual_sms_text` |

### 1.7 Secondary webhooks (not in lead chain)

- `proset/insurance-approve` (POST, `responseNode`) — receives the CSR's "approved/declined" click on the Insurance Approval Needed Email. Out of scope for this audit but downstream.

### 1.8 Staging clone overlay (`p4A1JQQZWgYUkHkV`)

The staging clone (`Proset - Lead Intake v3 STAGING`) was created from the live snapshot with:

- Webhook path changed: `/proset/lead` → `/proset/lead-v3-staging`
- 2 nodes inserted between Webhook and `Code in JavaScript`:
  - **Schema Detect** (Code): `const body = $input.item.json.body || $input.item.json; const isV3 = !!body.client_request_id; const isFleet = isV3 && body.lead_type === 'fleet'; return [{ json: { schema_version, is_fleet, ...body } }];`
  - **Schema Router** (Switch): routes `v3_fleet` → new fleet handler chain (Sheets append + Gmail), routes `v3_consumer` → **directly into the original WF1 first downstream node** (i.e., NO field re-mapping), default → original chain.
- Fleet handler chain appended (3 nodes).
- Per overlay's own `_todo`: *"For now, route v3-consumer payloads back into the existing WF1 chain (same as v2 default). Full v3 consumer mapping is a separate plan."*

**This is the source of every gap in §3.** The staging clone routes the v3 nested payload into a Normalize that expects flat keys.

---

## 2. Current staging form payload

### 2.1 Consumer payload (V3.2) — `qf3_append.php` line 336

```js
window.qf3State = {
  step: 1,
  client_request_id: 'QR-XXXX-2026',
  lead_type: 'consumer',
  submitted_at: '2026-05-04T18:30:00Z',

  vehicle: { year, make, model, trim, vin, body_type, body_type_source, manual_vehicle_entry },

  damage: {
    glass_area, damage_type, side, window_position, condition,
    features: [], pickup_rear_glass_type, photo_url
  },

  contact: { phone, email, zip, city_detected, preferred_contact, preferred_date },

  insurance: {
    filing_claim, carrier, deductible, policy_number, claim_number,
    date_of_loss, policyholder_name
  },

  source: { page_url, source_city, user_agent, form_version: 'v3' },

  fleet: null
};
```

POSTed via `fetch('https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging', { method: 'POST', body: JSON.stringify(window.qf3State) })` — `qf3_append.php` line 2202.

### 2.2 Fleet payload (V3.2) — `flq1_append.php` line 316

```js
window.flq1State = {
  lead_type: 'fleet',
  client_request_id: 'FLT-XXXX-2026',
  submitted_at: '2026-05-04T18:30:00Z',
  fleet: {
    company_name, company_type, contact_person, role,
    phone, email, num_vehicles, frequency,
    vehicle_types: [], start_date, service_location,
    zip, payment_terms, notes
  },
  source: { page_url, user_agent, form_version: 'v3-fleet' }
};
```

POSTed to the same `/proset/lead-v3-staging` endpoint — `flq1_append.php` line 425.

---

## 3. Alignment matrix (consumer)

> **Convention:** "Match" assumes the v3-consumer payload were routed straight into the live WF1 Normalize node (which is exactly what the staging Schema Router does today, per §1.8).

| Live WF1 expected (top-level `body.*`) | Staging form sends | Match? | Severity | Notes |
|---|---|---|---|---|
| `phone` | `contact.phone` | NO — nested | **CRITICAL** | Dedupe key, SMS recipient, fallback contact identity all collapse |
| `email` | `contact.email` | NO — nested | **CRITICAL** | Customer Quote Email recipient is empty |
| `zip` | `contact.zip` | NO — nested | important | Not used downstream besides logging |
| `vin` | `vehicle.vin` | NO — nested | **CRITICAL** | Insurance VIN-missing branch always fires for insurance leads; NHTSA decode bypassed |
| `customer_name` | (NONE — form does not collect a name field) | **MISSING** | **CRITICAL** | Greeting becomes "Customer"/"there"; CSR email lacks identity |
| `preferred_contact` | `contact.preferred_contact` | NO — nested | important | Routing IFs default to email-path; phone-preferred customers won't get text/call |
| `payment_type` | (derived from `insurance.filing_claim`) | NO — different source | **CRITICAL** | `Insurance Payment?` gate never fires; insurance branch dead even when filing_claim=true |
| `insurance_provider` | `insurance.carrier` | NO — both nested AND renamed | **CRITICAL** | Carrier catalog lookup empty; Insurance Provider Context falls back to "Insurance Carrier" |
| `insurance_claim_number` | `insurance.claim_number` | NO — nested | important | Claim # missing from CSR email |
| `policy_number` | `insurance.policy_number` | NO — nested | important | Same |
| `details` | (NONE — V3.2 form has no notes field for consumer) | MISSING | minor | CSR loses free-text customer notes |
| `service_needed` | (derived from `damage.glass_area` / `damage.damage_type`) | NO — different source | **CRITICAL** | Chip Repair Fast Path also driven by this field |
| `glass_position` | `damage.window_position` (and partly `damage.side`) | NO — both nested AND split across two fields | **CRITICAL** | Glass position parsing returns `'windshield'` default; door/quarter/back glass mis-routed |
| `damage_type` | `damage.damage_type` | NO — nested | **CRITICAL** | Chip Repair Fast Path detection broken — chip leads will follow full quote path with vendor lookup |
| `vehicle_year` | `vehicle.year` | NO — nested + renamed | **CRITICAL** | NAGS + price cache lookup keys all empty |
| `vehicle_make` | `vehicle.make` | NO — nested + renamed | **CRITICAL** | Same |
| `vehicle_model` | `vehicle.model` | NO — nested + renamed | **CRITICAL** | Same |
| `trim_detected` | `vehicle.trim` | NO — nested + renamed | important | Vendor candidate scoring loses trim signal |
| `feature_rain_sensor` / `_front_camera` / `_heated_wiper_park` / `_hud` / `_acoustic` / `_unknown` | `damage.features[]` (array of slugs) | NO — completely different structure | **CRITICAL** | ADAS / acoustic flags drive vendor part filtering; loss = wrong NAGS match |
| `adas_required` | (NONE — derived from `damage.features` only) | MISSING | important | |
| `promo_code` | (NONE) | MISSING | minor | |
| `preferred_date` | `contact.preferred_date` | NO — nested | minor | |
| `dedupe_override` / `force_new_lead` / `bypass_dedupe` | (NONE — V3.3 wants `test_mode` instead) | MISSING | important | Today every staging test creates a real-looking lead row |
| `cache_bypass` / `force_live_search` | (NONE) | MISSING | minor | |
| `force_live_vin_search` / `bypass_vin_db` | (NONE) | MISSING | minor | |
| `utm_source` / `utm_medium` / `utm_campaign` | (NONE) | MISSING | minor | UTM tracking lost |
| `page_url` | `source.page_url` | NO — nested | minor | |
| `user_agent` | `source.user_agent` | NO — nested | minor | Header fallback still works |
| `source` | (NONE explicit; could derive from `source.form_version`) | MISSING | minor | Defaults to `'website_form'` — fine |

### 3.1 Extras the staging form sends that WF1 does NOT use

- `client_request_id` — pure client-side correlation; harmless pass-through.
- `submitted_at` — never read.
- `lead_type` — only Schema Detect uses it (for routing); WF1 chain itself ignores.
- `vehicle.body_type`, `vehicle.body_type_source`, `vehicle.manual_vehicle_entry` — never read.
- `damage.glass_area`, `damage.side`, `damage.window_position`, `damage.condition`, `damage.pickup_rear_glass_type`, `damage.photo_url` — never read in this nested form.
- `damage.features[]` array — read in WRONG shape (WF1 expects flat `feature_*` booleans).
- `contact.city_detected`, `source.source_city` — never read by WF1 (spec'd as a nice-to-have).
- `insurance.filing_claim`, `insurance.deductible`, `insurance.date_of_loss`, `insurance.policyholder_name` — never read (no node references these names anywhere).
- `source.form_version`, `source.user_agent` (in this nested location) — only the nested fall-through.
- `fleet: null` (consumer) — not directly read by WF1 chain (only Schema Router uses `lead_type`).

### 3.2 Alignment matrix (fleet)

WF1's existing chain is ENTIRELY consumer-oriented (NAGS lookup, vendor pricing, chip repair, insurance flow). The staging clone's appended Fleet handler chain (Sheets append + Gmail) handles fleet leads; the live WF1 has no fleet path.

| Fleet payload field | Live WF1 reads it? | Staging clone fleet chain reads it? |
|---|---|---|
| `fleet.company_name` | NO | (per overlay — Sheets append + Gmail; columns not enumerated in overlay JSON) |
| `fleet.contact_person`, `fleet.role`, `fleet.phone`, `fleet.email` | NO | likely YES (fleet handler) |
| `fleet.num_vehicles`, `fleet.frequency`, `fleet.vehicle_types[]` | NO | likely YES |
| `fleet.start_date`, `fleet.service_location`, `fleet.zip` | NO | likely YES |
| `fleet.payment_terms`, `fleet.notes` | NO | likely YES |

Fleet is handled exclusively by the staging clone's appended chain; live WF1 cutover would require either (a) keeping fleet on the staging webhook permanently or (b) porting the fleet handler into a production fleet workflow.

---

## 4. Gaps and risks

### 4.1 Critical (will break submission against live WF1)

If the V3.2 staging form were pointed at `/proset/lead` today, a consumer lead would:

1. **Lose its dedupe identity** — `phone` is empty → `dedupe_key = 'unknown||||'` → all leads collide into one row, `duplicate_blocked` fires after the first.
2. **Skip vendor pricing entirely** — `vehicle_year/make/model` empty → Sheet Cache miss, Glass Cache miss, no NAGS, no Mygrant/Pilkington lookup; `vendor_lookup_success: false`.
3. **Bypass insurance branching** — `payment_type` empty → `Insurance Payment?` IF returns false even when the customer selected "filing a claim"; `insurance_provider` empty → CSR email lacks carrier intake block; `Insurance VIN Missing? (Early)` never fires either.
4. **Mis-classify chip repair** — `damage_type`/`service_needed` empty → `Chip Repair Fast Path?` returns false → chip leads get full vendor path then dead-end on missing vehicle data.
5. **Default glass position to `windshield`** — `glass_position` empty → Normalize defaults `glass_category='windshield'`, mis-pricing back glass / door glass / quarter glass.
6. **Wrong customer name in greetings** — `customer_name` not collected by V3.2 form at all → SMS reads "Hi there"; Customer Quote Email greeting reads "Hi Customer".
7. **Lose ADAS / camera / rain sensor flags** — `features[]` array is not the flat `feature_*` Yes/No fields WF1 expects → vendor candidate filter cannot narrow part choice → wrong NAGS / wrong price.
8. **Lose dedupe override** — staging tests create real-looking leads and trigger CSR pings.

### 4.2 Important (degrades quality)

- `preferred_contact` nested → routing defaults to email path, suppresses SMS-preferring customers.
- `claim_number` / `policy_number` nested → CSR email is missing claim intake fields.
- No `customer_name` field in V3.2 form — should be added regardless.
- No `details` (free-text notes) field in V3.2 consumer form.

### 4.3 Minor (cosmetic / future enhancements)

- `client_request_id` / `submitted_at` not logged on the lead row (would help support traceback).
- UTM fields not captured.
- `body_type` and ADAS-presumption from VIN decode — not consumed by WF1 today.
- `policyholder_name` / `deductible` / `date_of_loss` / `filing_claim` — net-new data the V3 form collects that WF1 has no slot for. CSR currently has no place to see "deductible $500" for example.

### 4.4 Extras the staging form sends that WF1 doesn't use

Listed in §3.1 above. None are harmful pass-throughs (Schema Detect spreads `...body` into the json; the Normalize node simply ignores any field name it doesn't recognize). The `damage.features[]` array is the only one that risks confusion if a future node naïvely reads `features` as a string.

---

## 5. Recommended changes for V3.3

The audit reveals that the V3.2 staging form is **fundamentally misaligned** with the live WF1 contract — every single field WF1 requires (phone, vehicle YMM, glass position, damage type, payment type, insurance carrier) sits one level deep inside `contact`/`vehicle`/`damage`/`insurance` objects. Making this work requires a translation layer somewhere.

Three architectural options, with recommendations:

### Option A — Add a "Flatten v3 → WF1" Code node in the staging clone (RECOMMENDED for V3.3)

Insert one Code node between Schema Router's `v3_consumer` output and the existing `Code in JavaScript` (Normalize) node:

```js
// "Flatten v3 → WF1 contract"
const j = $json;
const v = j.vehicle || {};
const d = j.damage || {};
const c = j.contact || {};
const i = j.insurance || {};
const s = j.source || {};

const featureMap = (arr) => {
  const set = new Set((arr || []).map(x => String(x).toLowerCase()));
  const yn = (b) => b ? 'Yes' : 'No';
  return {
    feature_rain_sensor: yn(set.has('rain_sensor')),
    feature_front_camera: yn(set.has('front_camera') || set.has('camera') || set.has('adas_camera')),
    feature_heated_wiper_park: yn(set.has('heated_wiper_park') || set.has('heated_wipers')),
    feature_hud: yn(set.has('hud') || set.has('heads_up_display')),
    feature_acoustic: yn(set.has('acoustic')),
    feature_unknown: yn(set.size === 0),
    adas_required: yn(set.has('front_camera') || set.has('adas_camera') || set.has('lane_assist')),
  };
};

const glassPositionFromV3 = (() => {
  const area = (d.glass_area || '').toLowerCase();
  const wp = (d.window_position || '').toLowerCase();
  const side = (d.side || '').toLowerCase();
  if (area === 'windshield') return 'windshield';
  if (area === 'rear_window') return 'back glass';
  if (area === 'side_window') {
    const rowWord = wp.includes('rear') ? 'rear' : 'front';
    const sideWord = side.includes('driver') ? 'driver' : (side.includes('pass') ? 'passenger' : '');
    return [rowWord, sideWord, 'door'].filter(Boolean).join(' ');
  }
  if (area === 'quarter_window') return 'quarter';
  if (area === 'sunroof' || area === 'roof') return 'sunroof';
  return d.window_position || d.glass_area || '';
})();

const serviceNeeded = (d.damage_type === 'chip' || d.damage_type === 'small_chip') ? 'chip repair'
                    : (d.damage_type === 'crack' ? 'crack' : (j.lead_type === 'fleet' ? 'fleet' : 'replacement'));

const isInsurance = !!i.filing_claim || !!i.carrier;

return [{ json: {
  // Identity
  phone: c.phone,
  email: c.email,
  zip: c.zip,
  customer_name: c.name || c.full_name || '',  // V3.3 must add a name field
  preferred_contact: c.preferred_contact,
  preferred_date: c.preferred_date,
  details: c.notes || d.notes || '',

  // Vehicle
  vin: v.vin,
  vehicle_year: v.year,
  vehicle_make: v.make,
  vehicle_model: v.model,
  trim_detected: v.trim,
  vehicle_build: v.trim,

  // Damage
  glass_position: glassPositionFromV3,
  damage_type: d.damage_type,
  service_needed: serviceNeeded,
  ...featureMap(d.features),

  // Insurance
  payment_type: isInsurance ? 'insurance' : 'out_of_pocket',
  insurance_provider: i.carrier || '',
  insurance_claim_number: i.claim_number || '',
  policy_number: i.policy_number || '',
  // V3.3-only fields WF1 doesn't store yet — appended for future use:
  insurance_deductible: i.deductible || '',
  insurance_date_of_loss: i.date_of_loss || '',
  insurance_policyholder_name: i.policyholder_name || '',
  insurance_filing_claim: i.filing_claim ? 'Yes' : 'No',

  // Source / debug
  page_url: s.page_url,
  user_agent: s.user_agent,
  source: 'website_form_v3' + (j.test_mode ? '_test' : ''),
  utm_source: s.utm_source || '',
  utm_medium: s.utm_medium || '',
  utm_campaign: s.utm_campaign || '',

  // Test gate (V3.3 Item 3)
  dedupe_override: !!j.test_mode,
  test_mode: !!j.test_mode,

  // Pass-through for traceability
  client_request_id: j.client_request_id,
  submitted_at: j.submitted_at,
  lead_type: j.lead_type,
} }];
```

This isolates the schema mapping in n8n, leaves the live WF1 untouched, and lets the V3.3 frontend keep its clean nested shape. Implementation lands on the **staging clone (`p4A1JQQZWgYUkHkV`)** — Task 4 / V3.4 territory — NOT this audit task.

### Option B — Update the staging form to send flat keys

Would force the React-style nested state shape to flatten on submit. Cheap (one map step in the submit handler), but conflates client-side data model with server contract — every future WF1 schema change cascades back to the form.

### Option C — Update WF1's Normalize to accept both shapes

Cleanest long-term but requires touching production. **Out of scope** under task safety rules.

**Recommended path:** Option A in the staging clone for V3.3 cutover; revisit Option C as a separate "WF1 v3 native" plan after V3.3 ships.

### V3.3 Item 1 (chip repair) follow-on

Chip repair already has a fully built fast-path in WF1 — pricing logic, CSR email, Twilio SMS template. To make it fire from V3:

- Frontend (V3.3 Task 3): ensure damage_type slug is exactly `'chip'` (or contains it) when the user picks the chip flow; expose chip-count if needed (currently WF1 hardcodes single-chip $79 and notes "additional chips $10 at appointment").
- Backend (Option A flatten): map `d.damage_type === 'chip'` → `service_needed = 'chip repair'` AND `damage_type = 'chip'` so both the Normalize regex and the `Chip Repair Fast Path?` IF resolve true.
- No live WF1 change required.

---

## 6. Production cutover blocker assessment

**Verdict: BLOCKED**

The staging form cannot be pointed at `/proset/lead` today without either (a) a flatten layer in n8n (Option A) or (b) a flat-shape submit refactor in the form (Option B). All 8 critical gaps in §4.1 are blockers.

| Gap | Status | Resolves with |
|---|---|---|
| Phone / email / zip nesting | BLOCKED | Option A or B |
| Vehicle YMM nesting + renaming (`year`→`vehicle_year`) | BLOCKED | Option A or B |
| Glass position derivation from `glass_area`+`side`+`window_position` | BLOCKED | Option A (n8n flatten — frontend shape is intentional) |
| Damage type / service_needed mapping | BLOCKED | Option A or B |
| Payment type derivation from `filing_claim` | BLOCKED | Option A or B |
| Insurance carrier nesting + rename (`carrier`→`insurance_provider`) | BLOCKED | Option A or B |
| Features array → flat `feature_*` Yes/No | BLOCKED | Option A or B |
| Missing `customer_name` field on V3.2 form | BLOCKED | **V3.3 Task 3 must add a contact-name field to qf3 form** |
| Missing `dedupe_override`/`test_mode` flag | important | V3.3 Item 3 |
| `policyholder_name`/`deductible`/`date_of_loss` not stored anywhere | accepted | Append columns to `proset master leads` later (Task 2 inventory) |

**Final read:** Until either Option A or B lands, every staging submission against `/proset/lead-v3-staging` is being normalized into a near-empty lead with no dedupe key, no NAGS, no vendor pricing, no insurance routing. Fleet path is the only side of the staging clone currently doing useful work.

The frontend changes scoped to V3.3 Task 3 (chip repair, fleet form fixes, test_mode flag) are necessary but **not sufficient** for cutover — a backend flatten or rename pass MUST land before `/proset/lead` is ever pointed at the V3 form.

---

## 7. Audit metadata

- Local snapshot used: `C:\Users\benkn\projects\autobolt\n8n-workflow-templates\wf1-original.json` (5,877,950 bytes, 93 nodes)
- Live re-fetch via `https://n8n.srv1325345.hstgr.cloud/api/v1/workflows/MlMMXOta32ecYEA26G7zX` confirmed `updatedAt` matches snapshot exactly — **no fresh date-stamped copy needed**.
- Staging overlay reference: `C:\Users\benkn\projects\autobolt\n8n-workflow-templates\wf1-staging-overlay.json`
- Live WF1 was NOT modified in any way during this audit. No requests issued to `/proset/lead`. Only `GET /api/v1/workflows/MlMMXOta32ecYEA26G7zX` was called (read-only).
- Staging clone (`p4A1JQQZWgYUkHkV`) was NOT modified or fetched.
- No Google Sheets reads/writes performed.
