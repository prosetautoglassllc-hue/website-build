/**
 * QF3 V3.5 smoke test.
 *
 * Verifies V3.5 chip flow restructure:
 *   - Step 2 windshield service cards show inline SVG illustrations (chip / replacement / not_sure)
 *   - Chip card still has the V3.4 "Standard Proset service" gold badge (regression check)
 *   - Chip-followup section reveals when chip_repair selected
 *   - chip_count question has 4 options: 1 / 2 / 3 / Not sure (no '3plus')
 *   - chip_location question is GONE
 *   - chip_size_confirmed question is GONE
 *   - State no longer has chip_location or chip_size_confirmed keys
 *   - Selecting 1/2/3 sets state.damage.chip_count and shows correct $price label
 *   - Selecting Not sure sets chip_count='not_sure'
 *   - Switching service_type to replacement reveals replace-followup, hides chip-followup, nulls chip_count
 *   - Switching service_type to not_sure hides both followups
 *   - Helper note copy contains "structural repair, not a cosmetic restoration"
 *   - Step 2 Continue blocked when chip_repair + chip_count empty
 *   - Step 4 success state shows $94 + tax for 2 chips
 *   - 0 [pageerror] events
 *
 * Saves screenshots to autobolt/.
 */
const { chromium } = require('playwright');
const path = require('path');

const URL = 'http://prosetautoglass.local/quote-request-2/';
const OUT = __dirname;

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const checks = [];

  function check(label, ok, detail) {
    checks.push({ label, ok, detail });
    const mark = ok ? 'PASS' : 'FAIL';
    console.log(`  [${mark}] ${label}${detail ? ' :: ' + detail : ''}`);
  }

  async function viewport(w, h, label) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    page.on('pageerror', e => { errors.push(`[pageerror][${label}] ${e.message}`); });
    page.on('console', msg => { if (msg.type() === 'error') errors.push(`[console.error][${label}] ${msg.text()}`); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    return { ctx, page };
  }

  async function jumpToStep2(page) {
    await page.evaluate(() => {
      window.qf3State = window.qf3State || {};
      window.qf3State.vehicle = { year: 2024, make: 'Toyota', model: 'Camry', trim: 'LE', body_type: 'sedan' };
      window.qf3State.damage  = window.qf3State.damage  || {};
      window.qf3State.contact = window.qf3State.contact || {};
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(2);
    });
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const btn = document.querySelector('#qf3-step-2 .qf3-glass-card[data-glass="windshield"]');
      if (btn) btn.click();
    });
    await page.waitForTimeout(300);
  }

  // ─── Desktop chip cards & chip-count flow ──────────────────────────────
  console.log('\n── Desktop 1280 ─────────────────────────────────────────');
  {
    const { ctx, page } = await viewport(1280, 900, '1280-step2');
    await jumpToStep2(page);

    // Check SVG illustrations on all 3 service cards
    const chipSvgCount = await page.locator('label.qf3-service-card.qf3-service-card--primary svg').count();
    check('chip card has inline SVG', chipSvgCount > 0, `count=${chipSvgCount}`);

    const replacementSvgCount = await page.locator('label.qf3-service-card:not(.qf3-service-card--primary):has(input[value="replacement"]) svg').count();
    check('replacement card has inline SVG', replacementSvgCount > 0, `count=${replacementSvgCount}`);

    const notsureSvgCount = await page.locator('label.qf3-service-card:has(input[value="not_sure"]) svg').count();
    check('not_sure card has inline SVG', notsureSvgCount > 0, `count=${notsureSvgCount}`);

    // V3.4 regression: chip card still has badge "Standard Proset service"
    const badgeText = await page.locator('.qf3-service-badge').first().textContent().catch(() => '');
    check('V3.4 chip badge still says "Standard Proset service"', /Standard Proset service/.test(badgeText), `text="${badgeText}"`);

    // Take desktop screenshot of all 3 cards
    await page.locator('#qf3-q-windshield').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'qf3-v35-step2-cards-1280.png'), fullPage: false });

    // Click chip_repair → followup reveals
    await page.locator('input[name="qf3-windshield-service"][value="chip_repair"]').check();
    await page.waitForTimeout(250);
    const chipFollowupHidden = await page.locator('#qf3-q-chip-followup').evaluate(el => el.hidden);
    check('chip-followup reveals after chip_repair selected', !chipFollowupHidden);

    // Verify chip_count has exactly 4 options 1/2/3/not_sure
    const chipCountValues = await page.$$eval('input[name="qf3-chip-count"]', els => els.map(e => e.value));
    check('chip_count has 4 options', chipCountValues.length === 4, `values=${chipCountValues.join(',')}`);
    check('chip_count includes 1', chipCountValues.includes('1'));
    check('chip_count includes 2', chipCountValues.includes('2'));
    check('chip_count includes 3 (not 3plus)', chipCountValues.includes('3') && !chipCountValues.includes('3plus'));
    check('chip_count includes not_sure', chipCountValues.includes('not_sure'));

    // chip_location and chip_size_confirmed should NOT exist
    const chipLocCount = await page.locator('[data-state-key="chip_location"]').count();
    check('chip_location question removed', chipLocCount === 0);

    const chipSizeCount = await page.locator('[data-state-key="chip_size_confirmed"]').count();
    check('chip_size_confirmed question removed', chipSizeCount === 0);

    // Helper note honest copy
    const noteText = await page.locator('#qf3-q-chip-followup .qf3-q-note').textContent();
    check('helper note has honest "structural repair, not a cosmetic restoration" copy',
      /structural repair, not a cosmetic restoration/.test(noteText), `text="${(noteText || '').slice(0,100)}..."`);

    // Continue button blocked until chip_count picked
    const blockedBefore = await page.locator('#qf3-next-2').evaluate(el => el.disabled);
    check('Continue blocked when chip_repair + no chip_count', blockedBefore === true);

    // Take chip-followup screenshot
    await page.locator('#qf3-q-chip-followup').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'qf3-v35-step2-chip-followup-1280.png'), fullPage: false });

    // 1 chip → state + price label
    await page.locator('input[name="qf3-chip-count"][value="1"]').check();
    await page.waitForTimeout(150);
    let cc = await page.evaluate(() => window.qf3State.damage.chip_count);
    check('select 1 chip → state.damage.chip_count === "1"', cc === '1', `got="${cc}"`);
    const price1 = await page.locator('label:has(input[name="qf3-chip-count"][value="1"]) .qf3-chip-opt-price').textContent();
    check('1 chip price label shows "$79 + tax"', /\$79\s*\+\s*tax/.test(price1), `text="${price1}"`);
    const blockedAfter1 = await page.locator('#qf3-next-2').evaluate(el => el.disabled);
    check('Continue enabled after picking 1 chip', !blockedAfter1);

    // 2 chips
    await page.locator('input[name="qf3-chip-count"][value="2"]').check();
    await page.waitForTimeout(150);
    cc = await page.evaluate(() => window.qf3State.damage.chip_count);
    check('select 2 chips → chip_count === "2"', cc === '2', `got="${cc}"`);
    const price2 = await page.locator('label:has(input[name="qf3-chip-count"][value="2"]) .qf3-chip-opt-price').textContent();
    check('2 chips price label shows "$94 + tax"', /\$94\s*\+\s*tax/.test(price2), `text="${price2}"`);

    // 3 chips
    await page.locator('input[name="qf3-chip-count"][value="3"]').check();
    await page.waitForTimeout(150);
    cc = await page.evaluate(() => window.qf3State.damage.chip_count);
    check('select 3 chips → chip_count === "3"', cc === '3', `got="${cc}"`);
    const price3 = await page.locator('label:has(input[name="qf3-chip-count"][value="3"]) .qf3-chip-opt-price').textContent();
    check('3 chips price label shows "$109 + tax"', /\$109\s*\+\s*tax/.test(price3), `text="${price3}"`);

    // not_sure
    await page.locator('input[name="qf3-chip-count"][value="not_sure"]').check();
    await page.waitForTimeout(150);
    cc = await page.evaluate(() => window.qf3State.damage.chip_count);
    check('select Not sure → chip_count === "not_sure"', cc === 'not_sure', `got="${cc}"`);

    // Switch to replacement → chip-followup hides, replace-followup shows, chip_count nulled
    await page.locator('input[name="qf3-windshield-service"][value="replacement"]').check();
    await page.waitForTimeout(250);
    const chipHidden = await page.locator('#qf3-q-chip-followup').evaluate(el => el.hidden);
    const replaceHidden = await page.locator('#qf3-q-replace-followup').evaluate(el => el.hidden);
    const ccNullAfter = await page.evaluate(() => window.qf3State.damage.chip_count);
    check('switch to replacement → chip-followup hidden', chipHidden === true);
    check('switch to replacement → replace-followup visible', replaceHidden === false);
    check('switch to replacement → chip_count nulled', ccNullAfter === null, `got="${ccNullAfter}"`);

    // Switch to not_sure → both followups hidden
    await page.locator('input[name="qf3-windshield-service"][value="not_sure"]').check();
    await page.waitForTimeout(250);
    const chipHidden2 = await page.locator('#qf3-q-chip-followup').evaluate(el => el.hidden);
    const replaceHidden2 = await page.locator('#qf3-q-replace-followup').evaluate(el => el.hidden);
    check('switch to not_sure → chip-followup hidden', chipHidden2 === true);
    check('switch to not_sure → replace-followup hidden', replaceHidden2 === true);

    // State shape after chip submission shouldn't include chip_location/chip_size_confirmed
    const stateKeys = await page.evaluate(() => Object.keys(window.qf3State.damage));
    check('state.damage has no chip_location key', !stateKeys.includes('chip_location'), `keys=${stateKeys.join(',')}`);
    check('state.damage has no chip_size_confirmed key', !stateKeys.includes('chip_size_confirmed'));

    // Verify qf3ChipPriceFor exported
    const helper = await page.evaluate(() => ({
      one: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('1') : null,
      two: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('2') : null,
      three: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('3') : null,
      ns: typeof window.qf3ChipPriceFor === 'function' ? window.qf3ChipPriceFor('not_sure') : null,
    }));
    check('qf3ChipPriceFor("1") === 79', helper.one === 79, `got=${helper.one}`);
    check('qf3ChipPriceFor("2") === 94', helper.two === 94, `got=${helper.two}`);
    check('qf3ChipPriceFor("3") === 109', helper.three === 109, `got=${helper.three}`);
    check('qf3ChipPriceFor("not_sure") === null', helper.ns === null, `got=${helper.ns}`);

    await ctx.close();
  }

  // ─── Mobile (375) ──────────────────────────────────────────────────────
  console.log('\n── Mobile 375 ───────────────────────────────────────────');
  {
    const { ctx, page } = await viewport(375, 812, '375-step2');
    await jumpToStep2(page);
    await page.locator('#qf3-q-windshield').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'qf3-v35-step2-cards-375.png'), fullPage: false });

    await page.locator('input[name="qf3-windshield-service"][value="chip_repair"]').check();
    await page.waitForTimeout(250);
    await page.locator('#qf3-q-chip-followup').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'qf3-v35-step2-chip-followup-375.png'), fullPage: false });
    check('mobile screenshots captured', true);
    await ctx.close();
  }

  // ─── Step 4 success state with 2-chip ($94) ────────────────────────────
  console.log('\n── Step 4 success (2 chips $94) ────────────────────────');
  {
    const { ctx, page } = await viewport(1280, 900, '1280-step4');
    await page.evaluate(() => {
      window.qf3State = window.qf3State || {};
      window.qf3State.vehicle = { year: 2024, make: 'Toyota', model: 'Camry', trim: 'LE', body_type: 'sedan' };
      window.qf3State.damage  = { glass_area: 'windshield', service_type: 'chip_repair', damage_type: 'chip', chip_count: '2' };
      window.qf3State.contact = { customer_name: 'Test User', phone: '4076532775', email: 'test@example.com', zip: '32771', preferred_contact: 'text' };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(4);
    });
    await page.waitForTimeout(500);

    // Mock the submit fetch to simulate success without actually posting
    await page.route('**/webhook/proset/lead-v3-staging', async route => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, lead_id: 'TEST-' + Date.now() }) });
    });

    await page.locator('#qf3-submit').click();
    await page.waitForTimeout(800);

    // Wait for success state
    const isSuccess = await page.locator('#qf3-submit.is-success').count() > 0;
    check('submit reaches success state', isSuccess);

    const quoteVisible = await page.locator('#qf3-success-chip-quote.is-visible').count() > 0;
    check('chip-quote callout is visible after success', quoteVisible);

    const quoteAmt = await page.locator('.qf3-chip-quote-amt').first().textContent().catch(() => '');
    check('chip-quote shows "$94 + tax" for 2 chips', /\$94\s*\+\s*tax/.test(quoteAmt || ''), `text="${quoteAmt}"`);

    await page.locator('#qf3-success-chip-quote').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'qf3-v35-step4-success-2chip.png'), fullPage: false });

    await ctx.close();
  }

  await browser.close();

  console.log('\n──── Summary ────────────────────────────────────────────');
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
