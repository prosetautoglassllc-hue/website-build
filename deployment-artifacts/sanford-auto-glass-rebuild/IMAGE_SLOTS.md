# Image Slots — Sanford Rebuild

The sandbox that generated this page **cannot reach the WordPress media library** (the host returns
HTTP 403 to the build environment), so exact upload paths could not be verified. Each image slot
below references a real Proset media filename documented in
`website/quote-form/readiness/PHASE_5_LOCATION_PAGE_READINESS.md`, layered **over a CSS gradient
fallback** so the section still looks premium if the URL doesn't resolve.

**Before / during deploy:** open each URL in a browser (or `curl -I`) and, if it 404s, replace it
with the correct Media Library URL (Media → click image → copy "File URL"). The gradient stays as a
deliberate fallback layer.

| Slot | Where | Current URL in `index.html` | Recommended real photo | Notes |
|------|-------|-----------------------------|------------------------|-------|
| Hero background | `.hero` (CSS `background`) | `…/uploads/2026/05/proset-van-hero-v3.jpg` | `proset-van-hero-v3.jpg` (ID 2951 — Sanford featured) | Sanford's existing featured image. Dark gradient overlay sits on top. |
| About image | `.about-media` (CSS `background`) | `…/uploads/2025/09/proset-auto-glass-technician.jpg` | `proset-auto-glass-technician.jpg` (ID 596) | Sanford local-trust photo from the prior build. |
| OG / schema image | `<meta og:image>` + LocalBusiness `image` | `…/uploads/2026/05/proset-van-hero-v3.jpg` | same as hero | Used for social share + schema. |

## Recommended additional real photos (optional, if porting to Elementor)

If the owner wants a multi-photo proof strip (as in the reference's split section), these documented
Proset photos are available in the library and are **not** the globally-banned promo image:

- `before-and-after-of-a-windshield-chip-repair-in-Sanford-FL-1.png` (ID 1450) — Sanford-specific chip proof
- `proset-tech-looking-at-broken-door-glass.jpg` — door glass
- `proset-technician-laying-bead-of-urethane-on-pinchweld-…-scaled.jpg` (ID 1031) — urethane install
- `Mobile-at-home-Adas-recalibration-…jpg` — ADAS recalibration
- `Proset-Auto-glass-Technicain-Cleaning-Front-windshield.jpg` (ID 734) — cleaning

## ⛔ Banned image

`2-proset-auto-glass-techs-next-to-vehicle-…front-windshield-on.png` (ID **609**, the "$50 off"
promo) is **globally banned**. It is **not** referenced anywhere in `index.html` — keep it that way.
