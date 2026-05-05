#!/usr/bin/env node
/**
 * V3.8 Submit-hang fix — convert `Default - Respond` from a parallel/terminal
 * branch into TWO pass-through Respond-to-Webhook nodes (one per branch).
 *
 * Background:
 *   Schema Router (Switch v3.2) currently fan-outs each non-fleet branch to
 *   BOTH `Default - Respond` AND the chain (Flatten / Code-in-JavaScript).
 *   With responseMode='responseNode', n8n's parallel-respond quirk makes the
 *   webhook either:
 *     - return HTTP 200 with empty body (~3s), or
 *     - hang the connection until the WF1 chain finishes (e.g. 5–12 min),
 *   depending on whether the chain errors or succeeds.
 *
 * Fix:
 *   Insert two new Respond-to-Webhook nodes — one per consumer branch —
 *   as the FIRST node after Schema Router, with chain wired as their output.
 *   This guarantees the webhook responds in <2s, then the WF1 chain runs in
 *   the background.
 *
 * Topology after fix:
 *   Schema Router output 0 (v3_fleet)    → Fleet - Append to Sheet            (unchanged)
 *   Schema Router output 1 (v3_consumer) → Respond v3 (received) → Flatten v3 → ...
 *   Schema Router output 2 (v2_default)  → Respond v2 (received) → Code in JavaScript → ...
 *
 * Idempotent. Safe to re-run — second run is a no-op.
 *
 * Targets staging clone only (p4A1JQQZWgYUkHkV). Live WF1 is untouched.
 */
require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const N8N = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const KEY = (process.env.N8N_API_KEY || '').trim();
const STAGING_ID = 'p4A1JQQZWgYUkHkV';
const TEMPLATES = path.join(__dirname, 'n8n-workflow-templates');

const RESP_V3_NAME = 'Respond v3 (received)';
const RESP_V2_NAME = 'Respond v2 (received)';
const RESP_V3_ID = 'qf3-respond-v3-001';
const RESP_V2_ID = 'qf3-respond-v2-001';

const ALLOWED = new Set(['saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder','callerPolicy']);
function filterSettings(s) { const o = { executionOrder: 'v1' }; for (const k of Object.keys(s||{})) if (ALLOWED.has(k)) o[k]=s[k]; return o; }

function buildRespondNode(name, id, position, branch) {
  return {
    parameters: {
      respondWith: 'json',
      responseBody: `={{ JSON.stringify({ ok: true, status: "received", branch: "${branch}", client_request_id: $json.client_request_id || null }) }}`,
      options: { responseCode: 200 },
    },
    type: 'n8n-nodes-base.respondToWebhook',
    typeVersion: 1.3,
    position,
    id,
    name,
  };
}

(async () => {
  const api = axios.create({ baseURL: N8N, headers: { 'X-N8N-API-KEY': KEY }, timeout: 60000, validateStatus: () => true });

  console.log('[v38] Fetching staging clone…');
  const r = await api.get(`/workflows/${STAGING_ID}`);
  if (r.status !== 200) { console.error('GET failed', r.status); process.exit(1); }
  const wf = r.data;

  // -------- 0. Locate critical nodes --------
  const router = wf.nodes.find(n => n.name === 'Schema Router');
  const flatten = wf.nodes.find(n => n.name === 'Flatten v3 → WF1 contract');
  const cjs = wf.nodes.find(n => n.name === 'Code in JavaScript');
  const fleet = wf.nodes.find(n => n.name === 'Fleet - Append to Sheet');
  const oldDefault = wf.nodes.find(n => n.name === 'Default - Respond');
  if (!router || !flatten || !cjs) {
    console.error('Required nodes missing — abort.', { router: !!router, flatten: !!flatten, cjs: !!cjs });
    process.exit(1);
  }

  // -------- 1. Idempotency check --------
  const alreadyV3 = wf.nodes.some(n => n.name === RESP_V3_NAME);
  const alreadyV2 = wf.nodes.some(n => n.name === RESP_V2_NAME);
  const routerConn = wf.connections['Schema Router'];
  const v3Out = (routerConn && routerConn.main && routerConn.main[1]) || [];
  const v2Out = (routerConn && routerConn.main && routerConn.main[2]) || [];
  const v3PointsToRespondFirst = v3Out.length === 1 && v3Out[0].node === RESP_V3_NAME;
  const v2PointsToRespondFirst = v2Out.length === 1 && v2Out[0].node === RESP_V2_NAME;

  if (alreadyV3 && alreadyV2 && v3PointsToRespondFirst && v2PointsToRespondFirst) {
    console.log('[v38] Already patched (Respond nodes exist + Schema Router rewired). No-op.');
    return;
  }

  // -------- 2. Backup --------
  const ts = new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
  const backup = path.join(TEMPLATES, `staging-backup-pre-v38-${ts}.json`);
  fs.writeFileSync(backup, JSON.stringify(wf, null, 2));
  console.log('[v38] Backup:', backup);

  // -------- 3. Insert Respond nodes (or reuse if already present) --------
  if (!alreadyV3) {
    const respV3 = buildRespondNode(RESP_V3_NAME, RESP_V3_ID, [-380, -40], 'v3_consumer');
    wf.nodes.push(respV3);
    console.log('[v38] Added node:', RESP_V3_NAME);
  } else {
    console.log('[v38] Reusing existing', RESP_V3_NAME);
  }
  if (!alreadyV2) {
    const respV2 = buildRespondNode(RESP_V2_NAME, RESP_V2_ID, [-380, 220], 'v2');
    wf.nodes.push(respV2);
    console.log('[v38] Added node:', RESP_V2_NAME);
  } else {
    console.log('[v38] Reusing existing', RESP_V2_NAME);
  }

  // -------- 4. Rewire connections --------
  // 4a. Schema Router main[1] (v3_consumer) → only Respond v3.
  // 4b. Schema Router main[2] (v2_default) → only Respond v2.
  // 4c. Respond v3 → Flatten v3 → WF1 contract (preserve any existing downstream).
  // 4d. Respond v2 → Code in JavaScript.
  // 4e. Schema Router main[0] (fleet) — leave as-is.
  if (!wf.connections['Schema Router']) wf.connections['Schema Router'] = { main: [[],[],[]] };
  const sr = wf.connections['Schema Router'];
  while (sr.main.length < 3) sr.main.push([]);

  // Preserve fleet branch (main[0]).
  // Replace v3_consumer (main[1]) and v2_default (main[2]).
  sr.main[1] = [{ node: RESP_V3_NAME, type: 'main', index: 0 }];
  sr.main[2] = [{ node: RESP_V2_NAME, type: 'main', index: 0 }];

  // Wire Respond nodes to chain heads.
  wf.connections[RESP_V3_NAME] = { main: [[{ node: 'Flatten v3 → WF1 contract', type: 'main', index: 0 }]] };
  wf.connections[RESP_V2_NAME] = { main: [[{ node: 'Code in JavaScript', type: 'main', index: 0 }]] };

  // -------- 5. Remove orphan Default - Respond connections (terminal anyway) --------
  // The legacy `Default - Respond` node may still exist; we keep it un-wired
  // (no inbound, no outbound) so it's a harmless orphan but doesn't break
  // anything. Better: remove it entirely if it has no connections elsewhere.
  if (oldDefault) {
    // Check no other node points TO it.
    let stillReferenced = false;
    for (const [src, conn] of Object.entries(wf.connections || {})) {
      if (src === 'Schema Router') continue;
      const arrs = (conn && conn.main) || [];
      for (const arr of arrs) {
        for (const link of (arr || [])) {
          if (link.node === 'Default - Respond') stillReferenced = true;
        }
      }
    }
    if (!stillReferenced) {
      const before = wf.nodes.length;
      wf.nodes = wf.nodes.filter(n => n.name !== 'Default - Respond');
      delete wf.connections['Default - Respond'];
      console.log('[v38] Removed legacy Default - Respond node (', before, '→', wf.nodes.length, 'nodes)');
    } else {
      console.log('[v38] Legacy Default - Respond still referenced — left in place but unwired from Schema Router');
    }
  }

  // -------- 6. PUT --------
  console.log('[v38] Deactivating + PUT…');
  await api.post(`/workflows/${STAGING_ID}/deactivate`, {}).catch(()=>{});
  const upd = await api.put(`/workflows/${STAGING_ID}`, {
    name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: filterSettings(wf.settings),
  });
  if (upd.status !== 200 && upd.status !== 201) {
    console.error('PUT failed', upd.status, JSON.stringify(upd.data).slice(0,500));
    process.exit(1);
  }
  await api.post(`/workflows/${STAGING_ID}/activate`, {});

  // -------- 7. Verify --------
  const r2 = await api.get(`/workflows/${STAGING_ID}`);
  const wf2 = r2.data;
  const has = (nm) => wf2.nodes.some(n => n.name === nm);
  const v3now = (wf2.connections['Schema Router']||{}).main?.[1] || [];
  const v2now = (wf2.connections['Schema Router']||{}).main?.[2] || [];
  console.log('\n[v38] Post-fetch:');
  console.log('  Respond v3 exists?', has(RESP_V3_NAME));
  console.log('  Respond v2 exists?', has(RESP_V2_NAME));
  console.log('  Schema Router main[1]:', JSON.stringify(v3now));
  console.log('  Schema Router main[2]:', JSON.stringify(v2now));
  console.log('  Respond v3 → :', JSON.stringify(wf2.connections[RESP_V3_NAME]?.main));
  console.log('  Respond v2 → :', JSON.stringify(wf2.connections[RESP_V2_NAME]?.main));
  console.log('  Active:', wf2.active);
  console.log('[v38] Done.');
})().catch(e => { console.error('FATAL', e.stack || e.message); process.exit(1); });
