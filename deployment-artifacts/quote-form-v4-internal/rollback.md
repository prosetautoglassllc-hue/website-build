# Rollback — Production Hidden V4 Internal UAT Page

**Scope:** Remove only the new `/quote-request-v4-internal/` page and (optionally) its mu-plugin. **Do NOT touch the live `/quote-request/` page or any other WordPress / n8n / external system.** This rollback should be doable in **under 5 minutes** by anyone with wp-admin access.

## When to roll back

| Symptom | Action |
|---|---|
| New page returns HTTP 5xx | Full rollback |
| Live `/quote-request/` changes byte-size or HTTP code | **FULL ROLLBACK IMMEDIATELY** — something other than this gate's procedure touched the live page |
| `/quote-request-2/` 301 redirect stops working | **FULL ROLLBACK IMMEDIATELY** |
| Boss Up QPH turns red | Full rollback + investigate |
| Vehicle images on new page show broken-image icons that you can't fix in ≤10 min | Rollback; re-attempt later with corrected image upload |
| The form on the new page POSTs to a webhook other than `webhook/proset/lead-v4` | **FULL ROLLBACK IMMEDIATELY** |
| Page is indexable by Google despite the mu-plugin (no `X-Robots-Tag`, no `noindex` meta) | Partial: pull the mu-plugin into a working state OR full rollback |

## Step 1 — Delete the new page

1. wp-admin → **Pages → All Pages**
2. Find `V4 Internal UAT — Proset Auto Glass` (slug `quote-request-v4-internal`)
3. Hover the row → click **Trash**
4. Then sidebar → **Pages → Trash**
5. Click **Delete Permanently** on the just-trashed page
6. Verify: `curl -o /dev/null -w "%{http_code}\n" https://prosetautoglass.com/quote-request-v4-internal/` → `404` (within ~30s; clear any page cache if it's still 200)

## Step 2 — Remove the mu-plugin (optional but recommended)

The mu-plugin is slug-scoped to `quote-request-v4-internal`. Once the page is gone, the plugin has zero effect on any other request. So **leaving it in place is harmless**. But to keep the WP installation clean:

1. Via FTP / file manager: delete `wp-content/mu-plugins/qf4-internal-uat-robots.php`
2. Verify it's gone: file should no longer exist in that directory

## Step 3 — (Optional) Remove the 24 vehicle images from media library

These were uploaded to `wp-content/uploads/quote/cards/`. They:
- Are NOT customer-facing on their own (no public link)
- WILL be re-used in the eventual cutover gate (`I_APPROVE_V4_PROD_CUTOVER`)

**Recommendation: leave the 24 images in place.** They are 4 MB of vehicle stock art, harmless when no page references them, and you'll need them again in the next gate. Deletion is optional cleanup only.

If you do want to remove them: via FTP delete the contents of `wp-content/uploads/quote/cards/`.

## Step 4 — Verify rollback

After Steps 1 (and optionally 2-3):

- [ ] `curl -o /dev/null -w "%{http_code}\n" https://prosetautoglass.com/quote-request-v4-internal/` → `404`
- [ ] `curl -sI https://prosetautoglass.com/quote-request/ | head -1` → `200` (unchanged)
- [ ] `curl -sI https://prosetautoglass.com/quote-request-2/ | head -3` → `301` → `/quote-request/` (unchanged)
- [ ] `curl -s https://boss.prosetautoglass.com/api/agents/live/quote-pipeline-health` → `state: green` (or yellow-baseline; not red)
- [ ] No site-wide errors visible in wp-admin / hosting error log

## What rollback does NOT do

- ❌ **Does not touch n8n.** WF1-v4 stays patched (preferred_method fix remains active). The patch is benign even with no V4 form on production — it just normalizes a field that legacy submissions don't send.
- ❌ **Does not touch Twilio / Gmail / Sheets / Stripe / ElevenLabs / Boss Up code.**
- ❌ **Does not affect the live `/quote-request/` page.** That page has been unchanged through this entire gate.
- ❌ **Does not roll back the 24 vehicle images** unless you explicitly do Step 3.

## If rollback fails (the new page won't delete, or the live page is broken)

1. **Do not run more changes.** Stop and report.
2. Hosting-level intervention may be needed:
   - cPanel / Hostinger / WP Engine support — explain "I created a page in WordPress that I now need to delete; the standard delete is failing"
   - In extreme cases, restore from the host's last-night WordPress backup
3. Document the state thoroughly before escalating: which steps completed, which failed, what error messages appeared, current HTTP response for both `/quote-request/` and `/quote-request-v4-internal/`

## How long should this take?

- Step 1: ~30 seconds (page trash + delete + verify 404)
- Step 2: ~1 minute (FTP file deletion)
- Step 4: ~1 minute (four curls)

**Target: rollback verified within 5 minutes.** If you're past that and still not back to a clean state, that's a signal to escalate (hosting support) rather than keep trying changes.
