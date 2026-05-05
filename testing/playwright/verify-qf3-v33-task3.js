const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 1100 } });
  p.on('pageerror', err => console.error('[pageerror]', err.message));

  console.log('--- V3.3 TASK 3: FRONTEND CHANGES ---');

  // === Test 3.1: Windshield service_type — chip_repair path ===
  await p.goto('http://prosetautoglass.local/quote-request-2/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  await p.evaluate(() => {
    Object.assign(window.qf3State.vehicle, { year:'2024', make:'Toyota', model:'Camry', body_type:'sedan', body_type_source:'model_lookup' });
    window.qf3GoToStep(2);
  });
  await p.waitForTimeout(400);
  await p.click('.qf3-glass-card[data-glass="windshield"]');
  await p.waitForTimeout(300);

  var serviceCards = await p.$$eval('.qf3-service-card', els => els.length);
  console.log('Test 3.1a: Service cards rendered:', serviceCards, '(expect 3)');

  await p.click('input[name="qf3-windshield-service"][value="chip_repair"]');
  await p.waitForTimeout(300);
  var chipFollowupVisible = await p.$eval('#qf3-q-chip-followup', el => !el.hidden);
  console.log('Test 3.1b: Chip followup visible after picking chip_repair:', chipFollowupVisible, '(expect true)');
  var stateService = await p.evaluate(() => window.qf3State.damage.service_type);
  console.log('Test 3.1c: state.damage.service_type:', stateService, '(expect "chip_repair")');
  var nextEnabled = await p.$eval('#qf3-next-2', el => !el.disabled);
  console.log('Test 3.1d: Continue enabled with just service_type=chip_repair (no follow-ups):', nextEnabled, '(expect true)');

  // === Test 3.1e: Replacement path requires damage_type ===
  await p.click('input[name="qf3-windshield-service"][value="replacement"]');
  await p.waitForTimeout(300);
  var replaceFollowupVisible = await p.$eval('#qf3-q-replace-followup', el => !el.hidden);
  console.log('Test 3.1e: Replacement followup visible:', replaceFollowupVisible, '(expect true)');
  var nextDisabledRep = await p.$eval('#qf3-next-2', el => el.disabled);
  console.log('Test 3.1f: Continue disabled (replacement, no damage_type):', nextDisabledRep, '(expect true)');
  await p.click('input[name="qf3-replace-damage"][value="crack"]');
  await p.waitForTimeout(200);
  var nextEnabledRep = await p.$eval('#qf3-next-2', el => !el.disabled);
  console.log('Test 3.1g: Continue enabled (replacement + damage_type=crack):', nextEnabledRep, '(expect true)');

  // === Test 3.2: customer_name field on Step 3 ===
  await p.evaluate(() => window.qf3GoToStep(3));
  await p.waitForTimeout(300);
  var nameField = await p.$('#qf3-customer-name');
  console.log('Test 3.2a: customer_name field exists:', !!nameField, '(expect true)');
  await p.fill('#qf3-phone', '4076532775');
  await p.fill('#qf3-zip', '32708');
  await p.waitForTimeout(300);
  var nextDisabledNoName = await p.$eval('#qf3-next-3', el => el.disabled);
  console.log('Test 3.2b: Continue disabled with phone+zip but no name:', nextDisabledNoName, '(expect true)');
  await p.fill('#qf3-customer-name', 'Test User');
  await p.waitForTimeout(200);
  var nextEnabledName = await p.$eval('#qf3-next-3', el => !el.disabled);
  console.log('Test 3.2c: Continue enabled with name+phone+zip:', nextEnabledName, '(expect true)');

  // === Test 3.5: test_mode flag ===
  await p.goto('http://prosetautoglass.local/quote-request-2/?test_mode=1&test_run_id=V3.3-TEST-001', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  var bannerExists = await p.$('#qf3-test-mode-banner');
  console.log('Test 3.5a: Test mode banner visible:', !!bannerExists, '(expect true)');
  var testState = await p.evaluate(() => ({ test_mode: window.qf3State.test_mode, test_run_id: window.qf3State.test_run_id }));
  console.log('Test 3.5b: state.test_mode:', testState.test_mode, '(expect true)');
  console.log('Test 3.5c: state.test_run_id:', testState.test_run_id, '(expect "V3.3-TEST-001")');

  // === Test 3.3 + 3.4: Fleet form changes ===
  await p.goto('http://prosetautoglass.local/fleet-quote/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  var paymentTermsExists = await p.$('#flq1-payment-terms').catch(() => null);
  console.log('Test 3.3: Net payment terms field removed:', !paymentTermsExists, '(expect true)');

  var numVehiclesOptions = await p.$$eval('#flq1-num-vehicles option', els => els.map(e => e.value).filter(v => v));
  console.log('Test 3.4: # of vehicles options:', numVehiclesOptions);
  var has1 = numVehiclesOptions.includes('1');
  var has24 = numVehiclesOptions.includes('2-4');
  console.log('Test 3.4a: "1" option present:', has1, '(expect true)');
  console.log('Test 3.4b: "2-4" option present:', has24, '(expect true)');

  // Fill fleet form with "1 vehicle" + submit (test_mode for safety)
  await p.goto('http://prosetautoglass.local/fleet-quote/?test_mode=1', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  var fleetBanner = await p.$('#qf3-test-mode-banner');
  console.log('Test 3.5d: Fleet form test mode banner visible:', !!fleetBanner, '(expect true)');

  await p.fill('#flq1-company-name', 'Test Co V3.3');
  await p.selectOption('#flq1-company-type', 'Dealership');
  await p.fill('#flq1-contact-name', 'Test Owner');
  await p.fill('#flq1-contact-role', 'Manager');
  await p.fill('#flq1-phone', '4076532775');
  await p.fill('#flq1-email', 'test@example.com');
  await p.selectOption('#flq1-num-vehicles', '1');
  await p.selectOption('#flq1-frequency', 'One-time');
  await p.check('input[name="flq1-vehicle-types"][value="sedan"]');
  await p.fill('#flq1-service-location', '123 Test St');
  await p.fill('#flq1-zip', '32801');
  await p.waitForTimeout(400);
  var fleetSubmitDisabled = await p.$eval('#flq1-submit', el => el.disabled);
  console.log('Test 3.4c: Fleet submit enabled with "1 vehicle":', !fleetSubmitDisabled, '(expect true)');

  await p.screenshot({ path: 'C:/Users/benkn/projects/autobolt/qf3-v33-task3-fleet.png', fullPage: true });

  // Quick chip+name+test_mode end-to-end (just check state, don't submit live)
  await p.goto('http://prosetautoglass.local/quote-request-2/?test_mode=1', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  await p.evaluate(() => {
    Object.assign(window.qf3State.vehicle, { year:'2024', make:'Toyota', model:'Camry', body_type:'sedan', body_type_source:'model_lookup' });
    Object.assign(window.qf3State.damage, { glass_area:'windshield', service_type:'chip_repair', damage_type:'chip', chip_count:'2', chip_location:'driver', chip_size_confirmed:'yes' });
    Object.assign(window.qf3State.contact, { customer_name:'Owner UAT', phone:'+14076532775', zip:'32708', city_detected:'Winter Springs' });
    window.qf3GoToStep(4);
  });
  await p.waitForTimeout(400);
  var summaryDamage = await p.$eval('#qf3-rv-damage-meta', el => el.textContent);
  console.log('Chip review meta:', summaryDamage, '(expect "Chip repair · 2 chips · driver side · < quarter size")');
  var summaryContact = await p.$eval('#qf3-rv-contact', el => el.textContent);
  console.log('Contact review:', summaryContact, '(expect "Owner UAT")');

  await p.screenshot({ path: 'C:/Users/benkn/projects/autobolt/qf3-v33-task3-review.png', fullPage: true });

  await b.close();
})();
