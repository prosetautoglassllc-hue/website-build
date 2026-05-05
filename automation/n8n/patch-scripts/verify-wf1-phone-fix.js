#!/usr/bin/env node
/**
 * verify-wf1-phone-fix.js
 * V3.4 Item 2 smoke test — verifies the Build Contact Context phone-number
 * fix in the staging Lead Intake clone (p4A1JQQZWgYUkHkV).
 *
 * 1. POSTs a chip-repair test payload to /webhook/proset/lead-v3-staging
 * 2. Pulls the resulting execution
 * 3. Confirms Build Contact Context output has proset_phone_safe='4076532775'
 * 4. Confirms chip-repair Twilio SMS body contains 4076532775 (or 407-653-2775)
 *    and does NOT contain the old number 4072526450
 */

require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');

const N8N_BASE = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const N8N_WEBHOOK_BASE = 'https://n8n.srv1325345.hstgr.cloud/webhook';
const N8N_KEY = (process.env.N8N_API_KEY || '').trim();
if (!N8N_KEY) {
  console.error('N8N_API_KEY not set. Add it to autobolt/.env');
  process.exit(1);
}

const STAGING_WF_ID = 'p4A1JQQZWgYUkHkV';
const STAGING_PATH = '/proset/lead-v3-staging';
const BAD = '4072526450';
const GOOD = '4076532775';
const GOOD_FORMATTED = '407-653-2775';

const api = axios.create({
  baseURL: N8N_BASE,
  headers: {
    'X-N8N-API-KEY': N8N_KEY,
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  validateStatus: () => true,
  timeout: 60000,
});

const webhook = axios.create({
  baseURL: N8N_WEBHOOK_BASE,
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
  validateStatus: () => true,
  timeout: 60000,
});

function log(msg) { console.log(`[verify-wf1-phone] ${msg}`); }

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function deepFind(obj, predicate, path = []) {
  // Returns array of {path, value} where predicate(value) returns true.
  const out = [];
  if (obj === null || obj === undefined) return out;
  if (predicate(obj)) out.push({ path: path.join('.'), value: obj });
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      out.push(...deepFind(obj[i], predicate, [...path, i]));
    }
  } else if (typeof obj === 'object') {
    for (const k of Object.keys(obj)) {
      out.push(...deepFind(obj[k], predicate, [...path, k]));
    }
  }
  return out;
}

function countOccurrences(haystack, needle) {
  if (!haystack || !needle) return 0;
  let n = 0, idx = 0;
  while ((idx = haystack.indexOf(needle, idx)) !== -1) { n++; idx += needle.length; }
  return n;
}

(async () => {
  const checks = [];
  function record(name, ok, detail) {
    checks.push({ name, ok, detail });
    log(`${ok ? 'PASS' : 'FAIL'} — ${name}${detail ? ' :: ' + detail : ''}`);
  }

  const client_request_id = 'V34-PHONE-VERIFY-' + Date.now();
  const payload = {
    test_mode: true,
    test_run_id: client_request_id,
    client_request_id,
    schema_version: 'v3',
    lead_type: 'consumer',
    submitted_at: new Date().toISOString(),
    phone: '5555550100',
    vehicle: {
      year: '2019',
      make: 'Toyota',
      model: 'Camry',
      vin: '4T1B11HK5KU123456',
    },
    damage: {
      glass_area: 'windshield',
      service_type: 'chip_repair',
      damage_type: 'chip',
      chip_count: '1',
      chip_size_confirmed: true,
    },
    contact: {
      customer_name: 'V34 Phone Verify',
      phone: '5555550100',
      email: 'qa-v34-phone@example.com',
      zip: '32771',
      preferred_contact: 'text',
    },
  };

  log(`POST ${N8N_WEBHOOK_BASE}${STAGING_PATH}`);
  log(`client_request_id=${client_request_id}`);
  let postRes;
  try {
    postRes = await webhook.post(STAGING_PATH, payload);
  } catch (e) {
    record('webhook POST', false, `network error: ${e.message}`);
    return finish(checks, 1);
  }
  log(`webhook response status=${postRes.status} body=${JSON.stringify(postRes.data).slice(0, 300)}`);
  record('webhook POST 200', postRes.status === 200, `status=${postRes.status}`);

  log('waiting 5s for execution to materialize…');
  await sleep(5000);

  // Fetch recent executions for staging WF
  const exRes = await api.get(`/executions?workflowId=${STAGING_WF_ID}&limit=10&includeData=true`);
  if (exRes.status !== 200) {
    record('list executions', false, `status=${exRes.status}: ${JSON.stringify(exRes.data).slice(0, 200)}`);
    return finish(checks, 1);
  }
  const list = exRes.data?.data || [];
  log(`fetched ${list.length} recent executions for ${STAGING_WF_ID}`);

  // Find execution matching our client_request_id
  let target = null;
  for (const e of list) {
    const blob = JSON.stringify(e);
    if (blob.includes(client_request_id)) { target = e; break; }
  }
  if (!target) {
    // Some n8n versions don't include data inline; fetch each by id and check
    for (const e of list) {
      const det = await api.get(`/executions/${e.id}?includeData=true`);
      if (det.status !== 200) continue;
      const blob = JSON.stringify(det.data);
      if (blob.includes(client_request_id)) { target = det.data; break; }
    }
  }
  if (!target) {
    record('find execution by client_request_id', false, `client_request_id=${client_request_id} not found in last ${list.length} executions`);
    return finish(checks, 1);
  }
  record('find execution by client_request_id', true, `executionId=${target.id}`);

  // n8n execution data shape: data.resultData.runData[<nodeName>][0].data.main[0][...].json
  const runData = target.data?.resultData?.runData
    || target.data?.executionData?.resultData?.runData
    || null;
  if (!runData) {
    record('execution has runData', false, 'no resultData.runData on execution');
    return finish(checks, 1);
  }

  // Check Build Contact Context output
  const bccRuns = runData['Build Contact Context'];
  if (!bccRuns || !bccRuns.length) {
    record('Build Contact Context executed', false, 'no run for that node');
  } else {
    const out = bccRuns[0]?.data?.main?.[0] || [];
    const phoneSafeHits = deepFind(out, v => typeof v === 'string' && (v === BAD || v === GOOD));
    const psSafeKey = deepFind(out, (v) => v && typeof v === 'object' && Object.prototype.hasOwnProperty.call(v, 'proset_phone_safe'));
    const psValues = psSafeKey.map(h => h.value.proset_phone_safe);
    log(`Build Contact Context proset_phone_safe values: ${JSON.stringify(psValues)}`);
    const ok = psValues.length > 0 && psValues.every(v => v === GOOD);
    record('Build Contact Context proset_phone_safe === 4076532775', ok, `values=${JSON.stringify(psValues)}`);
    record('Build Contact Context has no 4072526450 string', !phoneSafeHits.some(h => h.value === BAD), `bad-string hits=${phoneSafeHits.filter(h=>h.value===BAD).length}`);
  }

  // The chip-repair Twilio SMS body template does NOT directly interpolate
  // proset_phone_safe (verified via inspection of the live node definition).
  // proset_phone_safe is consumed by the Customer Quote Email node. We verify:
  //   (a) the Twilio chip-repair node ran without containing the bad number
  //   (b) any node that DOES interpolate proset_phone_safe sees the new value.
  const twilioChipNodes = Object.keys(runData).filter(n => /twilio/i.test(n) && /chip/i.test(n));
  log(`Twilio+Chip nodes: ${JSON.stringify(twilioChipNodes)}`);
  if (twilioChipNodes.length === 0) {
    record('Twilio+Chip node ran', false, 'no node matched name pattern (twilio AND chip)');
  } else {
    let bodyTextAggregate = '';
    for (const nm of twilioChipNodes) {
      const runs = runData[nm];
      const blob = JSON.stringify(runs);
      bodyTextAggregate += '\n' + blob;
    }
    const wfRes = await api.get(`/workflows/${STAGING_WF_ID}`);
    if (wfRes.status === 200) {
      for (const nm of twilioChipNodes) {
        const node = wfRes.data.nodes.find(n => n.name === nm);
        if (node) bodyTextAggregate += '\n' + JSON.stringify(node.parameters || {});
      }
    }
    const badHits = countOccurrences(bodyTextAggregate, BAD);
    record('Chip-Repair Twilio SMS data has zero 4072526450', badHits === 0, `badHits=${badHits}`);
  }

  // Find any node whose definition references {{ $json.proset_phone_safe }}
  // and verify the run's resolved input/output for that node uses the new value.
  const wfFull = await api.get(`/workflows/${STAGING_WF_ID}`);
  if (wfFull.status === 200) {
    const consumerNodes = wfFull.data.nodes.filter(n =>
      JSON.stringify(n.parameters || {}).includes('proset_phone_safe')
    );
    const consumerNames = consumerNodes.map(n => n.name).filter(n => n !== 'Build Contact Context');
    log(`proset_phone_safe consumers: ${JSON.stringify(consumerNames)}`);
    let consumerBlob = '';
    for (const nm of consumerNames) {
      if (runData[nm]) consumerBlob += '\n' + JSON.stringify(runData[nm]);
    }
    if (consumerBlob.length > 0) {
      const goodHits = countOccurrences(consumerBlob, GOOD) + countOccurrences(consumerBlob, GOOD_FORMATTED);
      const badHits = countOccurrences(consumerBlob, BAD);
      record('Downstream consumers of proset_phone_safe render 4076532775', goodHits > 0, `consumers=${JSON.stringify(consumerNames)} goodHits=${goodHits}`);
      record('Downstream consumers of proset_phone_safe have zero 4072526450', badHits === 0, `badHits=${badHits}`);
    } else {
      log(`note: no proset_phone_safe consumer ran in this execution (${consumerNames.join(',')}) — chip-repair flow may not invoke email send for test_mode payloads`);
    }
  }

  // Whole-execution sweep for the bad number
  const fullBlob = JSON.stringify(target);
  const fullBad = countOccurrences(fullBlob, BAD);
  const fullGood = countOccurrences(fullBlob, GOOD);
  record('Full execution data has zero 4072526450', fullBad === 0, `fullBad=${fullBad} fullGood=${fullGood}`);

  finish(checks, 0);

  function finish(checks, exitCode) {
    const passed = checks.filter(c => c.ok).length;
    const failed = checks.filter(c => !c.ok).length;
    console.log('\n=== SUMMARY ===');
    console.log(JSON.stringify({
      client_request_id,
      total: checks.length, passed, failed,
      result: failed === 0 ? 'PASS' : 'FAIL',
      checks,
    }, null, 2));
    process.exit(failed === 0 ? exitCode : 1);
  }
})();
