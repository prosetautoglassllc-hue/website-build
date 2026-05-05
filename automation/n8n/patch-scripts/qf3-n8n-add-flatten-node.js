#!/usr/bin/env node
/**
 * qf3-n8n-add-flatten-node.js
 * V3.3 Task 4 — insert "Flatten v3 -> WF1 contract" Code node into the
 * staging clone (workflow id from qf3-n8n-state.json => stagingId).
 *
 * Wires Schema Router output 1 (v3_consumer):
 *    Schema Router[1] -> Default - Respond
 *                     -> Flatten v3 -> WF1 contract -> "Code in JavaScript" (orig WF1 Normalize)
 *
 * Idempotent: re-running updates the flatten node's jsCode in place.
 * NEVER touches live WF1 (MlMMXOta32ecYEA26G7zX).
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

const LIVE_WF1_ID = 'MlMMXOta32ecYEA26G7zX'; // never touch
const STATE_FILE = path.join(__dirname, 'qf3-n8n-state.json');

const FLATTEN_NODE_NAME = 'Flatten v3 → WF1 contract';
const FLATTEN_NODE_ID = 'qf3-flatten-v3-001';
const FLATTEN_POSITION = [-300, 32];

function loadState() {
  if (!fs.existsSync(STATE_FILE)) return {};
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; }
}

const api = axios.create({
  baseURL: N8N_BASE,
  headers: { 'X-N8N-API-KEY': N8N_KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' },
  validateStatus: () => true,
  timeout: 60000,
});

function log(msg) { console.log(`[qf3-flatten] ${msg}`); }
function err(msg) { console.error(`[qf3-flatten] ERROR: ${msg}`); }

async function getWorkflow(id) {
  const res = await api.get(`/workflows/${id}`);
  if (res.status !== 200) throw new Error(`get workflow ${id} failed ${res.status}: ${JSON.stringify(res.data)}`);
  return res.data;
}

async function updateWorkflow(id, workflowJson) {
  const allowedSettingsKeys = new Set([
    'saveExecutionProgress','saveManualExecutions','saveDataErrorExecution',
    'saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder'
  ]);
  const settingsIn = workflowJson.settings || {};
  const settings = { executionOrder: 'v1' };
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
    throw new Error(`update workflow ${id} failed ${res.status}: ${JSON.stringify(res.data)}`);
  }
  return res.data;
}

async function deactivateWorkflow(id) {
  const res = await api.post(`/workflows/${id}/deactivate`, {});
  return res.data;
}

async function activateWorkflow(id) {
  const res = await api.post(`/workflows/${id}/activate`, {});
  if (res.status !== 200 && res.status !== 201) {
    throw new Error(`activate ${id} failed ${res.status}: ${JSON.stringify(res.data)}`);
  }
  return res.data;
}

// ---------------------------------------------------------------------------
// The flatten JS — paste verbatim into the node's jsCode.
// ---------------------------------------------------------------------------
const FLATTEN_JS = `// Flatten v3 -> WF1 contract
// Translates V3 nested payload (vehicle/damage/contact/insurance) into flat
// top-level fields the original WF1 Normalize node expects.
// Pass-through any field already at top level (so v2 / partial payloads still work).

const j = $json;
const v = j.vehicle || {};
const d = j.damage || {};
const c = j.contact || {};
const i = j.insurance || {};
const s = j.source || {};

const featureMap = (arr) => {
  const set = new Set((arr || []).map(x => String(x).toLowerCase()));
  const yn = (b) => b ? 'Yes' : 'No';
  return {
    feature_rain_sensor: yn(set.has('rain_sensor')),
    feature_front_camera: yn(set.has('front_camera') || set.has('camera') || set.has('adas_camera')),
    feature_heated_wiper_park: yn(set.has('heated_wiper_park') || set.has('heated_wipers')),
    feature_hud: yn(set.has('hud') || set.has('heads_up_display')),
    feature_acoustic: yn(set.has('acoustic')),
    feature_unknown: yn(set.size === 0),
    adas_required: yn(set.has('front_camera') || set.has('adas_camera') || set.has('lane_assist')),
  };
};

const glassPositionFromV3 = (() => {
  const area = (d.glass_area || '').toLowerCase();
  const wp = (d.window_position || '').toLowerCase();
  const side = (d.side || '').toLowerCase();
  if (area === 'windshield') return 'windshield';
  if (area === 'rear_window') return 'back glass';
  if (area === 'side_window') {
    const rowWord = wp.includes('rear') ? 'rear' : 'front';
    const sideWord = side.includes('driver') ? 'driver' : (side.includes('pass') ? 'passenger' : '');
    return [rowWord, sideWord, 'door'].filter(Boolean).join(' ');
  }
  if (area === 'quarter_window') return 'quarter';
  if (area === 'sunroof' || area === 'roof') return 'sunroof';
  return d.window_position || d.glass_area || '';
})();

// V3.3 service_type takes precedence; fallback to inferring from damage_type
const serviceType = (d.service_type || '').toLowerCase();
const damageType = (d.damage_type || '').toLowerCase();
const isChip = serviceType === 'chip_repair' || damageType === 'chip' || damageType === 'small_chip';
const serviceNeeded = isChip ? 'chip repair'
                    : (damageType === 'crack' ? 'crack'
                    : (j.lead_type === 'fleet' ? 'fleet'
                    : (serviceType === 'replacement' ? 'replacement' : 'replacement')));

// Normalize damage_type for WF1's chip-repair regex match
const damageTypeForWf1 = isChip ? 'chip' : (damageType || '');

const isInsurance = !!(i.filing_claim || i.carrier);

const flat = {
  // Identity
  phone: c.phone || j.phone || '',
  email: c.email || j.email || '',
  zip: c.zip || j.zip || '',
  customer_name: c.customer_name || c.name || c.full_name || j.customer_name || '',
  preferred_contact: c.preferred_contact || j.preferred_contact || '',
  preferred_date: c.preferred_date || j.preferred_date || '',
  details: c.notes || d.notes || j.details || '',

  // Vehicle
  vin: v.vin || j.vin || '',
  vehicle_year: v.year || j.vehicle_year || '',
  vehicle_make: v.make || j.vehicle_make || '',
  vehicle_model: v.model || j.vehicle_model || '',
  trim_detected: v.trim || j.trim_detected || '',
  vehicle_build: v.trim || j.vehicle_build || '',

  // Damage
  glass_position: glassPositionFromV3 || j.glass_position || '',
  damage_type: damageTypeForWf1,
  service_needed: serviceNeeded,
  ...featureMap(d.features),

  // Chip-specific (V3.3 — appended for sheet logging; WF1 ignores extras)
  chip_count: d.chip_count || '',
  chip_location: d.chip_location || '',
  chip_size_confirmed: d.chip_size_confirmed === true || d.chip_size_confirmed === 'true' ? 'Yes' : 'No',

  // Insurance
  payment_type: isInsurance ? 'insurance' : 'out_of_pocket',
  insurance_provider: i.carrier || j.insurance_provider || '',
  insurance_claim_number: i.claim_number || j.insurance_claim_number || '',
  policy_number: i.policy_number || j.policy_number || '',
  insurance_deductible: i.deductible || '',
  insurance_date_of_loss: i.date_of_loss || '',
  insurance_policyholder_name: i.policyholder_name || '',
  insurance_filing_claim: i.filing_claim ? 'Yes' : 'No',

  // Source / debug
  page_url: s.page_url || j.page_url || '',
  user_agent: s.user_agent || j.user_agent || '',
  source: 'website_form_v3' + (j.test_mode ? '_test' : ''),
  utm_source: s.utm_source || '',
  utm_medium: s.utm_medium || '',
  utm_campaign: s.utm_campaign || '',

  // Test gate (V3.3 Item 3) — bypass dedupe for staging tests
  dedupe_override: !!j.test_mode,
  test_mode: !!j.test_mode,
  test_run_id: j.test_run_id || '',
  test_owner: j.test_owner || '',

  // Pass-through traceability
  client_request_id: j.client_request_id || '',
  submitted_at: j.submitted_at || '',
  lead_type: j.lead_type || 'consumer',
  form_version: s.form_version || '',
};

return [{ json: flat }];
`;

function buildFlattenNode() {
  return {
    parameters: {
      language: 'javaScript',
      jsCode: FLATTEN_JS,
    },
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position: FLATTEN_POSITION,
    id: FLATTEN_NODE_ID,
    name: FLATTEN_NODE_NAME,
  };
}

// ---------------------------------------------------------------------------
// Find the original WF1 Normalize node (still present in the staging clone
// under its original name "Code in JavaScript"). We confirm by checking it
// is a Code node containing telltale strings ("dedupe_key" or "Normalize").
// ---------------------------------------------------------------------------
function findOrigNormalizeNode(wf) {
  const candidates = wf.nodes.filter(n =>
    n.type === 'n8n-nodes-base.code' &&
    n.name === 'Code in JavaScript'
  );
  if (candidates.length === 0) {
    throw new Error('Could not find original "Code in JavaScript" Normalize node in staging clone');
  }
  // Prefer the one with dedupe_key / Normalize strings in its jsCode
  const withMarker = candidates.find(n => {
    const code = (n.parameters && n.parameters.jsCode) || '';
    return /dedupe_key|Normalize|normalize/.test(code);
  });
  const chosen = withMarker || candidates[0];
  return chosen.name;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
(async () => {
  try {
    const state = loadState();
    const stagingId = state.stagingId;
    if (!stagingId) throw new Error('qf3-n8n-state.json missing stagingId');
    if (stagingId === LIVE_WF1_ID) {
      throw new Error('REFUSING: stagingId equals LIVE_WF1_ID — aborting to protect production WF1');
    }
    log(`target staging workflow: ${stagingId}`);

    log(`GET /workflows/${stagingId}`);
    const wf = await getWorkflow(stagingId);
    if (wf.id !== stagingId) {
      throw new Error(`GET returned wrong id: ${wf.id} vs ${stagingId}`);
    }
    if (wf.id === LIVE_WF1_ID) {
      throw new Error('SAFETY: refusing to write to LIVE WF1');
    }
    log(`workflow name="${wf.name}" nodes=${wf.nodes.length}`);

    // Locate original Normalize
    const origFirstNodeName = findOrigNormalizeNode(wf);
    log(`identified original Normalize node: "${origFirstNodeName}"`);

    // Locate (or create) flatten node
    const existingIdx = wf.nodes.findIndex(n => n.name === FLATTEN_NODE_NAME);
    const wasExisting = existingIdx >= 0;
    const flattenNode = buildFlattenNode();
    if (wasExisting) {
      log(`flatten node already exists at index ${existingIdx} — updating jsCode in place`);
      // Preserve original id/position to avoid breaking existing in-flight refs
      const prev = wf.nodes[existingIdx];
      flattenNode.id = prev.id || flattenNode.id;
      flattenNode.position = prev.position || flattenNode.position;
      wf.nodes[existingIdx] = flattenNode;
    } else {
      log('flatten node not found — appending new node');
      wf.nodes.push(flattenNode);
    }

    // Update connections — only the v3_consumer branch (Schema Router main[1]).
    if (!wf.connections['Schema Router'] || !Array.isArray(wf.connections['Schema Router'].main)) {
      throw new Error('Schema Router connections missing or malformed in staging clone');
    }
    const routerMain = wf.connections['Schema Router'].main;
    if (routerMain.length < 2) {
      throw new Error(`Schema Router only has ${routerMain.length} outputs — expected at least 3`);
    }

    // Build new v3_consumer entries: keep "Default - Respond", route the
    // original-Normalize edge through the flatten node instead.
    const v3Entries = (routerMain[1] || []).slice();
    const filtered = v3Entries.filter(e => e.node !== origFirstNodeName && e.node !== FLATTEN_NODE_NAME);
    // Ensure Default - Respond is present
    if (!filtered.some(e => e.node === 'Default - Respond')) {
      filtered.unshift({ node: 'Default - Respond', type: 'main', index: 0 });
    }
    filtered.push({ node: FLATTEN_NODE_NAME, type: 'main', index: 0 });
    routerMain[1] = filtered;

    // v2_default (main[2]) intentionally untouched.
    log(`Schema Router main[1] (v3_consumer) now: ${JSON.stringify(routerMain[1].map(e => e.node))}`);
    if (routerMain[2]) {
      log(`Schema Router main[2] (v2_default) unchanged: ${JSON.stringify(routerMain[2].map(e => e.node))}`);
    }

    // Add (or replace) flatten node's outgoing connection -> origFirstNodeName
    wf.connections[FLATTEN_NODE_NAME] = {
      main: [[{ node: origFirstNodeName, type: 'main', index: 0 }]],
    };

    // Push the update
    log(`PUT /workflows/${stagingId}`);
    const wasActive = !!wf.active;
    if (wasActive) {
      try { await deactivateWorkflow(stagingId); log('deactivated for update'); } catch (_) {}
    }
    await updateWorkflow(stagingId, wf);
    log('update OK');
    await activateWorkflow(stagingId);
    log('reactivated');

    const summary = {
      updated: true,
      flatten_node_was_existing: wasExisting,
      total_node_count: wf.nodes.length,
      staging_workflow_id: stagingId,
      orig_normalize_node: origFirstNodeName,
      live_wf1_touched: false,
    };
    console.log('\n=== RESULT ===');
    console.log(JSON.stringify(summary, null, 2));
  } catch (e) {
    err(e.message);
    if (e.response?.data) err(JSON.stringify(e.response.data));
    process.exit(1);
  }
})();
