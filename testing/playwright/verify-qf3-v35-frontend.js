/**
 * verify-qf3-v35-frontend.js
 * V3.5-aware port of verify-qf3-v33-task3.js.
 *
 * Adapts the V3.3 frontend regression assertions to the V3.5 contract:
 *   - chip_count is required for chip_repair (1 / 2 / 3 / not_sure) — Continue gated until set
 *   - chip_location and chip_size_confirmed REMOVED from UI and state
 *   - chip_count slug '3' (not '3plus')
 *   - chip card SVG illustration visible on Step 2
 *   - price labels visible per chip count ($79 / $94 / $109)
 *   - honest helper copy "structural repair, not a cosmetic restoration"
 *   - V3.3 customer_name, fleet form changes, test_mode banner — all still present
 */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
  const errors = [];
  page.on('pageerror', err => errors.push(`[pageerror] ${err.message}`));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(`[console.error] ${msg.text()}`); });

  const checks = [];
  function check(label, ok, detail) {
    checks.push({ label, ok, detail });
    console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${label}${detail ? ' :: ' + detail : ''}`);
  }

  console.log('--- V3.5 FRONTEND REGRESSION (port of V3.3 Task 3) ---');

  // === 1. Step 2 windshield service cards ===
  await page.goto('http://prosetautoglass.local/quote-request-2/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    Object.assign(window.qf3State.vehicle, { year:'2024', make:'Toyota', model:'Camry', body_type:'sedan', body_type_source:'model_lookup' });
    window.qf3GoToStep(2);
  });
  await page.waitForTimeout(400);
  await page.click('.qf3-glass-card[data-glass="windshield"]');
  await page.waitForTimeout(300);

  const serviceCards = await page.$$eval('.qf3-service-card', els => els.length);
  check('1.a Service cards rendered === 3', serviceCards === 3, `count=${serviceCards}`);

  // V3.5 — chip card has inline SVG illustration
  const chipCardSvgs = await page.locator('label.qf3-service-card.qf3-service-card--primary svg').count();
  check('1.b Chip card has inline SVG illustration (V3.5)', chipCardSvgs > 0, `count=${chipCardSvgs}`);

  // === 2. chip_repair path: chip_count REQUIRED ===
  await page.click('input[name="qf3-windshield-service"][value="chip_repair"]');
  await page.waitForTimeout(300);
  const chipFollowupVisible = await page.$eval('#qf3-q-chip-followup', el => !el.hidden);
  check('2.a Chip followup visible after chip_repair selected', chipFollowupVisible);
  const stateService = await page.evaluate(() => window.qf3State.damage.service_type);
  check('2.b state.damage.service_type === "chip_repair"', stateService === 'chip_repair', `got="${stateService}"`);

  // V3.5 contract change — was: continue enabled. Now: continue DISABLED until chip_count picked.
  const nextBlocked = await page.$eval('#qf3-next-2', el => el.disabled);
  check('2.c Continue blocked when chip_repair + no chip_count (V3.5 NEW)', nextBlocked === true);

  // chip_count has 4 options 1/2/3/not_sure (no '3plus')
  const chipCountValues = await page.$$eval('input[name="qf3-chip-count"]', els => els.map(e => e.value));
  check('2.d chip_count options === [1,2,3,not_sure]', chipCountValues.length === 4 && chipCountValues.includes('1') && chipCountValues.includes('2') && chipCountValues.includes('3') && chipCountValues.includes('not_sure') && !chipCountValues.includes('3plus'), `values=${chipCountValues.join(',')}`);

  // chip_location / chip_size_confirmed removed
  const locExists = await page.locator('[data-state-key="chip_location"]').count();
  check('2.e chip_location question REMOVED (V3.5)', locExists === 0);
  const sizeExists = await page.locator('[data-state-key="chip_size_confirmed"]').count();
  check('2.f chip_size_confirmed question REMOVED (V3.5)', sizeExists === 0);

  // Honest helper copy
  const note = await page.locator('#qf3-q-chip-followup .qf3-q-note').textContent();
  check('2.g Helper copy is honest about chip repair', /structural repair, not a cosmetic restoration/.test(note || ''), `text="${(note || '').slice(0,80)}…"`);

  // Price labels for each chip option
  await page.click('input[name="qf3-chip-count"][value="1"]');
  await page.waitForTimeout(150);
  const p1 = await page.locator('label:has(input[name="qf3-chip-count"][value="1"]) .qf3-chip-opt-price').textContent();
  check('2.h 1-chip price label "$79 + tax"', /\$79\s*\+\s*tax/.test(p1 || ''), `text="${p1}"`);
  const nextEnabled1 = await page.$eval('#qf3-next-2', el => !el.disabled);
  check('2.i Continue enabled after picking chip_count=1', nextEnabled1);

  await page.click('input[name="qf3-chip-count"][value="2"]');
  await page.waitForTimeout(150);
  const p2 = await page.locator('label:has(input[name="qf3-chip-count"][value="2"]) .qf3-chip-opt-price').textContent();
  check('2.j 2-chip price label "$94 + tax"', /\$94\s*\+\s*tax/.test(p2 || ''), `text="${p2}"`);

  await page.click('input[name="qf3-chip-count"][value="3"]');
  await page.waitForTimeout(150);
  const p3 = await page.locator('label:has(input[name="qf3-chip-count"][value="3"]) .qf3-chip-opt-price').textContent();
  check('2.k 3-chip price label "$109 + tax" (slug "3" not "3plus")', /\$109\s*\+\s*tax/.test(p3 || ''), `text="${p3}"`);
  const cc3 = await page.evaluate(() => window.qf3State.damage.chip_count);
  check('2.l state.damage.chip_count === "3" (V3.5 slug)', cc3 === '3', `got="${cc3}"`);

  // === 3. Replacement path requires damage_type ===
  await page.click('input[name="qf3-windshield-service"][value="replacement"]');
  await page.waitForTimeout(300);
  const replaceFollowupVisible = await page.$eval('#qf3-q-replace-followup', el => !el.hidden);
  check('3.a Replacement followup visible', replaceFollowupVisible);
  const nextDisabledRep = await page.$eval('#qf3-next-2', el => el.disabled);
  check('3.b Continue disabled (replacement, no damage_type)', nextDisabledRep);
  await page.click('input[name="qf3-replace-damage"][value="crack"]');
  await page.waitForTimeout(200);
  const nextEnabledRep = await page.$eval('#qf3-next-2', el => !el.disabled);
  check('3.c Continue enabled (replacement + damage_type=crack)', nextEnabledRep);

  // === 4. customer_name field on Step 3 (V3.3 regression) ===
  await page.evaluate(() => window.qf3GoToStep(3));
  await page.waitForTimeout(300);
  const nameField = await page.$('#qf3-customer-name');
  check('4.a customer_name field exists', !!nameField);
  await page.fill('#qf3-phone', '5555550100');
  await page.fill('#qf3-zip', '32708');
  await page.waitForTimeout(300);
  const nextDisabledNoName = await page.$eval('#qf3-next-3', el => el.disabled);
  check('4.b Continue disabled with phone+zip but no name', nextDisabledNoName);
  await page.fill('#qf3-customer-name', 'Test User');
  await page.waitForTimeout(200);
  const nextEnabledName = await page.$eval('#qf3-next-3', el => !el.disabled);
  check('4.c Continue enabled with name+phone+zip', nextEnabledName);

  // === 5. test_mode banner ===
  await page.goto('http://prosetautoglass.local/quote-request-2/?test_mode=1&test_run_id=V3.5-TEST-001', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const bannerExists = await page.$('#qf3-test-mode-banner');
  check('5.a Test mode banner visible', !!bannerExists);
  const testState = await page.evaluate(() => ({ test_mode: window.qf3State.test_mode, test_run_id: window.qf3State.test_run_id }));
  check('5.b state.test_mode === true', testState.test_mode === true);
  check('5.c state.test_run_id propagated', testState.test_run_id === 'V3.5-TEST-001', `got="${testState.test_run_id}"`);

  // === 6. Fleet form (V3.3 task 3 regression) ===
  await page.goto('http://prosetautoglass.local/fleet-quote/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const paymentTermsExists = await page.$('#flq1-payment-terms').catch(() => null);
  check('6.a Net payment terms field removed', !paymentTermsExists);
  const numVehiclesOptions = await page.$$eval('#flq1-num-vehicles option', els => els.map(e => e.value).filter(v => v));
  check('6.b "1" vehicle option present', numVehiclesOptions.includes('1'));
  check('6.c "2-4" vehicle option present', numVehiclesOptions.includes('2-4'));

  // === 7. State shape sanity (V3.5: no chip_location/chip_size_confirmed) ===
  await page.goto('http://prosetautoglass.local/quote-request-2/?test_mode=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    Object.assign(window.qf3State.vehicle, { year:'2024', make:'Toyota', model:'Camry', body_type:'sedan', body_type_source:'model_lookup' });
    window.qf3GoToStep(2);
  });
  await page.waitForTimeout(300);
  await page.click('.qf3-glass-card[data-glass="windshield"]');
  await page.waitForTimeout(200);
  await page.click('input[name="qf3-windshield-service"][value="chip_repair"]');
  await page.waitForTimeout(150);
  await page.click('input[name="qf3-chip-count"][value="2"]');
  await page.waitForTimeout(150);
  const damageKeys = await page.evaluate(() => Object.keys(window.qf3State.damage));
  check('7.a state.damage has no chip_location key', !damageKeys.includes('chip_location'), `keys=${damageKeys.join(',')}`);
  check('7.b state.damage has no chip_size_confirmed key', !damageKeys.includes('chip_size_confirmed'));
  check('7.c state.damage.chip_count populated', damageKeys.includes('chip_count'));

  // === 8. qf3ChipPriceFor helper ===
  const helper = await page.evaluate(() => ({
    one: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('1') : null,
    two: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('2') : null,
    three: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('3') : null,
    ns: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('not_sure') : null,
  }));
  check('8.a qf3ChipPriceFor("1") === 79', helper.one === 79, `got=${helper.one}`);
  check('8.b qf3ChipPriceFor("2") === 94', helper.two === 94, `got=${helper.two}`);
  check('8.c qf3ChipPriceFor("3") === 109', helper.three === 109, `got=${helper.three}`);
  check('8.d qf3ChipPriceFor("not_sure") === null', helper.ns === null, `got=${helper.ns}`);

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
  process.exit(failed === 0 && errors.length === 0 ? 0 : 1);
})();
