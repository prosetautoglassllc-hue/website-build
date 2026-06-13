# Sanford Auto Glass Page — Premium Rebuild Artifact

**Target URL (unchanged):** `https://prosetautoglass.com/sanford-auto-glass/` (WordPress page ID **2964**)
**Built:** 2026-06-13 · **CSS prefix-free standalone** · **Design:** black / white / gold, Poppins + Figtree

This package is a **premium rebuild of the Sanford location page**, designed from an owner-supplied
visual reference (industrial/oil layout used **only** for layout, spacing, hierarchy, card style, and
yellow/black/white direction — none of its industry, copy, or imagery was carried over).

> ⚠️ **MANUAL WORDPRESS DEPLOY.** Nothing in this folder auto-deploys. The live site is legacy
> WordPress + Elementor on SiteGround; the city-page runner code is **not in this repo** and the
> build environment (this sandbox) has no network access to the WordPress host or LocalWP. Final
> publish is an owner-side step — see `manual-wp-admin-import-steps.md`.

## What this is

`index.html` is a **complete, self-contained, responsive** rebuild of the page:
- Inline CSS + ~40 lines of vanilla JS (mobile menu, FAQ accordion, footer year) — no build step, no dependencies
- Google Fonts: **Poppins** (headings) + **Figtree** (body), per the brief
- All 12 sections from the brief, in order
- `LocalBusiness (AutoGlassShop)` + `Service` + `FAQPage` JSON-LD inline
- Every CTA wired: quote → `https://prosetautoglass.com/quote-request-2/`, phone → `tel:+14076532775`

Open `index.html` in any browser to review the full design instantly — no WordPress needed.

## Sections (matches the brief 1:1)

| # | Section | Notes |
|---|---------|-------|
| 1 | Top bar | Sanford mobile-service line + click-to-call `407-653-2775` + FDACS |
| 2 | Nav | Dark, sticky, Proset logo, links, gold "Get a Free Quote", phone, mobile hamburger |
| 3 | Hero | Dark overlay, eyebrow, broken H1 (gold accent), gold + outline CTAs, 3 trust points |
| 4 | Three service cards | Floating, overlap hero, gold top border + gold round icons |
| 5 | About split | Image + gold checklist card overlay; copy + "Request a Quote" |
| 6 | Trust / credibility row | 5 stat blocks (Mobile / Sanford-based / Insurance / Workmanship / ADAS) |
| 7 | Why Choose Us | "Our Core Values…" 4 numbered cards + dark stat band |
| 8 | Services grid | 8 services, short copy + per-card CTA |
| 9 | Sanford local SEO | Dark section, Sanford + nearby cities, I-4 scenario, area pills |
| 10 | Insurance / Cash | Two-column ("Using Insurance?" / "Paying Out of Pocket?") |
| 11 | FAQ | 7 schema-friendly Q&A, accordion, FAQPage JSON-LD |
| 12 | Final CTA | Dark + gold radial glow, "Need Auto Glass Service in Sanford?" |
| + | Footer | Black, brand, services, quick links, contact/service area, legal |
| + | Mobile sticky CTA | Call + Get-a-Free-Quote bar (≤760px) |

## Package contents

| File | Purpose |
|---|---|
| `index.html` | The rebuilt page (self-contained). Review source + Elementor port source. |
| `wordpress-meta.md` | SEO title/meta, the 5 required Elementor meta fields, schema notes. |
| `IMAGE_SLOTS.md` | Every image slot mapped to the recommended real Proset media file. **Read before deploy.** |
| `manual-wp-admin-import-steps.md` | Two deploy paths (HTML-widget paste, or full Elementor rebuild). |
| `verification-checklist.md` | Post-deploy checks: mobile, buttons, forms, console, schema, SEO. |
| `rollback.md` | How to restore the previous Sanford page (ID 2964). |
| `checksums.txt` | SHA-256 of every file for integrity verification. |

## Verified in-sandbox (headless Chromium, Playwright 1.56)

- ✅ No horizontal overflow at 360 / 390 / 414 / 768 / 1024 / 1280 px
- ✅ Mobile menu toggles; FAQ accordion opens/closes
- ✅ All 3 JSON-LD blocks parse as valid JSON
- ✅ Tag balance verified; no `lorem`/oil/industrial/`ProSet`/`4072526450` tokens
- ✅ 8 `tel:+14076532775` links, 15 `/quote-request-2/` quote links
- ⚠️ Console showed 6 `ERR_CERT_AUTHORITY_INVALID` — these are the **sandbox firewall's TLS
  interception** on Google Fonts + the `prosetautoglass.com` image URLs. On the live domain the
  images are same-origin and fonts load from Google normally; **0 real page-script errors.**

## Image note (important)

Because the sandbox cannot reach the WordPress media library (host returns HTTP 403 to this
environment), photo URLs in `index.html` are **best-effort references** to existing Proset media
filenames. They are layered **over premium CSS gradients** so the page looks intentional even if a
URL 404s. **Confirm/swap the exact media URLs against the live library during deploy** —
see `IMAGE_SLOTS.md`.
