# Phase 5 Location Page Readiness

**Date:** 2026-05-03  
**Status:** Phase 5 in progress — Orlando V1.1 + Sanford V1.2 + Apopka V1 + Lake Mary V1 built

---

## Phase 5 Build Status

| # | City | Page | ID | CSS Prefix | Status |
|---|------|------|----|------------|--------|
| 1 | Orlando | `/orlando-auto-glass/` | 2965 | `orl11-` (V1.1) | **V1.1 Built — pending owner review** |
| 2 | Sanford | `/sanford-auto-glass/` | 2964 | `snf12-` (V1.2) | **V1.2 Built — image correction — pending owner review** |
| 3 | Apopka | `/apopka-auto-glass/` | 2966 | `apk1-` | **V1 Built — pending owner review** |
| 4 | Lake Mary | `/lake-mary-auto-glass/` | 2967 | `lkm1-` | **V1 Built — pending owner review** |
| 5 | Altamonte Springs | `/altamonte-springs-auto-glass/` | 2968 | `alt1-` | **V1 Built — pending owner review** |
| 6 | Longwood | `/longwood-auto-glass/` | 2969 | `lgw1-` | **V1 Built — pending owner review** |
| 7 | Winter Springs | `/winter-springs-auto-glass/` | 2970 | `wsp1-` | **V1 Built — pending owner review** |
| 8 | Deltona | `/deltona-auto-glass/` | 2971 | `dlt1-` | Stub — not yet built |
| 9 | DeLand | `/deland-auto-glass/` | 2972 | `dld1-` | Stub — not yet built |

---

## Orlando V1.1 Build Record

- **Page ID:** 2965
- **Slug:** `orlando-auto-glass`
- **Preview:** `http://prosetautoglass.local/orlando-auto-glass/`
- **Runner command:** `proset build-orlando-auto-glass-v1-1`
- **Build date:** 2026-05-03
- **JSON size:** 101,586 bytes (V1 was 80,375 bytes)
- **Sections:** 12
- **Links:** 23/23 clean ✓
- **Images:** 4/4 present ✓ (3-photo proof grid vs V1's 2-photo)
- **Schema:** LocalBusiness + Service (hero) + FAQPage (faq) = 3 blocks
- **Featured image:** ID 855 (`Proset-Auto-Glass-Technician-Setting-Front-Windshield-1-scaled.jpg`)
- **Hero image:** Same as featured (unique to this page — not used as hero elsewhere)
- **Service links:** All 6 canonical pages linked ✓
- **V1.1 upgrades:** Rotating hero terms, accordion FAQ (two-column), 3-photo proof, SVG icons, gold-accent cards
- **Self-check:** See `ORLANDO_AUTO_GLASS_SELF_CHECK.md`

---

## Sanford V1.2 Build Record

- **Page ID:** 2964
- **Slug:** `sanford-auto-glass`
- **Preview:** `http://prosetautoglass.local/sanford-auto-glass/`
- **Runner command:** `proset build-sanford-auto-glass-v1-2`
- **Build date:** 2026-05-03
- **JSON size:** 101,253 bytes
- **Sections:** 12
- **Links:** 23/23 clean ✓
- **Images:** 3/3 present ✓
- **Banned images:** ID 609 clear ✓
- **Schema:** LocalBusiness + Service (hero) + FAQPage (faq) = 3 blocks
- **Featured image:** ID 2951 (`proset-van-hero-v3.jpg`)
- **V1.2 corrections:** ID 609 ($50 off promo) globally banned + removed; van photo in local_trust (landscape left); technician photo removed from page; proof restructured to 2-photo (chip main + urethane)
- **Self-check:** See `SANFORD_AUTO_GLASS_SELF_CHECK.md`

---

## Orlando Page — Key Differentiators (V1.1)

- Location intent: "Orlando, FL" in H1, eyebrow pill, meta, hero sub, CTA heading
- Hero rotating terms: 6 service phrases, slow cross-fade, reduced-motion safe
- No deep service content — 6 cards with gold hover border, each links to full service page
- "When Orlando Drivers Call Us" — 6 SVG-icon scenario cards (dark section)
- Honest insurance section — styled info cards, right-to-choose framing, no overpromises
- ADAS callout box with glow accent, link to recalibration page
- 3-photo asymmetric proof grid (van + cleaning + install) with hover overlays + review stats
- FAQ: two-column accordion, trust card with 5.0/105 reviews, first item open by default
- 8 city-specific FAQs with FAQPage schema
- No rating badge above H1 (rating in trust pills and FAQ trust card only)
- Strong CTA: center radial glow, SVG check pills, diagonal stripe bg

---

## City Page Template — V1.1 Standard (apply to all remaining city pages)

These apply to every Phase 5 city page. V1.1 sets the new baseline:

1. CSS prefix unique per city (`snf1-`, `apk1-`, etc.)
2. Hero: city name in H1 as `<span>` colored gold, eyebrow pill with city name, rotating service terms (6 phrases, reduced-motion safe)
3. No dedicated rating badge above H1 — rating in trust pills and FAQ trust card only
4. Intro cards: `border-top: 3px solid #F2C200`, stronger shadow, `#374151` body text
5. Services: 6 cards with gold hover border + `::before` top accent line, canonical links
6. When [city] drivers call: SVG icons (not emoji), gold glow inset on hover
7. Insurance: styled info cards (gold left border, `border-radius: 0 8px 8px 0`) replacing plain bullet list
8. ADAS: dark inset card, glow accent, link to /adas-windshield-recalibration/
9. Proof: 3-photo asymmetric grid (main + 2 stacked right), hover scale + overlay, stats on main
10. v81_areas() reused — same county/city map
11. FAQ: two-column (left: sticky heading + trust card; right: JS accordion), first item open, FAQPage schema
12. CTA: dark bg, center radial glow, SVG check pills, city-specific heading
13. v81_footer() reused
14. AIOSEO desc includes city name, no pricing
15. OG + Twitter desc set at build time
16. Featured image + `_aioseo_og_image_type = featured`
17. `_aioseo_schema` cleared at build time
18. Elementor meta set unconditionally — **all four required** or page renders blank white:
    `_elementor_edit_mode=builder`, `_elementor_template_type=wp-page`, `_wp_page_template=elementor_canvas`, **`_elementor_version=3.21.0`**
    Missing `_elementor_version` is the blank page bug. See `BLANK_PAGE_BUG.md`.
19. post_content cleared (prevent meta-refresh redirect from stub)
20. No pricing, no same-day guarantee, no blanket OEM, no insurance overpromise
21. All 6 canonical service links present — dual-form strpos check (`/path/` and `\/path\/`)

---

## Image Assignment — City Pages

Each city page must use a unique hero image. The tech-setting-windshield image (ID 855) is used by Orlando. Remaining city pages should use different images.

| Image | Size | Used by |
|-------|------|---------|
| `Proset-Auto-Glass-Technician-Setting-Front-Windshield-1-scaled.jpg` | 177KB | Orlando V1 (hero + featured) |
| `proset-van-hero-v3.jpg` | 228KB | Homepage V8.6.4 (hero), Windshield V1 (hero), Orlando V1 (proof) |
| `proset-auto-glass-tech-next-to-front-windshield.jpg` | 138KB | Insurance V2 (hero); **Winter Springs V1 (framed inset hero + featured, ID 598, 2025/09/)** |
| `Mobile-at-home-Adas-recalibration-...jpg` | 97KB | ADAS V1 (hero) |
| `proset-tech-looking-at-broken-door-glass.jpg` | 96KB | Door Glass V1 (hero) |
| `Back-windshield-repair-and-replacement-...jpg` | landscape | Rear Glass V1 (hero) |
| `proset-auto-glass-technician.jpg` | 153KB | Sanford V1.1 (local trust section + featured, ID 596) — removed from hero in V1.1 |
| `2-proset-auto-glass-techs-next-to-vehicle-they-just-replaced-the-front-windshield-on.png` | 2MB | **GLOBALLY BANNED** — $50 off promotional photo (ID 609). Do not use on any page. |
| `proset-auto-glass-technician.jpg` | 153KB | Sanford V1.1 only (local trust section, ID 596) — not used in V1.2 |
| `before-and-after-of-a-windshield-chip-repair-in-Sanford-FL-1.png` | 1.8MB | Sanford V1.2 (proof main, ID 1450) — Sanford-specific chip repair proof |

| `proset-technician-laying-bead-of-urethane-on-pinchweld-...-scaled.jpg` | 754KB | Longwood V1 (hero bg + featured, ID 1031) |

Remaining city pages (Deltona, DeLand): need hero image decisions at build time. Use real Proset photos only. Avoid repeating hero images across city pages.

---

## Lake Mary V1 Build Record

- **Page ID:** 2967
- **Slug:** `lake-mary-auto-glass`
- **Preview:** `http://prosetautoglass.local/lake-mary-auto-glass/`
- **Runner command:** `proset build-lake-mary-auto-glass-v1`
- **Build date:** 2026-05-03
- **JSON size:** 94,622 bytes
- **Sections:** 12
- **Links:** 23/23 clean ✓
- **Images:** 4/4 present ✓
- **Banned images:** ID 609 clear ✓
- **Schema:** LocalBusiness + Service (hero) + FAQPage (faq) = 3 blocks
- **Featured image:** ID 2295 (`jeep-wrangler-windshield-replacement-after.jpg`)
- **Hero:** diagonal clip-path split — Jeep after-photo right with `clip-path:polygon(10% 0,100% 0,100% 100%,0 100%)` angled edge
- **Angle:** affluent professional, ADAS emphasis, Seminole County
- **WDC layout:** numbered 2-col items (01–06 with large gold faded number)
- **ADAS section:** expanded — 3 fact cards (when required, consequences, on-site availability)
- **BG sequence:** DARK→CREAM→WHITE→DARK→WHITE→CREAM→DARK→CREAM→DARK
- **Individuality markers:** `lkm1-hero-right`, `lkm1-intro-grid`, `lkm1-wdc-num`, `lkm1-faq-q-btn`, `lkm1-proof-grid`
- **Self-check:** See `LAKE_MARY_AUTO_GLASS_SELF_CHECK.md`

---

## Altamonte Springs V1 Build Record

- **Page ID:** 2968
- **Slug:** `altamonte-springs-auto-glass`
- **Preview:** `http://prosetautoglass.local/altamonte-springs-auto-glass/`
- **Runner command:** `proset build-altamonte-springs-auto-glass-v1`
- **Build date:** 2026-05-03
- **JSON size:** logged via plog (no stdout)
- **Sections:** 12
- **Links:** 23/23 clean ✓
- **Images:** 4/4 present ✓
- **Banned images:** ID 609 clear ✓
- **Schema:** LocalBusiness + Service (hero) + FAQPage (faq) = 3 blocks
- **Featured image:** ID 734 (`Proset-Auto-glass-Technicain-Cleaning-Front-windshield.jpg`)
- **Hero:** diagonal-gradient mask — full photo with 145deg dark-to-transparent gradient; photo revealed in bottom-right area, text upper-left on solid dark
- **Angle:** I-4 commuter corridor, mobile convenience, apartment-friendly, Seminole County
- **WDC layout:** 2-col icon-feature grid (circle icons with SVG, not numbered — distinct from Lake Mary)
- **BG sequence:** DARK→WHITE→CREAM→DARK→CREAM→WHITE→DARK→WHITE→DARK
- **Individuality markers:** `alt1-hero-mask`, `alt1-intro-grid`, `alt1-wdc-grid`, `alt1-faq-q-btn`, `alt1-proof-grid`
- **Self-check:** See `ALTAMONTE_AUTO_GLASS_SELF_CHECK.md`

---

## Longwood V1 Build Record

- **Page ID:** 2969
- **Slug:** `longwood-auto-glass`
- **Preview:** `http://prosetautoglass.local/longwood-auto-glass/`
- **Runner command:** `proset build-longwood-auto-glass-v1`
- **Build date:** 2026-05-03
- **JSON size:** 92,280 bytes
- **Sections:** 12
- **Links:** 23/23 clean ✓
- **Images:** 3/3 present ✓
- **Banned images:** ID 609 clear ✓
- **Schema:** LocalBusiness + Service (hero) + FAQPage (faq) = 3 blocks
- **Featured image:** ID 1031 (`proset-technician-laying-bead-of-urethane-on-pinchweld-of-customers-vehicle-in-Deltona-FL-scaled.jpg`)
- **Hero:** frosted card floating over full-bleed photo — card-over-photo layout, entirely new hero pattern
  - Photo: urethane installation (2025/09/), `background-position: center 55%`
  - Card: `rgba(13,13,13,.86)` backdrop-blur, gold left border accent (`border-left: 3px solid #F2C200`), `border-radius: 16px`
- **Angle:** quiet suburban residential, established homeowners, families, quick mobile turnaround
- **WDC layout:** 3×2 text-card grid — no icons, small gold badge numbers (01–06), clean cards with subtle border. Distinct from all prior WDC layouts.
- **ADAS section:** standard (not expanded — per brief: no heavy ADAS emphasis)
- **BG sequence:** DARK→CREAM→WHITE→DARK→WHITE→CREAM→DARK→WHITE→CREAM→DARK
- **Individuality markers:** `lgw1-hero-card`, `lgw1-intro-grid`, `lgw1-wdc-card`, `lgw1-faq-q-btn`, `lgw1-proof-grid`
- **Proof photos:** van main (2026/05/) + jeep-before sec1 (2025/11/) + urethane sec2 (2025/09/)

---

## Winter Springs V1 Build Record

- **Page ID:** 2970
- **Slug:** `winter-springs-auto-glass`
- **Preview:** `http://prosetautoglass.local/winter-springs-auto-glass/`
- **Runner command:** `proset build-winter-springs-auto-glass-v1`
- **Build date:** 2026-05-04
- **JSON size:** 98,492 bytes
- **Sections:** 12
- **Links:** 23/23 clean ✓
- **Images:** 2/2 present ✓
- **Banned images:** ID 609 clear ✓
- **Schema:** LocalBusiness + Service (hero) + FAQPage (faq) = 3 blocks
- **Featured image:** ID 598 (`proset-auto-glass-tech-next-to-front-windshield.jpg`, 2025/09/)
- **Hero:** dark panel left (55%) + rounded framed photo inset right (45%) with gold corner brackets
  - Photo: tech next to front windshield (ID 598, 2025/09/) — landscape, cropped portrait in frame
  - Gradient H1 city text (`-webkit-text-fill-color: transparent` + `background-clip: text`)
  - Trust stats strip below CTAs (stars + reviews + FDACS + area)
  - Floating badge (5.0★ / 105 reviews) on photo lower-left
  - Pattern #7 — distinct from all 6 prior city heroes
- **Angle:** SR-434 commuter corridor, established residential, families & professionals
- **Services section:** Bento grid layout — windshield card spans 2 rows (featured), 4 standard 1×1, insurance full-width row (col-span 3)
- **WDC layout:** Definition row list — bold heading left with gold right-border, explanation right. Editorial/newspaper style. Distinct from all prior WDC layouts.
- **City interlinks:** New section — 3×3 grid of all 9 Phase 5 city pages (Winter Springs highlighted as current page). Replaces v81_areas().
- **BG sequence:** DARK→CREAM→WHITE→DARK→WHITE→CREAM→DARK→WHITE→CREAM→DARK
- **Individuality markers:** `wsp1-h1-city`, `wsp1-hero-frame`, `wsp1-frame-corner`, `wsp1-bento-featured`, `wsp1-wdc-term`, `wsp1-cities-grid`, `wsp1-city-active`, `wsp1-faq-q-btn`
- **Proof photos:** van main (2026/05/) + chip repair sec1 (before-and-after, dynamic lookup) + cleaning sec2 (dynamic lookup)

---

## Next City Pages — Build Order

1. ~~**Sanford** — built ✓ (`proset build-sanford-auto-glass-v1`)~~
2. ~~**Apopka** — built ✓ (`proset build-apopka-auto-glass-v1`)~~
3. ~~**Lake Mary** — built ✓ (`proset build-lake-mary-auto-glass-v1`)~~
4. ~~**Altamonte Springs** — built ✓ (`proset build-altamonte-springs-auto-glass-v1`)~~
5. ~~**Longwood** — built ✓ (`proset build-longwood-auto-glass-v1`)~~
6. ~~**Winter Springs** — built ✓ (`proset build-winter-springs-auto-glass-v1`)~~
7. **Deltona** (ID 2971) — CSS prefix `dlt1-`
8. **DeLand** (ID 2972) — CSS prefix `dld1-`

---

## Pre-Build Requirements for Remaining Cities

- Orlando V1 approved by owner (or at least reviewed) before next city
- Confirm no image already used as hero on another city page
- Use the Orlando V1 orl1_* functions as template — swap city names, adjust local context
- Each city's CSS prefix must be unique and not conflict with any existing page CSS

## Quote Form V3 — Built 2026-05-04

The standard customer quote form (`/quote-request-2/`, page 213) was rebuilt during Phase 5. A separate fleet/dealership variant (`/fleet-quote/`, page 3056) was created.

- **Status:** Built in LocalWP, awaiting owner UAT before production deploy
- **Plan:** `docs/superpowers/plans/2026-05-04-quote-form-rebuild-plan.md`
- **Spec:** `docs/superpowers/specs/2026-05-04-quote-form-rebuild-design.md`
- **Build commands:** `proset build-quote-form-v3` + `proset build-fleet-quote-v1`
- **n8n endpoint:** `/proset/lead-v3-staging` (NOT live `/proset/lead` — production cutover in follow-up plan)
- **Quote Form Deploy Rule applies:** Owner approval on real phone required before production
