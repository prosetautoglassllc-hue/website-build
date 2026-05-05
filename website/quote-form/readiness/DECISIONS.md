# Architectural Decisions

## DEC-001 — Build approach: WordPress theme replacement (not platform migration)
**Date:** 2026-04-30  
**Decision:** Rebuild as a new WordPress theme/child theme deployed to the same SiteGround WordPress install. Do NOT migrate to a new platform (Next.js, Webflow, Squarespace, etc.).  
**Rationale:** SiteGround hosts the domain. Moving hosting adds DNS risk, SSL risk, and email risk. The existing WP install has Google index equity across 57 pages. A theme swap preserves all existing URLs, content, and plugin integrations without a platform migration.  
**Trade-off:** Less flexibility than a fully custom build, but zero migration risk and same-day rollback possible.

## DEC-002 — Page builder: Keep Elementor, zero add-on bloat
**Date:** 2026-04-30  
**Decision:** Keep Elementor + Hello Elementor theme as the build stack. Do NOT install Elementor add-on plugin packs (JetElements, Essential Addons, ElementsKit, etc.).  
**Rationale:** Owner confirmed. Elementor is the builder; design quality comes from craft, not plugins. Add-ons duplicate native Elementor widgets, add JS/CSS overhead, and create dependency chains that break on updates.  
**How to apply:** Before adding any plugin or add-on, document it in DEC-006 (plugin gate). Every widget and layout must first be attempted with native Elementor + Hello theme + custom CSS. Only escalate to a plugin if native cannot achieve the result after a real attempt.

## DEC-006 — Plugin gate: document before installing anything new
**Date:** 2026-04-30  
**Decision:** No new WordPress plugin or Elementor add-on is installed without first documenting: (1) what problem it solves, (2) what was tried with native tools, (3) why native fell short, (4) plugin size/perf impact.  
**Format:** Add an entry to this file under "Plugin Gate Log" before installing.  
**Rationale:** Current site likely has plugin bloat from iterative installs. Rebuild is an opportunity to start clean. Every plugin is a maintenance liability, an update conflict risk, and a performance cost.

## DEC-008 — Global design system: Navy + Gold + Inter (locked 2026-04-30)
**Date:** 2026-04-30  
**Decision:** The Proset global design system is locked as:
- **Primary CTA:** `#F2C200` Brand Gold (logo color) with `#0D0D0D` black text
- **CTA Hover:** `#C8A000` Gold Dark
- **Primary dark:** `#0E2340` Trust Navy
- **Body text:** `#1C1C1E`
- **Alt background:** `#F5F4F0` Off-White
- **Font:** Inter only (400 / 600 / 700 / 800)
- **Buttons:** 5px radius, 14/28px padding, gold bg, black text
- **Container:** 1200px max-width

**Rationale:** Logo brand-fit check confirmed: Proset logo is black circle + `#F2C200` gold + white. Orange (`#D96A2A`) was the initial proposal but has no presence in the logo, van decal, forms, or invoices. Gold as the CTA color creates visual continuity across all brand touchpoints. Navy replaces the logo's near-black for better web usability on large sections. Inter is the single font — one HTTP request, full hierarchy through weight variation.

**Implemented via:** `scripts/set-elementor-globals.php` — WP-CLI eval-file script that sets all values in the Elementor kit database record with backup.

### Plugin Gate Log

| Plugin | Problem it solves | Native alternative tried | Decision | Date |
|---|---|---|---|---|
| UpdraftPlus | Backup + migration | N/A — pre-existing, keep | KEEP (backup only, no frontend impact) | 2026-04-30 |
| All in One SEO | SEO titles, meta, sitemap, schema | N/A — pre-existing, best in class | KEEP | 2026-04-30 |
| Elementor | Page builder | N/A — core build tool | KEEP | 2026-04-30 |
| Hello Elementor theme | Elementor companion theme, minimal overhead | N/A — purpose-built for this | KEEP | 2026-04-30 |

_All other plugins on the live site: audit in Phase 2 — keep only what has a clear live function._

## DEC-007 — Design quality standard: no generic AI-pattern layouts
**Date:** 2026-04-30  
**Decision:** Every page section must pass a deliberate design review before being considered done. The standard is professional custom design — not default Elementor templates, not generic hero+cards+CTA patterns copied from every other contractor site.  
**What this means in practice:**
- Spacing and rhythm are intentional — not Elementor defaults
- Typography hierarchy is set globally in Elementor Site Settings, not overridden widget by widget
- Color usage is purposeful — no random accent colors, no gradient overuse
- Mobile layout is designed separately, not just Elementor's auto-collapse
- CTAs are placed based on conversion logic (where the user is in their decision), not just "put a button at the bottom"
- Section content earns its place — if removing a section wouldn't hurt conversions or SEO, remove it

**Build priority order (owner confirmed):**
1. Clean Elementor build (no hacks, no inline style overrides piling up)
2. Fast mobile performance (LCP < 2.5s, CLS < 0.1 on mobile)
3. Strong local SEO structure (schema, headings, internal links)
4. Better conversion flow (clear path from landing → quote)
5. Professional custom design (looks built, not generated)
6. Minimal plugin footprint (question every install)

## DEC-003 — Preserve all existing URL slugs
**Date:** 2026-04-30  
**Decision:** Every page in the current sitemap must keep its exact slug in the rebuild. No slug changes without a 301 redirect in place first.  
**Rationale:** 57 pages have existing Google index equity. Any slug change without a redirect causes 404s, index loss, and ranking drops.  
**How to apply:** Before rebuilding any page, confirm the slug in URL_INVENTORY.md. If a slug must change (e.g., canonical cleanup), write the 301 rule to ROLLBACK_PLAN.md before making the change.

## DEC-004 — Quote form is Phase 6 only, audit only
**Date:** 2026-04-30  
**Decision:** The existing quote form at `/quote-request-2/` will NOT be rebuilt. Phase 6 is an audit only — document the form's fields and backend integration, note any UX issues, and present recommendations. No changes to the form without explicit owner approval.  
**Rationale:** The form is connected to n8n workflows, Twilio SMS, ElevenLabs voice, and Google Sheets. Breaking it stops lead intake entirely. It currently works.

## DEC-005 — No production changes until Phase 5 sign-off
**Date:** 2026-04-30  
**Decision:** All build work happens locally (LocalWP or equivalent). Nothing touches the live WordPress install until the owner reviews and approves a staging preview.  
**Rationale:** The live site generates real leads. Any regression in the live site costs money.
