/**
 * QF3 V3.4 smoke test.
 * Verifies:
 *   - Step 2 chip-repair card renders with "Standard Proset service" badge
 *   - Chip card visual lift (.qf3-service-card--primary class)
 *   - Chip selection still reveals chip-followup
 *   - Replacement selection still reveals replace-followup
 *   - Step 3 ZIP detection: Sanford 32771, Daytona 32114, Kissimmee 34741, Villages 32159
 *   - Out-of-area NYC 10001 is non-blocking (orange warning, can continue)
 *   - No [pageerror] events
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

  async function viewport(w, h, label) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    page.on('pageerror', e => { errors.push(`[pageerror][${label}] ${e.message}`); });
    page.on('console', msg => { if (msg.type() === 'error') errors.push(`[console.error][${label}] ${msg.text()}`); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    return { ctx, page };
  }

  async function fillStep1(page) {
    // Need to bypass Step 1. Use VIN-skip path: click "I don't have my VIN" or fill required fields.
    // Simpler: just navigate the wizard via state mutation, since this is a smoke test.
    await page.evaluate(() => {
      window.qf3State = window.qf3State || {};
      window.qf3State.vehicle = { year: 2024, make: 'Toyota', model: 'Camry', trim: 'LE', body_type: 'sedan' };
      window.qf3State.damage  = window.qf3State.damage  || {};
      window.qf3State.contact = window.qf3State.contact || {};
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(2);
    });
    await page.waitForTimeout(500);
  }

  async function selectWindshield(page) {
    await page.evaluate(() => {
      const btn = document.querySelector('#qf3-step-2 .qf3-glass-card[data-glass="windshield"]');
      if (btn) btn.click();
    });
    await page.waitForTimeout(300);
  }

  // ─── Desktop chip card ──────────────────────────────────────────────
  {
    const { ctx, page } = await viewport(1280, 900, '1280-step2');
    await fillStep1(page);
    await selectWindshield(page);
    // Capture step2 with chip card visible
    const chipCard = await page.locator('.qf3-service-card--primary').count();
    const badgeText = await page.locator('.qf3-service-badge').first().textContent().catch(() => null);
    const chipSubText = await page.locator('.qf3-service-card--primary .qf3-service-card-sub').first().textContent().catch(() => null);
    console.log(`[1280] chip primary cards count: ${chipCard}`);
    console.log(`[1280] badge text: "${badgeText}"`);
    console.log(`[1280] chip sub: "${chipSubText}"`);

    // Scroll service cards into view + screenshot
    await page.locator('#qf3-q-windshield').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'qf3-v34-step2-chip-card-1280.png'), fullPage: false });

    // Click chip-repair, confirm chip-followup reveals
    await page.locator('input[name="qf3-windshield-service"][value="chip_repair"]').check();
    await page.waitForTimeout(300);
    const chipFollowupHidden = await page.locator('#qf3-q-chip-followup').evaluate(el => el.hidden);
    console.log(`[1280] chip-followup hidden after chip_repair selected: ${chipFollowupHidden} (expect false)`);
    const stChip = await page.evaluate(() => window.qf3State?.damage?.service_type);
    console.log(`[1280] state.damage.service_type after chip: ${stChip} (expect chip_repair)`);

    // Click replacement, confirm replace-followup reveals
    await page.locator('input[name="qf3-windshield-service"][value="replacement"]').check();
    await page.waitForTimeout(300);
    const replaceFollowupHidden = await page.locator('#qf3-q-replace-followup').evaluate(el => el.hidden);
    console.log(`[1280] replace-followup hidden after replacement selected: ${replaceFollowupHidden} (expect false)`);
    const chipFollowupHidden2 = await page.locator('#qf3-q-chip-followup').evaluate(el => el.hidden);
    console.log(`[1280] chip-followup hidden after replacement selected: ${chipFollowupHidden2} (expect true)`);
    const stRepl = await page.evaluate(() => window.qf3State?.damage?.service_type);
    console.log(`[1280] state.damage.service_type after replacement: ${stRepl} (expect replacement)`);

    await ctx.close();
  }

  // ─── Mobile chip card ──────────────────────────────────────────────
  {
    const { ctx, page } = await viewport(375, 812, '375-step2');
    await fillStep1(page);
    await selectWindshield(page);
    await page.locator('#qf3-q-windshield').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, 'qf3-v34-step2-chip-card-375.png'), fullPage: false });
    // Check badge doesn't overflow
    const badgeBox = await page.locator('.qf3-service-badge').first().boundingBox();
    const cardBox  = await page.locator('.qf3-service-card--primary').first().boundingBox();
    if (badgeBox && cardBox) {
      const overflow = (badgeBox.x + badgeBox.width) - (cardBox.x + cardBox.width);
      console.log(`[375] badge overflow vs card right edge: ${overflow}px (should be <= 0)`);
    }
    await ctx.close();
  }

  // ─── Step 3 ZIP tests ───────────────────────────────────────────────
  async function zipTest(label, zip, expectIn, expectCity) {
    const { ctx, page } = await viewport(1280, 900, label);
    // Jump straight to step 3 by mutating state + calling step nav
    await page.evaluate(() => {
      window.qf3State = window.qf3State || {};
      window.qf3State.vehicle = { year: 2024, make: 'Toyota', model: 'Camry', trim: 'LE', body_type: 'sedan' };
      window.qf3State.damage  = { glass_area: 'windshield', service_type: 'replacement', damage_type: 'crack' };
      window.qf3State.contact = window.qf3State.contact || {};
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(3);
    });
    await page.waitForTimeout(400);
    const zipInput = page.locator('#qf3-zip');
    await zipInput.fill(zip);
    await page.waitForTimeout(400);
    const helperHTML = await page.locator('#qf3-zip-helper').innerHTML();
    const helperText = await page.locator('#qf3-zip-helper').textContent();
    console.log(`[${label}] zip=${zip} helper="${helperText.trim()}"`);
    const isOk    = /qf3-helper-ok/.test(helperHTML);
    const isWarn  = /qf3-helper-warn/.test(helperHTML);
    console.log(`[${label}] qf3-helper-ok=${isOk} qf3-helper-warn=${isWarn}`);
    if (expectIn) {
      console.log(`[${label}] expect in-area, got ${isOk ? 'OK' : 'NOT OK'}; expectCity="${expectCity}" found="${helperText.includes(expectCity)}"`);
    } else {
      console.log(`[${label}] expect out-of-area warn, got ${isWarn ? 'WARN' : 'NOT WARN'}`);
    }
    // Make sure Continue button is enabled even for out-of-area
    const submitDisabled = await page.locator('#qf3-next-3').evaluate(el => el ? el.disabled : null);
    console.log(`[${label}] Continue (qf3-next-3) disabled state: ${submitDisabled} (we don't expect zip to block)`);
    // Screenshot
    await page.locator('#qf3-zip').scrollIntoViewIfNeeded();
    const fname = `qf3-v34-step3-zip-${label}.png`;
    await page.screenshot({ path: path.join(OUT, fname), fullPage: false });
    await ctx.close();
  }

  await zipTest('sanford', '32771', true, 'Sanford');
  await zipTest('daytona', '32114', true, 'Daytona Beach');
  await zipTest('kissimmee', '34741', true, 'Kissimmee');
  await zipTest('villages', '32159', true, 'The Villages');
  await zipTest('outofarea', '10001', false, '');

  await browser.close();

  console.log('\n──── Summary ────');
  console.log(`pageerror/console.error count: ${errors.length}`);
  errors.forEach(e => console.log('  ' + e));
  process.exit(errors.length === 0 ? 0 : 1);
})();
