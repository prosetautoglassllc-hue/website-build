#!/usr/bin/env node
/**
 * patch-chip-pricing-v35.js
 * V3.5 Phase 2b — chip pricing logic.
 *
 * Replaces the chip-repair pricing in Build Contact Context (live + staging WF1)
 * so that:
 *   - 1 chip → $79 (default for old form / missing / 'not_sure' / non-numeric)
 *   - 2 chips → $94
 *   - 3 chips → $109
 *   - >3 → capped at 3 ($109)
 *
 * Also updates wording in chipNote, BCC manualSmsText fallback, and the
 * Send Twilio SMS (Chip Repair) node body so "$10.00 each" → "$15.00 each".
 *
 * Targets:
 *   - Live WF1 (MlMMXOta32ecYEA26G7zX) when --target=live or both
 *   - Staging clone (p4A1JQQZWgYUkHkV) when --target=staging or both (default: staging)
 *   - Local snapshot wf1-original.json when --target=live or both
 *
 * Args:
 *   --dry-run                 : do all reads + verification but skip PUT
 *   --target=live|staging|both (default: staging)
 *
 * Idempotent: if the new chip_count-aware logic is already present, reports
 * no-op for that workflow and exits cleanly.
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
const BCC_NODE_NAME = 'Build Contact Context';
const BCC_NODE_ID = 'build-contact-context-001';
const SMS_NODE_NAME = 'Send Twilio SMS (Chip Repair)';

const TEMPLATES_DIR = path.join(__dirname, 'n8n-workflow-templates');
const WF1_SNAPSHOT_PATH = path.join(TEMPLATES_DIR, 'wf1-original.json');

// --------------------------------------------------------------------------
// jsCode substitutions
// --------------------------------------------------------------------------
// Old block to find inside BCC.parameters.jsCode. Must match exactly once.
// (Note: this is a JS string; the actual jsCode in the workflow JSON is also
// a JS string. The block below uses real newlines and is taken verbatim from
// the live workflow.)
const BCC_OLD_BLOCK = `if (isChipRepair) {
  beforeNum = 79;
  taxNum = round2(beforeNum * 0.07);
  afterNum = round2(beforeNum + taxNum);
}`;

// Intermediate version (first attempt — read lead.chip_count only, but
// upstream Normalize node drops chip_count so this version always falls back
// to 1). Treated as "needs upgrade" so re-running this script will replace
// the intermediate block with the corrected (Flatten-aware) version.
const BCC_INTERMEDIATE_BLOCK = `if (isChipRepair) {
  // V3.5 chip pricing: $79 first chip + $15 each additional. Default to 1 chip
  // when chip_count missing/'not_sure'/non-numeric (back-compat with old form).
  let chipCountNum = parseInt((lead.chip_count || '').toString(), 10);
  if (!chipCountNum || isNaN(chipCountNum) || chipCountNum < 1) chipCountNum = 1;
  if (chipCountNum > 3) chipCountNum = 3;
  beforeNum = 79 + ((chipCountNum - 1) * 15);
  taxNum = round2(beforeNum * 0.07);
  afterNum = round2(beforeNum + taxNum);
}`;

const BCC_NEW_BLOCK = `if (isChipRepair) {
  // V3.5 chip pricing: $79 first chip + $15 each additional. Default to 1 chip
  // when chip_count missing/'not_sure'/non-numeric (back-compat with old form).
  // chip_count is set by Flatten v3 → WF1 contract on v3 leads but is dropped
  // by the Normalize ('Code in JavaScript') node, so read from Flatten directly.
  let chipCountRaw = lead.chip_count;
  if (chipCountRaw === undefined || chipCountRaw === null || chipCountRaw === '') {
    try { chipCountRaw = $('Flatten v3 \\u2192 WF1 contract').first().json.chip_count; } catch (e) { chipCountRaw = ''; }
  }
  let chipCountNum = parseInt((chipCountRaw || '').toString(), 10);
  if (!chipCountNum || isNaN(chipCountNum) || chipCountNum < 1) chipCountNum = 1;
  if (chipCountNum > 3) chipCountNum = 3;
  beforeNum = 79 + ((chipCountNum - 1) * 15);
  taxNum = round2(beforeNum * 0.07);
  afterNum = round2(beforeNum + taxNum);
}`;

// Wording updates (chipNote + manualSmsText chip branch). Both contain the
// exact substring "$10.00 each" — replace with "$15.00 each".
const WORDING_OLD = '$10.00 each';
const WORDING_NEW = '$15.00 each';

// SMS Twilio node body: same swap.
const SMS_OLD = '$10.00 each';
const SMS_NEW = '$15.00 each';

// --------------------------------------------------------------------------
// Args
// --------------------------------------------------------------------------
const argv = process.argv.slice(2);
const DRY_RUN = argv.includes('--dry-run');
let TARGET = 'staging'; // default per spec — explicitly opt in to touch live
for (const a of argv) {
  if (a.startsWith('--target=')) TARGET = a.slice('--target='.length).trim();
}
if (!['live', 'staging', 'both'].includes(TARGET)) {
  console.error(`Invalid --target=${TARGET} (must be live|staging|both)`);
  process.exit(1);
}

// --------------------------------------------------------------------------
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

function log(m) { console.log(`[chip-v35] ${m}`); }
function err(m) { console.error(`[chip-v35] ERROR: ${m}`); }

function timestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function countOcc(h, n) {
  if (!n) return 0;
  let c = 0;
  let i = 0;
  while ((i = h.indexOf(n, i)) !== -1) {
    c++;
    i += n.length;
  }
  return c;
}

async function getWorkflow(id) {
  const r = await api.get(`/workflows/${id}`);
  if (r.status !== 200) throw new Error(`GET /workflows/${id} ${r.status}: ${JSON.stringify(r.data)}`);
  return r.data;
}

async function updateWorkflow(id, wf) {
  const allowed = new Set([
    'saveExecutionProgress', 'saveManualExecutions', 'saveDataErrorExecution',
    'saveDataSuccessExecution', 'executionTimeout', 'errorWorkflow', 'timezone', 'executionOrder',
  ]);
  const sIn = wf.settings || {};
  const settings = { executionOrder: sIn.executionOrder || 'v1' };
  for (const k of Object.keys(sIn)) if (allowed.has(k)) settings[k] = sIn[k];
  const payload = {
    name: wf.name,
    nodes: wf.nodes,
    connections: wf.connections,
    settings,
  };
  const r = await api.put(`/workflows/${id}`, payload);
  if (r.status !== 200 && r.status !== 201) {
    throw new Error(`PUT /workflows/${id} ${r.status}: ${JSON.stringify(r.data)}`);
  }
  return r.data;
}

async function deactivate(id) {
  const r = await api.post(`/workflows/${id}/deactivate`, {});
  return { status: r.status, data: r.data };
}
async function activate(id) {
  const r = await api.post(`/workflows/${id}/activate`, {});
  if (r.status !== 200 && r.status !== 201) {
    throw new Error(`activate ${id} ${r.status}: ${JSON.stringify(r.data)}`);
  }
  return r.data;
}

// --------------------------------------------------------------------------
async function patchWorkflow(id, label, backupFilename) {
  log(`--- ${label} (${id}) ---`);

  const wf = await getWorkflow(id);
  if (!wf || !Array.isArray(wf.nodes)) throw new Error(`${label}: no nodes array`);
  log(`fetched name="${wf.name}" nodes=${wf.nodes.length} active=${!!wf.active}`);
  const nodeCountBefore = wf.nodes.length;

  const bccByName = wf.nodes.filter((n) => n.name === BCC_NODE_NAME);
  const bccById = wf.nodes.filter((n) => n.id === BCC_NODE_ID);
  if (bccByName.length !== 1) {
    throw new Error(`${label}: expected exactly 1 node named "${BCC_NODE_NAME}", got ${bccByName.length}`);
  }
  if (bccById.length !== 1) {
    throw new Error(`${label}: expected exactly 1 node with id "${BCC_NODE_ID}", got ${bccById.length}`);
  }
  if (bccByName[0] !== bccById[0]) {
    throw new Error(`${label}: BCC by-name and by-id mismatch`);
  }
  const bcc = bccByName[0];
  if (!bcc.parameters || typeof bcc.parameters.jsCode !== 'string') {
    throw new Error(`${label}: BCC.parameters.jsCode missing or not a string`);
  }
  const oldCode = bcc.parameters.jsCode;

  // Backup workflow regardless
  const backupPath = path.join(TEMPLATES_DIR, backupFilename);
  fs.writeFileSync(backupPath, JSON.stringify(wf, null, 2));
  log(`backup: ${backupPath} (${fs.statSync(backupPath).size} bytes)`);

  // ----- Idempotency check -----
  const oldOcc = countOcc(oldCode, BCC_OLD_BLOCK);
  const intOcc = countOcc(oldCode, BCC_INTERMEDIATE_BLOCK);
  const newOcc = countOcc(oldCode, BCC_NEW_BLOCK);
  log(`BCC: old-block=${oldOcc}, intermediate-block=${intOcc}, new-block=${newOcc}`);

  let bccChanged = false;
  let updatedCode = oldCode;

  // Final state must be: oldOcc=0, intOcc=0, newOcc=1
  if (newOcc === 1 && oldOcc === 0 && intOcc === 0) {
    log(`BCC: already at final state — idempotent skip for BCC code.`);
  } else if (oldOcc === 0 && intOcc === 0 && newOcc === 0) {
    throw new Error(`${label}: BCC has none of old/intermediate/new chip blocks — manual inspection required.`);
  } else if (oldOcc > 1 || intOcc > 1 || newOcc > 1) {
    throw new Error(`${label}: BCC has multiple matches (old=${oldOcc} int=${intOcc} new=${newOcc}) — ABORT`);
  } else {
    // Replace whichever pre-final block is present with the FINAL new block.
    if (oldOcc === 1) {
      updatedCode = updatedCode.replace(BCC_OLD_BLOCK, BCC_NEW_BLOCK);
      bccChanged = true;
      log('BCC: replaced ORIGINAL old block with new block');
    } else if (intOcc === 1) {
      updatedCode = updatedCode.replace(BCC_INTERMEDIATE_BLOCK, BCC_NEW_BLOCK);
      bccChanged = true;
      log('BCC: upgraded INTERMEDIATE block to new (Flatten-aware) block');
    }
    if (countOcc(updatedCode, BCC_OLD_BLOCK) !== 0) {
      throw new Error(`${label}: BCC post-replace still has old block — ABORT`);
    }
    if (countOcc(updatedCode, BCC_INTERMEDIATE_BLOCK) !== 0) {
      throw new Error(`${label}: BCC post-replace still has intermediate block — ABORT`);
    }
    if (countOcc(updatedCode, BCC_NEW_BLOCK) !== 1) {
      throw new Error(`${label}: BCC post-replace expected 1 new block, got ${countOcc(updatedCode, BCC_NEW_BLOCK)}`);
    }
  }

  // ----- Wording swap inside BCC code ($10.00 each → $15.00 each) -----
  // Two occurrences expected pre-patch (chipNote + manualSmsText). Idempotent
  // if zero occurrences of OLD and 2 of NEW present.
  const wOldBefore = countOcc(updatedCode, WORDING_OLD);
  const wNewBefore = countOcc(updatedCode, WORDING_NEW);
  log(`BCC wording: $10.00 each=${wOldBefore}, $15.00 each=${wNewBefore}`);
  if (wOldBefore > 0) {
    updatedCode = updatedCode.split(WORDING_OLD).join(WORDING_NEW);
    bccChanged = true;
    log(`BCC wording: replaced ${wOldBefore} occurrence(s) of "${WORDING_OLD}"`);
  }
  const wOldAfter = countOcc(updatedCode, WORDING_OLD);
  const wNewAfter = countOcc(updatedCode, WORDING_NEW);
  if (wOldAfter !== 0) throw new Error(`${label}: BCC still has ${wOldAfter} of "${WORDING_OLD}" after replace`);
  if (wNewAfter < wNewBefore + wOldBefore) {
    throw new Error(`${label}: BCC wording new count drift (before=${wNewBefore}, replaced=${wOldBefore}, after=${wNewAfter})`);
  }

  // ----- Validate that the new code parses -----
  if (bccChanged) {
    try {
      // n8n Code node uses $input/$json/$ helpers; we can't run it, but we can
      // check it parses as a function body by wrapping in a Function constructor.
      // We replace dollar-sign helpers with dummies via a wrapper — actually we
      // just need parse, not execute, so a Function() will throw a SyntaxError
      // if the code is malformed. The references like $input.first() are valid
      // JS syntax in any case.
      // eslint-disable-next-line no-new-func
      new Function(updatedCode);
    } catch (e) {
      throw new Error(`${label}: BCC updated jsCode failed to parse: ${e.message}`);
    }
  }

  // ----- SMS template node -----
  const smsNode = wf.nodes.find((n) => n.name === SMS_NODE_NAME);
  let smsChanged = false;
  let smsBeforeSnippet = '';
  let smsAfterSnippet = '';
  if (!smsNode) {
    log(`SMS node "${SMS_NODE_NAME}" NOT FOUND — skipping SMS template patch (BCC change may be sufficient)`);
  } else {
    // body lives in parameters.message for n8n-nodes-base.twilio
    const bodyKey = (typeof smsNode.parameters?.message === 'string') ? 'message'
      : (typeof smsNode.parameters?.text === 'string') ? 'text'
        : (typeof smsNode.parameters?.body === 'string') ? 'body' : null;
    if (!bodyKey) {
      log(`SMS node has no string message/text/body parameter — skipping`);
    } else {
      const oldBody = smsNode.parameters[bodyKey];
      const so = countOcc(oldBody, SMS_OLD);
      const sn = countOcc(oldBody, SMS_NEW);
      log(`SMS body: old="${SMS_OLD}" count=${so}, new="${SMS_NEW}" count=${sn}`);
      smsBeforeSnippet = oldBody.slice(0, Math.min(oldBody.length, 400));
      if (so > 0) {
        const newBody = oldBody.split(SMS_OLD).join(SMS_NEW);
        if (countOcc(newBody, SMS_OLD) !== 0) {
          throw new Error(`${label}: SMS post-replace still has "${SMS_OLD}"`);
        }
        smsNode.parameters[bodyKey] = newBody;
        smsChanged = true;
        smsAfterSnippet = newBody.slice(0, Math.min(newBody.length, 400));
      } else {
        log(`SMS body already clean (no occurrence of "${SMS_OLD}")`);
        smsAfterSnippet = oldBody.slice(0, Math.min(oldBody.length, 400));
      }
    }
  }

  // Apply BCC change in-memory if any
  if (bccChanged) bcc.parameters.jsCode = updatedCode;

  if (!bccChanged && !smsChanged) {
    log(`${label}: nothing to do — both BCC and SMS already patched.`);
    return {
      id, label, changed: false, idempotent: true, backupPath,
      bccChanged, smsChanged, wasActive: !!wf.active,
      nodeCountBefore, nodeCountAfter: nodeCountBefore,
    };
  }

  // Verification snippet around the new BCC block
  if (bccChanged) {
    const idx = updatedCode.indexOf(BCC_NEW_BLOCK);
    const start = Math.max(0, idx - 80);
    const end = Math.min(updatedCode.length, idx + BCC_NEW_BLOCK.length + 80);
    log(`BCC verify snippet (around new block):\n---\n${updatedCode.slice(start, end)}\n---`);
  }

  if (DRY_RUN) {
    log(`DRY RUN — skipping deactivate/PUT/activate for ${label}`);
    return {
      id, label, changed: true, dryRun: true, backupPath,
      bccChanged, smsChanged, wasActive: !!wf.active,
      nodeCountBefore, nodeCountAfter: wf.nodes.length,
    };
  }

  const wasActive = !!wf.active;
  if (wasActive) {
    log('deactivating before PUT…');
    const d = await deactivate(id);
    log(`deactivate status=${d.status}`);
  }

  log(`PUT /workflows/${id} …`);
  await updateWorkflow(id, wf);
  log('PUT ok');

  log('re-activating…');
  await activate(id);
  log('activated');

  // Re-fetch + verify
  const after = await getWorkflow(id);
  const aBcc = after.nodes.find((n) => n.id === BCC_NODE_ID && n.name === BCC_NODE_NAME);
  if (!aBcc) throw new Error(`${label}: post-PUT BCC missing`);
  const aCode = aBcc.parameters.jsCode;
  const aOldOcc = countOcc(aCode, BCC_OLD_BLOCK);
  const aNewOcc = countOcc(aCode, BCC_NEW_BLOCK);
  const aWOld = countOcc(aCode, WORDING_OLD);
  const aWNew = countOcc(aCode, WORDING_NEW);
  log(`post-PUT BCC: old=${aOldOcc} new=${aNewOcc} wOld=${aWOld} wNew=${aWNew} active=${after.active} nodes=${after.nodes.length}`);
  if (aOldOcc !== 0) throw new Error(`${label}: post-PUT BCC still has old block`);
  if (aNewOcc !== 1) throw new Error(`${label}: post-PUT BCC has ${aNewOcc} new blocks (expected 1)`);
  if (aWOld !== 0) throw new Error(`${label}: post-PUT BCC still has $10.00 each wording`);
  if (after.nodes.length !== nodeCountBefore) {
    throw new Error(`${label}: post-PUT node count changed: ${nodeCountBefore} → ${after.nodes.length}`);
  }

  // Quick regression check — bad phone number should not have appeared
  const aBadPhone = countOcc(aCode, '4072526450');
  if (aBadPhone !== 0) throw new Error(`${label}: regression — bad phone number 4072526450 found ${aBadPhone}x`);

  if (smsNode) {
    const aSms = after.nodes.find((n) => n.name === SMS_NODE_NAME);
    if (!aSms) throw new Error(`${label}: post-PUT SMS node missing`);
    const aBody = aSms.parameters.message || aSms.parameters.text || aSms.parameters.body || '';
    if (countOcc(aBody, SMS_OLD) !== 0) throw new Error(`${label}: post-PUT SMS still has "${SMS_OLD}"`);
  }

  if (!after.active) err(`${label}: post-PUT not active — please re-activate manually`);

  return {
    id, label, changed: true, dryRun: false, backupPath,
    bccChanged, smsChanged, wasActive, activeAfter: !!after.active,
    nodeCountBefore, nodeCountAfter: after.nodes.length,
    smsBeforeSnippet, smsAfterSnippet,
  };
}

// --------------------------------------------------------------------------
function patchLocalSnapshot() {
  log('--- local snapshot wf1-original.json ---');
  if (!fs.existsSync(WF1_SNAPSHOT_PATH)) {
    log('snapshot not found — skipping');
    return { changed: false, reason: 'not-found' };
  }
  const raw = fs.readFileSync(WF1_SNAPSHOT_PATH, 'utf8');

  // The snapshot stores the BCC twice (workflow embedded + nested copy).
  // We treat this as a string-level patch but require both copies to match
  // the same shape: countOcc for old block and for new block must agree.
  // Note: the snapshot stores jsCode as a JSON-escaped string (newlines as
  // literal \n). We need to escape our blocks the same way for matching.
  const escapeJsonString = (s) => JSON.stringify(s).slice(1, -1);
  const oldBlockEsc = escapeJsonString(BCC_OLD_BLOCK);
  const newBlockEsc = escapeJsonString(BCC_NEW_BLOCK);

  const oldCount = countOcc(raw, oldBlockEsc);
  const newCount = countOcc(raw, newBlockEsc);
  const wOldCount = countOcc(raw, WORDING_OLD);
  log(`snapshot: old-block=${oldCount}, new-block=${newCount}, $10.00 each=${wOldCount}`);

  if (oldCount === 0 && newCount > 0 && wOldCount === 0) {
    log('snapshot already patched — idempotent skip');
    return { changed: false, idempotent: true, oldCount, newCount };
  }
  if (oldCount === 0 && newCount === 0) {
    log('snapshot has neither old nor new block — skipping (manual inspection)');
    return { changed: false, reason: 'no-anchor' };
  }

  if (DRY_RUN) {
    log(`DRY RUN — would replace ${oldCount} block occurrences and ${wOldCount} wording occurrences in snapshot`);
    return { changed: true, dryRun: true, oldCount, wOldCount };
  }

  let updated = raw;
  if (oldCount > 0) updated = updated.split(oldBlockEsc).join(newBlockEsc);
  if (countOcc(updated, oldBlockEsc) !== 0) throw new Error(`snapshot: post-replace still has old block`);
  // Wording
  if (countOcc(updated, WORDING_OLD) > 0) updated = updated.split(WORDING_OLD).join(WORDING_NEW);
  if (countOcc(updated, WORDING_OLD) !== 0) throw new Error(`snapshot: still has $10.00 each`);

  const tmp = WF1_SNAPSHOT_PATH + '.tmp';
  fs.writeFileSync(tmp, updated);
  fs.renameSync(tmp, WF1_SNAPSHOT_PATH);
  log(`snapshot updated: replaced ${oldCount} blocks, ${wOldCount} wording`);
  return { changed: true, dryRun: false, oldCount, wOldCount };
}

// --------------------------------------------------------------------------
(async () => {
  try {
    log(`mode=${DRY_RUN ? 'DRY-RUN' : 'EXECUTE'} target=${TARGET}`);
    const ts = timestamp();
    const results = { staging: null, live: null, snapshot: null };

    if (TARGET === 'staging' || TARGET === 'both') {
      results.staging = await patchWorkflow(
        STAGING_WF_ID,
        'Staging clone (p4A1JQQZWgYUkHkV)',
        `wf1-staging-backup-pre-v35-pricing-${ts}.json`,
      );
    }

    if (TARGET === 'live' || TARGET === 'both') {
      results.live = await patchWorkflow(
        LIVE_WF1_ID,
        'Live WF1 (MlMMXOta32ecYEA26G7zX)',
        `wf1-backup-pre-v35-pricing-${ts}.json`,
      );
      results.snapshot = patchLocalSnapshot();
    }

    console.log('\n=== RESULT ===');
    console.log(JSON.stringify({
      mode: DRY_RUN ? 'dry-run' : 'execute',
      target: TARGET, timestamp: ts,
      staging: results.staging, live: results.live, snapshot: results.snapshot,
    }, null, 2));
  } catch (e) {
    err(e.message);
    if (e.response?.data) err(JSON.stringify(e.response.data));
    process.exit(1);
  }
})();
