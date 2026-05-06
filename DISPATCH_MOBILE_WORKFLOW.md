# Dispatch Mobile Workflow — Proset Project Continuation

How the owner uses Claude Dispatch (from phone) to keep this project moving while desktop/local stays the actual execution environment.

> **One-line rule:** phone → direct + approve. Desktop → execute. Anything that touches live WordPress, redirects, the production quote-form webhook, credentials, or DNS is desktop-confirmation territory.

---

## 1. Current project state

- **Active workstream:** WordPress V8 page-update cutover. Inspection complete, plan delivered (`WP_INSPECTION_AND_UPDATE_PLAN.md` in `proset-website-rebuild/`).
- **Hosting decision:** Path A — stay on SiteGround for V8 launch; Hostinger migration deferred.
- **Quote form:** V3.8b ready; production cutover gated on owner real-phone UAT (separate from V8 page work).
- **Source-of-truth repo:** `proset-auto-glass-systems` (local at `C:\Users\benkn\projects\proset-auto-glass-systems\`, branch `main`, commit `b766f3f`, **not yet pushed to GitHub**).
- **0 V8 changes have been pushed to live SiteGround.** All work is staged on LocalWP.

---

## 2. How to continue from phone using Dispatch

### What Dispatch is

Dispatch is the persistent conversation in the **Cowork tab** of the Claude Desktop / mobile / web app. The owner messages a task from phone; Dispatch decides whether to handle it inline or spawn a **Code session on the desktop** (where this Proset project lives).

**Setup checklist (one-time):**

- [ ] Claude Desktop app installed on the desktop machine (where Claude Code already runs)
- [ ] Same Anthropic account on the phone Claude app and the desktop
- [ ] Pro or Max plan active (Dispatch is not on Free/Team)
- [ ] One desktop session of Claude Code launched in the Proset project directory so the desktop is reachable

Reference: Anthropic's Dispatch support article ([support.claude.com/en/articles/13947068](https://support.claude.com/en/articles/13947068)) and the Claude Code Desktop docs ([code.claude.com/docs/en/desktop.md](https://code.claude.com/docs/en/desktop.md)).

### What happens when the owner messages Dispatch from phone

1. Owner types: *"continue Proset WordPress task 2 — prepare homepage v8.6.4 review package"*
2. Dispatch on phone routes to Cowork; if the task is dev work (it is) → Dispatch spawns a Code session **on the desktop**
3. The Code session appears in Claude Desktop's Code tab with a **Dispatch badge**
4. Claude Code (running on desktop) executes the task: reads files, runs scripts, builds packages, writes reports
5. Owner gets push notification on phone when Claude needs approval or finishes
6. Owner reviews on phone (screenshots, summary, link to local URL)
7. Owner sends approval or correction from phone

### Permission expiration nuance

Dispatch-spawned Code sessions have permissions that **expire after 30 minutes**, then re-prompt. This is a safety feature. Plan tasks in <30 minute units OR be prepared to re-approve mid-task.

### Related features (for context — not required for this workflow)

- **Remote Control** ([code.claude.com/docs/en/remote-control.md](https://code.claude.com/docs/en/remote-control.md)) — live interaction with local Claude Code from phone/browser. More direct than Dispatch but requires more attention.
- **Claude Code on the web** at `claude.ai/code` — kick off a hosted task, then pull into local with `claude --teleport`. Useful if the desktop isn't on at the moment.

For this project, Dispatch is the primary tool. Remote Control is an alternative if the owner wants live-watch behavior.

---

## 3. What's safe to approve remotely from phone

These actions can be approved by Dispatch message from phone alone:

- ✅ **Read-only inspection tasks** — re-audit a page, scan files, run a verifier, check a status
- ✅ **Documentation updates** — adjust a readiness doc, refine a plan, write a TODO update
- ✅ **LocalWP staging edits** — build a page on LocalWP, modify a draft, run a smoke test (LocalWP only; nothing pushed to live)
- ✅ **Test runs against the staging webhook** — `/proset/lead-v3-staging` only, never `/proset/lead`
- ✅ **Repo organization** — commit local changes to `proset-auto-glass-systems`, write new docs, refactor sanitized scripts
- ✅ **Generating preview packages** — e.g. "build a side-by-side screenshot comparison of LocalWP vs live for service page X"
- ✅ **Drafting redirect maps** (drafting only — not activating)

---

## 4. What requires desktop / local confirmation

These actions need the owner at the desktop to confirm before execution:

- ⚠️ **Anything that triggers a `git push`** — no remote pushes from Dispatch on first push, even after auth is set up
- ⚠️ **WordPress edits to LocalWP that overwrite many pages at once** — owner verifies LocalWP backup taken first
- ⚠️ **Running Playwright UAT scripts that hit n8n** — paced E2E only, ≥25s between submits, owner watches for saturation signals
- ⚠️ **First-time installation of new tooling** (e.g. `gh` CLI, Playwright Chromium) — owner confirms install
- ⚠️ **SSH operations to the Hostinger VPS** — operator (not Dispatch) drives any session that touches the live VPS
- ⚠️ **Re-encoding files at the byte level** (mojibake-style fixes) — confirm before committing because a misencode can corrupt the file

---

## 5. What requires explicit owner approval (real-time, not Dispatch-asynchronous)

These are launch-critical and need explicit, line-by-line approval — no shortcut Dispatch approval covers them:

- 🔴 **Pushing any V8 page to live SiteGround** (overwriting any existing live page)
- 🔴 **Activating the redirect map** for the ~37 legacy city URLs
- 🔴 **Quote form V3.8b cutover** — swapping `/quote-request-2/` form action from `/proset/lead` to `/proset/lead-v3-staging`, OR migrating the V3 schema layer into live WF1
- 🔴 **Hostinger migration** of any kind — the project is currently committed to Path A (stay SiteGround). If owner wants to switch to Path B, that's a separate plan
- 🔴 **Credential rotation** — paused per the rotation plan in `[CREDENTIAL_ROTATION_PLAN]`
- 🔴 **Modifying live WF1 (`<live-wf1-id>`)** in n8n
- 🔴 **DNS changes at GoDaddy**
- 🔴 **Live SiteGround backups, restores, or theme/plugin changes**
- 🔴 **Pushing the secure repo to GitHub for the first time** — requires GH auth

---

## 6. How to structure Dispatch task messages

Use a consistent shape so the desktop Code session can act predictably.

### Template

```
Project: Proset auto glass systems
Workstream: WordPress V8 cutover  (or: Quote form V3.8b, Credential audit, etc.)
Task: <one-line goal>
Approval level: <preparation only | local edit | live push>
Files involved: <one or more paths>
Expected output: <e.g. one screenshot per viewport, one summary doc, a passing verifier>
Limit: <e.g. don't touch live, don't activate redirects, single-page only>
```

### Examples

**Preparation only:**
```
Project: Proset auto glass systems
Workstream: WordPress V8 cutover
Task: Prepare review package for /windshield-chip-crack-repair/ — generate 1280/768/375 screenshots of LocalWP version and live version, side-by-side diff, V8-token count.
Approval level: preparation only
Files involved: runner/proset-runner.php, www-mirror screenshots
Expected output: one report doc + 6 screenshots saved to cutover-screenshots/<date>/
Limit: do not push anything to live; do not edit live SiteGround.
```

**Single-page live push (highest care):**
```
Project: Proset auto glass systems
Workstream: WordPress V8 cutover
Task: Push the V8 /windshield-chip-crack-repair/ page to live SiteGround, overwriting the legacy version. Single page only.
Approval level: live push — single page
Pre-flight: confirm LocalWP page V8-token count ≥80, owner has reviewed staging URL, SiteGround backup completed in last 24h.
Files involved: live page ID lookup via wp-cli, page export, search-replace local→live domain, live import.
Expected output: HTTP 200 verification, V8-token count post-cutover, mobile screenshot, internal-link audit.
Limit: only this one URL. Do not touch other pages, do not activate redirects, do not modify quote form. Halt and report if any check fails.
```

**Stop / pause / correction commands — see § 8.**

---

## 7. How to attach screenshots / results for review

Desktop side stores all artifacts under predictable paths so the phone can browse them after the fact.

| Artifact type | Location |
|---|---|
| Cutover screenshots | `proset-website-rebuild/cutover-screenshots/<YYYY-MM-DD>/<slug>-{1280,768,375}.png` |
| Per-task readiness reports | `proset-website-rebuild/<TASK_ID>_REPORT.md` (e.g. `WP_CUTOVER_TASK2_HOMEPAGE_REPORT.md`) |
| LocalWP build outputs | `proset-website-rebuild/runner/build-logs/<YYYY-MM-DD>-<slug>.log` |
| Verifier results | `proset-website-rebuild/verify-logs/<YYYY-MM-DD>-<verifier>.log` |
| Backup files (pre-cutover) | `proset-website-rebuild/backups/<YYYY-MM-DD>-cutover/<slug>-pre.html` |

For phone review, the Code session should produce a summary in chat that includes:

- 1-line outcome (`PASS` / `BLOCKED` / `FAIL`)
- 3-bullet what-happened
- Filename of the report doc
- 1–3 hero screenshots inlined (Claude apps render images in chat)
- A **single approval phrase the owner can reply with** if everything looks good (see § 9)

If a task generates many screenshots, the Code session should produce a contact-sheet PNG (3-up grid of viewports) and inline that one image, with paths to the individual ones in the report doc.

---

## 8. How to keep GitHub updated

The secure source-of-truth repo is `proset-auto-glass-systems` (local at `C:\Users\benkn\projects\proset-auto-glass-systems\`).

### From Dispatch (safe)

- Commit local changes to the local repo with a descriptive message
- Add new docs / scripts as needed
- Always include `Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>` per repo convention

### Owner-only (NOT from Dispatch)

- First-time `git remote add origin ...` and `git push -u origin main`
- Pushing tags
- Pushing `backup/pre-launch-v3.8b` branch
- Adjusting GitHub repo settings (private toggle, secret scanning, push protection)

The first push commands are documented in `PHASE_5_QUOTE_FORM_V38_CUTOVER_READINESS.md` (under "Push to GitHub — what's left for you") and at the bottom of this doc in § 11. The owner runs those once interactively.

After the first push, Dispatch can ask the desktop to do follow-up commits + pushes, but each push to a remote should be confirmed in the same Dispatch turn ("OK to push?" → "yes, push").

---

## 9. Mobile approval phrases — copy-and-paste from phone

Use these literal phrasings so the desktop session has zero ambiguity:

### Preparation-only (safe)

> **"Approved to prepare this package only. Do not make live changes."**

### Single live page

> **"Approved to replace the live [PAGE NAME] page only. Do not update other pages or redirects."**

(Replace `[PAGE NAME]` with the exact slug, e.g. `windshield-chip-crack-repair`.)

### Multiple pages in a group, sequential with reviews

> **"Approved to push [PAGE 1, PAGE 2, PAGE 3] to live in sequence. Pause after each for my review before continuing."**

### Redirect activation

> **"Approved to activate only the redirects listed in [REDIRECT MAP VERSION]. Do not modify any other URL behavior."**

### Quote form cutover

> **"Approved to swap /quote-request-2/ form action from [OLD URL] to [NEW URL]. Single change only. Take a backup of the current form action first."**

### Stop / pause

> **"Stop all changes immediately. Do not continue until I review."**

> **"Pause execution and prepare a correction prompt. Do not change live pages."**

> **"Hold this approval. I want to discuss before continuing."**

### Reject + revert

> **"Revert the last change. Restore from backup."**

> **"Cancel this task. Do not save partial state."**

### Ambiguous-on-purpose phrases to AVOID (these are NOT approvals)

- "Looks good" — too vague; specify what is approved
- "Ok" — same
- "Go ahead" — what specifically?
- "Do it" — what?

The desktop side will treat any vague reply as an unsafe approval and ask for clarification. Better to over-specify.

---

## 10. Desktop execution rules (mirror of brief § 5)

These are the rules the desktop Code session enforces regardless of Dispatch input:

1. **Desktop / local environment is the execution source.** Phone Dispatch is for direction and approval, not for execution decisions.
2. **No live WordPress changes without explicit page-specific approval.** Approval covers exactly the slug named, no expansion.
3. **No redirect activation without redirect-map approval.** Drafting OK; activation requires a separate approval.
4. **No quote form production cutover without owner real-phone UAT approval.** See `LAUNCH_STATUS.md` for the full cutover gate.
5. **No Hostinger migration during this phase.** Path A locked for V8 launch.
6. **No credential rotation during this phase.** Per `[CREDENTIAL_ROTATION_PLAN]`, rotation is paused. Resume only on explicit per-credential approval.
7. **No secret values in any output.** Every reply uses labels (`<n8n-api-jwt>`, `<vps-ssh-pw>`, etc.). If the owner asks for a value to be displayed for verification, decline and redirect to the source.
8. **No customer data committed to GitHub.** No real phone numbers, emails, addresses, or VINs from real submissions in any tracked file. Use the synthetic test phone `5555550100` for everything.
9. **Every live change requires backup + rollback plan first.** SiteGround 1-click backup, page-specific HTML export, AIOSEO meta export — all before the `wp post update` runs.
10. **Idempotent + diff-checked.** Patch scripts must check current state and no-op if already applied. Each PUT to n8n or wp must verify the change after by re-fetching.
11. **Pace n8n staging E2E ≥25s between submits.** V3.4 + V3.8 saturation incidents both originated this way.
12. **Banned image ID 609 stays banned** — never reference.
13. **`_elementor_version=3.21.0` is required on every page build** or page renders blank white.
14. **Public phone is `407-653-2775`** — never `4072526450`.
15. **If unsure → ask, don't act.** Asking the owner from phone is cheap. Acting wrong on live is expensive.

---

## 11. Emergency stop / rollback

### Immediate stop (phone)

If the owner needs to stop a running Dispatch task immediately:

1. From the Claude phone app, tap the active Code session in the Cowork or Code tab
2. Tap **Stop** / **Cancel**
3. Send Dispatch message: **"Stop all changes immediately. Do not continue until I review."**

This terminates the active Bash/edit operation. Already-committed changes (git, n8n, wp) are NOT auto-rolled-back; rollback is a separate task.

### WordPress live rollback

For a live WordPress page that was pushed in error:

1. SSH into SiteGround OR use SiteGround web panel → Site Tools → File Manager
2. Restore page content from `proset-website-rebuild/backups/<date>-cutover/<slug>-pre.html`:
   ```bash
   # Via wp-cli on live (run from desktop with live SiteGround SSH access)
   wp post update <ID> --post_content=@backups/<date>-cutover/<slug>-pre.html --url=https://prosetautoglass.com
   ```
3. Restore AIOSEO settings from the matching meta export
4. Trigger SiteGround SuperCacher purge + AIOSEO sitemap regen
5. Verify: `curl -sI https://prosetautoglass.com/<slug>/` returns HTTP 200 and the rendered HTML matches the pre-cutover backup byte-for-byte

### n8n staging clone rollback

Each n8n patch script (V3.3 → V3.8b) saves a backup before the PUT. To roll back:

```bash
cd C:\Users\benkn\projects\autobolt
# Find the relevant backup
ls n8n-workflow-templates/staging-backup-pre-*.json
# Restore — there's no script for this yet; manual via curl PUT
node -e "
const fs=require('fs'); const axios=require('axios');
const wf=JSON.parse(fs.readFileSync('n8n-workflow-templates/staging-backup-pre-v38b-<TS>.json'));
delete wf.id; delete wf.active; delete wf.createdAt; delete wf.updatedAt; delete wf.versionId; delete wf.tags;
axios.put('https://n8n.srv1325345.hstgr.cloud/api/v1/workflows/<staging-clone-id>', wf, {
  headers: {'X-N8N-API-KEY': process.env.N8N_API_KEY}
}).then(r=>console.log(r.status))"
```

(Owner-confirmed only. Don't auto-rollback from Dispatch.)

### Live WF1 rollback

Live WF1 has been touched twice (V3.4 phone fix, V3.5 chip pricing). If a third change is ever needed and goes wrong:

1. Restore from `wf1-backup-pre-v34-*.json` or `wf1-backup-pre-v35-pricing-*.json` in `autobolt/n8n-workflow-templates/` (these files are excluded from git but exist locally)
2. Same PUT pattern as above
3. Verify by re-fetching and grep-checking the patched node

### Quote form cutover rollback

If `/quote-request-2/` form action is swapped to `/proset/lead-v3-staging` and customers report issues:

1. Owner edits `runner/qf3_append.php` line ~XXX (search `WEBHOOK_URL`)
2. Restore old URL `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead`
3. Run mirror script + Elementor build
4. Push to live (single page edit, fast)

The cutover decision is reversible at any time as long as both webhooks are still active in n8n.

---

## 12. "Do not do" rules

Belt-and-suspenders summary of what the desktop session refuses regardless of phone Dispatch input:

- ❌ Push to live SiteGround without per-page owner approval
- ❌ Activate redirects without explicit redirect-map approval
- ❌ Cut over the quote form without owner real-phone UAT confirmation
- ❌ Modify live WF1 in n8n
- ❌ Migrate to Hostinger
- ❌ Rotate any credential
- ❌ Echo any literal credential value (per the V3.8 lesson — never paste secrets even in "what was excluded" reports)
- ❌ Commit customer data to git
- ❌ Force-push, rewrite history, or delete branches without explicit approval
- ❌ Skip the backup step before any live edit
- ❌ Run automated UAT against `/proset/lead` (live) — only `/proset/lead-v3-staging`
- ❌ Use a real phone number in test payloads — only `5555550100`
- ❌ Install new global tooling without confirming
- ❌ Touch credentials referenced in `.env` or env vars in any way other than reading them
- ❌ Modify WordPress files outside the page-content scope (theme files, plugins, wp-config) without explicit approval

---

## 13. First-push GitHub commands (owner-only, run from desktop terminal)

When the owner is ready to push the secure repo to GitHub:

```bash
# 1. Create the private repo on GitHub web UI:
#    https://github.com/new
#    Name: proset-auto-glass-systems
#    Visibility: Private (REQUIRED)
#    Initialize: leave EMPTY (no README, no .gitignore, no license)

# 2. From the local repo (replace YOUR_USERNAME):
cd /c/Users/benkn/projects/proset-auto-glass-systems
git remote add origin git@github.com:YOUR_USERNAME/proset-auto-glass-systems.git
# OR HTTPS:
# git remote add origin https://github.com/YOUR_USERNAME/proset-auto-glass-systems.git

# 3. Push main + backup branch + tag:
git push -u origin main
git push origin backup/pre-launch-v3.8b
git push origin pre-launch-v3.8b-source-of-truth

# 4. On GitHub repo page → Settings → Code security and analysis:
#    - Enable Secret scanning
#    - Enable Push protection
```

After the first push, Dispatch-spawned sessions can do incremental commits + pushes, with each push confirmed in the same turn.

---

## 14. Future agent quick-start

A future agent (a fresh Dispatch session, a new operator, etc.) starts here:

1. Read this doc end-to-end
2. Read `AGENT_HANDOFF.md` for business context
3. Read `LAUNCH_STATUS.md` for current launch state
4. Read `WP_INSPECTION_AND_UPDATE_PLAN.md` (in `proset-website-rebuild/`) for the WordPress workstream plan
5. Read `DISPATCH_TASK_QUEUE.md` for the current task queue
6. Check `MOBILE_STATUS_SUMMARY.md` for the latest snapshot
7. Confirm with the owner which task to run before doing anything

Never assume a previous Dispatch session's permissions carry over — each session re-asks for app permissions every 30 minutes inside Dispatch-spawned Code sessions, and that's the right time to re-confirm scope.
