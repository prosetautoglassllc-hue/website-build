/**
 * QF3 V3.7 Phase 2 frontend smoke test.
 *
 * Verifies V3.7 changes:
 *   1. window.qf3DecodeVin exposed and callable
 *   2. Step 1 VIN decode regression: still works as before
 *   3. Step 3 inline VIN: visible only when insurance ON + VIN empty
 *   4. Step 3 inline VIN decode populates state.vehicle and unblocks Continue
 *   5. Step 3 inline VIN decode failure shows error, doesn't crash
 *   6. V3.6 "Go back to Step 1" warn removed (#qf3-ins-vin-warn does not exist)
 *   7. Encoding cleanup: no Â / Ã / Ã¢ in visible review text
 *   8. Header brand mark replaced with inline SVG
 *   9. form_version === 'v3.7'
 *   + V3.6 regression checks
 *   + 0 page errors
 *
 * Saves screenshots to autobolt/.
 */
const { chromium } = require('playwright');
const path = require('path');

const URL = 'http://prosetautoglass.local/quote-request-2/';
const OUT = __dirname;

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Users\\benkn\\AppData\\Local\\ms-playwright\\chromium_headless_shell-1217\\chrome-headless-shell-win64\\chrome-headless-shell.exe'
  });
  const errors = [];
  const checks = [];

  function check(label, ok, detail) {
    checks.push({ label, ok, detail });
    const mark = ok ? 'PASS' : 'FAIL';
    console.log(`  [${mark}] ${label}${detail ? ' :: ' + detail : ''}`);
  }

  async function newPage(w, h, label) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    page.on('pageerror', e => { errors.push(`[pageerror][${label}] ${e.message}`); });
    page.on('console', msg => { if (msg.type() === 'error') errors.push(`[console.error][${label}] ${msg.text()}`); });
    await page.goto(URL, { waitUntil: 'networkidle' });
    return { ctx, page };
  }

  // ========= A. window.qf3DecodeVin exposure & form_version =========
  console.log('\n── A. qf3DecodeVin exposure + form_version ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'A');

    const decodeFnExists = await page.evaluate(() => typeof window.qf3DecodeVin === 'function');
    check('A1: window.qf3DecodeVin is a function', decodeFnExists);

    const formVersion = await page.evaluate(() => window.qf3State && window.qf3State.source && window.qf3State.source.form_version);
    // V3.8: form_version bumped from 'v3.7' → 'v3.8' (additive — V3.8 just adds AbortController + resilient parsing)
    check("A2: form_version === 'v3.8'", formVersion === 'v3.8', `got=${formVersion}`);

    // V3.6 warn block must be gone
    const warnEl = await page.locator('#qf3-ins-vin-warn').count();
    check('A3: #qf3-ins-vin-warn V3.6 element removed', warnEl === 0);

    // V3.7 inline block must exist (hidden by default)
    const blockEl = await page.locator('#qf3-ins-vin-block').count();
    check('A4: #qf3-ins-vin-block V3.7 element exists', blockEl === 1);

    await ctx.close();
  }

  // ========= B. Step 1 VIN decode regression =========
  console.log('\n── B. Step 1 VIN decode regression ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'B');

    // Stub the n8n VIN endpoint to return a known good response
    await page.route('**/webhook/proset/vin-decode', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, year: 2019, make: 'Toyota', model: 'Camry', trim: 'LE', body_class: 'Sedan/Saloon', raw_body_class: 'Sedan/Saloon' })
      });
    });

    await page.locator('#qf3-vin').fill('4T1B11HK5KU123456');
    await page.locator('#qf3-vin-go').click();
    await page.waitForTimeout(800);

    const state = await page.evaluate(() => window.qf3State.vehicle);
    check('B1: Step 1 VIN persisted in state', state.vin === '4T1B11HK5KU123456', `vin=${state.vin}`);
    check('B2: Step 1 decode populated year', String(state.year) === '2019', `year=${state.year}`);
    check('B3: Step 1 decode populated make', state.make === 'Toyota', `make=${state.make}`);
    check('B4: Step 1 decode populated model', state.model === 'Camry', `model=${state.model}`);

    const statusClass = await page.locator('#qf3-vin-status').getAttribute('class');
    check('B5: Step 1 status shows success', /qf3-vin-success/.test(statusClass || ''), `class=${statusClass}`);

    await ctx.close();
  }

  // ========= C. Step 3 inline VIN visibility =========
  console.log('\n── C. Step 3 inline VIN visibility ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'C');

    // Pre-set vehicle (manual entry, no VIN) and jump to Step 3
    await page.evaluate(() => {
      window.qf3State.vehicle.year = '2024';
      window.qf3State.vehicle.make = 'Toyota';
      window.qf3State.vehicle.model = 'Camry';
      window.qf3State.vehicle.trim = 'LE';
      window.qf3State.vehicle.body_type = 'sedan';
      window.qf3State.vehicle.body_type_source = 'manual';
      window.qf3State.vehicle.vin = null;
      // Fill required step 3 contact fields
      const phone = document.getElementById('qf3-phone');
      const zip = document.getElementById('qf3-zip');
      if (phone) { phone.value = '4076532775'; phone.dispatchEvent(new Event('input', { bubbles: true })); }
      if (zip) { zip.value = '32771'; zip.dispatchEvent(new Event('input', { bubbles: true })); }
      // pref contact already defaults to text
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(3);
    });
    await page.waitForTimeout(400);

    // C1: insurance toggle off → block hidden
    const blockHiddenInit = await page.locator('#qf3-ins-vin-block').evaluate(el => el.style.display === 'none' || el.offsetParent === null);
    check('C1: VIN block hidden when insurance OFF', blockHiddenInit);

    // Toggle insurance ON via the checkbox (state-driven)
    await page.evaluate(() => {
      const tog = document.getElementById('qf3-insurance-toggle');
      if (tog && !tog.checked) tog.click();
    });
    await page.waitForTimeout(200);

    // C2: insurance ON + VIN empty → block visible
    const blockVisibleAfter = await page.locator('#qf3-ins-vin-block').evaluate(el => el.style.display !== 'none' && el.offsetParent !== null);
    check('C2: VIN block visible when insurance ON + vin empty', blockVisibleAfter);

    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step3-insurance-vin-empty.png'), fullPage: false });

    // C3: insurance ON + VIN already populated → block hidden
    await page.evaluate(() => {
      window.qf3State.vehicle.vin = 'PRESETVINPRESET00';
      if (typeof window.qf3CheckStep3Validity === 'function') window.qf3CheckStep3Validity();
    });
    await page.waitForTimeout(150);
    const blockHiddenWithVin = await page.locator('#qf3-ins-vin-block').evaluate(el => el.style.display === 'none' || el.offsetParent === null);
    check('C3: VIN block hidden when insurance ON + vin already present', blockHiddenWithVin);

    await ctx.close();
  }

  // ========= D. Step 3 inline VIN decode SUCCESS =========
  console.log('\n── D. Step 3 inline VIN decode (success path) ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'D');
    await page.route('**/webhook/proset/vin-decode', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, year: 2020, make: 'Honda', model: 'Civic', trim: 'EX', body_class: 'Sedan/Saloon', raw_body_class: 'Sedan/Saloon' })
      });
    });

    await page.evaluate(() => {
      window.qf3State.vehicle = { year: null, make: null, model: null, trim: null, vin: null, body_type: 'unknown', body_type_source: 'unknown', manual_vehicle_entry: false };
      const phone = document.getElementById('qf3-phone');
      const zip = document.getElementById('qf3-zip');
      if (phone) { phone.value = '4076532775'; phone.dispatchEvent(new Event('input', { bubbles: true })); }
      if (zip) { zip.value = '32771'; zip.dispatchEvent(new Event('input', { bubbles: true })); }
      // Set required insurance fields so VIN is the only blocker
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(3);
    });
    await page.waitForTimeout(300);

    // Toggle insurance ON
    await page.evaluate(() => {
      const tog = document.getElementById('qf3-insurance-toggle');
      if (tog && !tog.checked) tog.click();
    });
    await page.waitForTimeout(200);

    // Fill insurance required fields (set state.insurance directly to avoid
    // relying on specific <select> option values)
    await page.evaluate(() => {
      window.qf3State.insurance.policyholder_name = 'John Doe';
      window.qf3State.insurance.carrier = 'state_farm';
      window.qf3State.insurance.deductible = '500';
      window.qf3State.insurance.policy_number = 'POL-123-XYZ';
      if (typeof window.qf3CheckStep3Validity === 'function') window.qf3CheckStep3Validity();
    });
    await page.waitForTimeout(150);

    // Continue should still be disabled because VIN is missing
    const blockedBefore = await page.locator('#qf3-next-3').evaluate(el => el.disabled);
    check('D1: Continue blocked when insurance complete but VIN missing', blockedBefore === true);

    // Type VIN and decode
    await page.locator('#qf3-ins-vin-input').fill('1HGBH41JXMN109186');
    await page.locator('#qf3-ins-vin-decode').click();
    await page.waitForTimeout(800);

    const newVin = await page.evaluate(() => window.qf3State.vehicle.vin);
    check('D2: state.vehicle.vin set after inline decode', newVin === '1HGBH41JXMN109186', `vin=${newVin}`);

    const newYear = await page.evaluate(() => String(window.qf3State.vehicle.year || ''));
    check('D3: state.vehicle.year set after inline decode', newYear === '2020', `year=${newYear}`);

    const statusText = await page.locator('#qf3-ins-vin-status').textContent();
    check('D4: status feedback shows decoded vehicle', /Honda/.test(statusText || '') && /Civic/.test(statusText || ''), `text="${statusText}"`);

    const blockHidden = await page.locator('#qf3-ins-vin-block').evaluate(el => el.style.display === 'none' || el.offsetParent === null);
    check('D5: VIN block auto-hidden after successful decode', blockHidden);

    const blockedAfter = await page.locator('#qf3-next-3').evaluate(el => el.disabled);
    check('D6: Continue enabled after inline decode unblocks gate', blockedAfter === false);

    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step3-insurance-vin-decoded.png'), fullPage: false });

    await ctx.close();
  }

  // ========= E. Step 3 inline VIN decode FAILURE =========
  console.log('\n── E. Step 3 inline VIN decode (failure path) ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'E');
    await page.route('**/webhook/proset/vin-decode', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, error: 'Invalid VIN format' })
      });
    });

    await page.evaluate(() => {
      window.qf3State.vehicle = { year: null, make: null, model: null, trim: null, vin: null, body_type: 'unknown', body_type_source: 'unknown', manual_vehicle_entry: false };
      const phone = document.getElementById('qf3-phone');
      const zip = document.getElementById('qf3-zip');
      if (phone) { phone.value = '4076532775'; phone.dispatchEvent(new Event('input', { bubbles: true })); }
      if (zip) { zip.value = '32771'; zip.dispatchEvent(new Event('input', { bubbles: true })); }
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(3);
    });
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const tog = document.getElementById('qf3-insurance-toggle');
      if (tog && !tog.checked) tog.click();
      window.qf3State.insurance.policyholder_name = 'John Doe';
      window.qf3State.insurance.carrier = 'state_farm';
      window.qf3State.insurance.deductible = '500';
      window.qf3State.insurance.policy_number = 'POL-123-XYZ';
      if (typeof window.qf3CheckStep3Validity === 'function') window.qf3CheckStep3Validity();
    });
    await page.waitForTimeout(200);

    // Type a 17-char VIN that will be rejected by the (stubbed) decoder
    await page.locator('#qf3-ins-vin-input').fill('1ZZZZZZZZZZZZZZZZ');
    await page.locator('#qf3-ins-vin-decode').click();
    await page.waitForTimeout(600);

    const statusClass = await page.locator('#qf3-ins-vin-status').getAttribute('class');
    check('E1: failure status has qf3-vin-error class', /qf3-vin-error/.test(statusClass || ''), `class=${statusClass}`);

    const statusText = await page.locator('#qf3-ins-vin-status').textContent();
    check('E2: failure shows error text', /Invalid VIN|Decode failed|fail/i.test(statusText || ''), `text="${statusText}"`);

    const blocked = await page.locator('#qf3-next-3').evaluate(el => el.disabled);
    check('E3: Continue still blocked after failed decode', blocked === true);

    const vin = await page.evaluate(() => window.qf3State.vehicle.vin);
    check('E4: state.vehicle.vin not set after failed decode', !vin, `vin=${vin}`);

    // Now test length-failure path (less than 17 chars)
    await page.locator('#qf3-ins-vin-input').fill('SHORT');
    await page.locator('#qf3-ins-vin-decode').click();
    await page.waitForTimeout(300);
    const shortText = await page.locator('#qf3-ins-vin-status').textContent();
    check('E5: short VIN length error message', /17 characters/.test(shortText || ''), `text="${shortText}"`);

    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step3-insurance-vin-failed.png'), fullPage: false });

    await ctx.close();
  }

  // ========= F. Encoding cleanup on Step 4 review =========
  console.log('\n── F. Encoding cleanup ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'F');

    await page.evaluate(() => {
      window.qf3State.vehicle = { year: '2024', make: 'Toyota', model: 'Camry', trim: 'LE', vin: '4T1B11HK5KU123456', body_type: 'sedan', body_type_source: 'vin_decode', manual_vehicle_entry: false };
      window.qf3State.damage = { glass_area: 'windshield', service_type: 'chip_repair', chip_count: '2', side: null, window_position: null, condition: null, features: [], pickup_rear_glass_type: null, photo_url: null };
      window.qf3State.contact = { phone: '4076532775', email: null, zip: '32771', city_detected: 'Sanford', preferred_contact: 'text', preferred_date: null };
      window.qf3State.insurance = { filing_claim: false, carrier: null, deductible: null, policy_number: null, claim_number: null, date_of_loss: null, policyholder_name: null };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(4);
      if (typeof window.qf3RenderSummary === 'function') window.qf3RenderSummary();
    });
    await page.waitForTimeout(300);

    const stepText = await page.locator('#qf3-step-4').textContent();
    const hasMojibakeAcirc = /Â/.test(stepText || '');
    const hasMojibakeAtilde = /Ã/.test(stepText || '');
    check('F1: no "Â" mojibake in Step 4 review', !hasMojibakeAcirc, hasMojibakeAcirc ? 'FOUND Â' : 'clean');
    check('F2: no "Ã" mojibake in Step 4 review', !hasMojibakeAtilde, hasMojibakeAtilde ? 'FOUND Ã' : 'clean');

    // Confirm the proper middle-dot · is rendered (vehicle meta line uses it)
    const vehicleMeta = await page.locator('#qf3-rv-vehicle-meta').textContent();
    const hasDot = /·/.test(vehicleMeta || '');
    check('F3: vehicle meta has proper · separator', hasDot, `text="${vehicleMeta}"`);

    // Confirm the request-id arrow line uses proper → (no longer mojibake â†→)
    const submitId = await page.locator('#qf3-submit-id').textContent();
    const hasArrow = /→/.test(submitId || '');
    const hasMojibakeArrow = /â†|â€/.test(submitId || '');
    check('F4: submit-id has proper → arrow', hasArrow, `text="${submitId}"`);
    check('F5: submit-id has no mojibake arrow', !hasMojibakeArrow, `text="${submitId}"`);

    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step4-review-clean.png'), fullPage: false });

    await ctx.close();
  }

  // ========= G. Header brand mark inline SVG =========
  console.log('\n── G. Header brand mark ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'G');

    const hasSvg = await page.locator('.qf3-brand-mark svg').count();
    check('G1: .qf3-brand-mark contains an inline <svg>', hasSvg > 0, `count=${hasSvg}`);

    const innerHtml = await page.locator('.qf3-brand-mark').first().innerHTML();
    check('G2: .qf3-brand-mark inner HTML is non-empty', (innerHtml || '').trim().length > 0);

    // Old pseudo-element shape: pseudo-elements are not in DOM, but we can check
    // computed styles for the ::before to ensure it has no `content` (or is none).
    const beforeContent = await page.locator('.qf3-brand-mark').first().evaluate(el => {
      const cs = getComputedStyle(el, '::before');
      return cs.content;
    });
    // Without the rule, content === 'none'. (Old rule set content: '')
    check('G3: old ::before pseudo-shape removed (content is none)', beforeContent === 'none' || beforeContent === '"none"', `content=${beforeContent}`);

    await page.locator('.qf3-brand').first().screenshot({ path: path.join(OUT, 'qf3-v37-header-1280.png') });

    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(375, 812, 'G-mobile');
    await page.locator('.qf3-brand').first().screenshot({ path: path.join(OUT, 'qf3-v37-header-375.png') });
    await ctx.close();
  }

  // ========= H. White divider investigation =========
  console.log('\n── H. White divider screenshots ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'H1280');
    // Hero / Step 1
    await page.screenshot({ path: path.join(OUT, 'qf3-v37-hero-step1-1280.png'), fullPage: false });
    // Step 2
    await page.evaluate(() => {
      window.qf3State.vehicle = { year: '2024', make: 'Toyota', model: 'Camry', trim: 'LE', vin: null, body_type: 'sedan', body_type_source: 'manual', manual_vehicle_entry: false };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(2);
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step2-1280.png'), fullPage: true });

    // Step 3 standard
    await page.evaluate(() => {
      window.qf3State.damage = { glass_area: 'windshield', service_type: 'replacement', chip_count: null, side: null, window_position: null, condition: null, features: [], pickup_rear_glass_type: null, photo_url: null };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(3);
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step3-1280.png'), fullPage: true });

    // Step 4 review
    await page.evaluate(() => {
      window.qf3State.contact = { phone: '4076532775', email: null, zip: '32771', city_detected: 'Sanford', preferred_contact: 'text', preferred_date: null };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(4);
      if (typeof window.qf3RenderSummary === 'function') window.qf3RenderSummary();
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step4-1280.png'), fullPage: true });

    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(375, 812, 'H375');
    await page.screenshot({ path: path.join(OUT, 'qf3-v37-hero-step1-375.png'), fullPage: false });
    await page.evaluate(() => {
      window.qf3State.vehicle = { year: '2024', make: 'Toyota', model: 'Camry', trim: 'LE', vin: null, body_type: 'sedan', body_type_source: 'manual', manual_vehicle_entry: false };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(2);
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'qf3-v37-step2-375.png'), fullPage: true });
    await ctx.close();
  }

  // ========= I. V3.6 regression =========
  console.log('\n── I. V3.6 regression ──');
  {
    const { ctx, page } = await newPage(1280, 900, 'I');

    await page.evaluate(() => {
      window.qf3State.vehicle = { year: '2024', make: 'Toyota', model: 'Camry', trim: 'LE', vin: null, body_type: 'sedan', body_type_source: 'manual', manual_vehicle_entry: false };
      if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(2);
    });
    await page.waitForTimeout(300);
    await page.locator('#qf3-step-2 .qf3-glass-card[data-glass="windshield"]').click();
    await page.waitForTimeout(200);

    const serviceValues = await page.$$eval('input[name="qf3-windshield-service"]', els => els.map(e => e.value));
    check('I1: 2 service cards (chip_repair + replacement)',
      serviceValues.length === 2 && serviceValues.includes('chip_repair') && serviceValues.includes('replacement'),
      `values=${serviceValues.join(',')}`);

    const replaceFollowup = await page.locator('#qf3-q-replace-followup').count();
    check('I2: replace-followup absent', replaceFollowup === 0);

    await page.locator('input[name="qf3-windshield-service"][value="chip_repair"]').check();
    await page.waitForTimeout(150);
    const chipCountValues = await page.$$eval('input[name="qf3-chip-count"]', els => els.map(e => e.value));
    check('I3: chip_count has 3 options (1/2/3)', chipCountValues.length === 3 && chipCountValues.join(',') === '1,2,3', `values=${chipCountValues.join(',')}`);

    // Step 3 has no top customer_name field
    await page.evaluate(() => { if (typeof window.qf3GoToStep === 'function') window.qf3GoToStep(3); });
    await page.waitForTimeout(200);
    const customerName = await page.locator('#qf3-customer-name').count();
    check('I4: top-level customer_name field absent on Step 3', customerName === 0);

    // V3.4 phone regression
    const phoneHref = await page.locator('a[href^="tel:"]').first().getAttribute('href');
    check('I5: phone CTA uses 4076532775', /4076532775/.test(phoneHref || ''), `href=${phoneHref}`);

    await ctx.close();
  }

  // ========= J. Page errors =========
  console.log('\n── J. Page errors ──');
  check('J1: 0 page errors across all viewports', errors.length === 0, errors.length ? errors.join(' | ').slice(0, 400) : '');

  // Summary
  await browser.close();
  const passed = checks.filter(c => c.ok).length;
  const total = checks.length;
  console.log('\n────────────────────────────────────────');
  console.log(`Result: ${passed}/${total} PASS`);
  if (errors.length) {
    console.log(`Page errors: ${errors.length}`);
    errors.slice(0, 10).forEach(e => console.log('  ', e));
  }
  process.exit(passed === total && errors.length === 0 ? 0 : 1);
})().catch(e => { console.error('Smoke crashed:', e); process.exit(2); });
