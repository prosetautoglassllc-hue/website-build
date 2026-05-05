# Proset Auto Glass — business overview

## Identity

**Proset Auto Glass** is a mobile auto-glass company based around **Sanford, Florida**, serving Central Florida.

- **Public phone:** **407-653-2775**
- **Website:** prosetautoglass.com
- **Owner contact email:** prosetautoglassllc@gmail.com
- **Licensed:** FDACS (Florida Department of Agriculture and Consumer Services)

## Services offered

- **Windshield replacement** (typical install ~1–2 hours without recalibration)
- **Side / door glass replacement**
- **Rear / back glass replacement**
- **Windshield chip repair** (structural repair, not cosmetic; see policy below)
- **ADAS recalibration coordination** — handled via third party at cost to Proset (~$150 historically). Around 40% of customers may require it. Company policy is liability-aware — recalibration is not casually waived.

## Service area

Operational service area is roughly **60 miles from Sanford, FL**. Major coverage cities:

- **Immediate (highest priority):** Sanford, Lake Mary, Heathrow, Longwood, Altamonte Springs, Orlando metro
- **Extended (within 60 mi):** Apopka, Oviedo, Winter Park, Maitland, Deltona, DeLand, Kissimmee, St. Cloud, Daytona Beach + Volusia East, Edgewater, Titusville, The Villages, Lake County (Mount Dora, Tavares, Eustis, Leesburg), northern Polk (Davenport, Haines City)

The form's ZIP map (52 ZIPs) implements this. Out-of-area is shown as a non-blocking warn — the customer can still submit and Proset confirms manually.

## Branding rules

- Always write the brand as **Proset Auto Glass** — capital P, rest lowercase in "Proset"
- Avoid overusing the owner's name as the face of the company in public copy. The owner wants the brand to feel professional, scalable, and not owner-dependent
- Customer-facing tone: **professional, friendly, fast, transparent, mobile-friendly, customer-first**. Never pushy. Plain language

## Customer positioning

Proset competes against larger national chains (Safelite, etc.) and emphasizes:

- **Mobile service** to home/work — Proset comes to the customer
- **Same-day service** when glass is available
- **Cleanup** after broken-glass work
- **Clear communication** through every step
- **Better customer experience** than large competitors
- **Smooth insurance handling** — Proset can help with paperwork; customer chooses their shop

## Florida insurance context

Many Florida comprehensive policyholders may have **$0 out-of-pocket windshield replacement** under the state's "no-deductible-windshield" rule. Customers have the right to choose their shop.

Messaging guidelines:

- Avoid legal overclaiming — don't promise what you can't deliver
- Confidently explain that Proset can help with paperwork
- Confidently note that customers can choose their shop (this is their legal right)

## Chip repair policy

Chip repair is a **structural** repair, not a cosmetic restoration. The damaged area usually remains visible to some degree — especially in certain light or at certain angles. Chips with legs or spread may stay more noticeable after repair.

Always set this expectation honestly with the customer. The form's helper note (V3.5) says exactly this.

### Pricing (background — not displayed in form UI)

- **First chip:** $79 + tax
- **Each additional chip at the same appointment:** +$15 + tax
- **Maximum supported chip-repair quote:** 3 chips
- A submission with `chip_count` missing or `not_sure` defaults to 1 chip = $79 (back-compat for old form leads)

The math runs in n8n WF1 `Build Contact Context` Code node. Do not display pricing inside the form UI unless explicitly approved.

## Long-term goal

Build Proset into a **highly trusted, automated, mobile auto-glass operation** with:

- Strong local SEO across the service area
- Efficient quoting (the V3.x form is a step toward this)
- Smooth insurance handling
- Better customer experience than larger chains
- Systems that scale beyond the owner doing everything manually

The target customer often faces rising costs from recalibrations and large-shop pricing — Proset wants to serve them better.

## Productivity / business goals (owner-stated)

The owner wants Proset systems to:

- Reduce manual work
- Improve speed-to-quote
- Make insurance easier for customers
- Support mobile-first customers (the website emphasizes mobile UX)
- Scale beyond one person
- Help underserved customers facing the rising-cost squeeze
