#!/usr/bin/env node
/**
 * uat-qf3-v34-e2e.js
 * V3.4 Final UAT — end-to-end submissions through staging clone (p4A1JQQZWgYUkHkV).
 * Posts 5 payloads (A-E), verifies executions, reports flat WF1 contract output,
 * proset_phone_safe correctness, and absence of the old bad number 4072526450.
 *
 * SAFETY: phone is hard-coded to 5555550100 (NOT an owner phone), test_mode:true
 * to bypass dedupe. NO production deploy. READ-ONLY against the n8n API.
 */

require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');

const N8N_BASE = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const N8N_WEBHOOK = 'https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging';
const N8N_KEY = (process.env.N8N_API_KEY || '').trim();
const STAGING_WF_ID = 'p4A1JQQZWgYUkHkV';

const BAD = '4072526450';
const GOOD = '4076532775';
const SAFE_PHONE = '5555550100';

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

function basePayload(label) {
  const t = Date.now();
  return {
    step: 5,
    client_request_id: `QR-V34UAT-${label}-${t}`,
    lead_type: 'consumer',
    submitted_at: new Date().toISOString(),
    test_mode: true,
    test_run_id: `V34-UAT-${label}-${t}`,
    test_owner: 'v34-final-uat',
    vehicle: { year: '2020', make: 'Honda', model: 'Civic', trim: 'EX', vin: '2HGFC2F69LH123456' },
    contact: {
      customer_name: `V34 UAT ${label}`,
      phone: SAFE_PHONE,
      email: `qa-v34-${label.toLowerCase()}@example.com`,
      zip: '32771',
      preferred_contact: 'text',
    },
    insurance: { filing_claim: false },
    source: { page_url: 'http://localhost/quote', user_agent: 'v34-uat', form_version: 'v3.4' },
  };
}

function payloadA() {
  const p = basePayload('CHIP');
  p.damage = {
    glass_area: 'windshield',
    service_type: 'chip_repair',
    damage_type: 'chip',
    chip_count: '1',
    chip_location: 'driver',
    chip_size_confirmed: true,
    features: ['rain_sensor'],
  };
  p.contact.zip = '32771';
  p.contact.customer_name = 'V34 UAT Chip';
  p.contact.email = 'qa-v34-chip@example.com';
  return p;
}
function payloadReplacement(label, zip) {
  const p = basePayload(label);
  p.damage = { glass_area: 'windshield', service_type: 'replacement', damage_type: 'crack' };
  p.contact.zip = zip;
  p.contact.customer_name = `V34 UAT ${label}`;
  p.contact.email = `qa-v34-${label.toLowerCase()}@example.com`;
  return p;
}
function payloadE() {
  const p = basePayload('INS');
  p.damage = { glass_area: 'windshield', service_type: 'replacement', damage_type: 'crack' };
  p.contact.zip = '32801';
  p.contact.customer_name = 'V34 UAT INS';
  p.contact.email = 'qa-v34-ins@example.com';
  p.insurance = {
    filing_claim: true,
    carrier: 'GEICO',
    deductible: '500',
    policy_number: 'POL12345',
    policyholder_name: 'V34 UAT Insurance',
  };
  return p;
}

async function postAndFetch(label, payload) {
  console.log(`\n──── Payload ${label} (zip=${payload.contact.zip} svc=${payload.damage.service_type}${payload.insurance.filing_claim ? ' +ins' : ''}) ────`);
  console.log(`  client_request_id=${payload.client_request_id}`);
  let postRes = { status: 0, data: '' };
  let postError = null;
  try {
    postRes = await axios.post(N8N_WEBHOOK, payload, {
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'v34-uat' },
      timeout: 25000,
      validateStatus: () => true,
    });
  } catch (e) {
    postError = e.message;
    console.log(`  POST error (tolerated — staging clone parallel-respond quirk): ${e.message}`);
  }
  console.log(`  POST status=${postRes.status}`);

  // Wait for execution to finish; up to 30s polling
  await sleep(6000);

  // Find execution by client_request_id — poll up to 6 times (additional 30s)
  let target = null;
  for (let attempt = 0; attempt < 6 && !target; attempt++) {
    const list = await api.get(`/executions?workflowId=${STAGING_WF_ID}&limit=20`);
    if (list.status !== 200) {
      console.log(`  list executions status=${list.status} (retry)`);
      await sleep(5000); continue;
    }
    const items = list.data?.data || [];
    for (const e of items) {
      const det = await api.get(`/executions/${e.id}?includeData=true`);
      if (det.status !== 200) continue;
      const blob = JSON.stringify(det.data);
      if (blob.includes(payload.client_request_id)) { target = det.data; break; }
    }
    if (!target) { console.log(`  execution not yet visible (attempt ${attempt+1}/6), sleeping 5s…`); await sleep(5000); }
  }
  if (!target) {
    return { label, payload, postStatus: postRes.status, postError, error: 'execution not found after polling' };
  }
  const runData = target.data?.resultData?.runData
    || target.data?.executionData?.resultData?.runData
    || {};

  // Extract Flatten output
  const flattenRuns = runData['Flatten v3 → WF1 contract'];
  const flattenJson = flattenRuns?.[0]?.data?.main?.[0]?.[0]?.json || null;

  // Build Contact Context output
  const bccRuns = runData['Build Contact Context'];
  const bccOut = bccRuns?.[0]?.data?.main?.[0] || [];
  const psHits = deepFindKey(bccOut, 'proset_phone_safe');
  const psValue = psHits.length ? psHits[0] : null;

  // Sweep entire execution for bad number
  const fullBlob = JSON.stringify(target);
  const wrongCount = countOcc(fullBlob, BAD);
  const goodCount = countOcc(fullBlob, GOOD);

  // Detect chip-repair-specific node ran for label CHIP
  const ranNodes = Object.keys(runData);
  const chipFastPath = ranNodes.filter(n => /chip.*fast.*path/i.test(n));
  const chipNodes = ranNodes.filter(n => /chip/i.test(n) && !/follow/i.test(n));

  // Insurance branch detection
  const insNodes = ranNodes.filter(n => /insurance/i.test(n));

  return {
    label,
    payload,
    postStatus: postRes.status,
    executionId: target.id,
    executionStatus: target.status || target.finished,
    flattenOk: !!flattenJson,
    flatten: flattenJson ? {
      damage_type: flattenJson.damage_type,
      service_needed: flattenJson.service_needed,
      payment_type: flattenJson.payment_type,
      insurance_provider: flattenJson.insurance_provider,
      service_zip: flattenJson.service_zip || flattenJson.zip,
    } : null,
    proset_phone_safe: psValue,
    wrongNumberCount: wrongCount,
    goodNumberCount: goodCount,
    chipFastPathRan: chipFastPath.length > 0,
    chipNodesRan: chipNodes,
    insuranceNodesRan: insNodes,
    ranNodeCount: ranNodes.length,
  };
}

(async () => {
  const results = [];
  results.push(await postAndFetch('A_chip', payloadA()));
  results.push(await postAndFetch('B_replc_daytona', payloadReplacement('REPB', '32114')));
  results.push(await postAndFetch('C_replc_kissimmee', payloadReplacement('REPC', '34741')));
  results.push(await postAndFetch('D_replc_villages', payloadReplacement('REPD', '32159')));
  results.push(await postAndFetch('E_insurance', payloadE()));

  console.log('\n\n========== UAT SUMMARY ==========');
  const header = ['Payload', 'POST', 'ExecID', 'FlattenOK', 'svc/dmg', 'pay', 'proset_phone_safe', 'wrong#', 'good#'];
  console.log(header.join(' | '));
  console.log('-'.repeat(120));
  for (const r of results) {
    if (r.error) {
      console.log(`${r.label} | ${r.postStatus} | ERROR: ${r.error}`);
      continue;
    }
    const flat = r.flatten || {};
    console.log([
      r.label,
      r.postStatus,
      r.executionId,
      r.flattenOk ? 'yes' : 'NO',
      `${flat.service_needed || '?'}/${flat.damage_type || '?'}`,
      flat.payment_type || '?',
      r.proset_phone_safe || 'MISSING',
      r.wrongNumberCount,
      r.goodNumberCount,
    ].join(' | '));
  }

  // Verdict
  const failures = [];
  for (const r of results) {
    if (r.error) { failures.push(`${r.label}: ${r.error}`); continue; }
    // POST may time out (staging clone parallel-respond quirk) — that's OK if the execution materialized.
    if (r.postStatus !== 200 && r.postStatus !== 0) failures.push(`${r.label}: POST ${r.postStatus} != 200`);
    if (!r.flattenOk) failures.push(`${r.label}: flatten missing`);
    if (r.proset_phone_safe !== GOOD) failures.push(`${r.label}: proset_phone_safe=${r.proset_phone_safe} != ${GOOD}`);
    if (r.wrongNumberCount > 0) failures.push(`${r.label}: wrong# count = ${r.wrongNumberCount}`);
  }
  // Specific extras
  const A = results[0];
  if (A && !A.error) {
    // chip path: damage_type should be 'chip', service should be chip_repair-shaped
    if (A.flatten && A.flatten.damage_type !== 'chip') failures.push(`A: flatten damage_type=${A.flatten.damage_type} != chip`);
    if (!A.chipFastPathRan && A.chipNodesRan.length === 0) failures.push(`A: no chip-specific nodes ran`);
  }
  for (const r of [results[1], results[2], results[3]]) {
    if (r && !r.error) {
      if (r.flatten && r.flatten.damage_type !== 'crack') failures.push(`${r.label}: flatten damage_type=${r.flatten.damage_type} != crack`);
      if (r.flatten && r.flatten.service_needed !== 'replacement') failures.push(`${r.label}: flatten service_needed=${r.flatten.service_needed} != replacement`);
    }
  }
  const E = results[4];
  if (E && !E.error) {
    if (E.flatten && E.flatten.payment_type !== 'insurance') failures.push(`E: flatten payment_type=${E.flatten.payment_type} != insurance`);
    if (E.flatten && E.flatten.insurance_provider !== 'GEICO') failures.push(`E: flatten insurance_provider=${E.flatten.insurance_provider} != GEICO`);
    if (E.insuranceNodesRan.length === 0) failures.push(`E: no insurance-named nodes ran`);
  }

  console.log('\n========== VERDICT ==========');
  console.log(`failures: ${failures.length}`);
  for (const f of failures) console.log('  - ' + f);
  console.log(`\nOverall: ${failures.length === 0 ? 'PASS' : 'FAIL'}`);

  // Save full results JSON for the doc
  const fs = require('fs');
  const path = require('path');
  fs.writeFileSync(path.join(__dirname, 'uat-qf3-v34-e2e-results.json'),
    JSON.stringify({ ts: new Date().toISOString(), failures, results }, null, 2));
  console.log('\nFull results: uat-qf3-v34-e2e-results.json');

  process.exit(failures.length === 0 ? 0 : 2);
})();
