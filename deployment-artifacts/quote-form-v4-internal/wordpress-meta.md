# WordPress / Elementor Page Meta — Required Values

Set these fields exactly when creating the production hidden page. All five Elementor fields are **critical** — missing any one of them historically caused the [BLANK_PAGE_BUG](https://github.com/) (per `proset-website-rebuild/BLANK_PAGE_BUG.md`): the page would load but render blank-white.

## Core page fields

| Field | Value |
|---|---|
| **Title** | `V4 Internal UAT — Proset Auto Glass` |
| **Slug (post name)** | `quote-request-v4-internal` |
| **Status** | `publish` |
| **Post type** | `page` |
| **Author** | _(owner's WP user — whoever creates it)_ |
| **Page template** | `Elementor Canvas` (filename: `elementor_canvas`) |
| **Featured image** | _(none)_ |
| **Discussion / comments** | _(disabled is fine; default also fine — the page has no comment surface)_ |

## Critical Elementor meta fields (Custom Fields)

Every one of these MUST be set on the page's `wp_postmeta` row. In wp-admin: **enable Custom Fields panel** via *Screen Options → Custom Fields → checkbox*, then add each row:

| Meta key | Meta value |
|---|---|
| `_wp_page_template` | `elementor_canvas` |
| `_elementor_edit_mode` | `builder` |
| `_elementor_template_type` | `wp-page` |
| `_elementor_version` | `3.21.0` |
| `_elementor_data` | _paste entire contents of `elementor-data.json` as a single-line string — see below_ |

### About `_elementor_data` and `_elementor_version`

- `_elementor_data` value is a JSON string (~100 KB). Paste exactly as the file contents. Do NOT pretty-print, do NOT reformat, do NOT alter the escaping.
- `_elementor_version=3.21.0` matches what LocalWP used. **If production Elementor is older than 3.21.0**, you have a choice:
  - (Recommended) **Upgrade Elementor on production to ≥3.21.0** before doing this import. Lower-risk than mismatching.
  - **Or** set `_elementor_version` to the production Elementor version. The form may render slightly differently due to Elementor's render-time migrations, but the form's own CSS/JS is version-independent.
- **Do NOT** set `_elementor_version` to a value less than `3.21.0` while keeping the LocalWP `_elementor_data`. The most common BLANK_PAGE_BUG cause was a stale `_elementor_version`.

### About `_elementor_css`

- Do NOT manually set `_elementor_css`. Elementor regenerates this cache on first page render.
- If a stale `_elementor_css` exists on a previously-existing page with the same slug (it shouldn't), delete it via wp-admin Custom Fields panel.

## AIOSEO / Robots fields — informational only

The AIOSEO post-meta keys below were set on the LocalWP source page but did **not reliably render** in AIOSEO 4.9.5.1. They are listed for completeness; the actual `noindex,nofollow,noarchive,nosnippet` enforcement on production comes from the `qf4-internal-uat-robots.php` mu-plugin (see `manual-wp-admin-import-steps.md` Step 4).

| Meta key | Value |
|---|---|
| `_aioseo_title` | `V4 Internal UAT \| Proset Auto Glass` |
| `_aioseo_description` | `Internal V4 UAT page. Owner real-phone testing only. Not for customer use.` |
| `_aioseo_robots_default` | `0` |
| `_aioseo_robots_noindex` | `1` |
| `_aioseo_robots_nofollow` | `1` |
| `_aioseo_robots_noarchive` | `1` |

Set these if convenient (they belt-and-suspender the mu-plugin); skip them if your AIOSEO admin UI is awkward. **The mu-plugin is the authoritative robots layer.** Without the mu-plugin, the AIOSEO meta alone is NOT enough — that's exactly the bug we resolved in the V4-E-Internal-UAT-RobotsFix gate.

## Where these values came from

All meta values above are the same ones used to build LocalWP page 3167 by `task_build_quote_form_v4_internal_uat()` in `proset-website-rebuild/runner/qf4_append.php`. Owner UAT on LocalWP (post-WF1 patch) confirmed these values produce a working V4 internal UAT page.
