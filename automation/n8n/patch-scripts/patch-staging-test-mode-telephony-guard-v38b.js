#!/usr/bin/env node
/**
 * V3.8b emergency: gate Twilio SMS nodes against test_mode + the synthetic
 * test phone 5555550100. Without this, every test submission fires Twilio,
 * Twilio rejects on the bogus phone, n8n's executor retries, and the
 * execution queue accumulates running executions until the container
 * locks up (V3.4 saturation incident, recurred in V3.8 owner UAT).
 *
 * Modifies the staging clone (p4A1JQQZWgYUkHkV) ONLY. Live WF1 untouched.
 *
 * Two changes:
 *  1. Extend `Gate Ack SMS` Code node to also bail when test_mode=true OR
 *     phone normalizes to 5555550100.
 *  2. Insert a peer `Gate Chip Repair SMS` Code node between
 *     `Preferred Contact Text?` and `Send Twilio SMS (Chip Repair)` so the
 *     chip path has the same protection.
 *
 * Idempotent: re-running detects existing patches and no-ops.
 */
require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const N8N = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const KEY = (process.env.N8N_API_KEY || '').trim();
const STAGING = 'p4A1JQQZWgYUkHkV';

const ALLOWED = new Set(['saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder']);
function filterSettings(s) { const o = { executionOrder: 'v1' }; for (const k of Object.keys(s||{})) if (ALLOWED.has(k)) o[k]=s[k]; return o; }

const NEW_GATE_ACK_CODE = `// V3.8b: bail on test_mode and synthetic test phone before Twilio fires.
const d = $input.first().json;
if (d.test_mode === true || d.test_mode === 'true') return [];
const last10 = String(d.phone || d.phone_e164 || '').replace(/\\D/g,'').slice(-10);
if (last10 === '5555550100') return [];
const hasPhone = typeof d.phone_e164 === 'string' && d.phone_e164.startsWith('+1') && d.phone_e164.length === 12;
if (!hasPhone) return [];
return [$input.first()];
`;

const CHIP_GATE_NODE = {
  parameters: { language: 'javaScript', jsCode: `// V3.8b: same gate but for the chip-repair Twilio path.
const d = $input.first().json;
if (d.test_mode === true || d.test_mode === 'true') return [];
const last10 = String(d.phone || d.phone_e164 || '').replace(/\\D/g,'').slice(-10);
if (last10 === '5555550100') return [];
return [$input.first()];
` },
  type: 'n8n-nodes-base.code',
  typeVersion: 2,
  position: [1840, -120],
  id: 'qf3-gate-chip-sms-001',
  name: 'Gate Chip Repair SMS',
};

(async () => {
  const api = axios.create({ baseURL: N8N, headers: { 'X-N8N-API-KEY': KEY }, timeout: 60000, validateStatus: () => true });

  console.log('Fetching staging clone…');
  const r = await api.get(`/workflows/${STAGING}`);
  if (r.status !== 200) { console.error('GET failed', r.status); process.exit(1); }
  const wf = r.data;

  const gate = wf.nodes.find(n => n.name === 'Gate Ack SMS');
  if (!gate) { console.error('Gate Ack SMS not found'); process.exit(1); }
  const oldCode = gate.parameters.jsCode;

  const alreadyPatched = oldCode.includes('V3.8b: bail on test_mode');
  if (!alreadyPatched) {
    gate.parameters.jsCode = NEW_GATE_ACK_CODE;
    console.log('  Will patch Gate Ack SMS jsCode');
  } else {
    console.log('  Gate Ack SMS already patched (idempotent)');
  }

  // Insert Gate Chip Repair SMS if not present
  const existingChipGate = wf.nodes.find(n => n.name === 'Gate Chip Repair SMS');
  let needChipRewire = false;
  if (!existingChipGate) {
    wf.nodes.push(CHIP_GATE_NODE);
    needChipRewire = true;
    console.log('  Will insert Gate Chip Repair SMS node');
  } else {
    console.log('  Gate Chip Repair SMS already present (idempotent)');
  }

  // Rewire connections: Preferred Contact Text? main[0] (true branch) currently goes to Send Twilio SMS (Chip Repair).
  // Change so it goes to Gate Chip Repair SMS, which then goes to Send Twilio SMS (Chip Repair).
  if (needChipRewire) {
    const upstream = 'Preferred Contact Text?';
    const orig = wf.connections[upstream]?.main?.[0] || [];
    const targetIdx = orig.findIndex(d => d.node === 'Send Twilio SMS (Chip Repair)');
    if (targetIdx === -1) {
      console.warn('  Preferred Contact Text? main[0] does not feed Send Twilio SMS (Chip Repair) directly — abort rewire to be safe.');
      // Backup what we have but don't rewire. Twilio guard reduced to Gate Ack SMS only.
    } else {
      orig[targetIdx] = { node: 'Gate Chip Repair SMS', type: 'main', index: 0 };
      wf.connections['Gate Chip Repair SMS'] = { main: [[ { node: 'Send Twilio SMS (Chip Repair)', type: 'main', index: 0 } ]] };
      console.log('  Rewired Preferred Contact Text? main[0] -> Gate Chip Repair SMS -> Send Twilio SMS (Chip Repair)');
    }
  }

  if (alreadyPatched && existingChipGate) {
    console.log('All patches already applied. No-op.');
    return;
  }

  // Backup
  const ts = new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
  const backup = path.join(__dirname, 'n8n-workflow-templates', `staging-backup-pre-v38b-${ts}.json`);
  fs.writeFileSync(backup, JSON.stringify(r.data, null, 2));
  console.log('Backup:', backup);

  console.log('\nDeactivating + PUT…');
  await api.post(`/workflows/${STAGING}/deactivate`, {}).catch(()=>{});
  const upd = await api.put(`/workflows/${STAGING}`, {
    name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: filterSettings(wf.settings),
  });
  if (upd.status !== 200 && upd.status !== 201) { console.error('PUT failed', upd.status, JSON.stringify(upd.data).slice(0,300)); process.exit(1); }
  await api.post(`/workflows/${STAGING}/activate`, {});

  // Verify
  const r2 = await api.get(`/workflows/${STAGING}`);
  const gate2 = r2.data.nodes.find(n => n.name === 'Gate Ack SMS');
  const chip2 = r2.data.nodes.find(n => n.name === 'Gate Chip Repair SMS');
  console.log('\nPost-fetch:');
  console.log('  Gate Ack SMS contains V3.8b guard:', gate2.parameters.jsCode.includes('V3.8b: bail') ? 'YES ✓' : 'NO ✗');
  console.log('  Gate Chip Repair SMS present:', chip2 ? 'YES ✓' : 'NO ✗');
  console.log('  Active:', r2.data.active);
  console.log('Done.');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
