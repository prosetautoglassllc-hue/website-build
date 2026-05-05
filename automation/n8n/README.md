# Proset n8n Automation

n8n powers all Proset lead intake, dedupe, vendor pricing lookup, customer notifications (SMS/email/voice), and internal app sync.

## Quick links

- [`docs/workflow-architecture.md`](docs/workflow-architecture.md) — full architecture, workflow inventory, V3.x staging clone topology
- [`patch-scripts/`](patch-scripts/) — V3.3 → V3.8b idempotent patch + verifier scripts
- [`exports-sanitized/staging-clone-topology.json`](exports-sanitized/staging-clone-topology.json) — structural snapshot of the staging clone (102 nodes, 95 connection sources)

## Running a patch script

All patch scripts:
- Read connection details from `.env` (see repo-root `.env.example`)
- Are idempotent — re-running detects current state and no-ops
- Save a backup of the workflow JSON to `n8n-workflow-templates/*-backup-pre-*.json` (excluded from git)
- Print a verification snippet showing the before/after change before issuing the PUT
- Refuse to modify live WF1 unless explicitly targeted with `--target=live`

### Example: re-verify chip pricing math after a deploy

```bash
cd automation/n8n/patch-scripts
node verify-chip-pricing-v35.js
```

This submits 5 paced test payloads to the staging webhook and asserts:
- 1 chip → BCC `quote_before_tax_fmt = '$79.00'`
- 2 chips → `'$94.00'`
- 3 chips → `'$109.00'`
- not_sure → `'$79.00'` (default to 1)
- no chip_count → `'$79.00'` (back-compat)

### Example: re-apply telephony guard if it gets reverted

```bash
node patch-staging-test-mode-telephony-guard-v38b.js
```

Idempotent. Detects existing patches via comment markers (`V3.8b: bail on test_mode`).

## Emergency: n8n container saturated/down

```bash
node v38-emergency-n8n-restore.js
```

SSHes to the VPS, dumps container status + logs, restarts the n8n container, and verifies healthz comes back. Requires `VPS_HOST`, `VPS_USER`, `VPS_SSH_PASSWORD` in `.env`.

## Workflow ID lookup

Symbolic refs are used in this repo for portability. Real workflow IDs are in the running n8n instance:

| Symbolic ref | n8n UI lookup |
|---|---|
| `<LIVE_WF1>` | "Lead Intake (WF1)" or similar |
| `<STAGING_CLONE>` | "Proset - Lead Intake v3 STAGING" |
| `<WF2>` | "PricingResponse" |
| `<WF3>` | "Outcome Buttons" |
| `<WF4>` | "VIN Quick Quote" |
| `<VIN_DECODE>` | "Proset - VIN Decode Proxy" |

The owner's local working directory `autobolt/qf3-n8n-state.json` (excluded from this repo) caches the real IDs.

## Adding a new patch script

1. Copy an existing one (e.g. `patch-flatten-v36-insurance-name.js`) as a template — it has the dotenv loader, axios setup, allowed-settings filter, backup logic.
2. Make the change idempotent: detect "already applied" state via a stable string in the modified node's parameters.
3. Always do `await api.post('/workflows/{id}/deactivate'); await api.put(...); await api.post('/workflows/{id}/activate')` for atomic apply.
4. Verify by re-fetching after PUT and asserting your change is present.
5. Add a one-line entry to `docs/workflow-architecture.md` § "Patch / verify script index".
6. If the script needs a verifier (e.g. submits a test payload to confirm the change works end-to-end), name it `verify-*.js` and place it next to the patch.
