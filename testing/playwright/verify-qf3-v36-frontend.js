/**
 * verify-qf3-v36-frontend.js
 * V3.6-aware port of verify-qf3-v35-frontend.js.
 *
 * Adapts V3.5 regression assertions to the V3.6 contract:
 *   - Service cards use <picture> with WebP+PNG (not inline SVG)
 *   - Only 2 service cards: chip_repair, replacement (no not_sure)
 *   - chip_count = 1 / 2 / 3 only (no not_sure, no 3plus)
 *   - No visible price labels in chip-followup
 *   - "What kind of damage?" replace-followup section completely removed
 *   - Top customer_name field removed from Step 3
 *   - Insurance toggle on + VIN empty → submit blocked + warning visible
 *   - Insurance toggle on + VIN populated → submit allowed
 *   - state.contact has no customer_name key
 *   - state.damage.chip_count not in ['not_sure','3plus']
 *   - Image total bytes on Step 2 < 100KB
 *   - V3.4 test_mode banner still works
 *   - V3.3 fleet form regression intact
 */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Users\\benkn\\AppData\\Local\\ms-playwright\\chromium_headless_shell-1217\\chrome-headless-shell-win64\\chrome-headless-shell.exe'
  });
  const errors = [];
  const checks = [];
  function check(label, ok, detail) {
    checks.push({ label, ok, detail });
    console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${label}${detail ? ' :: ' + detail : ''}`);
  }

  console.log('--- V3.6 FRONTEND REGRESSION ---');

  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1100 } });
  const page = await ctx.newPage();
  page.on('pageerror', err => errors.push(`[pageerror] ${err.message}`));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(`[console.error] ${msg.text()}`); });

  // Track image bytes for chip + replace cards (Step 2)
  const imageBytes = { webp: 0, png: 0, total: 0 };
  page.on('response', async resp => {
    const url = resp.url();
    if (/\/cards\/(chip|replace)-card-/.test(url)) {
      try {
        const body = await resp.body();
        imageBytes.total += body.length;
        if (/\.webp/.test(url)) imageBytes.webp += body.length;
        else if (/\.png/.test(url)) imageBytes.png += body.length;
      } catch (_) {}
    }
  });

  // === 1. Step 2 service cards ===
  await page.goto('http://prosetautoglass.local/quote-request-2/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    Object.assign(window.qf3State.vehicle, { year:'2024', make:'Toyota', model:'Camry', body_type:'sedan', body_type_source:'model_lookup' });
    window.qf3GoToStep(2);
  });
  await page.waitForTimeout(400);
  await page.click('.qf3-glass-card[data-glass="windshield"]');
  await page.waitForTimeout(400);

  const serviceValues = await page.$$eval('input[name="qf3-windshield-service"]', els => els.map(e => e.value));
  check('1.a Exactly 2 service cards (chip_repair, replacement)',
    serviceValues.length === 2 && serviceValues.includes('chip_repair') && serviceValues.includes('replacement'),
    `values=${serviceValues.join(',')}`);
  check('1.b not_sure service card REMOVED', !serviceValues.includes('not_sure'));

  // <picture> + WebP source + lazy img
  const chipPicture = await page.locator('label.qf3-service-card:has(input[value="chip_repair"]) picture').count();
  check('1.c Chip card uses <picture>', chipPicture > 0, `count=${chipPicture}`);
  const chipWebpSrc = await page.locator('label.qf3-service-card:has(input[value="chip_repair"]) picture source[type="image/webp"]').count();
  check('1.d Chip card has source[type="image/webp"]', chipWebpSrc > 0);
  const chipImgLazy = await page.locator('label.qf3-service-card:has(input[value="chip_repair"]) picture img[loading="lazy"]').count();
  check('1.e Chip card <img> has loading="lazy"', chipImgLazy > 0);
  const replacePicture = await page.locator('label.qf3-service-card:has(input[value="replacement"]) picture').count();
  check('1.f Replacement card uses <picture>', replacePicture > 0);
  const replaceWebpSrc = await page.locator('label.qf3-service-card:has(input[value="replacement"]) picture source[type="image/webp"]').count();
  check('1.g Replacement card has source[type="image/webp"]', replaceWebpSrc > 0);
  const replaceImgLazy = await page.locator('label.qf3-service-card:has(input[value="replacement"]) picture img[loading="lazy"]').count();
  check('1.h Replacement card <img> has loading="lazy"', replaceImgLazy > 0);

  // V3.4 regression: gold "Standard Proset service" badge still on chip card
  const badgeText = await page.locator('.qf3-service-badge').first().textContent().catch(() => '');
  check('1.i V3.4 chip badge "Standard Proset service" still present',
    /Standard Proset service/.test(badgeText), `text="${badgeText}"`);

  // Force image load
  await page.locator('#qf3-q-windshield').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.locator('label.qf3-service-card:has(input[value="chip_repair"]) picture img').first().evaluate(img => {
    if (img.complete) return Promise.resolve();
    return new Promise(r => { img.addEventListener('load', () => r(), { once: true }); img.addEventListener('error', () => r(), { once: true }); setTimeout(r, 4000); });
  });
  await page.waitForTimeout(500);

  // === 2. Chip path ===
  await page.click('input[name="qf3-windshield-service"][value="chip_repair"]');
  await page.waitForTimeout(300);
  const chipFollowupVisible = await page.$eval('#qf3-q-chip-followup', el => !el.hidden);
  check('2.a Chip followup visible after chip_repair selected', chipFollowupVisible);

  // chip_count = 1/2/3 only (no not_sure, no 3plus)
  const chipCountValues = await page.$$eval('input[name="qf3-chip-count"]', els => els.map(e => e.value));
  check('2.b chip_count has exactly 3 options', chipCountValues.length === 3, `values=${chipCountValues.join(',')}`);
  check('2.c chip_count includes 1/2/3', chipCountValues.includes('1') && chipCountValues.includes('2') && chipCountValues.includes('3'));
  check('2.d chip_count does NOT include not_sure', !chipCountValues.includes('not_sure'));
  check('2.e chip_count does NOT include 3plus', !chipCountValues.includes('3plus'));

  // No visible $ prices in chip-followup
  const priceSpans = await page.locator('#qf3-q-chip-followup .qf3-chip-opt-price').count();
  check('2.f chip-followup has no .qf3-chip-opt-price spans', priceSpans === 0, `count=${priceSpans}`);
  const followupText = await page.locator('#qf3-q-chip-followup').textContent();
  check('2.g chip-followup text has no "$" or "+ tax"',
    !/\$/.test(followupText) && !/\+\s*tax/.test(followupText),
    `excerpt="${(followupText || '').trim().slice(0, 80)}"`);

  // === 3. Replacement path: NO replace-followup ===
  await page.click('input[name="qf3-windshield-service"][value="replacement"]');
  await page.waitForTimeout(300);
  const replaceFollowupCount = await page.locator('#qf3-q-replace-followup').count();
  check('3.a #qf3-q-replace-followup section completely REMOVED', replaceFollowupCount === 0);
  const nextEnabledRep = await page.evaluate(() => {
    if (typeof window.qf3CheckStep2Validity === 'function') window.qf3CheckStep2Validity();
    return !document.getElementById('qf3-next-2').disabled;
  });
  check('3.b Continue ENABLED for replacement (no damage_type required)', nextEnabledRep === true);
  const damageTypeAfter = await page.evaluate(() => window.qf3State.damage.damage_type);
  check('3.c state.damage.damage_type === "" for replacement', damageTypeAfter === '', `got="${damageTypeAfter}"`);

  // === 4. Step 3: NO customer_name field ===
  await page.evaluate(() => window.qf3GoToStep(3));
  await page.waitForTimeout(300);
  const customerNameCount = await page.locator('#qf3-customer-name').count();
  check('4.a #qf3-customer-name input REMOVED from Step 3', customerNameCount === 0);
  const stateHasName = await page.evaluate(() => Object.prototype.hasOwnProperty.call(window.qf3State.contact || {}, 'customer_name'));
  check('4.b state.contact has no customer_name key', !stateHasName);

  // Phone+zip+preferred_contact (default text) → submit allowed (no name)
  await page.fill('#qf3-phone', '5555550100');
  await page.fill('#qf3-zip', '32708');
  await page.waitForTimeout(300);
  const standardOk = await page.evaluate(() => {
    if (typeof window.qf3CheckStep3Validity === 'function') window.qf3CheckStep3Validity();
    return !document.getElementById('qf3-next-3').disabled;
  });
  check('4.c Standard path (no name, no insurance) → Step 3 submit ENABLED with phone+zip',
    standardOk === true);

  // === 5. Insurance VIN gating ===
  await page.locator('#qf3-insurance-toggle').click();
  await page.waitForTimeout(250);
  const insOn = await page.evaluate(() => window.qf3State.insurance.filing_claim);
  check('5.a Insurance toggle ON in state', insOn === true);

  await page.fill('#qf3-ins-name', 'Test Policyholder');
  await page.evaluate(() => {
    const sel = document.getElementById('qf3-ins-carrier');
    if (sel) {
      for (const opt of sel.options) { if (opt.value && opt.value !== '') { sel.value = opt.value; break; } }
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.evaluate(() => {
    const sel = document.getElementById('qf3-ins-deductible');
    if (sel) {
      for (const opt of sel.options) { if (opt.value && opt.value !== '') { sel.value = opt.value; break; } }
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.fill('#qf3-ins-policy', 'POL-1234567');
  await page.waitForTimeout(300);

  const insBlockedNoVin = await page.$eval('#qf3-next-3', el => el.disabled);
  check('5.b Insurance ON + VIN empty → Step 3 submit BLOCKED', insBlockedNoVin === true);
  const warnVisible = await page.locator('#qf3-ins-vin-warn').evaluate(el => el.style.display !== 'none' && el.offsetParent !== null);
  check('5.c VIN-required warning visible when insurance + no VIN', warnVisible === true);

  await page.evaluate(() => {
    window.qf3State.vehicle.vin = '1HGCM82633A004352';
    if (typeof window.qf3CheckStep3Validity === 'function') window.qf3CheckStep3Validity();
  });
  await page.waitForTimeout(200);
  const insOkWithVin = await page.$eval('#qf3-next-3', el => !el.disabled);
  check('5.d Insurance ON + VIN populated → Step 3 submit ENABLED', insOkWithVin === true);
  const warnHidden = await page.locator('#qf3-ins-vin-warn').evaluate(el => el.style.display === 'none' || el.offsetParent === null);
  check('5.e VIN-required warning hidden after VIN populated', warnHidden === true);

  // === 6. test_mode banner ===
  await page.goto('http://prosetautoglass.local/quote-request-2/?test_mode=1&test_run_id=V3.6-TEST-001', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const bannerExists = await page.$('#qf3-test-mode-banner');
  check('6.a Test mode banner visible', !!bannerExists);
  const testState = await page.evaluate(() => ({ test_mode: window.qf3State.test_mode, test_run_id: window.qf3State.test_run_id }));
  check('6.b state.test_mode === true', testState.test_mode === true);
  check('6.c state.test_run_id propagated', testState.test_run_id === 'V3.6-TEST-001', `got="${testState.test_run_id}"`);

  // === 7. Fleet form regression (V3.3) ===
  await page.goto('http://prosetautoglass.local/fleet-quote/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const paymentTermsExists = await page.$('#flq1-payment-terms').catch(() => null);
  check('7.a Net payment terms field removed', !paymentTermsExists);
  const numVehiclesOptions = await page.$$eval('#flq1-num-vehicles option', els => els.map(e => e.value).filter(v => v));
  check('7.b "1" vehicle option present', numVehiclesOptions.includes('1'));
  check('7.c "2-4" vehicle option present', numVehiclesOptions.includes('2-4'));

  // === 8. State shape sanity (V3.6) ===
  await page.goto('http://prosetautoglass.local/quote-request-2/?test_mode=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    Object.assign(window.qf3State.vehicle, { year:'2024', make:'Toyota', model:'Camry', body_type:'sedan', body_type_source:'model_lookup' });
    window.qf3GoToStep(2);
  });
  await page.waitForTimeout(300);
  await page.click('.qf3-glass-card[data-glass="windshield"]');
  await page.waitForTimeout(300);
  await page.click('input[name="qf3-windshield-service"][value="chip_repair"]');
  await page.waitForTimeout(150);
  await page.click('input[name="qf3-chip-count"][value="2"]');
  await page.waitForTimeout(200);
  const chipCountState = await page.evaluate(() => window.qf3State.damage.chip_count);
  check('8.a state.damage.chip_count = "2" (slug)', chipCountState === '2', `got="${chipCountState}"`);
  check('8.b chip_count not "not_sure"', chipCountState !== 'not_sure');
  check('8.c chip_count not "3plus"', chipCountState !== '3plus');
  const formVer = await page.evaluate(() => window.qf3State?.source?.form_version);
  check('8.d form_version === "v3.6"', formVer === 'v3.6', `got=${formVer}`);

  // === 9. qf3ChipPriceFor helper REMOVED (V3.6) ===
  const helperExists = await page.evaluate(() => typeof window.qf3ChipPriceFor === 'function');
  check('9.a qf3ChipPriceFor helper REMOVED', !helperExists);

  // === 10. Image bytes on Step 2 < 100KB ===
  check('10.a Step 2 image total bytes < 100KB',
    imageBytes.total > 0 && imageBytes.total < 100 * 1024,
    `total=${imageBytes.total}B (webp=${imageBytes.webp}, png=${imageBytes.png})`);

  await browser.close();

  console.log('\n──── Summary ────────────────────────────');
  const passed = checks.filter(c => c.ok).length;
  const failed = checks.filter(c => !c.ok).length;
  console.log(`  Checks: ${passed} pass / ${failed} fail (total ${checks.length})`);
  console.log(`  pageerror/console.error count: ${errors.length}`);
  errors.forEach(e => console.log('    ' + e));
  if (failed > 0) {
    console.log('\nFailing checks:');
    checks.filter(c => !c.ok).forEach(c => console.log('  - ' + c.label + (c.detail ? ' :: ' + c.detail : '')));
  }
  // Image bytes summary
  console.log(`\n  Image bytes total=${imageBytes.total}B (webp=${imageBytes.webp}, png=${imageBytes.png})`);
  process.exit(failed === 0 && errors.length === 0 ? 0 : 1);
})();
