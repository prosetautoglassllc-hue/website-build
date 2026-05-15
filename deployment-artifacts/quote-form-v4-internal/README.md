# Quote Form V4 — Production Internal-UAT Deployment Artifact

**⚠ MANUAL WORDPRESS IMPORT ONLY ⚠**

This package contains everything needed to create the **hidden production UAT page** at:

```
https://prosetautoglass.com/quote-request-v4-internal/
```

It does **NOT** automate any deployment. Every step here is an instruction for the owner (or an agent the owner controls) to execute manually in production WP-admin. No automated script in this folder will reach production WordPress.

## What this package is

A frozen snapshot of the V4 internal UAT page that has been:
- Built and verified on LocalWP at `http://prosetautoglass.local/quote-request-v4-internal/`
- Owner-UAT'd successfully (post-WF1 patch — preferred contact correctly renders as "Text", quote-send SMS works)
- Sanitized for production: host URLs replaced (`prosetautoglass.local` → `prosetautoglass.com`)
- Verified to contain no real customer data, no env values, no API keys, no cookies, no auth tokens

## Strict scope

| Action | Allowed? |
|---|---|
| Create new production page `/quote-request-v4-internal/` (hidden) | ✅ This is the entire purpose |
| Upload the 24 `assets/quote/cards/*.png` vehicle images to production media library | ✅ Required for the form to render |
| Drop `qf4-internal-uat-robots.php` into production `wp-content/mu-plugins/` | ✅ Required for `noindex,nofollow,noarchive,nosnippet` scoping |
| Edit `https://prosetautoglass.com/quote-request/` | ❌ **Hard NO.** Live page stays untouched in this gate. |
| Edit `/quote-request-2/` | ❌ Hard NO. |
| Add nav / footer / homepage / service-page links to the new internal page | ❌ Hard NO. The page must remain unlinked. |
| Submit the form | ❌ Hard NO during the deploy step. Owner UAT is a separate gate after the page renders correctly. |
| Edit any n8n workflow | ❌ Hard NO. n8n is frozen. |
| Touch Twilio / Gmail / Sheets / Stripe / ElevenLabs / Boss Up / QPH | ❌ Hard NO. |

## Package contents

| File | Purpose |
|---|---|
| `README.md` | This file |
| `elementor-data.json` | Raw `_elementor_data` value to paste into the new page's meta. ~100 KB. URLs are pre-rewritten to `prosetautoglass.com` |
| `wordpress-meta.md` | Exact values to set for page title, slug, status, template, and 4 Elementor meta fields |
| `qf4-internal-uat-robots.php` | mu-plugin source. Drop into `wp-content/mu-plugins/`. Scoped to slug `quote-request-v4-internal` only |
| `manual-wp-admin-import-steps.md` | Step-by-step wp-admin walkthrough (page creation → upload media → paste meta → install mu-plugin → verify) |
| `verification-checklist.md` | 15-item post-deploy verification (page loads, banner visible, robots correct, webhook correct, live form untouched, etc.) |
| `rollback.md` | How to delete the new page and remove the mu-plugin if anything goes wrong |
| `assets/quote/cards/*.png` | 24 vehicle images that the form references. Upload to production media library under `wp-content/uploads/quote/cards/` |
| `checksums.txt` | SHA-256 of every committed file in this folder, for integrity verification |

## Target production URL

```
https://prosetautoglass.com/quote-request-v4-internal/
```

This URL **does not exist yet** in production (still HTTP 404 as of this package's creation timestamp). Following the steps in `manual-wp-admin-import-steps.md` is what creates it.

## What must not happen

- The live `/quote-request/` page must remain **byte-identical** through this gate. The cutover that replaces `/quote-request/` is a **separate, later gate** (`I_APPROVE_V4_PROD_CUTOVER`), and uses a different artifact package (yet to be produced).
- `/quote-request-2/` 301 → `/quote-request/` redirect must remain intact.
- No nav / footer / homepage / service-page CTA must point to `/quote-request-v4-internal/`. The URL is meant to be known only to the owner and shared selectively.
- No form submission must be triggered during the deploy phase. The page exists to be viewed; UAT submission happens in the next gate after the page passes verification.

## How this artifact was generated

- Source: LocalWP WordPress site `prosetautoglass`, page ID **3167**, built by `task_build_quote_form_v4_internal_uat()` in `runner/qf4_append.php`
- Generated: 2026-05-14
- WF1 preferred-contact patch baseline: applied 2026-05-15T03:53:55Z to workflow `IwFRZViPyrhnkZtD` — the form depends on this patch to route `preferred_method=text` correctly
- Boss Up QPH at time of generation: green
- LocalWP form passing: all 6 Playwright scenarios in test-workflow mode (sanitized HTTP 200 responses)

## Webhook target

The form embedded in `elementor-data.json` POSTs to:

```
https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v4
```

This is the **live** webhook (n8n workflow `IwFRZViPyrhnkZtD`). The internal UAT page is *intentionally* live-targeted — that's what makes it a "real" UAT. The `noindex,nofollow,noarchive,nosnippet` robots scoping prevents customer/search traffic from finding the page.
