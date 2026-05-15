# Verification Checklist — Production Hidden V4 Internal UAT Page

Run **after** all 4 import steps complete. **Stop and report at the first failure.** Do not submit the form during this checklist — submission is a later gate.

## Production page renders

- [ ] **1. Page loads.** `curl -o /dev/null -w "%{http_code}\n" https://prosetautoglass.com/quote-request-v4-internal/` → `200`.
- [ ] **2. Internal UAT banner visible.** Open the URL in a browser. The red banner at the top of the page reads exactly: `V4 INTERNAL UAT — REAL SUBMITTING TO LIVE WORKFLOW — DO NOT SHARE`. Or grep the HTML: `curl -s https://prosetautoglass.com/quote-request-v4-internal/ | grep -o "V4 INTERNAL UAT[^<]*"` → should print the banner text.
- [ ] **3. Vehicle directory renders.** In the browser, Step 1 of the form shows the Year/Make/Model dropdowns and (when you pick a vehicle) shows a vehicle thumbnail. The thumbnail proves `wp-content/uploads/quote/cards/<body>-thumb.png` resolves on production.
- [ ] **4. Step 2 V4 damage logic works.** Click each of the 4 damage cards (Windshield, Driver side, Passenger side, Rear/back). The card highlights with a gold border. Windshield → reveals "Full replacement / Chip repair" pill group. Driver side → reveals "Front door / Rear door / Vent / Quarter" pills. Etc. Do NOT click the Next button (we're not advancing past Step 2 in this verification — we're just confirming the JS is alive).
- [ ] **5. Contact method logic works.** Manually advance to Step 3 (fill Step 1 + Step 2 with any valid combo — the form won't actually submit until Step 5). The "How should we reach you?" select shows three options: Text, Call, Email. Switching it toggles which input is visible: Text/Call → phone input, Email → email input.
- [ ] **6. Insurance section works.** Advance to Step 4. Two cards visible: "Pay out of pocket" and "File through insurance". Clicking each highlights it. Picking "File through insurance" reveals optional carrier/claim/deductible inputs.

## Robots / discoverability protection

- [ ] **7. Rendered HTML includes robots meta.** `curl -s https://prosetautoglass.com/quote-request-v4-internal/ | grep -i '<meta name="robots"'` → output should include `noindex,nofollow,noarchive,nosnippet`. (WP core's default `max-image-preview:large` may also appear — that's fine.)
- [ ] **8. X-Robots-Tag header present.** `curl -sI https://prosetautoglass.com/quote-request-v4-internal/ | grep -i x-robots-tag` → `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`. If the header is absent, the mu-plugin's `header()` call may have fired after the response was already started — usually means another plugin is sending output before `template_redirect`. **Investigate before continuing.**
- [ ] **9. Page not in sitemap.** Open `https://prosetautoglass.com/sitemap.xml` (or wherever your sitemap lives). Confirm `/quote-request-v4-internal/` does NOT appear. AIOSEO usually respects the `_aioseo_robots_noindex=1` meta we set; the mu-plugin's `wp_robots` filter is the secondary layer.

## Form points to live webhook (not test)

- [ ] **10. Form config has live webhook URL.** `curl -s https://prosetautoglass.com/quote-request-v4-internal/ | grep -o '__QF4_CONFIG[^<]*' | head -1` → output should contain `"webhook_url":"https:\/\/n8n.srv1325345.hstgr.cloud\/webhook\/proset\/lead-v4"` (note: NO `-test` suffix). And `"mode":"internal_uat"`.

## Live `/quote-request/` and `/quote-request-2/` unchanged

- [ ] **11. Live `/quote-request/` still HTTP 200, byte-size unchanged.** `curl -sI https://prosetautoglass.com/quote-request/ | head -1` → `HTTP/1.1 200 OK` or `HTTP/2 200`. Body size should match the pre-deploy baseline (~218 KB at time of artifact creation; check `Content-Length` header).
- [ ] **12. Live `/quote-request-2/` still HTTP 301 → `/quote-request/`.** `curl -sI https://prosetautoglass.com/quote-request-2/ | head -3` → `HTTP/1.1 301`, `Location: /quote-request/` (or `https://prosetautoglass.com/quote-request/`).
- [ ] **13. No nav / footer / homepage / service-page link points to the internal page.** Grep production HTML: `curl -s https://prosetautoglass.com/ | grep -i quote-request-v4-internal` → empty output. Repeat for `/auto-glass/` and any service page CTA you can think of. **If any page links to `quote-request-v4-internal`, remove the link immediately** — the page must stay unlinked.

## System health

- [ ] **14. Boss Up Quote Pipeline Health remains healthy.** `curl -s https://boss.prosetautoglass.com/api/agents/live/quote-pipeline-health` → `state: green` or `yellow` (`yellow + "No executions in last 24h"` is the expected baseline). Each subcheck: `wordpress_form_endpoint: green`, `n8n_v4_active: green`, `n8n_v4_executions: green or yellow`.
- [ ] **15. No submission occurred.** Boss Up QPH `n8n_v4_executions.detail` should NOT show a fresh execution count change attributable to this deploy. The deploy procedure does not include any form submit. (If you accidentally submitted, that's not a hard failure — it's expected behavior to test on the next gate — but note it and document it; do not submit twice.)

## When this checklist is 100%

✅ Gate 10A passes. Report back with:
- Production page URL (the actual one — should match `https://prosetautoglass.com/quote-request-v4-internal/`)
- New page ID assigned by WP
- Confirmation that all 15 items passed
- Confirmation that live `/quote-request/` byte-size is unchanged
- Confirmation no submission occurred (or, if one did, the exact one that did)

Then await approval phrase **`I_APPROVE_V4_PROD_HIDDEN_PAGE_OWNER_UAT`** (new phrase, will be defined by the agent in the Gate 10A report) before submitting any form data on the new production page.

## If any check fails

Stop. Open `rollback.md`. Decide whether to:
- **Fix in place** (e.g., re-paste `_elementor_data` if Step 3-5 form interactions are broken; re-upload mu-plugin if Steps 7-9 robot checks fail)
- **Roll back fully** (e.g., if Step 11 or 12 fails — meaning live `/quote-request/` or `/quote-request-2/` is broken — delete the new page immediately)

Do not retry submission attempts or workflow edits without escalating first.
