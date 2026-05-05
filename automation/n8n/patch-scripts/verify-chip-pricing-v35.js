#!/usr/bin/env node
/**
 * verify-chip-pricing-v35.js
 * V3.5 Phase 2b — verifier.
 *
 * Submits 5 paced staging payloads (≥25s apart per V3.4 lesson) to
 * https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging and asserts
 * Build Contact Context output:
 *   ONE     chip_count='1'        → quote_before_tax_fmt = '$79.00'
 *   TWO     chip_count='2'        → '$94.00'
 *   THREE   chip_count='3'        → '$109.00'
 *   NOTSURE chip_count='not_sure' → '$79.00' (default to 1)
 *   OLDFORM (no chip_count field) → '$79.00' (back-compat)
 *
 * Execution lookup uses the V3.4 paced refire pattern:
 *   /executions?workflowId=...&limit=15  → per-item /executions/<id>?includeData=true
 *   1.5s gap between detail fetches, 20s back-off between rounds.
 */

require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');
const fs = require('fs');

const N8N_BASE = 'https://n8n.srv1325345.hstgr.cloud';
const API = N8N_BASE + '/api/v1';
const KEY = (process.env.N8N_API_KEY || '').trim();
if (!KEY) { console.error('N8N_API_KEY not set'); process.exit(1); }

const STAGING_WORKFLOW_ID = 'p4A1JQQZWgYUkHkV';
const STAGING_HOOK = N8N_BASE + '/webhook/proset/lead-v3-staging';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CASES = [
  { tag: 'ONE',     chip_count: '1',        expected: '$79.00',  expectedNum: 79  },
  { tag: 'TWO',     chip_count: '2',        expected: '$94.00',  expectedNum: 94  },
  { tag: 'THREE',   chip_count: '3',        expected: '$109.00', expectedNum: 109 },
  { tag: 'NOTSURE', chip_count: 'not_sure', expected: '$79.00',  expectedNum: 79  },
  { tag: 'OLDFORM', chip_count: null,       expected: '$79.00',  expectedNum: 79  },
];

function buildPayload(tag, chip_count) {
  const t = Date.now();
  const damage = {
    glass_area: 'windshield',
    service_type: 'chip_repair',
    damage_type: 'chip',
    chip_size_confirmed: true,
    chip_location: 'driver_side',
  };
  if (chip_count !== null) damage.chip_count = chip_count;

  return {
    step: 5,
    client_request_id: `QR-V35CHIP-${tag}-${t}`,
    lead_type: 'consumer',
    submitted_at: new Date().toISOString(),
    test_mode: true,
    test_run_id: `V35-CHIP-${tag}-${t}`,
    test_owner: 'v35-chip-pricing-verify',
    vehicle: { year: '2020', make: 'Honda', model: 'Civic', trim: 'EX', vin: '2HGFC2F69LH123456' },
    contact: {
      customer_name: `V35 Chip ${tag}`,
      phone: '5555550100',
      email: `qa-v35-chip-${tag.toLowerCase()}@example.com`,
      zip: '32801',
      preferred_contact: 'text',
    },
    insurance: { filing_claim: false },
    source: { page_url: 'http://localhost/quote', user_agent: 'v35-chip-verify', form_version: 'v3.5' },
    damage,
  };
}

async function findExecution(crid) {
  for (let round = 1; round <= 5; round++) {
    try {
      const r = await axios.get(`${API}/executions?workflowId=${STAGING_WORKFLOW_ID}&limit=15`, {
        headers: { 'X-N8N-API-KEY': KEY }, timeout: 30000, validateStatus: () => true,
      });
      const list = r.data?.data || [];
      for (const item of list) {
        const det = await axios.get(`${API}/executions/${item.id}?includeData=true`, {
          headers: { 'X-N8N-API-KEY': KEY }, timeout: 60000, validateStatus: () => true,
        });
        if (JSON.stringify(det.data).includes(crid)) return det.data;
        await sleep(1500);
      }
    } catch (e) {
      console.log(`  round ${round} err: ${e.code || e.message}`);
    }
    if (round < 5) {
      console.log(`  not found yet, waiting 20s for round ${round + 1}…`);
      await sleep(20000);
    }
  }
  return null;
}

async function runCase(c, idx, total) {
  console.log(`\n[${idx}/${total}] ${c.tag} — chip_count=${JSON.stringify(c.chip_count)} expected=${c.expected}`);
  const payload = buildPayload(c.tag, c.chip_count);
  const crid = payload.client_request_id;
  console.log(`  client_request_id=${crid}`);

  let postStatus = 0;
  let postError = null;
  try {
    const r = await axios.post(STAGING_HOOK, payload, { timeout: 90000, validateStatus: () => true });
    postStatus = r.status;
    console.log(`  POST status=${postStatus}`);
  } catch (e) {
    postError = e.code || e.message;
    console.log(`  POST error: ${postError}`);
  }

  console.log(`  settling 25s…`);
  await sleep(25000);

  const exec = await findExecution(crid);
  if (!exec) {
    return { tag: c.tag, crid, postStatus, postError, status: 'FAIL', reason: 'execution-not-found' };
  }

  const runs = exec?.data?.resultData?.runData || {};
  const bccRun = runs['Build Contact Context']?.[0]?.data?.main?.[0]?.[0]?.json || {};

  const beforeFmt = bccRun.quote_before_tax_fmt || bccRun.final_quote_before_tax_fmt;
  const afterFmt = bccRun.quote_after_tax_fmt || bccRun.final_quote_after_tax_fmt;
  const chipSelected = bccRun.chip_repair_selected;
  const smsTextSlice = (bccRun.manual_sms_text || '').slice(0, 200);

  const pass = beforeFmt === c.expected;
  const result = {
    tag: c.tag,
    crid,
    executionId: exec.id,
    executionStatus: exec.status,
    postStatus,
    postError,
    chip_count_sent: c.chip_count,
    chip_repair_selected: chipSelected,
    quote_before_tax_fmt: beforeFmt,
    quote_after_tax_fmt: afterFmt,
    expected: c.expected,
    manual_sms_text_first200: smsTextSlice,
    status: pass ? 'PASS' : 'FAIL',
  };
  console.log(`  → before=${beforeFmt} after=${afterFmt} chip=${chipSelected} ${pass ? 'PASS' : 'FAIL'}`);
  return result;
}

(async () => {
  console.log(`Verifier — ${CASES.length} payloads, paced 25s between settles + lookups.`);
  const results = [];
  for (let i = 0; i < CASES.length; i++) {
    const r = await runCase(CASES[i], i + 1, CASES.length);
    results.push(r);
  }

  console.log('\n=== SUMMARY ===');
  console.log('| Payload | chip_count | Execution | Computed price | Expected | Status |');
  console.log('|---|---|---|---|---|---|');
  for (const r of results) {
    console.log(`| ${r.tag} | ${JSON.stringify(r.chip_count_sent)} | ${r.executionId || '-'} | ${r.quote_before_tax_fmt || '(missing)'} | ${r.expected} | ${r.status} |`);
  }
  const passing = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nPASS ${passing}/${results.length}`);

  const out = __dirname + '/verify-chip-pricing-v35-results.json';
  fs.writeFileSync(out, JSON.stringify({ ts: new Date().toISOString(), results }, null, 2));
  console.log(`Wrote ${out}`);

  process.exit(passing === results.length ? 0 : 2);
})().catch((e) => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
