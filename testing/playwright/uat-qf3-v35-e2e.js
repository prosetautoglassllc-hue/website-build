#!/usr/bin/env node
/**
 * uat-qf3-v35-e2e.js
 * V3.5 Final UAT — paced end-to-end submissions through staging clone (p4A1JQQZWgYUkHkV).
 *
 * Posts 5 chip-pricing payloads + 1 replacement + 1 side window + 1 rear window + 1 insurance.
 * Pacing: ≥25s gap between submits, 25s settle, single executionData fetch with 1.5s gaps.
 * SAFETY: all phones = 5555550100 (NOT owner). test_mode=true.
 * READ-ONLY against n8n API.
 *
 * Usage:
 *   node uat-qf3-v35-e2e.js [--scenario chip|side|rear|ins|all]
 */

require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const N8N_BASE = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const N8N_WEBHOOK = 'https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging';
const N8N_KEY = (process.env.N8N_API_KEY || '').trim();
const STAGING_WF_ID = 'p4A1JQQZWgYUkHkV';

const BAD = '4072526450';
const GOOD = '4076532775';
const SAFE_PHONE = '5555550100';

const arg = (process.argv.find(a => a.startsWith('--scenario=')) || '').split('=')[1] || 'all';

if (!N8N_KEY) { console.error('N8N_API_KEY missing in .env'); process.exit(1); }

const api = axios.create({
  baseURL: N8N_BASE,
  headers: { 'X-N8N-API-KEY': N8N_KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' },
  validateStatus: () => true,
  timeout: 60000,
});

const sleep = ms => new Promise(r => setTimeout(r, ms));

function countOcc(s, n) { let c=0,i=0; while ((i=s.indexOf(n,i))!==-1){c++;i+=n.length;} return c; }
function deepFindKey(obj, key, hits=[]) {
  if (obj == null) return hits;
  if (Array.isArray(obj)) { for (const v of obj) deepFindKey(v, key, hits); return hits; }
  if (typeof obj === 'object') {
    if (Object.prototype.hasOwnProperty.call(obj, key)) hits.push(obj[key]);
    for (const k of Object.keys(obj)) deepFindKey(obj[k], key, hits);
  }
  return hits;
}

function basePayload(label, runIdPrefix='V35-UAT') {
  const t = Date.now();
  return {
    step: 5,
    client_request_id: `QR-V35UAT-${label}-${t}`,
    lead_type: 'consumer',
    submitted_at: new Date().toISOString(),
    test_mode: true,
    test_run_id: `${runIdPrefix}-${label}-${t}`,
    test_owner: 'v35-final-uat',
    vehicle: { year: '2020', make: 'Honda', model: 'Civic', trim: 'EX', vin: '2HGFC2F69LH123456' },
    contact: {
      customer_name: `V35 UAT ${label}`,
      phone: SAFE_PHONE,
      email: `qa-v35-${label.toLowerCase()}@example.com`,
      zip: '32771',
      preferred_contact: 'text',
    },
    insurance: { filing_claim: false },
    source: { page_url: 'http://localhost/quote', user_agent: 'v35-uat', form_version: 'v3.5' },
  };
}

function payloadChip(label, count, zip) {
  const p = basePayload(label);
  p.damage = {
    glass_area: 'windshield',
    service_type: 'chip_repair',
    damage_type: 'chip',
    chip_count: String(count),
    features: ['rain_sensor'],
  };
  p.contact.zip = zip;
  return p;
}
function payloadReplacement(label, zip) {
  const p = basePayload(label);
  p.damage = { glass_area: 'windshield', service_type: 'replacement', damage_type: 'crack' };
  p.contact.zip = zip;
  return p;
}
function payloadSide(label) {
  const p = basePayload(label);
  p.vehicle = { year: '2019', make: 'Toyota', model: 'Camry', trim: 'LE', vin: '4T1B11HK5KU123456' };
  p.damage = { glass_area: 'side_window', service_type: 'replacement', damage_type: 'crack', side: 'driver', window_position: 'front' };
  p.contact.zip = '32771';
  p.contact.email = `qa-v35-side@example.com`;
  return p;
}
function payloadRear(label) {
  const p = basePayload(label);
  p.vehicle = { year: '2019', make: 'Toyota', model: 'Camry', trim: 'LE', vin: '4T1B11HK5KU123456' };
  p.damage = { glass_area: 'rear_window', service_type: 'replacement', damage_type: 'crack' };
  p.contact.zip = '32771';
  p.contact.email = `qa-v35-rear@example.com`;
  return p;
}
function payloadInsurance(label) {
  const p = basePayload(label);
  p.damage = { glass_area: 'windshield', service_type: 'replacement', damage_type: 'crack' };
  p.contact.zip = '32801';
  p.insurance = {
    filing_claim: true,
    carrier: 'GEICO',
    deductible: '500',
    policy_number: 'POL12345',
    policyholder_name: 'V35 UAT Insurance',
  };
  return p;
}

async function postAndFetch(label, payload, settleSec = 25) {
  console.log(`\n──── Payload ${label} (zip=${payload.contact.zip} svc=${payload.damage.service_type}${payload.damage.chip_count ? ' chip='+payload.damage.chip_count : ''}${payload.insurance.filing_claim ? ' +ins' : ''}) ────`);
  console.log(`  client_request_id=${payload.client_request_id}`);
  let postRes = { status: 0, data: '' };
  let postError = null;
  try {
    postRes = await axios.post(N8N_WEBHOOK, payload, {
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'v35-uat' },
      timeout: 25000,
      validateStatus: () => true,
    });
  } catch (e) {
    postError = e.message;
    console.log(`  POST error (tolerated — fall back to executions API): ${e.message}`);
  }
  console.log(`  POST status=${postRes.status}`);

  // Settle wait
  console.log(`  ⏳ settle ${settleSec}s...`);
  await sleep(settleSec * 1000);

  // Find execution by client_request_id — list, then fetch ONE detail at a time with 1.5s gaps
  let target = null;
  let attempts = 0;
  for (let attempt = 0; attempt < 4 && !target; attempt++) {
    attempts++;
    const list = await api.get(`/executions?workflowId=${STAGING_WF_ID}&limit=20`);
    if (list.status !== 200) {
      console.log(`  list executions status=${list.status} (sleep 5s, retry)`);
      await sleep(5000); continue;
    }
    const items = list.data?.data || [];
    for (const e of items) {
      const det = await api.get(`/executions/${e.id}?includeData=true`);
      await sleep(1500); // pacing per-detail
      if (det.status !== 200) continue;
      const blob = JSON.stringify(det.data);
      if (blob.includes(payload.client_request_id)) { target = det.data; break; }
    }
    if (!target) { console.log(`  execution not yet visible (attempt ${attempt+1}/4), sleep 8s...`); await sleep(8000); }
  }
  if (!target) {
    return { label, payload, postStatus: postRes.status, postError, error: 'execution not found after polling' };
  }
  const runData = target.data?.resultData?.runData
    || target.data?.executionData?.resultData?.runData
    || {};

  const flattenRuns = runData['Flatten v3 → WF1 contract'];
  const flattenJson = flattenRuns?.[0]?.data?.main?.[0]?.[0]?.json || null;

  const bccRuns = runData['Build Contact Context'];
  const bccOut = bccRuns?.[0]?.data?.main?.[0] || [];
  const psHits = deepFindKey(bccOut, 'proset_phone_safe');
  const priceHits = deepFindKey(bccOut, 'quote_before_tax_num');
  const psValue = psHits.length ? psHits[0] : null;
  const priceValue = priceHits.length ? priceHits[0] : null;

  const fullBlob = JSON.stringify(target);
  const wrongCount = countOcc(fullBlob, BAD);
  const goodCount = countOcc(fullBlob, GOOD);

  const ranNodes = Object.keys(runData);
  const chipFastPathRuns = runData['Chip Repair Fast Path?'];
  // The IF node output array index 0 = true branch, 1 = false branch (n8n convention)
  let chipFastTrue = false, chipFastFalse = false;
  if (chipFastPathRuns?.[0]?.data?.main) {
    const branches = chipFastPathRuns[0].data.main;
    chipFastTrue = Array.isArray(branches[0]) && branches[0].length > 0;
    chipFastFalse = Array.isArray(branches[1]) && branches[1].length > 0;
  }

  const insuranceNodes = ranNodes.filter(n => /insurance/i.test(n));

  return {
    label,
    payload,
    postStatus: postRes.status,
    executionId: target.id,
    flattenOk: !!flattenJson,
    flatten: flattenJson ? {
      damage_type: flattenJson.damage_type,
      service_needed: flattenJson.service_needed,
      glass_position: flattenJson.glass_position,
      payment_type: flattenJson.payment_type,
      insurance_provider: flattenJson.insurance_provider,
      service_zip: flattenJson.service_zip || flattenJson.zip,
      chip_count: flattenJson.chip_count,
    } : null,
    proset_phone_safe: psValue,
    quote_before_tax_num: priceValue,
    wrongNumberCount: wrongCount,
    goodNumberCount: goodCount,
    chipFastPathTrueRan: chipFastTrue,
    chipFastPathFalseRan: chipFastFalse,
    insuranceNodesRan: insuranceNodes,
    ranNodeCount: ranNodes.length,
  };
}

(async () => {
  const results = [];
  const records = [];

  // Test 3 — 5 chip-related shapes
  const chipScenarios = [
    { label: 'CHIP1',    fn: () => payloadChip('CHIP1', 1, '32771'),                expectedPrice: 79,  expectedChipFast: true, expectedSvc: 'chip repair' },
    { label: 'CHIP2',    fn: () => payloadChip('CHIP2', 2, '32114'),                expectedPrice: 94,  expectedChipFast: true, expectedSvc: 'chip repair' },
    { label: 'CHIP3',    fn: () => payloadChip('CHIP3', 3, '34741'),                expectedPrice: 109, expectedChipFast: true, expectedSvc: 'chip repair' },
    { label: 'CHIPNS',   fn: () => { const p = payloadChip('CHIPNS', 'not_sure', '32159'); return p; }, expectedPrice: 79, expectedChipFast: true, expectedSvc: 'chip repair' },
    { label: 'REPLACE',  fn: () => payloadReplacement('REPLACE', '32801'),         expectedPrice: null, expectedChipFast: false, expectedSvc: 'crack' },
  ];
  // Test 4-5-6
  const otherScenarios = [
    { label: 'SIDE',     fn: () => payloadSide('SIDE'),                             expectedPrice: null, expectedChipFast: false, expectedSvc: 'crack', glass_position_hint: /front.*driver|driver.*front/i },
    { label: 'REAR',     fn: () => payloadRear('REAR'),                             expectedPrice: null, expectedChipFast: false, expectedSvc: 'crack', glass_position_hint: /back/i },
    { label: 'INS',      fn: () => payloadInsurance('INS'),                         expectedPrice: null, expectedChipFast: false, expectedSvc: 'crack', settleSec: 60 },
  ];

  let runList;
  if (arg === 'chip') runList = chipScenarios;
  else if (arg === 'side') runList = [otherScenarios[0]];
  else if (arg === 'rear') runList = [otherScenarios[1]];
  else if (arg === 'ins') runList = [otherScenarios[2]];
  else runList = chipScenarios.concat(otherScenarios);

  console.log(`Running ${runList.length} scenarios with conservative pacing.`);
  console.log('Estimate: ' + Math.round(runList.length * (25 + 30 + 25) / 60) + ' min total\n');

  for (let i = 0; i < runList.length; i++) {
    const sc = runList[i];
    if (i > 0) {
      console.log(`\n  ⏳ inter-payload gap 25s before ${sc.label}...`);
      await sleep(25000);
    }
    const payload = sc.fn();
    records.push({ label: sc.label, client_request_id: payload.client_request_id, phone: payload.contact.phone, test_mode: payload.test_mode });
    const settleSec = sc.settleSec || 25;
    const r = await postAndFetch(sc.label, payload, settleSec);
    r.expected = { price: sc.expectedPrice, chipFast: sc.expectedChipFast, svc: sc.expectedSvc, glass_position_hint: sc.glass_position_hint };
    results.push(r);
  }

  console.log('\n\n============= UAT SUMMARY =============');
  const cols = ['Label', 'POST', 'ExecID', 'svc_needed', 'price', 'phone', 'wrong#', 'good#', 'chipFast(T/F)', 'flat?'];
  console.log(cols.join(' | '));
  console.log('-'.repeat(140));
  for (const r of results) {
    if (r.error) { console.log(`${r.label} | ${r.postStatus} | ERROR: ${r.error}`); continue; }
    const f = r.flatten || {};
    console.log([
      r.label, r.postStatus, r.executionId,
      f.service_needed || '?',
      r.quote_before_tax_num != null ? r.quote_before_tax_num : '-',
      r.proset_phone_safe || 'MISSING',
      r.wrongNumberCount, r.goodNumberCount,
      `${r.chipFastPathTrueRan ? 'T' : '_'}/${r.chipFastPathFalseRan ? 'F' : '_'}`,
      r.flattenOk ? 'yes' : 'NO',
    ].join(' | '));
  }

  // Verdict
  const failures = [];
  for (const r of results) {
    if (r.error) { failures.push(`${r.label}: ${r.error}`); continue; }
    if (!r.flattenOk) failures.push(`${r.label}: flatten missing`);
    if (r.proset_phone_safe !== GOOD) failures.push(`${r.label}: proset_phone_safe=${r.proset_phone_safe} != ${GOOD}`);
    if (r.wrongNumberCount > 0) failures.push(`${r.label}: wrong# count = ${r.wrongNumberCount}`);
    if (r.expected.price !== null && r.quote_before_tax_num !== r.expected.price) {
      failures.push(`${r.label}: BCC price=${r.quote_before_tax_num} != expected ${r.expected.price}`);
    }
    if (r.expected.svc && r.flatten && r.flatten.service_needed !== r.expected.svc) {
      failures.push(`${r.label}: service_needed=${r.flatten.service_needed} != ${r.expected.svc}`);
    }
    if (r.expected.chipFast === true && !r.chipFastPathTrueRan) {
      failures.push(`${r.label}: chip fast path TRUE branch did NOT run`);
    }
    if (r.expected.chipFast === false && r.chipFastPathTrueRan) {
      failures.push(`${r.label}: chip fast path TRUE branch ran but should NOT have`);
    }
    if (r.expected.glass_position_hint && r.flatten && r.flatten.glass_position) {
      if (!r.expected.glass_position_hint.test(r.flatten.glass_position)) {
        failures.push(`${r.label}: glass_position="${r.flatten.glass_position}" does not match ${r.expected.glass_position_hint}`);
      }
    }
  }

  console.log('\n========== VERDICT ==========');
  console.log(`failures: ${failures.length}`);
  for (const f of failures) console.log('  - ' + f);
  console.log(`\nOverall: ${failures.length === 0 ? 'PASS' : 'FAIL'}`);

  fs.writeFileSync(path.join(__dirname, 'uat-qf3-v35-e2e-results.json'),
    JSON.stringify({ ts: new Date().toISOString(), failures, results, records }, null, 2));
  console.log('\nFull results: uat-qf3-v35-e2e-results.json');

  process.exit(failures.length === 0 ? 0 : 2);
})();
