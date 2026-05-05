#!/usr/bin/env node
/**
 * V3.6 Flatten patch — map insurance.policyholder_name → customer_name when
 * the lead is an insurance claim. V3.6 removed the top-level customer_name
 * field from the standard contact section; for insurance leads, the
 * policyholder_name now serves as the customer name.
 *
 * Idempotent. Targets staging clone only (live WF1 unaffected — V3 traffic
 * goes through staging clone's flatten layer).
 */
require('dotenv').config({ path: __dirname + '/.env' });
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const N8N = 'https://n8n.srv1325345.hstgr.cloud/api/v1';
const KEY = (process.env.N8N_API_KEY || '').trim();
const STAGING_ID = 'p4A1JQQZWgYUkHkV';
const TEMPLATES = path.join(__dirname, 'n8n-workflow-templates');

const OLD = `customer_name: c.customer_name || c.name || c.full_name || j.customer_name || '',`;
const NEW = `customer_name: (i.filing_claim || i.carrier) ? (i.policyholder_name || c.customer_name || c.name || j.customer_name || '') : (c.customer_name || c.name || c.full_name || j.customer_name || ''),`;

const ALLOWED = new Set(['saveExecutionProgress','saveManualExecutions','saveDataErrorExecution','saveDataSuccessExecution','executionTimeout','errorWorkflow','timezone','executionOrder']);

function filterSettings(s) { const o = { executionOrder: 'v1' }; for (const k of Object.keys(s||{})) if (ALLOWED.has(k)) o[k]=s[k]; return o; }

(async () => {
  const api = axios.create({ baseURL: N8N, headers: { 'X-N8N-API-KEY': KEY }, timeout: 60000, validateStatus: () => true });

  console.log('Fetching staging clone…');
  const r = await api.get(`/workflows/${STAGING_ID}`);
  if (r.status !== 200) { console.error('GET failed', r.status); process.exit(1); }
  const wf = r.data;

  const flatten = wf.nodes.find(n => n.name === 'Flatten v3 → WF1 contract');
  if (!flatten) { console.error('Flatten node not found — abort'); process.exit(1); }

  const code = flatten.parameters.jsCode;
  if (code.includes(NEW)) { console.log('Already patched. No-op.'); return; }
  if (!code.includes(OLD)) { console.error('OLD line not found — abort. Manual review needed.'); process.exit(1); }

  const oldCount = code.split(OLD).length - 1;
  if (oldCount !== 1) { console.error(`Expected exactly 1 OLD occurrence, got ${oldCount} — abort.`); process.exit(1); }

  const ts = new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
  const backup = path.join(TEMPLATES, `staging-backup-pre-v36-flatten-${ts}.json`);
  fs.writeFileSync(backup, JSON.stringify(wf, null, 2));
  console.log('Backup:', backup);

  const newCode = code.replace(OLD, NEW);
  flatten.parameters.jsCode = newCode;

  console.log('Verification snippet (around change):');
  const idx = newCode.indexOf('customer_name:');
  console.log(newCode.substring(idx, idx+300));

  console.log('\nDeactivating + PUT…');
  await api.post(`/workflows/${STAGING_ID}/deactivate`, {}).catch(()=>{});
  const upd = await api.put(`/workflows/${STAGING_ID}`, {
    name: wf.name, nodes: wf.nodes, connections: wf.connections, settings: filterSettings(wf.settings),
  });
  if (upd.status !== 200 && upd.status !== 201) { console.error('PUT failed', upd.status, JSON.stringify(upd.data).slice(0,300)); process.exit(1); }
  await api.post(`/workflows/${STAGING_ID}/activate`, {});

  // Verify
  const r2 = await api.get(`/workflows/${STAGING_ID}`);
  const flatten2 = r2.data.nodes.find(n => n.name === 'Flatten v3 → WF1 contract');
  const ok = flatten2.parameters.jsCode.includes(NEW);
  console.log('\nPost-fetch contains NEW:', ok ? 'YES ✓' : 'NO ✗');
  console.log('Active:', r2.data.active);
  console.log('Done.');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
