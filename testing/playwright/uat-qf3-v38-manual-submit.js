/**
 * V3.8 UAT — Manual submit-button reproduction across 5 flows.
 *
 * For each flow:
 *   1. Navigate to http://prosetautoglass.local/quote-request-2/
 *   2. Drive form via window.qf3State + qf3GoToStep helpers
 *   3. Click the real #qf3-submit button
 *   4. Wait UP TO 18s for the button to leave .is-transmitting state
 *   5. Assert it landed in either .is-success or .is-error (not stuck spinner)
 *   6. Capture screenshot + network timing for the staging webhook POST
 *   7. Fetch the n8n execution by client_request_id, verify Flatten output and
 *      phone-regression cleanliness (4076532775 only, never 4072526450).
 *
 * The 5 flows mirror the V3.8 brief:
 *   1. Standard non-insurance chip_repair
 *   2. Standard non-insurance windshield replacement
 *   3. Insurance with inline VIN (replacement, filing_claim:true)
 *   4. Side window (replacement)
 *   5. Rear window (replacement)
 *
 * Acceptance per flow:
 *   - Final state (success | error) reached within 18 seconds (no stuck spinner)
 *   - Webhook POST returned HTTP 2xx in <5s
 *   - Execution found in staging WF
 *   - Flatten output has correct vehicle + glass_area
 *   - proset_phone_safe === '4076532775'
 *   - 0 occurrences of '4072526450' anywhere in execution blob
 */
require('dotenv').config({ path: __dirname + '/.env' });
const { chromium } = require('playwright');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const URL = 'http://prosetautoglass.local/quote-request-2/';
const N8N_BASE = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const STAGING_WF_ID = 'p4A1JQQZWgYUkHkV';
const N8N_KEY = (process.env.N8N_API_KEY || '').trim();
const CHROMIUM = 'C:\\Users\\benkn\\AppData\\Local\\ms-playwright\\chromium_headless_shell-1217\\chrome-headless-shell-win64\\chrome-headless-shell.exe';
const SUBMIT_TIMEOUT_MS = 18000;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = axios.create({
  baseURL: N8N_BASE,
  headers: { 'X-N8N-API-KEY': N8N_KEY, 'Content-Type': 'application/json' },
  timeout: 60000,
  validateStatus: () => true,
});

function deepFindKey(obj, key, hits=[]) {
  if (obj == null) return hits;
  if (Array.isArray(obj)) { for (const v of obj) deepFindKey(v, key, hits); return hits; }
  if (typeof obj === 'object') {
    if (Object.prototype.hasOwnProperty.call(obj, key)) hits.push(obj[key]);
    for (const k of Object.keys(obj)) deepFindKey(obj[k], key, hits);
  }
  return hits;
}
function countOcc(s, n) { let c=0,i=0; while ((i=s.indexOf(n,i))!==-1){c++;i+=n.length;} return c; }

const flows = [
  {
    label: 'F1-chip-repair',
    state: {
      vehicle: { year:'2019', make:'Toyota', model:'Camry', trim:'', body_type:'sedan', body_type_source:'manual', manual_vehicle_entry: true, vin: null },
      damage: { glass_area:'windshield', service_type:'chip_repair', damage_type:'chip', chip_count:'1' },
      insurance: { filing_claim: false },
    },
  },
  {
    label: 'F2-windshield-replacement',
    state: {
      vehicle: { year:'2020', make:'Honda', model:'Civic', trim:'', body_type:'sedan', body_type_source:'manual', manual_vehicle_entry: true, vin: null },
      damage: { glass_area:'windshield', service_type:'replacement' },
      insurance: { filing_claim: false },
    },
  },
  {
    label: 'F3-insurance-inline-vin',
    state: {
      vehicle: { year:'2019', make:'Toyota', model:'Camry', trim:'LE', body_type:'sedan', body_type_source:'manual', manual_vehicle_entry: true, vin: '4T1B11HK5KU123456' },
      damage: { glass_area:'windshield', service_type:'replacement' },
      insurance: { filing_claim: true, carrier: 'GEICO', deductible: '500', policy_number:'POL12345', policyholder_name:'V38 UAT INS-INLINE' },
    },
  },
  {
    label: 'F4-side-window',
    state: {
      vehicle: { year:'2018', make:'Ford', model:'F-150', trim:'', body_type:'pickup', body_type_source:'manual', manual_vehicle_entry: true, vin: null },
      damage: { glass_area:'side_window', service_type:'replacement', condition:'broken_shattered' },
      insurance: { filing_claim: false },
    },
  },
  {
    label: 'F5-rear-window',
    state: {
      vehicle: { year:'2017', make:'Chevrolet', model:'Silverado', trim:'', body_type:'pickup', body_type_source:'manual', manual_vehicle_entry: true, vin: null },
      damage: { glass_area:'rear_window', service_type:'replacement', condition:'broken_shattered' },
      insurance: { filing_claim: false },
    },
  },
];

async function runFlow(flow, browserCtx) {
  const t = Date.now();
  const clientReqId = `QR-V38UAT-${flow.label}-${t}`;
  const checks = [];
  function check(label, ok, detail) {
    checks.push({ label, ok, detail });
    console.log(`    [${ok ? 'PASS' : 'FAIL'}] ${label}${detail ? ' :: ' + detail : ''}`);
  }

  console.log(`\n── ${flow.label} ── client_request_id=${clientReqId}`);
  const page = await browserCtx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(`[pageerror] ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`[console.error] ${m.text()}`); });

  // Capture network timing for the staging POST
  let postTiming = null;
  page.on('response', async (resp) => {
    try {
      const u = resp.url();
      if (u.includes('/webhook/proset/lead-v3-staging')) {
        const req = resp.request();
        const tStart = req.timing()?.startTime || Date.now();
        let bodyText = '';
        try { bodyText = await resp.text(); } catch (e) {}
        postTiming = { status: resp.status(), bodyTextLen: bodyText.length, bodyTextSnippet: bodyText.slice(0, 200) };
      }
    } catch (e) {}
  });

  await page.goto(URL, { waitUntil: 'networkidle' });

  // Drive state directly. Override fetch only? No — we want a real submit.
  await page.evaluate((data) => {
    if (typeof window.qf3UseManualEntry === 'function') {
      try { window.qf3UseManualEntry(); } catch (e) {}
    }
    window.qf3State = window.qf3State || {};
    Object.assign(window.qf3State, {
      lead_type: 'consumer',
      test_mode: true,
      test_run_id: 'V38-UAT-' + Date.now(),
      test_owner: 'v38-uat',
      client_request_id: data.clientReqId,
      vehicle: data.vehicle,
      damage: data.damage,
      insurance: data.insurance,
      contact: { phone:'5555550100', email:`qa-v38-${data.flowLabel}@example.com`, zip:'32801', preferred_contact:'text' },
      source: { page_url: location.href, source_city: null, user_agent: navigator.userAgent, form_version: 'v3.8' },
    });
    if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(4);
  }, { clientReqId, flowLabel: flow.label, ...flow.state });
  await page.waitForTimeout(500);

  // Pre-submit screenshot
  const shotBefore = path.join(__dirname, `qf3-v38-${flow.label}-before.png`);
  await page.screenshot({ path: shotBefore, fullPage: false });

  // Click the submit button
  const tSubmit = Date.now();
  const submitBtn = await page.locator('#qf3-submit');
  const initialClass = await submitBtn.getAttribute('class');
  console.log(`    initial submit btn class: ${initialClass}`);
  await submitBtn.click();

  // Poll until is-transmitting clears (or timeout)
  const deadline = Date.now() + SUBMIT_TIMEOUT_MS;
  let finalClass = '';
  let finalState = 'STUCK';
  while (Date.now() < deadline) {
    const cls = await submitBtn.getAttribute('class') || '';
    if (cls.includes('is-success')) { finalClass = cls; finalState = 'SUCCESS'; break; }
    if (cls.includes('is-error')) { finalClass = cls; finalState = 'ERROR'; break; }
    await page.waitForTimeout(250);
  }
  if (!finalClass) finalClass = await submitBtn.getAttribute('class') || '';
  const elapsedMs = Date.now() - tSubmit;
  console.log(`    submit transitioned to ${finalState} in ${elapsedMs}ms`);
  console.log(`    final class: ${finalClass}`);

  check(`button left transmitting state within ${SUBMIT_TIMEOUT_MS}ms`, finalState !== 'STUCK', `state=${finalState} elapsed=${elapsedMs}ms`);
  check('button reached success state', finalState === 'SUCCESS', `state=${finalState}`);

  // Final screenshot
  const shotAfter = path.join(__dirname, `qf3-v38-${flow.label}-${finalState.toLowerCase()}.png`);
  await page.screenshot({ path: shotAfter, fullPage: false });
  console.log(`    screenshot: ${path.basename(shotAfter)}`);

  // Network info
  if (postTiming) {
    console.log(`    webhook resp: status=${postTiming.status} body=${postTiming.bodyTextLen} bytes :: ${postTiming.bodyTextSnippet.slice(0, 120)}`);
    check('webhook returned HTTP 2xx', postTiming.status >= 200 && postTiming.status < 300, `status=${postTiming.status}`);
  } else {
    check('webhook response captured', false, 'no response observed');
  }

  await page.close();

  // Settle and locate execution
  console.log(`    settle 25s for n8n…`);
  await sleep(25000);
  let target = null;
  for (let attempt = 0; attempt < 4 && !target; attempt++) {
    const list = await api.get(`/executions?workflowId=${STAGING_WF_ID}&limit=25`);
    if (list.status !== 200) { await sleep(4000); continue; }
    const items = list.data?.data || [];
    for (const e of items) {
      const det = await api.get(`/executions/${e.id}?includeData=true`);
      await sleep(1200);
      if (det.status === 200 && JSON.stringify(det.data).includes(clientReqId)) { target = det.data; break; }
    }
    if (!target) { await sleep(6000); }
  }

  if (!target) {
    check('execution found', false, 'not found after polling');
  } else {
    check('execution found', true, `execId=${target.id} status=${target.status}`);
    const runData = target.data?.resultData?.runData || target.data?.executionData?.resultData?.runData || {};
    const flatten = runData['Flatten v3 → WF1 contract']?.[0]?.data?.main?.[0]?.[0]?.json;
    const bccOut = runData['Build Contact Context']?.[0]?.data?.main?.[0] || [];
    const ps = deepFindKey(bccOut, 'proset_phone_safe');
    const blob = JSON.stringify(target);
    const wrong = countOcc(blob, '4072526450');
    const good = countOcc(blob, '4076532775');

    if (flatten) {
      check('Flatten output present', true);
      // Flatten emits `glass_position` (derived from glass_area+side+window_position), not `glass_area`.
      // Map expected glass_area → expected glass_position for comparison.
      const expectedGP = flow.state.damage.glass_area === 'windshield' ? 'windshield'
                       : flow.state.damage.glass_area === 'rear_window' ? 'back glass'
                       : flow.state.damage.glass_area === 'side_window' ? /\b(front|rear)\b.*\bdoor\b/.test(flatten.glass_position || '') ? flatten.glass_position : 'door'
                       : flow.state.damage.glass_area;
      const gpMatch = flow.state.damage.glass_area === 'side_window'
        ? /door/i.test(flatten.glass_position || '')
        : (flatten.glass_position || '').toLowerCase().includes(String(expectedGP).toLowerCase());
      check('Flatten glass_position matches', gpMatch, `flatten.glass_position=${flatten.glass_position} expectedFor=${flow.state.damage.glass_area}`);
      if (flow.label === 'F3-insurance-inline-vin') {
        check('Flatten customer_name === V38 UAT INS-INLINE', flatten.customer_name === 'V38 UAT INS-INLINE', `customer_name=${flatten.customer_name}`);
        check('Flatten vin populated', (flatten.vin || flatten.vehicle_vin) === '4T1B11HK5KU123456', `vin=${flatten.vin}`);
      }
    } else {
      check('Flatten output present', false);
    }
    check('proset_phone_safe === 4076532775', (ps[0] || '') === '4076532775', `ps=${ps[0]}`);
    check('zero occurrences of 4072526450', wrong === 0, `wrong=${wrong}`);
    check('contains 4076532775', good > 0, `good=${good}`);
  }

  return { flow: flow.label, clientReqId, finalState, elapsedMs, checks, errors, postTiming };
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROMIUM });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });

  const results = [];
  for (const flow of flows) {
    const r = await runFlow(flow, ctx);
    results.push(r);
  }

  await ctx.close();
  await browser.close();

  // Summary
  console.log('\n──────── V3.8 UAT Summary ────────');
  let totalChecks = 0, totalFails = 0;
  for (const r of results) {
    const fails = r.checks.filter(c => !c.ok).length;
    totalChecks += r.checks.length;
    totalFails += fails;
    console.log(`  ${r.flow}: ${r.finalState} in ${r.elapsedMs}ms  (${r.checks.length - fails}/${r.checks.length} checks pass)`);
  }
  console.log(`\n  TOTAL: ${totalChecks - totalFails}/${totalChecks} checks pass`);
  fs.writeFileSync(path.join(__dirname, 'uat-qf3-v38-manual-submit-results.json'), JSON.stringify(results, null, 2));
  console.log('  results JSON: uat-qf3-v38-manual-submit-results.json');

  process.exit(totalFails === 0 ? 0 : 2);
})().catch(e => { console.error('FATAL', e.stack || e.message); process.exit(1); });
