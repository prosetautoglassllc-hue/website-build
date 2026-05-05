#!/usr/bin/env node
/**
 * patch-wf1-proset-phone-number.js
 * V3.4 Item 2 — fix wrong customer-facing phone number in Build Contact Context node.
 *
 * Replaces literal '4072526450' with '4076532775' in the Build Contact Context
 * Code node's jsCode parameter, in:
 *   - Live WF1 (MlMMXOta32ecYEA26G7zX)        — when --target=live or both
 *   - Staging clone (p4A1JQQZWgYUkHkV)        — when --target=staging or both
 *   - Local snapshot wf1-original.json        — when --target=live or both
 *
 * Args:
 *   --dry-run            : do all reads + verification but skip PUT/activate
 *   --target=live|staging|both (default: both)
 *
 * Conventions follow qf3-n8n-setup.js (deactivate -> PUT -> activate, settings
 * filtered to API-allowed whitelist). Idempotent: if the bad number is already
 * gone the script reports "no change needed" for that workflow and exits cleanly.
 */

require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const N8N_BASE = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const N8N_KEY = (process.env.N8N_API_KEY || '').trim();
if (!N8N_KEY) {
  console.error('N8N_API_KEY not set. Add it to autobolt/.env');
  process.exit(1);
}

const LIVE_WF1_ID = 'MlMMXOta32ecYEA26G7zX';
const STAGING_WF_ID = 'p4A1JQQZWgYUkHkV';
const NODE_NAME = 'Build Contact Context';
const NODE_ID = 'build-contact-context-001';
const BAD = "'4072526450'";
const GOOD = "'4076532775'";

const TEMPLATES_DIR = path.join(__dirname, 'n8n-workflow-templates');
const WF1_SNAPSHOT_PATH = path.join(TEMPLATES_DIR, 'wf1-original.json');

// --- Args ---
const argv = process.argv.slice(2);
const DRY_RUN = argv.includes('--dry-run');
let TARGET = 'both';
for (const a of argv) {
  if (a.startsWith('--target=')) TARGET = a.slice('--target='.length).trim();
}
if (!['live', 'staging', 'both'].includes(TARGET)) {
  console.error(`Invalid --target=${TARGET} (must be live|staging|both)`);
  process.exit(1);
}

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

function log(msg) { console.log(`[patch-wf1-phone] ${msg}`); }
function err(msg) { console.error(`[patch-wf1-phone] ERROR: ${msg}`); }

function timestamp() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function countOccurrences(haystack, needle) {
  if (!needle) return 0;
  let n = 0;
  let idx = 0;
  while ((idx = haystack.indexOf(needle, idx)) !== -1) { n++; idx += needle.length; }
  return n;
}

async function getWorkflow(id) {
  const res = await api.get(`/workflows/${id}`);
  if (res.status !== 200) {
    throw new Error(`GET /workflows/${id} failed ${res.status}: ${JSON.stringify(res.data)}`);
  }
  return res.data;
}

async function updateWorkflow(id, workflowJson) {
  const allowedSettingsKeys = new Set([
    'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution',
    'saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder'
  ]);
  const settingsIn = workflowJson.settings || {};
  const settings = { executionOrder: settingsIn.executionOrder || 'v1' };
  for (const k of Object.keys(settingsIn)) {
    if (allowedSettingsKeys.has(k)) settings[k] = settingsIn[k];
  }
  const payload = {
    name: workflowJson.name,
    nodes: workflowJson.nodes,
    connections: workflowJson.connections,
    settings,
  };
  const res = await api.put(`/workflows/${id}`, payload);
  if (res.status !== 200 && res.status !== 201) {
    throw new Error(`PUT /workflows/${id} failed ${res.status}: ${JSON.stringify(res.data)}`);
  }
  return res.data;
}

async function deactivateWorkflow(id) {
  const res = await api.post(`/workflows/${id}/deactivate`, {});
  return { status: res.status, data: res.data };
}

async function activateWorkflow(id) {
  const res = await api.post(`/workflows/${id}/activate`, {});
  if (res.status !== 200 && res.status !== 201) {
    throw new Error(`activate ${id} failed ${res.status}: ${JSON.stringify(res.data)}`);
  }
  return res.data;
}

// ---------------------------------------------------------------------------
async function patchWorkflow(id, label, backupFilename) {
  log(`--- ${label} (${id}) ---`);

  const wf = await getWorkflow(id);
  if (!wf || !Array.isArray(wf.nodes)) {
    throw new Error(`${label}: workflow has no nodes array`);
  }
  log(`fetched: name="${wf.name}" nodes=${wf.nodes.length} active=${!!wf.active}`);

  // Find Build Contact Context node
  const byName = wf.nodes.filter(n => n.name === NODE_NAME);
  const byId   = wf.nodes.filter(n => n.id === NODE_ID);
  if (byName.length !== 1) {
    throw new Error(`${label}: expected exactly 1 node named "${NODE_NAME}", got ${byName.length} — ABORT`);
  }
  if (byId.length !== 1) {
    throw new Error(`${label}: expected exactly 1 node with id "${NODE_ID}", got ${byId.length} — ABORT`);
  }
  if (byName[0] !== byId[0]) {
    throw new Error(`${label}: node by name and node by id are different — ABORT`);
  }
  const node = byName[0];

  if (!node.parameters || typeof node.parameters.jsCode !== 'string') {
    throw new Error(`${label}: ${NODE_NAME}.parameters.jsCode is missing or not a string — ABORT`);
  }
  const oldCode = node.parameters.jsCode;
  const occurrences = countOccurrences(oldCode, BAD);
  log(`occurrences of ${BAD} in jsCode: ${occurrences}`);

  // Backup full workflow regardless of whether we'll change it (cheap insurance)
  const backupPath = path.join(TEMPLATES_DIR, backupFilename);
  fs.writeFileSync(backupPath, JSON.stringify(wf, null, 2));
  const sz = fs.statSync(backupPath).size;
  log(`backup written: ${backupPath} (${sz} bytes)`);

  if (occurrences === 0) {
    // Idempotent path
    const goodCount = countOccurrences(oldCode, GOOD);
    log(`bad number not present. ${GOOD} present ${goodCount}x — no change needed for ${label}, skipping.`);
    return {
      id, label, changed: false, idempotent: true,
      backupPath, occurrencesBefore: 0, goodCountAfter: goodCount, wasActive: !!wf.active,
    };
  }
  if (occurrences > 1) {
    throw new Error(`${label}: bad number appeared ${occurrences} times in jsCode (expected exactly 1) — ABORT`);
  }

  // Single substitution
  const newCode = oldCode.replace(BAD, GOOD);
  const stillBad = countOccurrences(newCode, BAD);
  const nowGood = countOccurrences(newCode, GOOD);
  if (stillBad !== 0) {
    throw new Error(`${label}: post-replace still has ${stillBad} occurrences of bad number — ABORT`);
  }
  if (nowGood < 1) {
    throw new Error(`${label}: post-replace has ${nowGood} occurrences of good number — ABORT`);
  }

  // Verification snippet (200 chars around the change)
  const idx = newCode.indexOf(GOOD);
  const start = Math.max(0, idx - 100);
  const end = Math.min(newCode.length, idx + GOOD.length + 100);
  const snippet = newCode.slice(start, end);
  log(`verification snippet (200 chars around change):\n---\n${snippet}\n---`);

  // Apply in-memory
  node.parameters.jsCode = newCode;

  // Sanity: confirm only this node's jsCode changed compared to fetched copy
  const refetched = wf; // already mutated; do a structural diff against the JSON we read
  // (we'll skip a full diff here — we mutate exactly one field, this is sufficient given the assertions above)

  log(`node count: ${wf.nodes.length}, modified node id: ${node.id}, name: "${node.name}"`);

  if (DRY_RUN) {
    log(`DRY RUN — would have patched ${label}. Skipping deactivate/PUT/activate.`);
    return {
      id, label, changed: true, dryRun: true,
      backupPath, occurrencesBefore: occurrences, wasActive: !!wf.active,
    };
  }

  const wasActive = !!wf.active;
  if (wasActive) {
    log('deactivating before PUT…');
    const d = await deactivateWorkflow(id);
    log(`deactivate status=${d.status}`);
  }

  log('PUT /workflows/' + id + ' …');
  await updateWorkflow(id, wf);
  log('PUT ok');

  log('re-activating…');
  await activateWorkflow(id);
  log('activated');

  // Re-fetch for confirmation
  const after = await getWorkflow(id);
  const afterNode = after.nodes.find(n => n.id === NODE_ID && n.name === NODE_NAME);
  if (!afterNode) {
    throw new Error(`${label}: post-PUT re-fetch could not find ${NODE_NAME}/${NODE_ID} — ABORT`);
  }
  const afterCode = afterNode.parameters.jsCode;
  const stillBadAfter = countOccurrences(afterCode, BAD);
  const goodAfter = countOccurrences(afterCode, GOOD);
  log(`post-PUT verify: bad=${stillBadAfter} good=${goodAfter} active=${after.active}`);
  if (stillBadAfter !== 0 || goodAfter < 1) {
    throw new Error(`${label}: post-PUT verification FAILED (bad=${stillBadAfter}, good=${goodAfter})`);
  }
  if (!after.active) {
    err(`${label}: post-PUT workflow is NOT active — please re-activate manually`);
  }

  return {
    id, label, changed: true, dryRun: false,
    backupPath, occurrencesBefore: occurrences, goodCountAfter: goodAfter,
    activeAfter: !!after.active, wasActive,
  };
}

function patchLocalSnapshot() {
  log('--- local snapshot wf1-original.json ---');
  if (!fs.existsSync(WF1_SNAPSHOT_PATH)) {
    log(`snapshot not found at ${WF1_SNAPSHOT_PATH} — skipping`);
    return { changed: false, reason: 'not-found' };
  }
  const raw = fs.readFileSync(WF1_SNAPSHOT_PATH, 'utf8');
  const before = countOccurrences(raw, BAD);
  log(`occurrences of bad number in snapshot: ${before}`);
  if (before === 0) {
    const goodCount = countOccurrences(raw, GOOD);
    log(`already clean. ${GOOD} present ${goodCount}x — no change needed.`);
    return { changed: false, idempotent: true, occurrencesBefore: 0, goodCountAfter: goodCount };
  }
  if (DRY_RUN) {
    log(`DRY RUN — would replace ${before} occurrences in snapshot`);
    return { changed: true, dryRun: true, occurrencesBefore: before };
  }
  const replaced = raw.split(BAD).join(GOOD);
  const stillBad = countOccurrences(replaced, BAD);
  const goodAfter = countOccurrences(replaced, GOOD);
  if (stillBad !== 0) {
    throw new Error(`snapshot: post-replace still has ${stillBad} occurrences of bad number — ABORT`);
  }
  // Atomic-ish write (write to .tmp then rename)
  const tmp = WF1_SNAPSHOT_PATH + '.tmp';
  fs.writeFileSync(tmp, replaced);
  fs.renameSync(tmp, WF1_SNAPSHOT_PATH);
  log(`snapshot updated. occurrencesReplaced=${before} goodCountAfter=${goodAfter}`);
  return { changed: true, dryRun: false, occurrencesBefore: before, goodCountAfter: goodAfter };
}

// ---------------------------------------------------------------------------
(async () => {
  try {
    log(`mode: ${DRY_RUN ? 'DRY-RUN' : 'EXECUTE'} target=${TARGET}`);
    const ts = timestamp();
    const results = { staging: null, live: null, snapshot: null };

    if (TARGET === 'staging' || TARGET === 'both') {
      results.staging = await patchWorkflow(
        STAGING_WF_ID,
        'Staging clone (p4A1JQQZWgYUkHkV)',
        `wf1-staging-backup-pre-v34-${ts}.json`,
      );
    }

    if (TARGET === 'live' || TARGET === 'both') {
      results.live = await patchWorkflow(
        LIVE_WF1_ID,
        'Live WF1 (MlMMXOta32ecYEA26G7zX)',
        `wf1-backup-pre-v34-${ts}.json`,
      );
      // Snapshot updates are coupled to the LIVE patch run (per spec).
      results.snapshot = patchLocalSnapshot();
    }

    console.log('\n=== RESULT ===');
    console.log(JSON.stringify({
      mode: DRY_RUN ? 'dry-run' : 'execute',
      target: TARGET,
      timestamp: ts,
      staging: results.staging,
      live: results.live,
      snapshot: results.snapshot,
    }, null, 2));
  } catch (e) {
    err(e.message);
    if (e.response?.data) err(JSON.stringify(e.response.data));
    process.exit(1);
  }
})();
