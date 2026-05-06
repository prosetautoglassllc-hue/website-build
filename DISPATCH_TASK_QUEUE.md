# Dispatch Task Queue — Proset WordPress V8 Cutover

The structured queue of reviewable jobs the owner approves from phone via Dispatch. Each task is a discrete unit with explicit approval gates.

> **Format:** every task has Status, Approval gate, Goal, Inputs, Files, Expected output, Autonomous-safe?, Owner-approval-required?, and Proof returned.
>
> **Reading order on phone:** Tasks 1–8 in order. Don't skip ahead. Each one must be ready before the next can start.

---

## Workstream: WordPress V8 cutover

### Task 1 — P1 Preparation Package

**Status:** Ready to execute (preparation-only)
**Approval gate:** Preparation only — no live changes
**Owner approval required before live changes:** Yes (separate per-page approvals — Tasks 2/3/4)

**Goal:** Prepare a single review package the owner can review on phone covering:
- The V8.6.4 homepage draft (LocalWP)
- The 6 Phase 4 service pages (LocalWP at canonical URLs)
- The 7 Phase 5 city pages (LocalWP at new `<city>-auto-glass/` URLs)

For each page: side-by-side LocalWP-vs-live screenshots at 1280px / 768px / 375px, V8-token count, AIOSEO meta diff, internal-link audit, ready-or-not verdict.

**Inputs needed:**
- LocalWP running at `http://prosetautoglass.local/` (owner confirms)
- Live SiteGround pages reachable for comparison fetch
- Playwright Chromium installed (already verified, used in V3.x UAT)
- AIOSEO settings exportable via wp-cli on both sides

**Files involved (read/produced):**
- Read: `runner/qf3_append.php`, `runner/proset-runner.php`, all `runner/*_append.php` Phase 4/5 builders
- Read: live + LocalWP rendered HTML
- Produced: `proset-website-rebuild/cutover-screenshots/<date>/` (~42 PNGs: 14 pages × 3 viewports)
- Produced: `proset-website-rebuild/WP_CUTOVER_TASK1_REVIEW_PACKAGE.md` (consolidated report)

**Expected output:**
- One report doc with 14 page sections, each with: V8-token count, screenshots inline (3 viewports), AIOSEO meta diff (current live vs proposed cutover), internal-link audit, "ready" or "needs polish" verdict
- Per-page verdict feeds into Tasks 2/3/4 approval

**Autonomous-safe?** Yes — read-only on live, screenshot-generation on staging
**Owner-approval-required?** No (preparation only)
**Proof returned:** `WP_CUTOVER_TASK1_REVIEW_PACKAGE.md` path + 1 hero contact-sheet PNG inlined in chat reply
**Approval phrase to use:** *"Approved to prepare this package only. Do not make live changes."*

---

### Task 2 — Homepage V8.6.4 Live Cutover

**Status:** Pending Task 1 + owner approval
**Approval gate:** Live push — single page (homepage)
**Owner approval required:** Yes — explicit per-page

**Goal:** Swap the V8.6.4 homepage draft (LocalWP page ID 2982) to be the live front page on prosetautoglass.com.

**Inputs needed:**
- Task 1 verdict for homepage = "ready"
- SiteGround backup completed within last 24 hours (owner confirms via SiteGround panel)
- AIOSEO meta exported for current live homepage (saved to `backups/<date>-cutover/`)
- Page export of current live `/` content (saved to `backups/<date>-cutover/home-pre.html`)

**Files involved:**
- LocalWP page ID 2982 → export Elementor JSON
- Live page ID for `/` (look up via wp-cli on live)
- `runner/proset-runner.php` (source-of-truth for homepage content)

**Expected output:**
- Live `/` returns HTTP 200 with V8-token count ≥80
- Live `/` mobile screenshot at 375px shows V8 hero
- AIOSEO meta on live updated to match Phase 4 conventions
- SiteGround SuperCacher purged
- AIOSEO sitemap regenerated

**Autonomous-safe?** No — modifies live SiteGround
**Owner-approval-required?** Yes — explicit
**Proof returned:**
- HTTP 200 verification of live `/`
- 3 viewport screenshots (1280/768/375) of live `/`
- V8-token count
- Internal-link audit of live `/`
- 1-line confirmation that nothing else was modified

**Approval phrase to use:** *"Approved to replace the live homepage only. Do not update other pages or redirects."*

**Rollback:** restore `/` post_content from `backups/<date>-cutover/home-pre.html` via wp-cli on live (see DISPATCH_MOBILE_WORKFLOW.md § 11).

---

### Task 3 — Six Core Service Pages Live Cutover

**Status:** Pending Task 1 + owner approval, sequenced after Task 2
**Approval gate:** Live push — multi-page sequential with per-page review
**Owner approval required:** Yes — explicit (one approval can cover all six in sequence, OR per-page if owner prefers)

**Goal:** Push the V8 versions of the 6 canonical service pages to live, overwriting legacy versions:

1. `/windshield-replacement/`
2. `/windshield-chip-crack-repair/`
3. `/adas-windshield-recalibration/`
4. `/rear-windshield-back-glass-replacement/`
5. `/side-door-window-replacement/`
6. `/insurance-claims/`

**Inputs needed:**
- Task 1 verdict per service page = "ready"
- SiteGround backup within last 24h
- AIOSEO meta exported for each current live page → `backups/<date>-cutover/`
- Per-page pre-cutover HTML export → `backups/<date>-cutover/<slug>-pre.html`

**Files involved:**
- `runner/proset-runner.php` + each `runner/<service>_append.php` builder
- Live page IDs for each of the 6 URLs

**Expected output (per page):**
- HTTP 200 + V8-token count ≥80
- Mobile + tablet + desktop screenshots
- AIOSEO meta updated (page title, meta description, canonical, schema)
- All internal links resolve (200, no 404s)
- Service schema validates via Google Rich Results test
- Pause for owner review before next page

**Autonomous-safe?** No — modifies live
**Owner-approval-required?** Yes
**Proof returned per page:** verification report inlined in chat (HTTP code, V8 tokens, screenshots, schema validation pass/fail)

**Approval phrase to use:**
- For all 6 in sequence: *"Approved to push [/windshield-replacement/, /windshield-chip-crack-repair/, /adas-windshield-recalibration/, /rear-windshield-back-glass-replacement/, /side-door-window-replacement/, /insurance-claims/] to live in sequence. Pause after each for my review before continuing."*
- For one at a time: *"Approved to replace the live /windshield-chip-crack-repair/ page only. Do not update other pages or redirects."*

**Rollback (per page):** restore from `backups/<date>-cutover/<slug>-pre.html`.

---

### Task 4 — Seven City Pages Live Publication

**Status:** Pending Task 1 + owner approval, can run in parallel with Task 3 OR after
**Approval gate:** Live publication — new URLs (no overwrite)
**Owner approval required:** Yes — explicit

**Goal:** Create 7 new V8 city pages on live SiteGround at new URLs. These are NEW pages (no live equivalent today), so no overwrite risk. The owner reviews each before the next is created.

City pages:

1. `/sanford-auto-glass/`
2. `/orlando-auto-glass/`
3. `/apopka-auto-glass/`
4. `/lake-mary-auto-glass/`
5. `/altamonte-springs-auto-glass/`
6. `/longwood-auto-glass/`
7. `/winter-springs-auto-glass/`

**Inputs needed:**
- Task 1 verdict per city page = "ready"
- SiteGround backup within last 24h
- New page slugs not already used (verified during Task 1)

**Files involved:**
- `runner/proset-runner.php` + each `runner/<city>_append.php` builder (7 files)

**Expected output (per page):**
- New live page at the new URL — HTTP 200
- V8-token count ≥80
- LocalBusiness + Service schema present + valid
- City-specific H1 (e.g. "Mobile auto glass in Sanford, FL")
- Internal links to all 6 service pages + 6 sibling city pages
- AIOSEO meta populated
- AIOSEO sitemap updated
- Pause for owner review before next page

**Autonomous-safe?** No — adds live pages
**Owner-approval-required?** Yes
**Proof returned per page:** HTTP 200, V8 tokens, schema validation, screenshots

**Approval phrase to use:** *"Approved to publish the 7 V8 city pages [Sanford, Orlando, Apopka, Lake Mary, Altamonte Springs, Longwood, Winter Springs]-auto-glass to live in sequence. Pause after each for my review."*

---

### Task 5 — DeLand + Deltona V8 Build + Review

**Status:** Pending — Phase 5 city pages #8 and #9 are stubs on LocalWP
**Approval gate:** Local build only (no live impact)
**Owner approval required:** Yes (for the build approach + content), then again for live publish

**Goal:** Build the DeLand and Deltona city pages on LocalWP using the same Phase 5 template that produced the 7 ready cities. Owner reviews on staging before live publication.

**Inputs needed:**
- Phase 5 template confirmed (use one of the 7 ready cities as template)
- Owner-supplied city-specific content if any (landmarks, neighborhood notes, etc.). If none provided, use generic Phase 5 template with city + ZIP coverage from `docs/service-area/zip-coverage.md`.

**Files involved:**
- Create: `runner/deland_auto_glass_append.php`
- Create: `runner/deltona_auto_glass_append.php`
- Modify: `runner/proset-runner.php` to register the new builders

**Expected output:**
- LocalWP `/deland-auto-glass/` and `/deltona-auto-glass/` render with V8-token count ≥80
- Mobile/tablet/desktop screenshots saved
- Side-by-side comparison vs the 7 reference Phase 5 pages
- Reference review package in `WP_CUTOVER_TASK5_DELAND_DELTONA_REVIEW.md`

**Autonomous-safe?** Yes (LocalWP only, no live changes)
**Owner-approval-required?** Yes — for the content + design before generating
**Proof returned:** Review package doc + 6 screenshots inlined in chat

**Approval phrase to use (for build):** *"Approved to build /deland-auto-glass/ and /deltona-auto-glass/ on LocalWP using the Phase 5 template. Do not publish to live."*

**Approval phrase to use (for later live publish):** *"Approved to publish /deland-auto-glass/ and /deltona-auto-glass/ to live. Sequential, with my review between each."*

---

### Task 6 — Redirect Map Draft (for ~37 legacy city URLs)

**Status:** Pending — must be drafted before activation
**Approval gate:** Drafting only — no activation
**Owner approval required for activation:** Yes — explicit

**Goal:** Draft a complete redirect map for the ~37 legacy city long-URL pages, mapping each to its closest new V8 city or service page. Owner reviews before any redirects are activated.

**Inputs needed:**
- Full live page list (from Phase 1 enumeration in `WP_INSPECTION_AND_UPDATE_PLAN.md`)
- Owner GSC/Analytics input on which legacy URLs have ranking signal worth preserving (optional but recommended)

**Files involved:**
- Read: live sitemap, each legacy URL's content snippet for context
- Produced: `proset-website-rebuild/REDIRECT_MAP_V1.md` — table of `<legacy URL>` → `<destination URL>` → `<reason>`
- Produced: companion `.htaccess` snippet OR Redirection plugin import CSV

**Expected output:**
- Full redirect map with rationale per row
- Any legacy URL flagged by owner as "preserve" gets a rebuild plan instead of a redirect
- HTTP 301 / 302 / 410 decision per URL (default 301)

**Autonomous-safe?** Yes (drafting only)
**Owner-approval-required for activation?** Yes — separate task
**Proof returned:** `REDIRECT_MAP_V1.md` + summary table inlined in chat

**Approval phrase to use (for draft):** *"Approved to draft the redirect map. Do not activate any redirects."*

**Approval phrase to use (for activation, separate later):** *"Approved to activate only the redirects listed in REDIRECT_MAP_V1. Do not modify any other URL behavior."*

---

### Task 7 — Quote Form V3.8b Real-Phone UAT

**Status:** Separate workstream — owner-only manual task
**Approval gate:** N/A — owner performs the UAT manually
**Owner approval required:** N/A (owner does the UAT)

**Goal:** Owner performs the real-phone UAT that unblocks production cutover of the V3.8b quote form. Per `LAUNCH_STATUS.md`:

1. Walk the staging URL `http://prosetautoglass.local/quote-request-2/` end-to-end across the 5 flows
2. Submit one chip-repair quote from a real phone — confirm SMS arrives with `407-653-2775` + correct chip price
3. Submit one insurance quote with inline VIN decode — confirm Insurance Approval Email reaches CSR with VIN/carrier/deductible/policyholder_name
4. Approve test-record cleanup script run
5. Pick cutover path: (a) staging-clone-permanent (recommended) or (b) WF1-native

**Inputs needed:** Owner's real phone number (NOT in payload — owner uses their actual mobile by submitting from the form)

**Files involved (already prepared):**
- `runner/qf3_append.php` (V3.8b)
- Staging clone n8n workflow (V3.8b deployed)
- Live WF1 (V3.4 phone fix + V3.5 chip pricing already deployed)

**Expected output:**
- Owner's pass/fail report on each of the 5 flows + 2 real-phone tests
- Owner's cutover-path decision (a) or (b)
- Owner's go/no-go for production launch of V3.8b

**Autonomous-safe?** N/A (owner performs)
**Owner-approval-required?** N/A
**Proof returned:** Owner's reply messages with pass/fail per flow

**Approval phrase to use:** N/A — owner runs the UAT and reports back. Once owner confirms "all 5 flows + 2 real-phone tests passed and I want path (a) cutover", that triggers Task 8.

---

### Task 8 — Final Cutover Package (V8 + Quote Form)

**Status:** BLOCKED until all of:
- Tasks 2/3/4 complete (V8 page cutover)
- Task 6 redirect activation complete
- Task 7 quote form real-phone UAT passed
- Owner explicit approval of final cutover

**Approval gate:** Final production launch
**Owner approval required:** Yes — explicit

**Goal:** Final production launch consolidation. Verify all cutover elements landed correctly:

1. V8.6.4 homepage live ✓
2. 6 Phase 4 service pages live ✓
3. 7 Phase 5 city pages live ✓
4. DeLand + Deltona live (if Task 5 was completed) ✓
5. Redirect map activated for ~37 legacy URLs ✓
6. Quote form V3.8b cutover path (a or b) executed ✓
7. AIOSEO sitemap regenerated, submitted to GSC + Bing
8. SiteGround SuperCacher purged
9. Old test pages deleted (`/quote-form-test/`)
10. Final smoke test of every cutover URL

**Inputs needed:**
- All prior tasks complete with owner sign-off
- 24-hour quiet window (low traffic) for final cutover

**Files involved:**
- All V8 pages already deployed
- Sitemap regen via AIOSEO
- GSC + Bing submission scripts (could be added to `automation/seo/` later)

**Expected output:**
- Final cutover verification report
- All live URLs in V8 theme verified
- All redirects verified (HTTP 301 + correct destination, single hop)
- All live SMS/email tests passing on real customer paths (no test_mode)
- Sitemap submitted to GSC + Bing

**Autonomous-safe?** Mostly — but final approval gates each major step
**Owner-approval-required?** Yes — final go
**Proof returned:** Complete production cutover report doc + per-URL verification matrix

**Approval phrase to use:** *"Approved final cutover. Run the consolidation verification, regenerate sitemap, submit to GSC and Bing. Pause and report after sitemap submission."*

---

## Future workstreams (not in P1 queue, listed for context)

### Task 9 — P2 New V8 Builds
Build About / Contact / FAQ / Lifetime Warranty / Service Areas hub / Auto Glass Services hub in V8 theme. Each gets its own task entry when ready.

### Task 10 — P3 SEO expansion
City pages for Daytona, Kissimmee, The Villages, Mt Dora, Tavares, Eustis, Leesburg, etc. Blog content series.

### Task 11 — Hostinger migration (DEFERRED)
Path B in `WP_INSPECTION_AND_UPDATE_PLAN.md` § 8. Not part of current launch scope.

### Task 12 — Credential rotation
Per the rotation plan delivered earlier in this project. Currently paused per owner's instruction.

---

## Task-state legend

| Status | Meaning |
|---|---|
| Ready to execute | Can run now with approval |
| Pending | Waiting on a prior task or input |
| In progress | Code session running on desktop |
| Awaiting owner review | Output ready; owner reviews on phone |
| Approved | Owner approved; safe to proceed to next |
| Rejected | Owner rejected; correction prompt needed |
| Blocked | Cannot proceed without resolving a dependency |
| Done | Complete + verified + documented |
| Deferred | Out of current scope |

---

## How tasks flow through Dispatch

```
Phone (Dispatch)                        Desktop (Code session)
    │                                            │
    ├─ "Run Task N — preparation only" ─────────▶│
    │                                            │ Spawns Code session
    │                                            │ Reads files, runs scripts,
    │                                            │ generates artifacts
    │ ◀───── Summary + screenshots + report ─────┤
    │                                            │
    ├─ "Approved to push X to live" ────────────▶│
    │                                            │ Verifies preconditions,
    │                                            │ takes backup, executes,
    │                                            │ verifies post-conditions
    │ ◀───── HTTP 200, screenshots, audit ───────┤
    │                                            │
    ├─ Reviews on phone, approves next ─────────▶│
    │                                            │ Continues queue
```

Each turn includes the approval phrase the owner used (for audit trail). The desktop side echoes the phrase back at the start of each task: *"Confirming: 'Approved to push /windshield-chip-crack-repair/ to live only.' Beginning execution."*
