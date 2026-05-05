# Known test phone numbers

These are the only phone numbers that should appear in automated test payloads. Real customer phones must never be used for testing.

| Last 10 | Notes |
|---|---|
| `4076532775` | Owner / public Proset business line. Avoid for test runs that might trigger live SMS — Twilio will deliver to the owner. Used historically for owner-supervised real-phone UAT. |
| `4072526450` | A prior wrong-number bug from live WF1's `Build Contact Context` (corrected in V3.4). Should not appear in customer-facing messages anywhere. Some pre-V3.4 test records on this number still exist in the master spreadsheet pending owner-approved cleanup. |
| `5555550100` | Synthetic test phone (RFC 3849-style reserved range). Twilio will reject delivery to this number — that's intentional. **All automated UAT payloads MUST use this.** V3.8b telephony guards explicitly bypass live Twilio when `test_mode=true` OR phone last-10 is `5555550100`. |

## Test-mode contract

Every automated test payload posted to the staging webhook (`/proset/lead-v3-staging`) must include:

```json
{ "test_mode": true, "test_run_id": "<unique-id>", ... }
```

The Flatten v3 → WF1 contract node maps `test_mode: true → dedupe_override: true` so test submissions don't fill the dedupe gate or pollute the master leads sheet's 14-day window.

`test_run_id` is a free-form string that should uniquely identify the test run for traceability (e.g. `V3.8-UAT-CHIP1-1778016834893`).

## Cleanup

`testing/cleanup/cleanup-qf3-test-records.js` scans the master spreadsheet for rows whose phone column matches one of the known test numbers and offers `--inventory`, `--dry-run`, or `--archive` modes. The `TEST_PHONES` array in that script is the canonical list — keep it in sync with this doc.
