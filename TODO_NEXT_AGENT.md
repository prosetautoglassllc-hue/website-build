# TODO — Next Agent

The queued next-best actions, in priority order. Read [`AGENT_HANDOFF.md`](AGENT_HANDOFF.md), [`LAUNCH_STATUS.md`](LAUNCH_STATUS.md), and [`DISPATCH_MOBILE_WORKFLOW.md`](DISPATCH_MOBILE_WORKFLOW.md) first.

> **For Dispatch / mobile-driven sessions:** see [`DISPATCH_MOBILE_WORKFLOW.md`](DISPATCH_MOBILE_WORKFLOW.md) for the workflow, [`DISPATCH_TASK_QUEUE.md`](DISPATCH_TASK_QUEUE.md) for the structured task queue, and [`MOBILE_STATUS_SUMMARY.md`](MOBILE_STATUS_SUMMARY.md) for a phone-friendly status snapshot.

> **Active workstream (2026-05-05):** WordPress V8 cutover. Inspection complete; plan delivered. Awaiting owner approvals via Dispatch. See `DISPATCH_TASK_QUEUE.md` Tasks 1–8.

---

## Active queue (WordPress V8 cutover)

The full task list is in `DISPATCH_TASK_QUEUE.md`. Quick view:

| # | Task | Status | Owner approval |
|---|---|---|---|
| 1 | P1 Preparation Package | Ready | Preparation-only approval |
| 2 | Homepage V8.6.4 Cutover | Pending | Per-page approval |
| 3 | 6 Service Pages Cutover | Pending | Per-page or per-group |
| 4 | 7 City Pages Publication | Pending | Per-page or per-group |
| 5 | DeLand + Deltona Build | Pending | Build then publish (separate) |
| 6 | Redirect Map Draft | Pending | Draft only; activation separate |
| 7 | Quote Form Real-Phone UAT | Owner-only | Owner performs |
| 8 | Final Cutover Package | Blocked | Final approval |

---

## Critical path (production launch — quote form V3.8b)

These must happen in order. Each one blocks the next.

1. **Owner real-phone UAT** — owner-only. See `LAUNCH_STATUS.md` § "Recommended final tests before cutover" for the 6-step checklist.
2. **Run cleanup** — `node testing/cleanup/cleanup-qf3-test-records.js --inventory` first, then `--archive` after owner approves the count.
3. **Cutover decision** — owner picks (a) staging-clone-permanent or (b) WF1-native. Recommended: (a).
4. **Execute cutover** — engineering action:
   - **(a) Staging-clone-permanent** — change the form action of `/quote-request-2/` from `https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead` to `.../webhook/proset/lead-v3-staging`. The form's submit JS lives in `runner/qf3_append.php`. Search for the `WEBHOOK_URL` constant or the `fetch(...)` call, change the URL, run the build, deploy to SiteGround.
   - **(b) WF1-native** — separate plan. Port `Schema Detect`, `Schema Router`, `Flatten v3 → WF1 contract`, and the V3.8 pass-through Respond pattern into live WF1. Backup live WF1 first; idempotent patch script; diff verification.
5. **Post-launch monitoring** — first 48 hours after cutover:
   - Watch the master leads spreadsheet for V3-shape rows
   - Watch n8n executions for the new webhook (`/proset/lead-v3-staging` if path a, or `/proset/lead` if path b)
   - Verify customer SMS/email contains the right phone number (`407-653-2775`)
   - Verify chip pricing math fires correctly for chip leads

---

## Soon-after-launch tasks

6. **Create the `Fleet Leads` tab** in spreadsheet `<SHEETS_DOC_ID>` (gid TBD). Match the columns the staging clone's `Fleet - Append to Sheet` node writes (see `automation/n8n/docs/workflow-architecture.md`).
7. **Migrate any old-form direct integrations** if any external systems POST to `/proset/lead` directly. Audit + redirect.
8. **Rotate the n8n API key** (token in `.env` is non-expiring; rotation hygiene every 6–12 months is good practice).

---

## Polish / nice-to-haves

9. **Refresh `uat-qf3-v32.js`** — a V3.2 UAT script that's been broken since V3.3 added new field requirements. Either delete it (V3.5+ regression scripts cover the same surface) or update it to V3.x.
10. **Header SVG iteration** — owner may want a different windshield silhouette style. The SVG path is in `runner/qf3_append.php` near line ~63 (search `qf3-brand-mark`).
11. **Test SMS/email content review** — pull a few sample customer emails / SMS texts after launch, verify wording is clear, friendly, and matches the messaging style described in `AGENT_HANDOFF.md` § 1 (Tone) and § 11 (Replacement / install messaging).

---

## Long-term roadmap (post-launch)

These are owner-strategic items the agent should NOT touch without owner direction. Listed here for context.

12. **Local SEO** — Google Business Profile optimization, city pages for the ~12 service-area cities (Sanford, Lake Mary, Orlando, Apopka, Daytona, Kissimmee, The Villages, DeLand, Deltona, Mt Dora, Tavares, Eustis, Leesburg). Some pre-V3 city pages exist in the proset-website-rebuild project; audit which are live.
13. **Insurance partnerships / lead-gen integrations** — owner may add direct integrations from claim portals; that's a separate project.
14. **Booking app polish** — the Square-backed booking app at `proset-vercel-apps/proset-booking/` has its own roadmap. Not part of this repo.
15. **Tech app + dispatch app feature work** — owner-driven; separate cycle.
16. **Safelite invoice automation** — system is stable but has its own roadmap (chip + replacement invoice generation, packet PDF improvements).

---

## Hygiene tasks (never urgent, always welcome)

- Add JSDoc / type annotations to the V3.x patch scripts so future agents grok them faster
- Convert the bash + node tooling to a single CLI entrypoint (e.g. `proset-tools verify chip-pricing` instead of `node verify-chip-pricing-v35.js`)
- Add a CI workflow (GitHub Actions) that runs the secret-scan step on every push (see `SECURITY_AND_SECRETS.md`)
- Set up an `apps/dispatch-app/`, `apps/tech-app/`, `apps/boss-up-os/` doc that points to where the actual sources live and how they connect to n8n (currently `apps/` is empty here — sources live in the owner's working dirs)

---

## Rules to keep front of mind

(Repeat from `AGENT_HANDOFF.md` § 8 because they are easy to forget under pressure):

- Never modify live WF1 without backup + idempotent patch + diff
- Never deploy V3.x to production without owner approval
- Never use owner phones in test runs — only `5555550100`
- Always include `test_mode: true` in test payloads
- Never let `4072526450` reach a customer
- `_elementor_version=3.21.0` on every Elementor build
- Never commit secrets
- Pace n8n staging E2E ≥25s between submits
