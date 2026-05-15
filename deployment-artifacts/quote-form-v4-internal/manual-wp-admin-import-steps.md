# Manual wp-admin Import — Step-by-Step

This is the only authoritative procedure for creating the production internal UAT page. Time budget: ~20 minutes if everything goes smoothly. If anything looks off mid-procedure, stop and check `verification-checklist.md` / `rollback.md` before continuing.

## Pre-flight

Before starting, confirm:

- [ ] You have admin access to `https://prosetautoglass.com/wp-admin/`
- [ ] You have FTP / file-manager access to the WP host (needed only for Step 4 — mu-plugin upload). If your host uses a control panel like cPanel / Hostinger File Manager / WP Engine SSH, that works.
- [ ] You have access to the integrity checksum file (`checksums.txt`) and can run `sha256sum` (or `Get-FileHash -Algorithm SHA256` on PowerShell) to verify file integrity before pasting.
- [ ] Boss Up Quote Pipeline Health is green right now: `curl https://boss.prosetautoglass.com/api/agents/live/quote-pipeline-health` → `state: green`. If yellow with "No executions in last 24h" that's also fine. **If red, stop and report.**
- [ ] Live `/quote-request/` is currently HTTP 200: `curl -o /dev/null -w "%{http_code}\n" https://prosetautoglass.com/quote-request/` → `200`

If any pre-flight check fails, stop and report. Do not proceed.

---

## Step 1 — Upload the 24 vehicle images to the production media library

The form references images at:

```
https://prosetautoglass.com/wp-content/uploads/quote/cards/<filename>.png
```

There are 24 filenames in `assets/quote/cards/` of this package. They must be reachable at that exact path on production.

### Option 1A — Upload via wp-admin Media Library (easiest, slowest)

1. Log into wp-admin
2. Sidebar → **Media → Add New**
3. **Critical:** WordPress's default upload location is `wp-content/uploads/YYYY/MM/`, **not** the path the form expects. You need one of:
   - **Filebird / Folders plugin** (if installed) → create folder `quote/cards/` → drag the 24 files in → set "save in folder" location
   - **Use a "Custom Upload Path" plugin** to temporarily redirect uploads to `wp-content/uploads/quote/cards/`
   - **Skip wp-admin and use Option 1B** (recommended)

### Option 1B — Upload via FTP / file manager (recommended)

1. Open your hosting file manager (cPanel / Hostinger / Plesk / FTP client)
2. Navigate to: `wp-content/uploads/`
3. Create directory: `quote/cards/` (parent `quote/` first if it doesn't exist)
4. Upload all 24 files from this package's `assets/quote/cards/` folder to that directory
5. Make sure file permissions match other uploads (typically `644` for files, `755` for directories — check what `wp-content/uploads/2026/` looks like and match)

### Step 1 verification

After upload, every URL must resolve to an image:

```
curl -o /dev/null -w "%{http_code}\n" https://prosetautoglass.com/wp-content/uploads/quote/cards/sedan-thumb.png
# Expected: 200
```

Repeat for at least 2-3 sample files. **If any returns 404, the form will render broken cards.** Stop and fix before continuing.

---

## Step 2 — Create the WordPress page

1. wp-admin → **Pages → Add New**
2. Set **Title:** `V4 Internal UAT — Proset Auto Glass`
3. Set **Permalink slug:** `quote-request-v4-internal` (click Edit next to the URL, type exactly that, save)
4. Document panel on the right:
   - **Template:** `Elementor Canvas`
   - **Status:** keep as Draft for now; we'll publish in Step 3 after meta is set
5. **Do NOT click "Edit with Elementor"** yet. We're pasting Elementor data directly via Custom Fields, not via the Elementor editor.
6. **Do NOT add this page to any menu.** Skip the "Menu" panel entirely if it's visible.
7. Save as Draft. Note the **post ID** that appears in the URL (something like `post=NNNN`).

---

## Step 3 — Set the critical Elementor meta fields

In the page editor:

1. Open **Screen Options** (top-right)
2. Check the **Custom Fields** checkbox to enable the Custom Fields panel
3. Scroll down to the Custom Fields panel
4. For each row in [`wordpress-meta.md`](./wordpress-meta.md)'s "Critical Elementor meta fields" table, click **Add Custom Field**, paste the meta key and meta value:

```
_wp_page_template       =  elementor_canvas
_elementor_edit_mode    =  builder
_elementor_template_type=  wp-page
_elementor_version      =  3.21.0
```

5. **`_elementor_data` deserves special attention.** Open `elementor-data.json` from this package in a plain text editor (Notepad, VS Code, BBEdit — NOT Word, not anything that "smart quotes" your text). Select all (~100 KB), copy. Then:
   - In wp-admin Custom Fields → Add Custom Field → Name: `_elementor_data`
   - Value: paste the entire JSON string. **Do not press Enter inside the value.** The value is one long line in the source file; paste it as one long line.
6. Click **Update**

Optionally, also add the 6 AIOSEO fields from `wordpress-meta.md` (these are belt-and-suspenders; the mu-plugin in Step 4 is the actual enforcement).

**Now change Status from Draft to Publish** and click Update again.

---

## Step 4 — Install the mu-plugin (robots scoping)

Without this step, the page may show up in `noindex` correctly OR may not — depends on whether AIOSEO renders. The mu-plugin makes this deterministic.

1. Open the file `qf4-internal-uat-robots.php` from this package
2. **Verify its checksum** matches `checksums.txt` (run `sha256sum qf4-internal-uat-robots.php` and compare)
3. Via FTP / file manager, upload it to: `wp-content/mu-plugins/qf4-internal-uat-robots.php`
   - If `wp-content/mu-plugins/` doesn't exist, create it (permissions 755)
4. File permissions: `644`
5. **No activation needed.** mu-plugins auto-load on every page request.

### Why mu-plugins (not regular plugins)?
- mu-plugins can't be accidentally deactivated via wp-admin
- They survive plugin-deactivation incidents
- They load before regular plugins

### Mu-plugin scope verification
The plugin's `is_page('quote-request-v4-internal')` guard means it ONLY affects that one slug. The plugin file is small (~1.6 KB) — open it and read the three `if ( is_singular( 'page' ) && is_page( 'quote-request-v4-internal' ) )` guards to confirm. **No other page on the site is affected.**

---

## Step 5 — Run the verification checklist

Now hand off to `verification-checklist.md`. Walk through all 15 items in order. **If any item fails, stop and check `rollback.md`** before deciding next steps.

---

## What you must NOT do during this procedure

- Do NOT edit `https://prosetautoglass.com/quote-request/` (live page must stay unchanged)
- Do NOT edit `https://prosetautoglass.com/quote-request-2/`
- Do NOT add nav, footer, homepage, or service-page links to `quote-request-v4-internal`
- Do NOT submit the form during the deploy phase
- Do NOT touch n8n workflows
- Do NOT install or update other plugins as part of this work — leave site state otherwise identical

---

## Common gotchas (from previous Elementor imports)

| Symptom | Likely cause | Fix |
|---|---|---|
| Page loads but is blank-white | `_elementor_version` missing or mismatched | Set to `3.21.0` (or production's Elementor version, but ≥3.21.0) |
| Vehicle cards show broken-image icons | `assets/quote/cards/` files not at expected production URL | Verify Step 1 — curl each PNG URL |
| Form submits but page shows raw JSON response | Mode resolution broken; `__QF4_CONFIG` not set | This shouldn't happen — `_elementor_data` includes the config inline. Re-check Step 3 didn't truncate the value |
| Page indexed by Google despite mu-plugin | mu-plugin not loading (file permissions wrong, or filename mismatch) | Verify `wp-content/mu-plugins/qf4-internal-uat-robots.php` is `644` and openable. Check `curl -I https://prosetautoglass.com/quote-request-v4-internal/` for the `X-Robots-Tag` response header |
| Form POSTs to test webhook instead of live | The internal-UAT mode marker missing in `_elementor_data` | Re-paste `elementor-data.json` exactly. The string `"mode":"internal_uat"` should appear in the data ~9 times |

---

## When to call this done

When `verification-checklist.md` is 100% passing AND `curl https://prosetautoglass.com/quote-request/` still returns HTTP 200 with byte-size unchanged AND Boss Up QPH is still green. Then proceed to the owner-only UAT submission step (a separate gate after this one).
