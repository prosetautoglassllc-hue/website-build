# Proset — Mobile Status (read on phone)

**Last updated:** 2026-05-05
**Phase:** WordPress V8 cutover — preparation
**Production launched?** **NO** — staging only

---

## TL;DR

V8 work is built. None of it is live yet. Owner approval gates every live push.

- ✅ V8.6.4 homepage built, on LocalWP
- ✅ 6 service pages built, on LocalWP
- ✅ 7 city pages built, on LocalWP (`*-auto-glass/` URLs)
- ✅ Quote form V3.8b built + telephony guard
- ⏳ DeLand + Deltona city pages — NOT built (stubs)
- ⏳ About / Contact / FAQ / Warranty / Service Areas — NOT yet rebuilt
- ⏳ Redirect map — NOT yet drafted

---

## Ready (awaiting owner approval)

| Item | Where to review |
|---|---|
| V8.6.4 homepage | http://prosetautoglass.local/homepage-v8-6-4-draft/ |
| Chip repair page | http://prosetautoglass.local/windshield-chip-crack-repair/ |
| Replacement page | http://prosetautoglass.local/windshield-replacement/ |
| ADAS page | http://prosetautoglass.local/adas-windshield-recalibration/ |
| Rear glass | http://prosetautoglass.local/rear-windshield-back-glass-replacement/ |
| Side / door | http://prosetautoglass.local/side-door-window-replacement/ |
| Insurance | http://prosetautoglass.local/insurance-claims/ |
| Sanford city | http://prosetautoglass.local/sanford-auto-glass/ |
| Orlando city | http://prosetautoglass.local/orlando-auto-glass/ |
| Apopka city | http://prosetautoglass.local/apopka-auto-glass/ |
| Lake Mary city | http://prosetautoglass.local/lake-mary-auto-glass/ |
| Altamonte Springs city | http://prosetautoglass.local/altamonte-springs-auto-glass/ |
| Longwood city | http://prosetautoglass.local/longwood-auto-glass/ |
| Winter Springs city | http://prosetautoglass.local/winter-springs-auto-glass/ |
| Quote form V3.8b | http://prosetautoglass.local/quote-request-2/ |

(LocalWP links require the desktop running with LocalWP active. Use the desktop browser, or the in-Dispatch screenshot command to view from phone.)

---

## Blocked

| Item | Blocker |
|---|---|
| Production cutover | Owner real-phone UAT (Task 7) |
| Hostinger migration | Owner decision — currently Path A (stay SiteGround) |
| Credential rotation | Owner instruction: paused |
| GitHub repo push | Owner first-time push (one-time, owner does it from desktop) |
| ~37 legacy city URL redirects | Redirect map not yet drafted (Task 6) |

---

## Needs my approval

In rough order of urgency:

1. **Task 1 — preparation package** for the 14 ready pages (no live impact). Approval: *"Approved to prepare this package only. Do not make live changes."*
2. **Path confirmation** — confirm we stay on SiteGround (Path A), not migrating to Hostinger now. Approval: *"Confirmed: Path A — stay SiteGround for V8 launch."*
3. **Task 6 redirect map** — draft only, no activation yet. Approval: *"Approved to draft the redirect map. Do not activate any redirects."*
4. **Tasks 2/3/4 live cutovers** — only after Task 1 review. Per-page or per-group approval phrases in `DISPATCH_TASK_QUEUE.md` § "Mobile approval phrases".

---

## Next agent action

If the owner messages Dispatch with an approval phrase, the next desktop action is:

1. If preparation-only task → run it autonomously, return a review package
2. If live-push task → confirm preconditions, take backup, execute, verify, report

If the owner hasn't messaged anything yet:

1. Stop and wait
2. Don't run anything autonomously without an approval phrase
3. Re-read `DISPATCH_MOBILE_WORKFLOW.md` § 12 (Do not do rules)

---

## Local / staging links (for desktop or Dispatch screenshot review)

- LocalWP root: http://prosetautoglass.local/
- LocalWP V8 homepage draft: http://prosetautoglass.local/homepage-v8-6-4-draft/
- LocalWP staging quote form: http://prosetautoglass.local/quote-request-2/
- Live customer site (read-only): https://prosetautoglass.com/
- Live current quote page (legacy): https://prosetautoglass.com/quote-request-2/
- n8n staging webhook (V3 path): `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging`
- n8n live webhook (legacy path): `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead`
- Boss Up OS: https://boss.prosetautoglass.com/

---

## Repo status

| | |
|---|---|
| Local path | `C:\Users\benkn\projects\proset-auto-glass-systems\` |
| Branch | `main` |
| HEAD commit | `b766f3f` (Initial secure Proset systems repository) |
| Tag | `pre-launch-v3.8b-source-of-truth` |
| Backup branch | `backup/pre-launch-v3.8b` |
| Remote | NOT SET — first push pending owner |
| Working tree | (will commit Dispatch docs next) |

GitHub push commands are in `DISPATCH_MOBILE_WORKFLOW.md` § 13. Owner runs them once from desktop terminal to set up the remote and push.

---

## Production launch status

**Quote form V3.8b production launch:** BLOCKED — pending owner real-phone UAT
**WordPress V8 cutover:** BLOCKED — pending owner per-page approval (Tasks 2/3/4)
**Hostinger migration:** DEFERRED — Path A locked
**Credential rotation:** PAUSED

Nothing has gone live. Nothing will go live without an explicit per-task approval phrase.

---

## How to resume from phone

Open Claude on phone → Cowork tab → message Dispatch:

> "Project: Proset auto glass systems. Current task: [task name]. Approval phrase: [paste phrase]."

Examples in `DISPATCH_MOBILE_WORKFLOW.md` § 6 + § 9.

If unsure: **"Read MOBILE_STATUS_SUMMARY.md and tell me what's next."** That triggers a desktop session to summarize current state without running anything.
