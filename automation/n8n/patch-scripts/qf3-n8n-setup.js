#!/usr/bin/env node
/**
 * qf3-n8n-setup.js
 * Phase B of Quote Form V3 rebuild — provisions two n8n workflows via API:
 *   1. "Proset - VIN Decode Proxy"           (POST /proset/vin-decode)
 *   2. "Proset - Lead Intake v3 STAGING"     (POST /proset/lead-v3-staging) — clone of live WF1
 *
 * Idempotent: re-runs detect existing workflows by name and skip recreation.
 * Live WF1 (MlMMXOta32ecYEA26G7zX) is read-only — never modified.
 *
 * Convention: per autobolt memory, write .js patch scripts (not inline node -e).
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

const STATE_FILE = path.join(__dirname, 'qf3-n8n-state.json');
function loadState() {
  if (!fs.existsSync(STATE_FILE)) return {};
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; }
}
function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

const VIN_DECODE_NAME = 'Proset - VIN Decode Proxy';
const STAGING_NAME = 'Proset - Lead Intake v3 STAGING';

const TEMPLATES_DIR = path.join(__dirname, 'n8n-workflow-templates');
const VIN_TEMPLATE_PATH = path.join(TEMPLATES_DIR, 'vin-decode.json');
const WF1_ORIGINAL_DUMP = path.join(TEMPLATES_DIR, 'wf1-original.json');

// n8n credential IDs: each Proset n8n instance has its own credentials stored
// inside n8n. Fill these into .env (see .env.example at repo root) or replace
// at runtime. They are looked up via the n8n UI: Credentials → click → URL.
const SHEETS_CRED_ID = process.env.N8N_SHEETS_CRED_ID || '<N8N_SHEETS_CRED_ID>';
const SHEETS_CRED_NAME = process.env.N8N_SHEETS_CRED_NAME || 'Google Sheets account 2';
const GMAIL_CRED_ID = process.env.N8N_GMAIL_CRED_ID || '<N8N_GMAIL_CRED_ID>';
const GMAIL_CRED_NAME = process.env.N8N_GMAIL_CRED_NAME || 'Gmail account';
const SHEETS_DOC_ID = process.env.SHEETS_DOC_ID || '<SHEETS_DOC_ID>';
const FLEET_SHEET_NAME = 'Fleet Leads';
const CSR_EMAIL = 'prosetautoglassllc@gmail.com';

const api = axios.create({
  baseURL: N8N_BASE,
  headers: { 'X-N8N-API-KEY': N8N_KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' },
  validateStatus: () => true,
  timeout: 60000,
});

function log(msg) { console.log(`[qf3-n8n] ${msg}`); }
function err(msg) { console.error(`[qf3-n8n] ERROR: ${msg}`); }

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function listAllWorkflows() {
  const res = await api.get('/workflows?limit=250');
  if (res.status !== 200) throw new Error(`list workflows failed ${res.status}: ${JSON.stringify(res.data)}`);
  return res.data.data || [];
}

async function findByName(name) {
  const r = await api.get('/workflows?limit=250');
  if (!r.data || !Array.isArray(r.data.data)) {
    throw new Error('findByName: unexpected API response shape');
  }
  const matches = r.data.data.filter(w => w.name === name);
  if (matches.length > 1) {
    throw new Error(`findByName: ${matches.length} workflows named "${name}" — manual cleanup required (IDs: ${matches.map(m => m.id).join(', ')})`);
  }
  return matches[0] || null;
}

async function getWorkflow(id) {
  const res = await api.get(`/workflows/${id}`);
  if (res.status !== 200) throw new Error(`get workflow ${id} failed ${res.status}: ${JSON.stringify(res.data)}`);
  return res.data;
}

async function createWorkflow(workflowJson) {
  // n8n public API settings only allows a small whitelist of keys.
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
  const res = await api.post('/workflows', payload);
  if (res.status !== 200 && res.status !== 201) {
    throw new Error(`create workflow failed ${res.status}: ${JSON.stringify(res.data)}`);
  }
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
  // 200 / 201 OK; 400 sometimes when already inactive — tolerate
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
// Deliverable 1: VIN decode workflow
// ---------------------------------------------------------------------------
async function loadOrCreateVinDecodeWorkflow() {
  log('--- VIN Decode Proxy ---');
  const template = JSON.parse(fs.readFileSync(VIN_TEMPLATE_PATH, 'utf8'));
  const state = loadState();
  let viaStateFile = false;
  let existingId = null;
  let wasActive = false;

  if (state.vinDecodeId) {
    try {
      const w = await getWorkflow(state.vinDecodeId);
      if (w && w.name === VIN_DECODE_NAME) {
        log(`VIN decode workflow found via state file: ${state.vinDecodeId}`);
        existingId = w.id;
        wasActive = !!w.active;
        viaStateFile = true;
      }
    } catch (e) {
      console.warn('[qf3-n8n] state-file VIN ID stale, falling back to name lookup');
    }
  }

  if (!existingId) {
    const existing = await findByName(VIN_DECODE_NAME);
    if (existing) {
      log(`already exists, skipping create. id=${existing.id} active=${existing.active}`);
      existingId = existing.id;
      wasActive = !!existing.active;
      state.vinDecodeId = existing.id;
      saveState(state);
    }
  }

  if (existingId) {
    // Update existing workflow with latest template (idempotent push of changes).
    log(`updating existing VIN workflow id=${existingId} with latest template`);
    if (wasActive) {
      try { await deactivateWorkflow(existingId); } catch (_) {}
    }
    await updateWorkflow(existingId, template);
    await activateWorkflow(existingId);
    log('updated + activated');
    return { id: existingId, created: false, active: true, via_state_file: viaStateFile };
  }

  log('not found — creating from template');
  const created = await createWorkflow(template);
  log(`created id=${created.id}`);
  state.vinDecodeId = created.id;
  saveState(state);
  await activateWorkflow(created.id);
  log('activated');
  return { id: created.id, created: true, active: true, via_state_file: false };
}

// ---------------------------------------------------------------------------
// Deliverable 2: WF1 staging clone with v3 router
// ---------------------------------------------------------------------------
function buildStagingClone(wf1) {
  // Deep clone
  const wf = JSON.parse(JSON.stringify(wf1));

  // Find webhook node (first downstream is captured for re-wiring)
  const webhook = wf.nodes.find(n => n.type === 'n8n-nodes-base.webhook');
  if (!webhook) throw new Error('no webhook node found in WF1');

  // Capture original first downstream nodes from webhook (so we can re-wire later)
  const origDownstream = (wf.connections[webhook.name]?.main?.[0] || []).slice();
  if (origDownstream.length === 0) {
    throw new Error('Webhook has no downstream connections in WF1');
  }
  const origFirstNodeName = origDownstream[0].node; // typically "Code in JavaScript"

  // 1. Change webhook path
  webhook.parameters.path = 'proset/lead-v3-staging';
  // Force responseNode mode — workflow contains Respond-to-Webhook nodes,
  // and lastNode mode raises "Unused Respond to Webhook node" at execution.
  webhook.parameters.responseMode = 'responseNode';
  // Generate a fresh webhookId so it doesn't collide with live WF1
  webhook.webhookId = 'qf3-staging-lead-2026';

  // 1b. Re-path / re-id ANY OTHER webhook nodes in WF1 so they don't conflict
  //     with the still-active live WF1 (which holds the original paths).
  //     They become "staging-only" variants — same logic, prefixed path.
  const allWebhooks = wf.nodes.filter(n => n.type === 'n8n-nodes-base.webhook');
  for (const w of allWebhooks) {
    if (w.name === webhook.name) continue;
    const oldPath = w.parameters.path || '';
    const newPath = oldPath.startsWith('staging-')
      ? oldPath
      : 'staging-' + oldPath.replace(/^\/+/, '');
    w.parameters.path = newPath;
    w.webhookId = 'qf3-staging-' + (w.webhookId || w.id || Math.random().toString(36).slice(2));
  }

  // 2. Insert Schema Detect (Code) node
  const schemaDetect = {
    parameters: {
      language: 'javaScript',
      jsCode: "const body = $input.item.json.body || $input.item.json;\nconst isV3 = !!body.client_request_id;\nconst isFleet = isV3 && body.lead_type === 'fleet';\nreturn [{ json: { schema_version: isV3 ? 'v3' : 'v2', is_fleet: isFleet, ...body } }];",
    },
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position: [-740, 32],
    id: 'qf3-schema-detect-001',
    name: 'Schema Detect',
  };

  // 3. Insert Schema Router (Switch v3 supports rules + fallback)
  const schemaRouter = {
    parameters: {
      rules: {
        values: [
          {
            conditions: {
              options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
              conditions: [
                {
                  id: 'r1-version',
                  leftValue: '={{ $json.schema_version }}',
                  rightValue: 'v3',
                  operator: { type: 'string', operation: 'equals' },
                },
                {
                  id: 'r1-fleet',
                  leftValue: '={{ $json.is_fleet }}',
                  rightValue: true,
                  operator: { type: 'boolean', operation: 'true', singleValue: true },
                },
              ],
              combinator: 'and',
            },
            renameOutput: true,
            outputKey: 'v3_fleet',
          },
          {
            conditions: {
              options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
              conditions: [
                {
                  id: 'r2-version',
                  leftValue: '={{ $json.schema_version }}',
                  rightValue: 'v3',
                  operator: { type: 'string', operation: 'equals' },
                },
                {
                  id: 'r2-consumer',
                  leftValue: '={{ $json.is_fleet }}',
                  rightValue: false,
                  operator: { type: 'boolean', operation: 'false', singleValue: true },
                },
              ],
              combinator: 'and',
            },
            renameOutput: true,
            outputKey: 'v3_consumer',
          },
        ],
      },
      options: { fallbackOutput: 'extra', renameFallbackOutput: 'v2_default' },
    },
    type: 'n8n-nodes-base.switch',
    typeVersion: 3.2,
    position: [-520, 32],
    id: 'qf3-schema-router-001',
    name: 'Schema Router',
  };

  // 4. Fleet handler chain
  const fleetSheets = {
    parameters: {
      operation: 'append',
      documentId: {
        __rl: true,
        mode: 'id',
        value: SHEETS_DOC_ID,
      },
      sheetName: {
        __rl: true,
        mode: 'name',
        value: FLEET_SHEET_NAME,
      },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          submitted_at: '={{ $json.submitted_at || new Date().toISOString() }}',
          company_name: '={{ $json.fleet?.company_name }}',
          contact_person: '={{ $json.fleet?.contact_person }}',
          role: '={{ $json.fleet?.role }}',
          phone: '={{ $json.fleet?.phone }}',
          email: '={{ $json.fleet?.email }}',
          company_type: '={{ $json.fleet?.company_type }}',
          num_vehicles: '={{ $json.fleet?.num_vehicles }}',
          vehicle_types: '={{ Array.isArray($json.fleet?.vehicle_types) ? $json.fleet.vehicle_types.join(\", \") : ($json.fleet?.vehicle_types || \"\") }}',
          service_location: '={{ $json.fleet?.service_location }}',
          frequency: '={{ $json.fleet?.frequency }}',
          payment_terms: '={{ $json.fleet?.payment_terms }}',
          start_date: '={{ $json.fleet?.start_date }}',
          notes: '={{ $json.fleet?.notes }}',
          client_request_id: '={{ $json.client_request_id }}',
        },
        matchingColumns: [],
        schema: [
          'submitted_at','company_name','contact_person','role','phone','email',
          'company_type','num_vehicles','vehicle_types','service_location',
          'frequency','payment_terms','start_date','notes','client_request_id'
        ].map(id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true })),
      },
      options: {},
    },
    type: 'n8n-nodes-base.googleSheets',
    typeVersion: 4.7,
    position: [-300, -160],
    id: 'qf3-fleet-sheets-001',
    name: 'Fleet - Append to Sheet',
    credentials: {
      googleSheetsOAuth2Api: { id: SHEETS_CRED_ID, name: SHEETS_CRED_NAME },
    },
    continueOnFail: true,
  };

  const fleetGmail = {
    parameters: {
      sendTo: CSR_EMAIL,
      subject: '=New Fleet Lead - {{ $json.fleet?.company_name || \"(no name)\" }}',
      emailType: 'html',
      message: '=<div style="font-family:Arial,sans-serif;padding:18px;">'
             + '<h2 style="margin:0 0 12px;">New Fleet Lead</h2>'
             + '<p><strong>Company:</strong> {{ $json.fleet?.company_name }}<br>'
             + '<strong>Contact:</strong> {{ $json.fleet?.contact_person }} ({{ $json.fleet?.role }})<br>'
             + '<strong>Phone:</strong> {{ $json.fleet?.phone }}<br>'
             + '<strong>Email:</strong> {{ $json.fleet?.email }}<br>'
             + '<strong>Type:</strong> {{ $json.fleet?.company_type }}<br>'
             + '<strong>Vehicles:</strong> {{ $json.fleet?.num_vehicles }} ({{ Array.isArray($json.fleet?.vehicle_types) ? $json.fleet.vehicle_types.join(", ") : $json.fleet?.vehicle_types }})<br>'
             + '<strong>Location:</strong> {{ $json.fleet?.service_location }}<br>'
             + '<strong>Frequency:</strong> {{ $json.fleet?.frequency }}<br>'
             + '<strong>Payment Terms:</strong> {{ $json.fleet?.payment_terms }}<br>'
             + '<strong>Start Date:</strong> {{ $json.fleet?.start_date }}</p>'
             + '<p><strong>Notes:</strong><br>{{ $json.fleet?.notes }}</p>'
             + '<p style="font-size:11px;color:#666;">client_request_id: {{ $json.client_request_id }}</p>'
             + '</div>',
      options: {},
    },
    type: 'n8n-nodes-base.gmail',
    typeVersion: 2.2,
    position: [-80, -160],
    id: 'qf3-fleet-gmail-001',
    name: 'Fleet - Notify CSR',
    credentials: {
      gmailOAuth2: { id: GMAIL_CRED_ID, name: GMAIL_CRED_NAME },
    },
    continueOnFail: true,
  };

  const fleetRespond = {
    parameters: {
      respondWith: 'json',
      responseBody: '={{ JSON.stringify({ ok: true, branch: "v3_fleet", client_request_id: $json.client_request_id }) }}',
      options: { responseCode: 200 },
    },
    type: 'n8n-nodes-base.respondToWebhook',
    typeVersion: 1.3,
    position: [140, -160],
    id: 'qf3-fleet-respond-001',
    name: 'Fleet - Respond',
  };

  // 4b. Default-branch Respond (covers v2 + v3_consumer paths so the webhook
  //     can ack quickly while the original WF1 chain continues processing).
  const defaultRespond = {
    parameters: {
      respondWith: 'json',
      responseBody: '={{ JSON.stringify({ ok: true, branch: $json.schema_version === "v3" ? "v3_consumer" : "v2", client_request_id: $json.client_request_id || null }) }}',
      options: { responseCode: 200 },
    },
    type: 'n8n-nodes-base.respondToWebhook',
    typeVersion: 1.3,
    position: [-300, 200],
    id: 'qf3-default-respond-001',
    name: 'Default - Respond',
  };

  // Append nodes to workflow
  wf.nodes.push(schemaDetect, schemaRouter, fleetSheets, fleetGmail, fleetRespond, defaultRespond);

  // 5. Re-wire connections:
  //   Webhook -> Schema Detect -> Schema Router
  //   Schema Router output 0 (v3_fleet)    -> Fleet - Append to Sheet -> Notify CSR -> Respond
  //   Schema Router output 1 (v3_consumer) -> origFirstNodeName  (TODO: dedicated v3 mapping later)
  //   Schema Router output 2 (v2_default)  -> origFirstNodeName

  wf.connections[webhook.name] = {
    main: [[{ node: 'Schema Detect', type: 'main', index: 0 }]],
  };
  wf.connections['Schema Detect'] = {
    main: [[{ node: 'Schema Router', type: 'main', index: 0 }]],
  };
  wf.connections['Schema Router'] = {
    main: [
      [{ node: 'Fleet - Append to Sheet', type: 'main', index: 0 }],
      // v3_consumer: ack via Default Respond, then continue into original WF1 chain
      [
        { node: 'Default - Respond', type: 'main', index: 0 },
        { node: origFirstNodeName, type: 'main', index: 0 },
      ],
      // v2_default: ack via Default Respond, then continue into original WF1 chain
      [
        { node: 'Default - Respond', type: 'main', index: 0 },
        { node: origFirstNodeName, type: 'main', index: 0 },
      ],
    ],
  };
  wf.connections['Fleet - Append to Sheet'] = {
    main: [[{ node: 'Fleet - Notify CSR', type: 'main', index: 0 }]],
  };
  wf.connections['Fleet - Notify CSR'] = {
    main: [[{ node: 'Fleet - Respond', type: 'main', index: 0 }]],
  };

  // 6. Rename
  wf.name = STAGING_NAME;

  return wf;
}

async function cloneWf1ToStaging() {
  log('--- WF1 staging clone ---');
  const state = loadState();
  if (state.stagingId) {
    try {
      const w = await getWorkflow(state.stagingId);
      if (w && w.name === STAGING_NAME) {
        log(`staging workflow found via state file: ${state.stagingId}`);
        if (!w.active) await activateWorkflow(w.id);
        return { id: w.id, created: false, active: true };
      }
    } catch (e) {
      console.warn('[qf3-n8n] state-file staging ID stale, falling back to name lookup');
    }
  }
  const existing = await findByName(STAGING_NAME);
  if (existing) {
    log(`already exists, skipping create. id=${existing.id} active=${existing.active}`);
    state.stagingId = existing.id;
    saveState(state);
    if (!existing.active) {
      log('exists but inactive — activating');
      await activateWorkflow(existing.id);
    }
    return { id: existing.id, created: false, active: true };
  }

  log(`fetching live WF1 (${LIVE_WF1_ID}) — read-only`);
  const wf1 = await getWorkflow(LIVE_WF1_ID);
  if (!wf1 || !Array.isArray(wf1.nodes) || wf1.nodes.length < 20) {
    throw new Error(`Live WF1 fetch returned suspiciously small workflow (n=${wf1?.nodes?.length ?? 0}) — refusing to clone. Check API auth + workflow ID.`);
  }
  if (wf1.id !== LIVE_WF1_ID) {
    throw new Error(`Live WF1 fetch returned wrong ID (got ${wf1.id}, expected ${LIVE_WF1_ID}) — aborting.`);
  }
  fs.writeFileSync(WF1_ORIGINAL_DUMP, JSON.stringify(wf1, null, 2));
  log(`saved original to ${WF1_ORIGINAL_DUMP} (nodes=${wf1.nodes.length})`);

  log('building staging clone (in-memory transforms)');
  const staging = buildStagingClone(wf1);
  log(`staging: name="${staging.name}" nodes=${staging.nodes.length}`);

  log('POST /workflows — creating staging clone');
  const created = await createWorkflow(staging);
  log(`created id=${created.id}`);
  state.stagingId = created.id;
  saveState(state);
  await activateWorkflow(created.id);
  log('activated');
  return { id: created.id, created: true, active: true };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
(async () => {
  try {
    const vin = await loadOrCreateVinDecodeWorkflow();
    const staging = await cloneWf1ToStaging();
    console.log('\n=== RESULT ===');
    console.log(JSON.stringify({
      vin_decode_workflow_id: vin.id,
      vin_decode_created_this_run: vin.created,
      lead_v3_staging_workflow_id: staging.id,
      lead_v3_staging_created_this_run: staging.created,
      vin_webhook_url: 'https://n8n.srv1325345.hstgr.cloud/webhook/proset/vin-decode',
      staging_webhook_url: 'https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging',
    }, null, 2));
  } catch (e) {
    err(e.message);
    if (e.response?.data) err(JSON.stringify(e.response.data));
    process.exit(1);
  }
})();
