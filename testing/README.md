# Testing

Playwright smoke + UAT scripts and test-record cleanup utilities for the V3.x quote form.

## Layout

- `playwright/` — Playwright-driven frontend smoke + UAT scripts. Walk the form, fire submit, assert state transitions.
- `cleanup/` — `cleanup-qf3-test-records.js` for sweeping known test phones from the master spreadsheet.
- `known-test-numbers.md` — canonical list of test phone numbers + the test_mode contract.

## Running a smoke / UAT script

```bash
# From repo root, with a populated .env
cd testing/playwright
node qf3-v37-smoke.js     # 37/37 frontend assertions
node qf3-v38-smoke.js     # V3.8 submit-state checks
node uat-qf3-v38-manual-submit.js  # all 5 form flows, end-to-end with execution data extraction
```

## Pacing

Per V3.4 + V3.8 incidents, **pace ≥25s between submissions** to avoid n8n container saturation. The provided UAT scripts already obey this. If you write a new script, copy that pattern.

Single-execution detail fetches should have ≥1.5s gap between them. **Avoid `?includeData=true` bulk fetches** — they are the most reliable way to overload n8n.

## Cleanup

```bash
cd testing/cleanup
node cleanup-qf3-test-records.js --inventory   # read-only count by sheet
node cleanup-qf3-test-records.js --dry-run     # preview which rows would be marked
node cleanup-qf3-test-records.js --archive     # apply (owner approval required)
```

The `TEST_PHONES` array in the script is canonical: `['4076532775', '4072526450', '5555550100']`. Keep it in sync with `known-test-numbers.md`.

## Required env

All testing scripts read from `.env`:
- `N8N_API_KEY` — to fetch executions
- `SHEETS_DOC_ID` — master spreadsheet ID
- (cleanup also needs Sheets OAuth — handled via n8n credential proxy)

## Writing a new test

Pattern:

```js
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const axios = require('axios');
const KEY = process.env.N8N_API_KEY;
const STAGING = '<STAGING_CLONE_WORKFLOW_ID>'; // pull from owner's autobolt/qf3-n8n-state.json
const WEBHOOK = process.env.N8N_BASE_URL + '/webhook/proset/lead-v3-staging';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fireOne(label) {
  const t = Date.now();
  const payload = {
    test_mode: true,
    test_run_id: `${label}-${t}`,
    client_request_id: `QR-${label}-${t}`,
    lead_type: 'consumer',
    submitted_at: new Date().toISOString(),
    vehicle: { year: '2019', make: 'Toyota', model: 'Camry', vin: '4T1B11HK5KU123456' },
    damage: { glass_area: 'windshield', service_type: 'chip_repair', damage_type: 'chip', chip_count: '1' },
    contact: { phone: '5555550100', email: `qa-${label.toLowerCase()}@example.com`, zip: '32771', preferred_contact: 'text' },
    insurance: { filing_claim: false },
    source: { page_url: 'http://localhost/quote', user_agent: 'qa-test', form_version: 'v3.8' },
  };
  // POST + 25s settle + single executions fetch + assert
  // ...
}
```

See `playwright/uat-qf3-v38-manual-submit.js` for a full reference implementation.
