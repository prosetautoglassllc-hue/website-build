# Phase 5 — Location / City Page Plan

**Date:** 2026-05-03  
**Goal:** Build premium city-specific auto glass pages for the 9 priority service-area cities, starting with Orlando.

---

## Phase 5 Scope

Build 9 city pages as local SEO landing pages. Each page should:
- Target location-level intent: "auto glass [city]", "[city] windshield replacement", etc.
- Link to all 6 service pages (service hub links)
- Mention all glass types offered in that city
- Include local signals (neighborhood references, landmarks, driving scenarios)
- Not duplicate service page content — location pages exist alongside service pages, not instead of them
- Be their own Elementor page using the same design system (black/gold/white)

---

## Build Priority Order

| # | City | Page | ID | Priority rationale |
|---|------|------|-----|-------------------|
| 1 | Orlando | `/orlando-auto-glass/` | 2965 | Largest market; most searches |
| 2 | Sanford | `/sanford-auto-glass/` | 2964 | Business home base |
| 3 | Apopka | `/apopka-auto-glass/` | 2966 | Strong suburban market |
| 4 | Lake Mary | `/lake-mary-auto-glass/` | 2967 | Affluent suburban, strong ADAS market |
| 5 | Altamonte Springs | `/altamonte-springs-auto-glass/` | 2968 | High-traffic corridor (I-4 area) |
| 6 | Longwood | `/longwood-auto-glass/` | 2969 | Adjacent to Sanford / Lake Mary |
| 7 | Winter Springs | `/winter-springs-auto-glass/` | 2970 | Growing area near Orlando |
| 8 | Deltona | `/deltona-auto-glass/` | 2971 | Volusia County — larger geographic reach |
| 9 | DeLand | `/deland-auto-glass/` | 2972 | Westernmost coverage area |

---

## Non-Cannibalization Strategy

**Service pages own service intent.** City pages own location intent.

| User searches for... | Best page to rank |
|---------------------|-------------------|
| "windshield replacement near me" | Service page + local SEO signals |
| "windshield replacement Orlando" | Orlando city page OR service page |
| "Orlando auto glass" | Orlando city page |
| "auto glass repair Sanford FL" | Sanford city page |
| "chip repair apopka" | Apopka city page |

City pages should:
- Mention all services Proset offers in that city (without duplicating the service pages)
- Link to service pages for detailed service information
- Include neighborhood or geo-specific context
- NOT try to outrank their own service pages for "mobile windshield replacement"

---

## City Page Anatomy (Standard Template)

Every city page should have the following sections:

### 1. Hero
- Dark bg, city-specific headline: "Auto Glass Service in [City], FL"
- Sub: 2–3 sentences about serving [city] with mobile service
- CTA: "Get a Quote" → `/quote-request-2/`
- Trust pills: "Mobile service", "Licensed & insured", "Central Florida"
- Local signal: reference to a landmark or neighborhood if authentic
- No rating badge on city pages (ratings are at the business level, not city level)
- Hero photo: ideally a photo taken in/near that city, or a generic Proset van shot if not available

### 2. Services section
- 4 or 5 service cards linking to service pages
- Brief "We handle [glass type] in [city]" language per card
- Not a full service description — just a hook + link

### 3. Coverage area note
- "We serve [City] and surrounding areas" + list of nearby cities/neighborhoods
- Map or text list of coverage zones if available

### 4. Why Proset in [City]
- 3-column feature block
- Licensed / mobile / fast response
- Brief, city-appropriate copy

### 5. Insurance note (brief)
- One paragraph referencing insurance claim help
- Link to `/insurance-claims/`

### 6. Areas / city links
- v81_areas() reused

### 7. FAQ (shorter — 5 questions city-specific)
- "Do you serve [neighborhood]?"
- "How fast can you get to [city area]?"
- "Do you work with insurance in [city]?"
- "What glass types do you replace in [city]?"
- "Is there a shop location in [city]?" → Honest answer: "We are mobile, no shop"

### 8. CTA
- Standard dark CTA section

### 9. Footer (v81_footer)

---

## CSS Prefix Convention

| City | CSS prefix |
|------|-----------|
| Orlando | `orl1-` |
| Sanford | `snf1-` |
| Apopka | `apk1-` |
| Lake Mary | `lkm1-` |
| Altamonte Springs | `alt1-` |
| Longwood | `lgw1-` |
| Winter Springs | `wsp1-` |
| Deltona | `dlt1-` |
| DeLand | `dld1-` |

---

## What NOT to do in city pages

- Do not try to rank for "windshield replacement" without the city modifier — that belongs to the service page
- Do not copy entire sections from service pages verbatim
- Do not make city-specific insurance promises (same FL accuracy rules apply)
- Do not claim a physical shop location in each city (Proset is mobile)
- Do not use the same hero image across multiple city pages
- Do not stuff city names into alt text, title attributes, or every sentence

---

## Phase 5 Success Criteria

Each built city page should pass:
1. V1.1 pattern compliance (same 10 rules as service pages)
2. City-specific meta description (city name in AIOSEO desc)
3. Unique hero image or differentiated hero
4. Links to all 6 service pages
5. Links to all other city pages (via v81_areas)
6. FAQ with city-specific questions
7. No same-day guarantee language
8. No pricing language
9. FAQPage schema inline
10. Service schema inline (ServiceType: Auto Glass)

---

## Phase 5 Pre-Build Requirements

Before building any city page:
1. Homepage slug fix must be confirmed (Fix 1 from PHASE_4_FINAL_FIX_LIST.md)
2. Owner review of Phase 4 service pages must be complete
3. `ORLANDO_AUTO_GLASS_PAGE_PLAN.md` must be reviewed and approved

---

## Future Phases (beyond Phase 5)

After city pages are complete:
- Phase 6: V2 builds for service pages with V2 flags (chip repair when high-res photos available, door glass when high-res photos available)
- Phase 7: Production promotion of all pages (coordinated with owner)
- Phase 8: Monitor rankings, collect new photos, continuous improvement
