# Test and Delete Process for Quote Form UAT

V3.3 Task 2 deliverable. Repeatable process for safely running owner UAT
on the live Proset Quote Form without polluting production lead/quote data.

## Test phone numbers

- `4076532775` — owner (Ben)
- `4072526450` — agent

These are the ONLY two phone numbers ever touched by the cleanup tooling.
Records associated with any other phone are off-limits.

## Before testing

1. (Future) Set the `test_mode` flag in the form. V3.3 Task 3 will add UI/state
   so the form can self-tag submissions with `test_mode: true` and a
   `test_run_id: "V3.3-YYYYMMDD-HHMM"`.
2. Confirm the staging n8n clone is the submit target (`/proset/lead-v3-staging`),
   NOT live `/proset/lead`. (Current state: live WF1 is `MlMMXOta32ecYEA26G7zX`,
   staging clone is `p4A1JQQZWgYUkHkV`.)
3. Run inventory baseline:

   ```bash
   cd C:\Users\benkn\projects\autobolt
   node cleanup-qf3-test-records.js --inventory --dry-run
   ```

4. Note the baseline test record count (per-tab and total) from the script
   summary. Save the generated `TEST_RECORD_INVENTORY_V3.3.md` as a snapshot
   if you want before/after comparison.

## During testing

- All UAT submissions MUST use one of the two test phone numbers above.
- Each submission should include `test_mode: true` and
  `test_run_id: "V3.3-YYYYMMDD-HHMM"` in the payload (Task 3 will wire this in).
- Avoid using a realistic-sounding `customer_name` ("Jerry jones",
  "Jake loot", etc.) when testing — those will be flagged as ambiguous and
  SKIPPED by the cleanup script. Use names like "Ben Test", "Test E2E",
  "QA Smoke", "Codex Live Smoke Test", "Revert Smoke Test" so the cleanup
  script confidently archives them.

## After testing

1. Re-run inventory:

   ```bash
   node cleanup-qf3-test-records.js --inventory --dry-run
   ```

2. Verify count delta matches expected test submissions.
3. Inspect the inventory markdown and check the "Ambiguous" column. Any row
   with `Ambiguous: YES` will be SKIPPED by the archive step. If you know
   such a row is actually a test record, either:
   - Change the heuristic in the script
   - Or fix the row in the sheet manually (rename to "Ben Test" etc.)
4. Run archive:

   ```bash
   node cleanup-qf3-test-records.js --archive
   ```

   This step writes to live Sheets. It marks each safe row with:
   - `status` -> `TEST_ARCHIVED`
   - `test_archived_at` -> ISO timestamp
   - `test_archive_reason` -> `owner_uat_phone_match`
   - On `proset master leads`, also clears `dedupe_key` (see Dedupe handling).
5. Confirm rows are marked correctly by spot-checking 2-3 lead_ids in the sheet.
6. Review the audit log for any `FAILED` entries:

   ```bash
   tail -n 100 cleanup-qf3-test-records.log
   ```

## Dedupe handling

- **Production WF1 dedupe is UNCHANGED — never touched.**
- The dedupe state is **stored directly in `proset master leads`** (column
  `dedupe_key`), NOT in n8n Static Data or Redis. The dedupe check is a 14-day
  window lookup against that column performed by a Code node in WF1
  ("Dedupe Check (14d Sheet)").
- When the cleanup script archives a test row in `proset master leads`, it
  also CLEARS the `dedupe_key` cell. This frees up the test phone for fresh
  UAT submissions immediately, without waiting for the 14-day window.
- If for any reason a test phone is still being blocked after archive,
  re-run inventory to confirm no un-archived row still carries that
  dedupe_key, then check the `dedupe_key` column directly in the sheet for
  the offending phone+VIN+position combo.

## Safety rules

- **Never delete rows.** Always mark with `status=TEST_ARCHIVED`.
- **Never touch records that don't match one of the two test phones.**
  The cleanup script's `rowHasTestPhone` only checks designated phone
  columns (`phone`, `phone_safe`, `phone_e164`, `customer_phone`). It does
  NOT scan SMS body text or Twilio "from" fields, so the business phone
  `407-653-2775` appearing in customer SMS messages is correctly ignored.
- **Never touch records that look like real customers.** The script
  auto-flags as ambiguous any row with:
  - A status in {scheduled, completed, invoiced, paid, in_progress,
    approved, dispatched}, OR
  - A customer_name that doesn't match a placeholder pattern (Test,
    Verifier, Demo, Customer, Name Pending, Proset, Smoke, Codex, etc.)
- **The cleanup script defaults to inventory + dry-run.** Writing requires
  the explicit `--archive` flag (without `--dry-run`).

## Cleanup audit trail

- Every cleanup run appends to `C:\Users\benkn\projects\autobolt\cleanup-qf3-test-records.log`.
- Each entry includes ISO timestamp, mode, sheet tab, identifier, and either
  `archived` or `FAILED` with the n8n error message.
- The latest inventory markdown lives at
  `C:\Users\benkn\projects\proset-website-rebuild\TEST_RECORD_INVENTORY_V3.3.md`
  and is overwritten on every `--inventory` run.

## Reusable cleanup script

- Location: `testing/cleanup/cleanup-qf3-test-records.js`
- Auth: uses n8n as a Google Sheets proxy via temporary workflows that bind
  to an existing googleSheetsOAuth2Api credential. The credential ID is
  read from env (`N8N_SHEETS_CRED_ID`) per `.env.example`. Requires
  `N8N_API_KEY` and `N8N_BASE_URL` in `.env`.
- Modes:
  - `--inventory` (default): read all relevant tabs and report matches.
  - `--dry-run` (default): show what would change; no writes.
  - `--archive`: write the archive marks. Requires omitting `--dry-run`.
  - `--tab "<name>"`: limit to one tab (repeatable).

## Tabs in scope

- `proset master leads` (gid 485856642) — primary lead intake.
- `Quotes` (gid 33787888) — quote send records.
- `Bookings` (gid 1914152068) — booking confirmations.
- `Jobs` (gid 44442698) — dispatched jobs.
- `Safelite Queue` (gid 317046510) — Safelite invoice queue (rare overlap).
- `PricingResponses` (gid 513501869) — has no phone column; would only match
  if a future change adds a phone column. Currently always returns 0.

## Out of scope

- `TechAccess` — internal tech codes, no customer phone column.
- `Safelite Log`, `Logs` — append-only logs, no archive concept.
- `Glass Price Cache`, `Lookups`, `Resources`, `Vendors`, `Locations` —
  static reference data.
- `Work_Orders`, `Payments`, `Mileage_Log`, `Materials`, `Fuel_Log`,
  `Route_Plans`, `Route_Legs` — derived/operational data; the source row
  in Bookings/Jobs gets archived instead.
- All Dashboard tabs — computed views.
- `Fleet Leads` tab — does NOT exist in the spreadsheet (gap from V3.0
  noted; out of scope for this task).

## Known ambiguous flags from the V3.3 baseline run

The first inventory run on 2026-05-05 flagged 3 ambiguous rows that were
not archived:

- `Bookings/booking_id=PB-260422-9JGFI6` (Ben Knight, status=approved) —
  needs owner review: real or test booking?
- `Jobs/job_id=PAG-MNXB8F81-UF41` (Jerry jones, 2025 Ford F150) —
  realistic-looking name on a test phone. Owner review.
- `Jobs/job_id=PAG-MNXC4KNU-GURU` (Jake loot, 2006 Ford Taurus) —
  realistic-looking name on a test phone. Owner review.

If the owner confirms these are test rows, archive them manually in the
sheet by setting `status=TEST_ARCHIVED` (no script changes needed).
