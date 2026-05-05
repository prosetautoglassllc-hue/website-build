'use strict';
/**
 * cleanup-qf3-test-records.js
 * V3.3 Task 2 — Test record inventory + safe cleanup for Proset Quote Form UAT.
 *
 * SAFETY-FIRST. Defaults to read-only inventory + dry-run. Only `--archive`
 * (without `--dry-run`) writes anything. Never deletes rows. Marks rows as
 * test_archived in-place by adding columns (test_archived_at, test_archive_reason)
 * and setting status=TEST_ARCHIVED.
 *
 * MODES
 *   --inventory             (default) Read all relevant tabs and report matches.
 *   --dry-run               (default) Show what would change; no writes.
 *   --archive               Write the archive marks. Requires omitting --dry-run.
 *   --tab "<name>"          Limit to one tab (repeatable). Default: all known tabs.
 *
 * EXAMPLES
 *   node cleanup-qf3-test-records.js                     # inventory + dry-run
 *   node cleanup-qf3-test-records.js --inventory --dry-run
 *   node cleanup-qf3-test-records.js --archive           # WRITES — owner supervised
 *
 * AUTH
 *   Uses n8n as a Google Sheets proxy via temporary workflows that bind
 *   to an existing googleSheetsOAuth2Api credential. The credential ID is
 *   read from env (N8N_SHEETS_CRED_ID) or you can replace at runtime.
 *   Reads N8N_API_KEY + N8N_BASE_URL from .env (see .env.example).
 *
 * AUDIT TRAIL
 *   Every run appends to cleanup-qf3-test-records.log in the same dir.
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const N8N_KEY = (process.env.N8N_API_KEY || '').trim();
const N8N_URL = (process.env.N8N_BASE_URL || '').replace(/\/$/, '');
const SHEET_ID = process.env.SHEETS_DOC_ID || '<SHEETS_DOC_ID>';
const CRED_ID  = process.env.N8N_SHEETS_CRED_ID || '<N8N_SHEETS_CRED_ID>';
const LOG_PATH = path.join(__dirname, 'cleanup-qf3-test-records.log');

// Test phone numbers (last-10-digit form).
// 4076532775: live business line — also used as test phone in V3.0–V3.3 era.
// 4072526450: prior wrong-number bug from live WF1 (V3.4 corrected); kept here
//   because owner's old test records used this number before the fix.
// 5555550100: synthetic test phone introduced in V3.4+ UAT runs (test_mode=true,
//   never reaches a real device). All V3.4 + V3.5 automated tests use this.
const TEST_PHONES = ['4076532775', '4072526450', '5555550100'];

// Tabs of interest with the column names that may carry phone or status fields.
// Tabs intentionally limited to lead/booking/job/quote scope (not unrelated logs).
// matchKey = unique stable column to use for `update` matching (preferred over
// row_number, which n8n googleSheets v4.7 only returns when the sheet itself
// doesn't already have a header named "row_number" — proset master leads has one).
const SHEET_SCOPE = [
  { name: 'proset master leads',   gid: 485856642, phoneCols: ['phone', 'phone_safe', 'phone_e164', 'customer_phone'], statusCol: 'status', matchKey: 'lead_id' },
  { name: 'Quotes',                gid: 33787888,  phoneCols: ['phone', 'phone_safe', 'phone_e164', 'customer_phone'], statusCol: 'status', matchKey: 'lead_id' },
  { name: 'Bookings',              gid: 1914152068,phoneCols: ['phone', 'customer_phone'],                              statusCol: 'status', matchKey: 'booking_id' },
  { name: 'Jobs',                  gid: 44442698,  phoneCols: ['phone', 'customer_phone'],                              statusCol: 'status', matchKey: 'job_id' },
  { name: 'PricingResponses',      gid: 513501869, phoneCols: [],                                                       statusCol: null, matchKey: 'lead_id' },
  { name: 'TechAccess',            gid: 873949433, phoneCols: [],                                                       statusCol: null, skipForPhoneScan: true },
  { name: 'Safelite Queue',        gid: 317046510, phoneCols: ['customer_phone'],                                       statusCol: 'status', matchKey: 'row_id' },
  { name: 'Safelite Log',          gid: 1228115144,phoneCols: [],                                                       statusCol: null, skipForPhoneScan: true },
];

// ---------- args ----------
const args = process.argv.slice(2);
const isArchive  = args.includes('--archive');
const isDryRun   = args.includes('--dry-run') || !isArchive;
const isInventory = args.includes('--inventory') || !isArchive;
const tabFilters = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--tab' && args[i + 1]) { tabFilters.push(args[i + 1]); i++; }
}

const api = axios.create({
  baseURL: N8N_URL,
  headers: { 'X-N8N-API-KEY': N8N_KEY, 'Content-Type': 'application/json' },
  timeout: 60000,
});

// ---------- log helpers ----------
function log(line) {
  const stamp = new Date().toISOString();
  const out = `[${stamp}] ${line}`;
  console.log(out);
  try { fs.appendFileSync(LOG_PATH, out + '\n'); } catch (_) {}
}
function summary(line) {
  console.log(line);
  try { fs.appendFileSync(LOG_PATH, line + '\n'); } catch (_) {}
}

// ---------- phone normalisation + heuristics ----------
function lastTen(s) {
  if (s == null) return '';
  const digits = String(s).replace(/\D+/g, '');
  return digits.slice(-10);
}
// IMPORTANT: only match against CALLER/CUSTOMER phone columns. Do NOT scan
// arbitrary cells — many cells (SMS body, Twilio "from" number, manual_sms_text,
// _sms_preview) contain the BUSINESS phone "407-653-2775" as part of the
// outgoing message. Matching those would cause massive false positives.
function rowHasTestPhone(row, phoneCols) {
  for (const c of phoneCols) {
    if (TEST_PHONES.includes(lastTen(row[c]))) return c;
  }
  return null;
}

// Names that are clearly placeholders (auto-set by the form/workflow when no name was provided)
const REAL_NAME_BLOCKLIST = [
  /test/i, /verifier/i, /demo/i, /john\s*doe/i, /sample/i, /qa/i, /^\s*$/,
  /^customer$/i, /^name pending$/i, /^proset/i, /smoke/i, /codex/i,
  /^revert /i, /no route/i,
];
const REAL_PROGRESSED_STATUSES = ['scheduled', 'completed', 'invoiced', 'paid', 'in_progress', 'approved', 'dispatched'];

function isLikelyAmbiguous(row, statusCol) {
  // If the status column shows a progressed state, treat as real (skip).
  const status = String(row[statusCol] || '').toLowerCase();
  if (REAL_PROGRESSED_STATUSES.some(s => status.includes(s))) {
    // EXCEPTION: owner's own name appearing with progressed status — still might be real test job.
    // We err on the side of NOT touching it.
    return { ambiguous: true, reason: `progressed status "${status}"` };
  }
  // If the customer name doesn't look like a test placeholder, flag ambiguous.
  const name = String(row.customer_name || row.customer_name_safe || '').trim();
  if (name && !REAL_NAME_BLOCKLIST.some(r => r.test(name))) {
    // Owner-allowed names: if name explicitly contains "Ben" or "Knight" we treat as test
    if (/\bben\b/i.test(name) || /knight/i.test(name) || /proset/i.test(name)) {
      return { ambiguous: false };
    }
    return { ambiguous: true, reason: `realistic customer name "${name}"` };
  }
  return { ambiguous: false };
}

// ---------- n8n proxy: temp workflow ----------
async function cleanTemp() {
  const { data: all } = await api.get('/api/v1/workflows?limit=100');
  const leftovers = (all.data || []).filter(w => w.name.startsWith('__TEMP_'));
  for (const w of leftovers) {
    await api.post(`/api/v1/workflows/${w.id}/deactivate`, {}).catch(() => {});
    await api.delete(`/api/v1/workflows/${w.id}`).catch(() => {});
  }
  if (leftovers.length) log(`Cleaned up ${leftovers.length} leftover temp workflow(s)`);
}

async function readSheet(gid, sheetName) {
  const tag = `read-${Date.now()}`;
  const wfDef = {
    name: `__TEMP_QF3_READ_${Date.now()}`,
    nodes: [
      { id: 'trig', name: 'Webhook', type: 'n8n-nodes-base.webhook',
        typeVersion: 2, position: [-400, 0], webhookId: tag,
        parameters: { httpMethod: 'GET', path: tag, responseMode: 'lastNode', options: {} } },
      { id: 'read', name: 'Read Sheet', type: 'n8n-nodes-base.googleSheets',
        typeVersion: 4.7, position: [-160, 0],
        credentials: { googleSheetsOAuth2Api: { id: CRED_ID, name: 'Google Sheets account 2' } },
        parameters: {
          documentId: { __rl: true, mode: 'url',
            value: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?gid=${gid}#gid=${gid}`,
            __regex: 'https:\\/\\/(?:drive|docs)\\.google\\.com(?:\\/.*|)\\/d\\/([0-9a-zA-Z\\-_]+)(?:\\/.*|)' },
          sheetName: { __rl: true, value: gid, mode: 'list', cachedResultName: sheetName,
            cachedResultUrl: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit#gid=${gid}` },
          filtersUI: { values: [] }, options: { returnFirstMatch: false } } },
      { id: 'agg', name: 'Aggregate', type: 'n8n-nodes-base.code',
        typeVersion: 2, position: [80, 0],
        parameters: { jsCode: 'return [{ json: { rows: $input.all().map(i => i.json) } }];' } },
    ],
    connections: {
      'Webhook':    { main: [[{ node: 'Read Sheet', type: 'main', index: 0 }]] },
      'Read Sheet': { main: [[{ node: 'Aggregate',  type: 'main', index: 0 }]] },
    },
    settings: { executionOrder: 'v1' },
  };
  const { data: wf } = await api.post('/api/v1/workflows', wfDef);
  await api.post(`/api/v1/workflows/${wf.id}/activate`, {});
  await new Promise(r => setTimeout(r, 1500));
  let rows = [];
  try {
    const { data } = await axios.get(`${N8N_URL}/webhook/${tag}`, { timeout: 60000 });
    rows = data.rows || [];
  } finally {
    await api.post(`/api/v1/workflows/${wf.id}/deactivate`, {}).catch(() => {});
    await api.delete(`/api/v1/workflows/${wf.id}`).catch(() => {});
  }
  return rows;
}

/**
 * Update a single row by a unique key column (matchKey). The fieldsToSend
 * MUST include matchKey itself so the googleSheets node can locate the row.
 */
async function updateRow(gid, sheetName, matchKey, matchValue, updates) {
  const tag = `upd-${Date.now()}`;
  const fieldsToSend = { [matchKey]: matchValue, ...updates };
  const wfDef = {
    name: `__TEMP_QF3_UPD_${Date.now()}`,
    nodes: [
      { id: 'trig', name: 'Webhook', type: 'n8n-nodes-base.webhook',
        typeVersion: 2, position: [-400, 0], webhookId: tag,
        parameters: { httpMethod: 'POST', path: tag, responseMode: 'lastNode', options: {} } },
      { id: 'set', name: 'Build Row', type: 'n8n-nodes-base.set',
        typeVersion: 3.4, position: [-200, 0],
        parameters: {
          assignments: {
            assignments: Object.entries(fieldsToSend).map(([name, value], idx) => ({
              id: `f${idx}`, name, value: String(value),
              type: typeof value === 'number' ? 'number' : 'string',
            })),
          },
          options: {},
        } },
      { id: 'wri', name: 'Update Row', type: 'n8n-nodes-base.googleSheets',
        typeVersion: 4.7, position: [0, 0],
        credentials: { googleSheetsOAuth2Api: { id: CRED_ID, name: 'Google Sheets account 2' } },
        parameters: {
          operation: 'update',
          documentId: { __rl: true, mode: 'url',
            value: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?gid=${gid}#gid=${gid}`,
            __regex: 'https:\\/\\/(?:drive|docs)\\.google\\.com(?:\\/.*|)\\/d\\/([0-9a-zA-Z\\-_]+)(?:\\/.*|)' },
          sheetName: { __rl: true, value: gid, mode: 'list', cachedResultName: sheetName,
            cachedResultUrl: `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit#gid=${gid}` },
          columns: {
            mappingMode: 'defineBelow',
            value: Object.fromEntries(Object.entries(fieldsToSend).map(([k, v]) => [k, `={{ $json["${k}"] }}`])),
            matchingColumns: [matchKey],
            schema: Object.keys(fieldsToSend).map(k => ({ id: k, displayName: k, required: false, defaultMatch: k === matchKey, display: true, type: 'string', canBeUsedToMatch: true })),
          },
          options: {},
        } },
    ],
    connections: {
      'Webhook':  { main: [[{ node: 'Build Row',  type: 'main', index: 0 }]] },
      'Build Row':{ main: [[{ node: 'Update Row', type: 'main', index: 0 }]] },
    },
    settings: { executionOrder: 'v1' },
  };
  const { data: wf } = await api.post('/api/v1/workflows', wfDef);
  await api.post(`/api/v1/workflows/${wf.id}/activate`, {});
  await new Promise(r => setTimeout(r, 1500));
  try {
    await axios.post(`${N8N_URL}/webhook/${tag}`, {}, { timeout: 60000 });
  } finally {
    await api.post(`/api/v1/workflows/${wf.id}/deactivate`, {}).catch(() => {});
    await api.delete(`/api/v1/workflows/${wf.id}`).catch(() => {});
  }
}

// ---------- main ----------
async function main() {
  log('===== qf3 cleanup run =====');
  log(`mode: ${isArchive ? 'ARCHIVE' : 'INVENTORY'} | dry-run: ${isDryRun} | tab filter: ${tabFilters.length ? tabFilters.join(',') : 'all'}`);

  await cleanTemp();

  const inventory = []; // { tab, rowNumber, lead_id, status, customer_name, vehicle, phone, ambiguous, reason, matchedCol }
  const perTabCounts = {};

  for (const t of SHEET_SCOPE) {
    if (tabFilters.length && !tabFilters.includes(t.name)) continue;
    if (t.skipForPhoneScan) continue;
    log(`Reading "${t.name}" (gid ${t.gid})...`);
    let rows = [];
    try { rows = await readSheet(t.gid, t.name); }
    catch (e) {
      log(`  ERROR reading "${t.name}": ${e.response?.data?.message || e.message}`);
      continue;
    }
    let count = 0;
    for (const row of rows) {
      const matchedCol = rowHasTestPhone(row, t.phoneCols);
      if (!matchedCol) continue;
      count++;
      const ambig = isLikelyAmbiguous(row, t.statusCol);
      const vehicle = [row.vehicle_year, row.vehicle_make, row.vehicle_model].filter(Boolean).join(' ');
      const matchValue = row[t.matchKey] || '';
      inventory.push({
        tab: t.name,
        gid: t.gid,
        matchKey: t.matchKey,
        matchValue,
        rowNumber: row.row_number,
        timestamp: row.created_at || row.quoted_at || row.submitted_at || row.timestamp || '',
        lead_id: row.lead_id || row['lead id'] || row.booking_id || row.job_id || row.row_id || '',
        status: row[t.statusCol] || '',
        customer_name: row.customer_name || row.customer_name_safe || '',
        email: row.email || row.email_safe || '',
        phone: row[matchedCol],
        vehicle,
        matchedCol,
        ambiguous: ambig.ambiguous,
        ambiguityReason: ambig.reason || '',
        missingMatchKey: !matchValue,
      });
    }
    perTabCounts[t.name] = count;
    log(`  matches in "${t.name}": ${count}`);
  }

  // Summary table
  summary('\n===== INVENTORY SUMMARY =====');
  summary('Test phones: ' + TEST_PHONES.join(', '));
  summary('Per-tab match counts:');
  for (const [tab, n] of Object.entries(perTabCounts)) summary(`  ${tab}: ${n}`);
  const total = inventory.length;
  const ambig = inventory.filter(r => r.ambiguous).length;
  const safe  = total - ambig;
  summary(`TOTAL matched rows: ${total} (safe-to-archive: ${safe}, ambiguous-skipped: ${ambig})`);

  // Markdown table to stdout
  summary('\n| Tab | MatchKey | ID | Status | Name | Phone | Vehicle | Ambiguous | Reason |');
  summary('|-----|----------|----|--------|------|-------|---------|-----------|--------|');
  for (const r of inventory) {
    summary(`| ${r.tab} | ${r.matchKey}=${r.matchValue} | ${r.lead_id} | ${r.status} | ${r.customer_name} | ${r.phone} | ${r.vehicle} | ${r.ambiguous ? 'YES' : 'no'} | ${r.ambiguityReason} |`);
  }

  // Write inventory markdown to disk if --inventory mode
  if (isInventory) {
    const mdPath = path.join('C:/Users/benkn/projects/proset-website-rebuild', 'TEST_RECORD_INVENTORY_V3.3.md');
    const lines = [
      '# Proset Quote Form - Test Record Inventory (V3.3 Task 2)',
      '',
      `Generated: ${new Date().toISOString()}`,
      `Spreadsheet: \`${SHEET_ID}\``,
      `Test phones: ${TEST_PHONES.join(', ')}`,
      '',
      '## Per-tab match counts',
      '',
      ...Object.entries(perTabCounts).map(([k, v]) => `- ${k}: ${v}`),
      '',
      `**Totals:** ${total} matched rows (safe-to-archive: ${safe}, ambiguous-skipped: ${ambig})`,
      '',
      '## Detailed rows',
      '',
      '| Tab | MatchKey=Value | Status | Name | Phone | Vehicle | Ambiguous | Ambiguity Reason |',
      '|-----|------|----|----|----|----|----|----|',
      ...inventory.map(r => `| ${r.tab} | \`${r.matchKey}=${r.matchValue}\` | ${r.status} | ${r.customer_name} | ${r.phone} | ${r.vehicle} | ${r.ambiguous ? 'YES' : 'no'} | ${r.ambiguityReason} |`),
      '',
      '## Notes',
      '',
      '- "Ambiguous" rows are SKIPPED by `--archive` mode for safety.',
      '- "Safe to archive" rows have status that is not in {scheduled, completed, invoiced, paid, in_progress, approved, dispatched} AND have a customer name that looks like a test placeholder OR matches owner names (Ben/Knight/Proset).',
      '- Production WF1 dedupe is UNCHANGED. Dedupe key state is in n8n Static Data (not Sheets) per Task 4 scope.',
      '',
    ];
    fs.writeFileSync(mdPath, lines.join('\n'));
    summary(`\nInventory markdown written: ${mdPath}`);
  }

  // Archive phase
  if (isArchive && !isDryRun) {
    summary('\n===== ARCHIVE PHASE (WRITES) =====');
    const toArchive = inventory.filter(r => !r.ambiguous);
    summary(`Archiving ${toArchive.length} rows. Skipping ${ambig} ambiguous rows.`);
    for (const r of toArchive) {
      if (r.missingMatchKey) {
        log(`  SKIP ${r.tab} (no ${r.matchKey} value — cannot safely target row)`);
        continue;
      }
      const updates = {
        status: 'TEST_ARCHIVED',
        test_archived_at: new Date().toISOString(),
        test_archive_reason: 'owner_uat_phone_match',
      };
      // For "proset master leads", also clear dedupe_key so the 14-day dedupe
      // check stops blocking new test submissions for the same phone+VIN+pos.
      if (r.tab === 'proset master leads') updates.dedupe_key = '';
      try {
        await updateRow(r.gid, r.tab, r.matchKey, r.matchValue, updates);
        log(`  archived ${r.tab} ${r.matchKey}=${r.matchValue}`);
      } catch (e) {
        log(`  FAILED ${r.tab} ${r.matchKey}=${r.matchValue}: ${e.response?.data?.message || e.message}`);
      }
    }
    summary('Archive phase complete.');
  } else if (isArchive && isDryRun) {
    summary('\n[--archive specified but --dry-run also present: NO WRITES PERFORMED]');
  } else {
    summary('\n[Inventory-only run. No writes performed. Use --archive (without --dry-run) to apply marks.]');
  }

  log('===== qf3 cleanup run end =====\n');
}

main().catch(e => {
  log(`FATAL: ${e.response?.data?.message || e.message}`);
  console.error(e.response?.data || e);
  process.exit(1);
});
