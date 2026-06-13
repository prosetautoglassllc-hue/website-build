# Rollback — Sanford Rebuild

If the rebuilt page misbehaves on production, restore the prior Sanford page. The slug
`sanford-auto-glass` (page ID **2964**) should stay live throughout — you're reverting *content*,
not deleting the URL.

## Before you deploy (so rollback is possible)

Capture the current state of page 2964 first:
- **Elementor route:** Edit with Elementor → ☰ → **History → Revisions**, or use **Templates →
  Export** to save the current page as a JSON template you can re-import.
- **Custom Fields route:** copy the existing `_elementor_data` value (Screen Options → Custom Fields)
  into a text file before overwriting it.
- **Host route:** SiteGround → **Tools → WordPress → Staging / Backups** — take an on-demand backup
  immediately before the change.

## Fast rollback (Path A / HTML-block deploy)

1. wp-admin → Pages → Sanford Auto Glass (2964) → **Revisions** (right panel).
2. Restore the revision from just **before** this deploy. Update.
3. Confirm `https://prosetautoglass.com/sanford-auto-glass/` returns HTTP 200 and shows the old page.

## Elementor rollback (Path B / native rebuild)

1. Edit with Elementor → **History** tab → **Revisions** → select the pre-deploy revision → **Apply**.
2. Or **Templates → Saved Templates → Import** the JSON you exported pre-deploy, then replace the page
   content with it.
3. Update / Publish.

## Host-level rollback (last resort)

Restore the on-demand SiteGround backup taken in the pre-flight step. This reverts the whole site to
that point — only use it if the page-level revert isn't enough, and confirm nothing else regressed.

## Verify after rollback

- [ ] `sanford-auto-glass/` is HTTP 200 and renders the previous design
- [ ] Quote form + phone links work
- [ ] No console errors
- [ ] Other pages unaffected

## Do NOT during rollback

- ❌ Delete page 2964 or change its slug
- ❌ Touch n8n, the quote form page, or any other location page
