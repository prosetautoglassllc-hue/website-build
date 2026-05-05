#!/usr/bin/env node
const { chromium } = require('playwright');
const path = require('path');

const CHROMIUM = 'C:\\Users\\benkn\\AppData\\Local\\ms-playwright\\chromium-1217\\chrome-win64\\chrome.exe';
(async () => {
  const browser = await chromium.launch({ executablePath: CHROMIUM });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSERR: ' + m.text()); });

  await page.goto('http://prosetautoglass.local/quote-request-2/', { waitUntil: 'networkidle' });
  console.log('page loaded, version:', await page.evaluate(() => window.qf3State?.source?.form_version));

  // Walk through manual entry chip-repair flow
  await page.evaluate(() => {
    // Set state directly to skip all the slow UI input — sufficient for submit-state test
    Object.assign(window.qf3State.vehicle, { year: '2019', make: 'Toyota', model: 'Camry', trim: '', vin: '', body_type: 'sedan', body_type_source: 'manual', manual_vehicle_entry: true });
    Object.assign(window.qf3State.damage, { glass_area: 'windshield', service_type: 'chip_repair', damage_type: 'chip', chip_count: '1' });
    Object.assign(window.qf3State.contact, { phone: '5555550100', email: 'owner-debug@example.com', zip: '32771', preferred_contact: 'text' });
    window.qf3State.client_request_id = 'QR-V38OWNERDEBUG-' + Date.now();
  });

  // Jump to step 4 directly
  await page.evaluate(() => window.qf3GoToStep(4));
  await page.waitForTimeout(800);

  console.log('clicking submit...');
  const startMs = Date.now();
  await page.click('#qf3-submit');

  // Poll for success class up to 18s
  let elapsed = 0, finalState = 'TIMEOUT';
  while (elapsed < 18000) {
    const cls = await page.evaluate(() => document.getElementById('qf3-submit')?.className || '');
    if (cls.includes('is-success')) { finalState = 'SUCCESS'; break; }
    if (cls.includes('is-error') || cls.includes('is-failed')) { finalState = 'ERROR'; break; }
    await page.waitForTimeout(200);
    elapsed = Date.now() - startMs;
  }
  console.log(`submit reached ${finalState} in ${elapsed}ms`);
  await page.screenshot({ path: 'v38-owner-debug-final.png', fullPage: false });
  console.log('errors:', errors.length, errors.slice(0,5));
  await browser.close();
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
