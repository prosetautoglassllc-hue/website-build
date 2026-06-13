# Post-Deploy Verification — Sanford Rebuild

Run every item against the **live** URL after publishing. Stop and check `rollback.md` if any fails.

## A. Loads & URL
- [ ] `https://prosetautoglass.com/sanford-auto-glass/` returns **HTTP 200** (slug unchanged)
- [ ] Page is **not** blank-white (if Elementor: `_elementor_version` is set — see `wordpress-meta.md`)
- [ ] No redirect loop / meta-refresh stub remains

## B. Responsive (mobile-first)
- [ ] iPhone-width (≈390px): no horizontal scroll, no overlapping text, cards stack cleanly
- [ ] Tablet (≈768px): service grids reflow to 2-up, nothing clipped
- [ ] Desktop (≥1200px): hero + 3 floating cards + all sections render with breathing room
- [ ] Mobile sticky bottom bar (Call / Get a Free Quote) appears ≤760px and doesn't cover content

## C. Buttons & links (hard rule #5)
- [ ] Every "Get a Free Quote" / "Request a Quote" / "Get a quote" → `/quote-request-2/` and the
      quote form loads and submits normally
- [ ] "Call Now" / header phone / sticky Call / footer phone → `tel:+14076532775` (dials 407-653-2775)
- [ ] Nav + footer service links resolve (windshield-replacement, windshield-repair,
      door-glass-replacement, back-glass-replacement, adas-windshield-recalibration, insurance-claims)
- [ ] Mobile hamburger opens/closes the menu; links inside work
- [ ] FAQ accordion opens/closes each item

## D. Images
- [ ] Hero background photo renders (or the gradient fallback looks intentional — no broken-image icon)
- [ ] About-section image renders (or clean gradient fallback)
- [ ] Below-the-fold images are lazy where applicable; no oversized image tanking load time
- [ ] **Banned image ID 609 is absent**

## E. Console & performance
- [ ] Browser console: **0 JavaScript errors** (font/image cert warnings from a dev proxy don't count
      on the live domain — verify there are none on production)
- [ ] No mixed-content (http on https) warnings
- [ ] Page speed not regressed vs. the old page (Lighthouse mobile ≥ prior score)

## F. SEO & schema
- [ ] Title + meta description present and Sanford-targeted (`wordpress-meta.md`)
- [ ] Rich Results Test passes for **LocalBusiness/AutoGlassShop**, **Service**, and **FAQPage**
      (https://search.google.com/test/rich-results)
- [ ] Existing local SEO value preserved or improved (no lost Sanford keyword coverage)
- [ ] `noindex` is **off** (this is a public marketing page — unlike the UAT artifacts)

## G. Forms / tracking / no collateral damage
- [ ] Quote form submission still posts to the existing flow and returns its normal success state
- [ ] Existing analytics/tracking still fires on this page (check GA/GTM/real-time)
- [ ] Other pages (home, services, quote form) unchanged — spot check 2–3

## H. Side-by-side with reference
- [ ] Hero structure (eyebrow → big broken H1 → gold CTA → trust row) matches the reference feel
- [ ] Three floating cards overlap the hero like the reference
- [ ] About split with gold checklist card over the image
- [ ] Numbered "core values" cards + gold accents present
- [ ] Overall: premium, breathable, black/white/gold — not cluttered or template-like
