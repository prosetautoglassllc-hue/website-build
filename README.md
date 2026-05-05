# Proset Auto Glass Systems

Private source-of-truth repository for the Proset Auto Glass website, quote form, n8n workflows, internal apps, automation scripts, invoice tools, and agent handoff documentation.

> ⚠️ **Security warning:** never commit secrets. Review `SECURITY_AND_SECRETS.md` before adding any new file. Always copy `.env.example` to `.env` for local work; never push the populated `.env`.

## What's in this repo

This repository captures the work, decisions, and operational state of Proset Auto Glass's internal systems as of the V3.8b pre-launch checkpoint. It is intended to be the place a future agent or developer starts when continuing the work.

| Path | Contents |
|---|---|
| [`AGENT_HANDOFF.md`](AGENT_HANDOFF.md) | Read this first if you're a new agent. Business context, system overview, rules, what not to break. |
| [`LAUNCH_STATUS.md`](LAUNCH_STATUS.md) | Where the quote form launch stands today. What's done, what blocks production, owner action items. |
| [`SECURITY_AND_SECRETS.md`](SECURITY_AND_SECRETS.md) | What is and isn't in this repo. How to handle credentials. |
| [`TODO_NEXT_AGENT.md`](TODO_NEXT_AGENT.md) | Concrete next-best-actions queue. |
| [`CHANGELOG.md`](CHANGELOG.md) | V3.1 → V3.8b summary of significant changes. |
| [`.env.example`](.env.example) | Environment variable template. Copy to `.env`. |
| [`website/quote-form/`](website/quote-form/) | LocalWP/WordPress quote form V3.x source + readiness reports + image assets. |
| [`automation/n8n/`](automation/n8n/) | Sanitized n8n architecture, patch scripts (V3.3–V3.8b), verifier scripts. |
| [`testing/`](testing/) | Playwright smoke + UAT scripts, cleanup utilities, known test phone numbers. |
| [`docs/`](docs/) | Business context, customer messaging, insurance process, service area. |
| [`apps/`](apps/) | Pointer docs for dispatch / tech / boss-up-os apps (sources stay in their own repos). |
| [`deployment/`](deployment/) | (placeholder) cutover plans + rollback notes. |

## What's live vs staging

| System | URL | State |
|---|---|---|
| Customer-facing site | https://prosetautoglass.com | Live (legacy WordPress, pre-V3 form on `/quote-request-2/`) |
| Staging quote form | http://prosetautoglass.local/quote-request-2/ | LocalWP only — V3.0 → V3.8b. Posts to staging clone. |
| n8n production WF1 | `/webhook/proset/lead` | Live, accepting old-form submissions |
| n8n staging clone | `/webhook/proset/lead-v3-staging` | Live, accepting V3.x test submissions |
| Boss Up OS | https://boss.prosetautoglass.com | Live (Next.js 16 PWA, Docker) |
| Dispatch app | https://dispatch.prosetautoglass.com | Live (Vercel) |
| Tech app | (Vercel) | Live |
| Safelite invoice builder | http://148.230.86.178:8080/safelite/form | Live (VPS-only, token-gated) |

## How to navigate

- New to the codebase? Start with [`AGENT_HANDOFF.md`](AGENT_HANDOFF.md).
- Need to know if production is launched? See [`LAUNCH_STATUS.md`](LAUNCH_STATUS.md).
- Looking for the quote form source? [`website/quote-form/runner/qf3_append.php`](website/quote-form/runner/qf3_append.php) is the single file that defines the entire V3.x form (CSS + HTML + JS + Elementor build hooks).
- Looking for what changed in V3.5 chip pricing? [`website/quote-form/readiness/PHASE_5_QUOTE_FORM_V35_CUTOVER_READINESS.md`](website/quote-form/readiness/).
- Need to apply a patch to staging n8n? [`automation/n8n/patch-scripts/`](automation/n8n/patch-scripts/) has the scripts; each is idempotent.

## How to start working

```bash
cp .env.example .env
# Fill in real values for: N8N_API_KEY, VPS_SSH_PASSWORD, etc.
# Run any patch/verify script:
cd automation/n8n/patch-scripts
node verify-chip-pricing-v35.js   # asserts staging clone chip math
```

## Production launch status

**Quote form V3.8b production launch is BLOCKED pending owner real-phone UAT.** Read `LAUNCH_STATUS.md` for the unblock checklist.

## Repository conventions

- Source-of-truth for the quote form is `runner/qf3_append.php`. The bundled file `proset-runner.php` is regenerated from it via `automation/n8n/patch-scripts/qf3-mirror-to-runner.js`.
- All n8n patch scripts back up the workflow JSON before any PUT and are idempotent.
- Test runs use synthetic phone `5555550100` only. See [`testing/known-test-numbers.md`](testing/known-test-numbers.md).
- Public-facing customer phone is **407-653-2775**. The string `4072526450` is a known prior bug and must never reach a customer.
