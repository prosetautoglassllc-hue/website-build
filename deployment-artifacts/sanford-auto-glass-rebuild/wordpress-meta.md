# WordPress / Elementor Meta — Sanford Rebuild

Target page: **ID 2964**, slug **`sanford-auto-glass`** (keep the slug — hard rule #1).

## SEO (AIOSEO) — improve, don't lose existing local value

| Field | Value |
|---|---|
| **Title tag** | `Sanford Auto Glass | Mobile Windshield Replacement & Repair | Proset Auto Glass` |
| **Meta description** | `Proset Auto Glass provides mobile windshield replacement, chip & crack repair, door, back & quarter glass, and ADAS recalibration support in Sanford, FL and nearby Central Florida. Insurance and out-of-pocket jobs accepted. Get a free quote.` |
| **Canonical** | `https://prosetautoglass.com/sanford-auto-glass/` |
| **OG image** | featured image (van hero) — set `_aioseo_og_image_type = featured` |

> If the current page already has a stronger title/description, keep whichever has more proven local
> SEO value. Do **not** drop existing Sanford keyword coverage (hard rule #4). The copy in
> `index.html` already targets Sanford + Lake Mary, Longwood, Heathrow, Winter Springs, Deltona,
> DeBary, Orlando without keyword-stuffing.

## Critical Elementor meta (Custom Fields) — ALL FIVE REQUIRED

Per the project's standing rule (missing `_elementor_version` = blank white page —
`BLANK_PAGE_BUG`), set **all** of these if the page is (re)built as an Elementor page:

| Meta key | Meta value |
|---|---|
| `_wp_page_template` | `elementor_canvas` |
| `_elementor_edit_mode` | `builder` |
| `_elementor_template_type` | `wp-page` |
| `_elementor_version` | `3.21.0` (or production's Elementor version if newer) |
| `_elementor_data` | _(only if you convert `index.html` into Elementor widgets — see import steps Path B)_ |

Also recommended at build time (per the city-page V1.1 standard):
- Clear `_aioseo_schema` (this page ships its own inline JSON-LD)
- Clear stale `post_content` if migrating from a redirect stub
- Set the featured image (van hero, ID 2951)

## Schema (already inline in `index.html`)

Three JSON-LD blocks are embedded and validated:
1. `AutoGlassShop` (LocalBusiness) — name, phone, email, areaServed (8 cities), makesOffer (5 services)
2. `Service` — Mobile Auto Glass & Windshield Replacement, provider, areaServed Sanford
3. `FAQPage` — all 7 FAQ Q&A, matching the visible accordion text

If AIOSEO also injects LocalBusiness schema sitewide, confirm there's no conflicting duplicate; the
page-level `Service` + `FAQPage` are the important additions here.

## CTAs / links (do not break — hard rule #5)

- Quote buttons → `https://prosetautoglass.com/quote-request-2/` (existing quote flow)
- Phone/text → `tel:+14076532775` → displays **407-653-2775** (never `4072526450`)
- Service links point to existing canonical service pages (windshield-replacement, windshield-repair,
  door-glass-replacement, back-glass-replacement, adas-windshield-recalibration, insurance-claims).
  Confirm each slug matches production; adjust if a slug differs.
