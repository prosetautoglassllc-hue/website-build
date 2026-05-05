# Insurance handling

How Proset's quote form + n8n workflow handle insurance claims, plus the rules that shaped it.

## Required fields when insurance toggle is on

When `insurance.filing_claim === true`, the V3.x form (V3.6+) requires:

- `insurance.policyholder_name` — the policyholder's name (this is the customer's name for insurance leads; V3.6 removed the top-level `customer_name` field from the standard non-insurance contact section)
- `insurance.carrier` — insurance company (Proset's WF1 has a catalog of 11 carriers: GEICO, Progressive, State Farm, Allstate, USAA, Liberty Mutual, Nationwide, Travelers, Farmers, Auto-Owners, The Hartford)
- `insurance.deductible` — customer's deductible
- `insurance.policy_number` — required (V3.7 made this required, was optional before)
- `vehicle.vin` — **required for insurance** (V3.6 added this constraint). VIN is required because correct glass and claim details depend on it.

## Optional fields

- `insurance.claim_number` — customer may not have filed yet, so claim number is optional
- `insurance.date_of_loss` — optional; informational

## Inline VIN decode (V3.7)

If the customer toggled insurance on Step 3 but didn't enter VIN on Step 1 (e.g. they did manual entry), Step 3 reveals an inline VIN block:

- Field: 17-char VIN input
- Button: Decode VIN
- On success: populates `state.vehicle` (year/make/model/trim/vin/body_type) and auto-hides the block
- On failure: graceful inline error; form doesn't crash; Continue stays blocked

The decoder is `window.qf3DecodeVin(vin, opts)` — same function Step 1 uses. Insurance Step 3 calls it with `populateSelects: false` so it doesn't drive the Step 1 dropdowns.

## Backend mapping (V3.6 Flatten patch)

The Flatten v3 → WF1 contract Code node in the staging clone maps:

```js
customer_name: (i.filing_claim || i.carrier)
  ? (i.policyholder_name || c.customer_name || c.name || j.customer_name || '')
  : (c.customer_name || c.name || c.full_name || j.customer_name || '')
```

This means insurance leads use `insurance.policyholder_name` as the WF1 `customer_name` (so SMS/email greetings work). Non-insurance leads use the contact section's customer_name (which V3.6 removed from the form, so it'll be empty for V3.x leads — that's intentional; the customer is identified by phone instead).

Other insurance fields the Flatten layer surfaces flat for WF1:

- `payment_type: 'insurance'` (V3.4 work, derived from `filing_claim` truthy or `carrier` non-empty)
- `insurance_provider: i.carrier`
- `insurance_claim_number: i.claim_number || ''`
- `policy_number: i.policy_number || ''`
- `insurance_deductible: i.deductible || ''`           ← V3.3+ enriched, not used by live WF1's allowlist
- `insurance_date_of_loss: i.date_of_loss || ''`        ← same
- `insurance_policyholder_name: i.policyholder_name || ''`  ← same
- `insurance_filing_claim: i.filing_claim ? 'Yes' : 'No'`

The last four are passed through Flatten but live WF1's `Append or update row in sheet` allowlist doesn't include them yet. So they don't land in the master leads sheet today. Tracked as a carry-forward gap; resolution is to add columns to the WF1 prune-payload allowlist.

## n8n insurance branch

Inside live WF1 (and the staging clone's mirrored chain):

1. **`Insurance VIN Missing? (Early)`** IF — fires Insurance VIN Missing CSR Email if `payment_type ~= /insurance|claim/i` AND `vin` is empty. With V3.6's frontend VIN-required gate + V3.7's inline-decode flow, this email should be rare on V3.x leads but is still a safety net.
2. **`Insurance Payment?`** IF — gates the insurance branch.
3. **`Build Insurance Provider Context`** Code — looks up the carrier in the 11-carrier catalog, sets carrier-specific claim phone + glass-portal URL.
4. **`Insurance Approval Needed Email`** Gmail — to CSR, with carrier intake details.
5. **`Set Status Insurance Pending Approval`** Set — `status='Insurance Pending Approval'`.
6. **`Webhook Insurance Claim Approve`** — separate webhook (`/proset/insurance-approve`) that the CSR's "Approved/Declined" email click hits, resuming the chain.

## Customer messaging

When sending the customer the quote:

- For comprehensive policyholders (Florida $0-deductible windshield), confidently note that they may have $0 out-of-pocket
- Make clear that Proset handles the paperwork
- Confirm that Proset is their choice of shop (their legal right)
- Avoid legal overclaiming or guarantees

## CSR-side handling

The CSR receives the Insurance Approval Needed Email with:

- Customer name (mapped from policyholder_name)
- Phone, email, ZIP
- Carrier + display name + claim phone + glass portal URL
- Deductible (V3.x form collects; not yet in WF1's sheet allowlist — visible in email body only)
- Policy number
- Claim number (optional)
- VIN
- Vehicle YMM + trim
- Glass position
- Date of loss (V3.x form collects; not yet in WF1's sheet allowlist)

CSR clicks Approved or Declined in the email; that fires the `/proset/insurance-approve` webhook, which resumes the workflow with the correct status.

## Florida-specific notes

- **No-deductible windshield rule:** Florida law requires comprehensive auto insurance to cover full windshield replacement at $0 deductible. This is a competitive advantage for Florida shops.
- **Customer's right to choose shop:** insurance carriers cannot legally require a specific shop. Proset can confidently note this.
- **ADAS recalibration:** if the vehicle has features requiring recalibration, that's a separate billable line item even on insurance jobs. Proset coordinates with the third-party recalibration vendor.
