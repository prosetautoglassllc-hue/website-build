# Manual Deploy — Sanford Rebuild

The live site is WordPress + Elementor on SiteGround. This package was built and verified outside
that environment, so deploying is a manual owner-side step. There are two paths; **Path A is the
fastest way to ship the exact design**, Path B is the "native Elementor" route.

## Pre-flight

- [ ] You have admin access to `https://prosetautoglass.com/wp-admin/`
- [ ] Current Sanford page is HTTP 200: `curl -o /dev/null -w "%{http_code}\n" https://prosetautoglass.com/sanford-auto-glass/`
- [ ] Note the current page ID is **2964**, slug **`sanford-auto-glass`** (keep the slug)
- [ ] Read `IMAGE_SLOTS.md` and confirm the 2–3 image URLs resolve (or have replacements ready)
- [ ] Back up the current page: wp-admin → Pages → Sanford → copy its current Elementor data / export,
      OR note it can be restored from a SiteGround backup (`rollback.md`)

---

## Path A — Ship the design via an HTML block (fastest, exact)

Use this to publish the rebuilt design as-is. It renders identically to `index.html`.

1. **Verify integrity:** `sha256sum index.html` matches `checksums.txt`.
2. **Fix image URLs** in `index.html` per `IMAGE_SLOTS.md` (open the 2–3 URLs; replace any 404).
3. wp-admin → **Pages → All Pages → Sanford Auto Glass (ID 2964) → Edit**.
4. Set the **page template** to a full-width / canvas template (so the page chrome doesn't double up
   with the header/footer that are baked into `index.html`).
   - **Option A1 (cleanest):** Template = **Elementor Canvas**, then add a single **Elementor → HTML**
     widget and paste the **entire** contents of `index.html` into it. The page becomes the standalone
     document (it already contains its own header, footer, fonts, schema).
   - **Option A2 (no Elementor):** Switch the page to the **Gutenberg** editor, add a **Custom HTML**
     block, paste all of `index.html`. Set template to a blank/canvas/full-width template.
5. **Set SEO + featured image** from `wordpress-meta.md`.
6. **Publish / Update.**
7. Run `verification-checklist.md`.

> Note on header/footer: `index.html` ships a self-contained Proset header + footer that match the
> site's brand. If you prefer the **theme's** global header/footer instead, use Path B, or delete the
> `<header class="topbar">…</nav>` and `<footer class="footer">…</footer>` blocks from the pasted HTML
> and use a normal (non-canvas) template so the theme chrome wraps it.

---

## Path B — Native Elementor rebuild (highest fidelity to the design system)

Port `index.html` section-by-section into Elementor widgets so it's editable in the builder and uses
the theme's global header/footer. `index.html` is the **visual + copy source of truth** for this.

1. Edit page 2964 with Elementor.
2. Recreate the 12 sections (Hero → Final CTA) using the brief order, matching:
   - Colors `#0D0D0D / #FFFFFF / #F2C200 / #C8A000`, soft `#F5F4F0`
   - Fonts Poppins (headings) / Figtree (body)
   - Generous section padding (~90px desktop / ~56px mobile) — keep the breathing room
   - Gold round icons, gold top-border cards, soft shadows, gold number badges
3. Copy all body text **verbatim** from `index.html` (it's final, no placeholders).
4. Add the 3 JSON-LD blocks (from the bottom of `index.html`) via an HTML widget or AIOSEO custom
   schema. Keep the FAQ schema text in sync with the visible accordion.
5. Set all 5 Elementor meta fields (`wordpress-meta.md`) — **`_elementor_version` is mandatory.**
6. Set SEO + featured image. Publish. Run `verification-checklist.md`.

---

## What you must NOT do

- ❌ Change the slug away from `sanford-auto-glass` (hard rule #1)
- ❌ Break the global header, footer, quote form, phone links, or existing tracking (hard rule #5)
- ❌ Point any CTA anywhere other than `/quote-request-2/` for quotes
- ❌ Let `4072526450` appear anywhere — the only customer phone is **407-653-2775**
- ❌ Use the banned promo image (ID 609)
- ❌ Touch any other page, n8n, or the quote form

## Done when

`verification-checklist.md` is 100% green **and** `https://prosetautoglass.com/sanford-auto-glass/`
returns HTTP 200 on desktop + mobile with working CTAs and no console errors.
