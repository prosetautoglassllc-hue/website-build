
// =============================================================================
// FLEET QUOTE V1 — B2B single-page form (Phase D)
// Target page: /fleet-quote/ (created via wp_insert_post if absent)
// Runner command: proset build-fleet-quote-v1
// CSS prefix: flq1-
// Single-page form (no wizard), submits to n8n staging with lead_type:"fleet"
// Visual aesthetic: Industrial Precision — reuses qf3 palette + qf3_footer_trust()
// =============================================================================

// Section function: Hero (sticky header + page intro + trust strip)
function flq1_hero() {
	$css = <<<'FLQ1HEROCSS'
/* Fleet Quote V1 — Hero */
.flq1-header{position:sticky;top:0;z-index:50;background:linear-gradient(180deg,rgba(13,13,13,.96),rgba(13,13,13,.86));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,.08);font-family:'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.92)}
.flq1-header *,.flq1-header *::before,.flq1-header *::after{box-sizing:border-box}
.flq1-header-inner{max-width:1240px;margin:0 auto;padding:14px 28px;display:flex;justify-content:space-between;align-items:center;gap:24px}
.flq1-brand{display:flex;align-items:center;gap:10px;text-decoration:none}
.flq1-brand-mark{width:30px;height:30px;background:#F2C200;border-radius:5px;position:relative;overflow:hidden;box-shadow:0 6px 18px rgba(242,194,0,.30);flex-shrink:0}
.flq1-brand-mark::before{content:'';position:absolute;inset:6px;border:1.5px solid #0D0D0D;border-radius:2px}
.flq1-brand-mark::after{content:'';position:absolute;left:50%;top:6px;bottom:6px;width:1.5px;background:#0D0D0D}
.flq1-brand-name{font:900 19px/1 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:1.1px;text-transform:uppercase;margin:0}
.flq1-brand-name span{color:#F2C200}
.flq1-brand-pill{display:inline-flex;align-items:center;font:700 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;padding:6px 10px;border:1px solid rgba(242,194,0,.30);border-radius:4px;background:rgba(242,194,0,.04);margin-left:6px}
.flq1-meta{display:flex;align-items:center;gap:18px}
.flq1-phone-cta{display:inline-flex;align-items:center;gap:7px;font:600 13px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;text-decoration:none;padding:8px 14px;border:1px solid rgba(242,194,0,.30);border-radius:6px;background:rgba(242,194,0,.04);transition:all .15s}
.flq1-phone-cta:hover{background:rgba(242,194,0,.10);border-color:#F2C200;color:#F2C200}
.flq1-phone-cta svg{display:block;flex-shrink:0}

.flq1-intro{background:#0D0D0D;color:#fff;padding:64px 28px 48px;font-family:'Inter','Helvetica Neue',sans-serif;border-bottom:1px dotted rgba(242,194,0,.12)}
.flq1-intro-shell{max-width:1100px;margin:0 auto}
.flq1-eyebrow{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);letter-spacing:1.6px;text-transform:uppercase;margin-bottom:14px;display:inline-block;padding-bottom:5px;border-bottom:1px dotted rgba(242,194,0,.30)}
.flq1-h1{font:900 48px/1.0 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:-.5px;margin:0 0 14px;text-transform:uppercase;max-width:880px}
.flq1-sub{font:400 16px/1.55 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.72);margin:0;max-width:680px}

.flq1-trust-strip{display:flex;flex-wrap:wrap;align-items:center;gap:18px;margin-top:28px;padding-top:22px;border-top:1px dotted rgba(242,194,0,.12)}
.flq1-trust-item{display:inline-flex;align-items:center;gap:8px;font:500 12px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.72);letter-spacing:.6px;text-transform:uppercase}
.flq1-trust-item.gold{color:#F2C200}
.flq1-trust-item svg{width:13px;height:13px;display:block;color:#F2C200}
.flq1-trust-divider{width:1px;height:14px;background:rgba(255,255,255,.12)}

@media(max-width:768px){
	.flq1-header-inner{padding:14px 18px}
	.flq1-brand-pill{display:none}
	.flq1-intro{padding:42px 16px 32px}
	.flq1-h1{font-size:32px}
	.flq1-sub{font-size:14px}
	.flq1-trust-divider{display:none}
}
FLQ1HEROCSS;

	$ph_svg = '<svg width="13" height="13" viewBox="0 0 15 15" fill="none"><path d="M13.5 10.8c-.3-.4-1.8-1.4-2.3-1.5-.5-.1-.9.2-1.2.5-.3.3-.5.4-.8.3-1-.4-2.6-1.8-3.3-2.8-.2-.3-.1-.6.2-.8.3-.2.7-.5.7-1 0-.5-.8-2.1-1.2-2.4-.4-.3-.7-.3-1-.3C4 2.8 2.5 4 2.5 5.5c0 1.8 1.2 4.5 3.4 6.5 2.2 2 5.1 3 6.8 3 1.5 0 2.5-1.2 2.5-1.8 0-.4-.2-.8-.7-2.4z" fill="currentColor"/></svg>';
	$star_svg = '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M6 1l1.4 3 3.2.3-2.3 2.2.7 3.2L6 8.2 3 9.7l.7-3.2L1.4 4.3l3.2-.3z"/></svg>';
	$check_svg = '<svg viewBox="0 0 13 13" fill="none"><path d="M2 6.5l3 3 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

	$html = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">'
		. '<style>' . $css . '</style>'
		. '<header class="flq1-header" id="flq1-header">'
		.   '<div class="flq1-header-inner">'
		.     '<a href="#" class="flq1-brand">'
		.       '<div class="flq1-brand-mark"></div>'
		.       '<div class="flq1-brand-name">PRO<span>SET</span></div>'
		.       '<span class="flq1-brand-pill">FLEET QUOTE</span>'
		.     '</a>'
		.     '<div class="flq1-meta">'
		.       '<a href="tel:+14076532775" class="flq1-phone-cta">' . $ph_svg . ' 407.653.2775</a>'
		.     '</div>'
		.   '</div>'
		. '</header>'
		. '<section class="flq1-intro">'
		.   '<div class="flq1-intro-shell">'
		.     '<div class="flq1-eyebrow">FLEET &middot; DEALERSHIP &middot; BODY SHOP</div>'
		.     '<h1 class="flq1-h1">Volume pricing for fleet, dealerships &amp; body shops</h1>'
		.     '<p class="flq1-sub">Get competitive rates and account terms when you service multiple vehicles. Fill out the form below &mdash; we&rsquo;ll be in touch within 1 business hour.</p>'
		.     '<div class="flq1-trust-strip">'
		.       '<span class="flq1-trust-item gold">' . str_repeat( $star_svg, 5 ) . ' 5.0</span>'
		.       '<span class="flq1-trust-divider"></span>'
		.       '<span class="flq1-trust-item">105 reviews</span>'
		.       '<span class="flq1-trust-divider"></span>'
		.       '<span class="flq1-trust-item">' . $check_svg . ' FDACS Licensed</span>'
		.       '<span class="flq1-trust-divider"></span>'
		.       '<span class="flq1-trust-item">Central Florida</span>'
		.     '</div>'
		.   '</div>'
		. '</section>';

	return [
		'id' => eid(),
		'elType' => 'section',
		'isInner' => false,
		'settings' => [
			'layout' => 'full_width',
			'padding' => pad(0,0,0,0),
			'column_gap' => 'no',
			'background_background' => 'classic',
			'background_color' => '#0D0D0D',
		],
		'elements' => [ col( 100, [ w_raw( $html ) ] ) ],
	];
}

// Section function: Single-page fleet form
function flq1_form() {
	$css = <<<'FLQ1FORMCSS'
/* Fleet Quote V1 — Form */
.flq1-form{padding:56px 28px 72px;background:#0D0D0D;color:#fff;font-family:'Inter','Helvetica Neue',sans-serif;box-sizing:border-box}
.flq1-form *,.flq1-form *::before,.flq1-form *::after{box-sizing:border-box}
.flq1-form-shell{max-width:1100px;margin:0 auto}

.flq1-section{margin-bottom:36px;padding-bottom:32px;border-bottom:1px dotted rgba(242,194,0,.12)}
.flq1-section:last-of-type{border-bottom:0;padding-bottom:0;margin-bottom:24px}
.flq1-section-head{margin-bottom:20px;display:flex;justify-content:space-between;align-items:end;gap:18px}
.flq1-section-h2{font:800 26px/1 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:.4px;text-transform:uppercase;margin:0}
.flq1-section-tag{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;padding:7px 11px;border:1px solid rgba(242,194,0,.30);border-radius:4px;background:rgba(242,194,0,.04);white-space:nowrap}

.flq1-fields{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.flq1-fields.full{grid-template-columns:1fr}
.flq1-fields .flq1-field-full{grid-column:1 / -1}
.flq1-field{position:relative}
.flq1-field-label{font:600 9.5px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;margin-bottom:7px}
.flq1-field-label .req{color:#FF9800;font-weight:700}
.flq1-field-label .opt{color:rgba(255,255,255,.42);font-weight:500}
.flq1-input,.flq1-select,.flq1-textarea{width:100%;background:#1A1F25;color:#fff;border:1px solid rgba(255,255,255,.08);border-radius:6px;padding:13px 14px;font:500 14px/1.2 'Inter','Helvetica Neue',sans-serif;transition:border-color .15s,background .15s;font-family:inherit}
.flq1-textarea{min-height:110px;resize:vertical;line-height:1.5}
.flq1-select{cursor:pointer;appearance:none;-webkit-appearance:none;-moz-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M3 5l4 4 4-4' stroke='%23F2C200' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;padding-right:38px}
.flq1-input:focus,.flq1-select:focus,.flq1-textarea:focus{outline:0;border-color:#F2C200;background:#14181D;box-shadow:0 0 0 3px rgba(242,194,0,.12)}
.flq1-input::placeholder,.flq1-textarea::placeholder{color:rgba(255,255,255,.32)}

/* Vehicle types checkbox grid */
.flq1-checkgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.flq1-check{position:relative;display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid rgba(255,255,255,.08);border-radius:6px;background:#14181D;cursor:pointer;transition:all .15s;font:600 12px/1 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.82);text-transform:uppercase;letter-spacing:.4px}
.flq1-check:hover{border-color:rgba(242,194,0,.40);background:#1A1F25}
.flq1-check input{appearance:none;-webkit-appearance:none;width:16px;height:16px;border:1.5px solid rgba(255,255,255,.32);border-radius:3px;background:transparent;cursor:pointer;flex-shrink:0;position:relative;transition:all .15s}
.flq1-check input:checked{background:#F2C200;border-color:#F2C200}
.flq1-check input:checked::after{content:'';position:absolute;left:4px;top:1px;width:4px;height:8px;border:solid #0D0D0D;border-width:0 2px 2px 0;transform:rotate(45deg)}
.flq1-check:has(input:checked){border-color:#F2C200;background:rgba(242,194,0,.06);color:#fff}

/* Submit area */
.flq1-submit-area{margin-top:36px;padding-top:28px;border-top:1px dotted rgba(255,255,255,.08);display:flex;flex-direction:column;align-items:center;gap:14px}
.flq1-submit{font:800 15px/1 'Inter','Helvetica Neue',sans-serif;background:#F2C200;color:#0F172A;padding:18px 44px;border:0;border-radius:8px;letter-spacing:.5px;text-transform:uppercase;cursor:pointer;transition:all .2s;display:inline-flex;align-items:center;gap:12px;box-shadow:0 10px 30px rgba(242,194,0,.25);min-width:280px;justify-content:center}
.flq1-submit:hover:not(:disabled){background:#FFD84D;transform:translateY(-2px);box-shadow:0 14px 36px rgba(242,194,0,.32)}
.flq1-submit:disabled{background:rgba(255,255,255,.08);color:rgba(255,255,255,.42);cursor:not-allowed;box-shadow:none}
.flq1-submit.is-transmitting{background:#4DD0E1;color:#0D0D0D;cursor:wait}
.flq1-submit.is-success{background:#65D072;color:#0D0D0D;cursor:default;box-shadow:0 10px 30px rgba(101,208,114,.25)}
.flq1-submit.is-error{background:#FF9800;color:#0D0D0D}
.flq1-submit .flq1-arrow{font-family:'JetBrains Mono','SF Mono','Menlo',monospace;font-weight:500}
.flq1-submit-id{font:500 11px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.42);letter-spacing:1.4px;text-transform:uppercase}
.flq1-submit-id b{color:#F2C200;font-weight:700}

@media(max-width:768px){
	.flq1-form{padding:40px 16px 56px}
	.flq1-fields{grid-template-columns:1fr;gap:14px}
	.flq1-checkgrid{grid-template-columns:1fr 1fr}
	.flq1-section-head{flex-direction:column;align-items:flex-start;gap:8px}
	.flq1-section-h2{font-size:22px}
	.flq1-submit{width:100%;min-width:0;padding:16px 20px;font-size:14px}
}
FLQ1FORMCSS;

	$company_type_options = '<option value="">Select type</option>'
		. '<option value="Dealership">Dealership</option>'
		. '<option value="Body shop">Body shop</option>'
		. '<option value="Fleet operator">Fleet operator</option>'
		. '<option value="Rental">Rental</option>'
		. '<option value="Insurance">Insurance</option>'
		. '<option value="Other">Other</option>';

	$num_vehicles_options = '<option value="">Select range</option>'
		. '<option value="1">1 vehicle</option>'
		. '<option value="2-4">2-4 vehicles</option>'
		. '<option value="5-10">5–10 vehicles</option>'
		. '<option value="11-25">11–25 vehicles</option>'
		. '<option value="26-50">26–50 vehicles</option>'
		. '<option value="50+">50+ vehicles</option>';

	$frequency_options = '<option value="">Select frequency</option>'
		. '<option value="One-time">One-time project</option>'
		. '<option value="Monthly">Monthly</option>'
		. '<option value="Weekly">Weekly</option>'
		. '<option value="Ongoing as-needed">Ongoing as-needed</option>';

	$payment_options = '<option value="">Select terms</option>'
		. '<option value="COD">COD (pay on completion)</option>'
		. '<option value="Net 15">Net 15</option>'
		. '<option value="Net 30">Net 30</option>'
		. '<option value="Net 45">Net 45</option>';

	$vehicle_types = [
		'sedan'      => 'Sedan',
		'suv'        => 'SUV',
		'pickup'     => 'Pickup',
		'cargo_van'  => 'Cargo Van',
		'box_truck'  => 'Box Truck',
		'semi_truck' => 'Semi Truck',
	];
	$check_html = '';
	foreach ( $vehicle_types as $val => $label ) {
		$check_html .= '<label class="flq1-check"><input type="checkbox" name="flq1-vehicle-types" value="' . $val . '"><span>' . $label . '</span></label>';
	}

	$html = '<style>' . $css . '</style>'
		. '<section class="flq1-form" id="flq1-form">'
		.   '<div class="flq1-form-shell">'

		// === Section: Company info ===
		.     '<div class="flq1-section">'
		.       '<header class="flq1-section-head">'
		.         '<h2 class="flq1-section-h2">Company info</h2>'
		.         '<span class="flq1-section-tag">001 / 004</span>'
		.       '</header>'
		.       '<div class="flq1-fields">'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-company-name">Company name <span class="req">REQUIRED</span></label>'
		.           '<input class="flq1-input" id="flq1-company-name" type="text" autocomplete="organization" placeholder="e.g. Sunrise Auto Group">'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-company-type">Company type <span class="req">REQUIRED</span></label>'
		.           '<select class="flq1-select" id="flq1-company-type">' . $company_type_options . '</select>'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-contact-name">Contact name <span class="req">REQUIRED</span></label>'
		.           '<input class="flq1-input" id="flq1-contact-name" type="text" autocomplete="name" placeholder="Full name">'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-contact-role">Role / Title <span class="req">REQUIRED</span></label>'
		.           '<input class="flq1-input" id="flq1-contact-role" type="text" autocomplete="organization-title" placeholder="e.g. Service Manager">'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-phone">Phone <span class="req">REQUIRED</span></label>'
		.           '<input class="flq1-input" id="flq1-phone" type="tel" autocomplete="tel" placeholder="(407) 555-0123">'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-email">Email <span class="req">REQUIRED</span></label>'
		.           '<input class="flq1-input" id="flq1-email" type="email" autocomplete="email" placeholder="name@company.com">'
		.         '</div>'
		.       '</div>'
		.     '</div>'

		// === Section: Service needs ===
		.     '<div class="flq1-section">'
		.       '<header class="flq1-section-head">'
		.         '<h2 class="flq1-section-h2">Service needs</h2>'
		.         '<span class="flq1-section-tag">002 / 004</span>'
		.       '</header>'
		.       '<div class="flq1-fields">'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-num-vehicles"># of vehicles <span class="req">REQUIRED</span></label>'
		.           '<select class="flq1-select" id="flq1-num-vehicles">' . $num_vehicles_options . '</select>'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-frequency">Service frequency <span class="req">REQUIRED</span></label>'
		.           '<select class="flq1-select" id="flq1-frequency">' . $frequency_options . '</select>'
		.         '</div>'
		.         '<div class="flq1-field flq1-field-full">'
		.           '<label class="flq1-field-label">Vehicle types <span class="req">REQUIRED &middot; SELECT ALL</span></label>'
		.           '<div class="flq1-checkgrid">' . $check_html . '</div>'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-start-date">Anticipated start date <span class="opt">OPTIONAL</span></label>'
		.           '<input class="flq1-input" id="flq1-start-date" type="date">'
		.         '</div>'
		.       '</div>'
		.     '</div>'

		// === Section: Service location ===
		.     '<div class="flq1-section">'
		.       '<header class="flq1-section-head">'
		.         '<h2 class="flq1-section-h2">Service location</h2>'
		.         '<span class="flq1-section-tag">003 / 004</span>'
		.       '</header>'
		.       '<div class="flq1-fields">'
		.         '<div class="flq1-field flq1-field-full">'
		.           '<label class="flq1-field-label" for="flq1-service-location">Service address <span class="req">REQUIRED</span></label>'
		.           '<input class="flq1-input" id="flq1-service-location" type="text" autocomplete="street-address" placeholder="Street + city — where we&rsquo;ll service the vehicles">'
		.         '</div>'
		.         '<div class="flq1-field">'
		.           '<label class="flq1-field-label" for="flq1-zip">ZIP <span class="req">REQUIRED</span></label>'
		.           '<input class="flq1-input" id="flq1-zip" type="text" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="32801">'
		.         '</div>'
		.       '</div>'
		.     '</div>'

		// === Section: Account preferences ===
		.     '<div class="flq1-section">'
		.       '<header class="flq1-section-head">'
		.         '<h2 class="flq1-section-h2">Account preferences</h2>'
		.         '<span class="flq1-section-tag">004 / 004</span>'
		.       '</header>'
		.       '<div class="flq1-fields">'
		.         '<div class="flq1-field flq1-field-full">'
		.           '<label class="flq1-field-label" for="flq1-notes">Notes / Special requirements <span class="opt">OPTIONAL</span></label>'
		.           '<textarea class="flq1-textarea" id="flq1-notes" placeholder="ADAS recalibration needs, after-hours access, billing contact, anything else..."></textarea>'
		.         '</div>'
		.       '</div>'
		.     '</div>'

		// === Submit area ===
		.     '<div class="flq1-submit-area">'
		.       '<button type="button" class="flq1-submit" id="flq1-submit" disabled>'
		.         '<span class="flq1-submit-label">SEND FLEET QUOTE REQUEST</span>'
		.         '<span class="flq1-arrow">&rarr;</span>'
		.       '</button>'
		.       '<div class="flq1-submit-id"><b>REQ</b> &middot; <span id="flq1-submit-id">FLT-XXXX-2026</span></div>'
		.     '</div>'

		.   '</div>'
		. '</section>';

	// JavaScript — single-page validation + submit
	$js = <<<'FLQ1FORMJS'
(function() {
  // Init state
  window.flq1State = {
    lead_type: 'fleet',
    client_request_id: 'FLT-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + new Date().getFullYear(),
    submitted_at: null,
    fleet: {
      company_name: null,
      company_type: null,
      contact_person: null,
      role: null,
      phone: null,
      email: null,
      num_vehicles: null,
      frequency: null,
      vehicle_types: [],
      start_date: null,
      service_location: null,
      zip: null,
      payment_terms: 'to_be_discussed',
      notes: null
    },
    source: { page_url: location.href, user_agent: navigator.userAgent, form_version: 'v3.3-fleet' },
    test_mode: false,
    test_run_id: null,
    test_owner: null
  };

  // V3.3: test mode detection from URL query string
  (function() {
    var params = new URLSearchParams(location.search);
    var testMode = params.get('test_mode') === '1';
    var testRunId = params.get('test_run_id') || null;
    if (testMode) {
      window.flq1State.test_mode = true;
      window.flq1State.test_run_id = testRunId || ('UAT-' + new Date().toISOString().slice(0,16).replace(/[-:T]/g,'') + '-' + Math.random().toString(36).slice(2,5).toUpperCase());
      window.flq1State.test_owner = 'owner_uat';
      function flq1InstallTestBanner() {
        if (document.getElementById('qf3-test-mode-banner')) return;
        var banner = document.createElement('div');
        banner.id = 'qf3-test-mode-banner';
        banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#FF9800;color:#0D0D0D;font:700 12px/1.3 "JetBrains Mono",monospace;letter-spacing:1.4px;text-transform:uppercase;text-align:center;padding:8px 14px;box-shadow:0 4px 16px rgba(255,152,0,.4)';
        banner.textContent = 'TEST MODE · ' + window.flq1State.test_run_id + ' · submissions will be marked test_mode=true';
        document.body.appendChild(banner);
        document.body.style.paddingTop = '36px';
      }
      if (document.body) {
        flq1InstallTestBanner();
      } else {
        document.addEventListener('DOMContentLoaded', flq1InstallTestBanner);
      }
    }
  })();

  // Update submit button ID
  var idEl = document.getElementById('flq1-submit-id');
  if (idEl) idEl.textContent = window.flq1State.client_request_id;

  // Helper: bind input/select to state.fleet[key]
  function bindField(id, key, opts) {
    opts = opts || {};
    var el = document.getElementById(id);
    if (!el) return;
    var event = (el.tagName === 'SELECT' || el.type === 'date') ? 'change' : 'input';
    el.addEventListener(event, function() {
      var v = el.value;
      if (opts.format === 'phone') {
        var digits = v.replace(/[^0-9]/g, '').slice(0, 10);
        var formatted = digits;
        if (digits.length > 6) formatted = '(' + digits.slice(0,3) + ') ' + digits.slice(3,6) + '-' + digits.slice(6);
        else if (digits.length > 3) formatted = '(' + digits.slice(0,3) + ') ' + digits.slice(3);
        else if (digits.length > 0) formatted = '(' + digits;
        el.value = formatted;
        window.flq1State.fleet[key] = digits.length === 10 ? '+1' + digits : null;
      } else if (opts.format === 'zip') {
        var z = v.replace(/[^0-9]/g, '').slice(0, 5);
        el.value = z;
        window.flq1State.fleet[key] = z.length === 5 ? z : null;
      } else {
        window.flq1State.fleet[key] = v.trim() || null;
      }
      checkValidity();
    });
  }

  // Bind all single fields
  bindField('flq1-company-name', 'company_name');
  bindField('flq1-company-type', 'company_type');
  bindField('flq1-contact-name', 'contact_person');
  bindField('flq1-contact-role', 'role');
  bindField('flq1-phone', 'phone', { format: 'phone' });
  bindField('flq1-email', 'email');
  bindField('flq1-num-vehicles', 'num_vehicles');
  bindField('flq1-frequency', 'frequency');
  bindField('flq1-start-date', 'start_date');
  bindField('flq1-service-location', 'service_location');
  bindField('flq1-zip', 'zip', { format: 'zip' });
  // V3.3: payment_terms field removed; default 'to_be_discussed' set in state init
  bindField('flq1-notes', 'notes');

  // Vehicle types — multi-select checkboxes
  var checkboxes = document.querySelectorAll('input[name="flq1-vehicle-types"]');
  for (var i = 0; i < checkboxes.length; i++) {
    checkboxes[i].addEventListener('change', function() {
      var checked = [];
      var all = document.querySelectorAll('input[name="flq1-vehicle-types"]:checked');
      for (var j = 0; j < all.length; j++) checked.push(all[j].value);
      window.flq1State.fleet.vehicle_types = checked;
      checkValidity();
    });
  }

  // Validity check
  function checkValidity() {
    var f = window.flq1State.fleet;
    var emailOk = f.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email);
    var requiredFilled = !!(
      f.company_name && f.company_type &&
      f.contact_person && f.role &&
      f.phone && emailOk &&
      f.num_vehicles && f.frequency &&
      f.vehicle_types && f.vehicle_types.length > 0 &&
      f.service_location && f.zip
    );
    var btn = document.getElementById('flq1-submit');
    if (btn) btn.disabled = !requiredFilled;
  }
  checkValidity();

  // Submit handler
  var submitBtn = document.getElementById('flq1-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', function() {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-transmitting');
      var labelEl = submitBtn.querySelector('.flq1-submit-label');
      if (labelEl) labelEl.textContent = 'TRANSMITTING...';

      window.flq1State.submitted_at = new Date().toISOString();

      fetch('https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(window.flq1State)
      }).then(function(r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json().catch(function() { return null; });
      }).then(function(data) {
        submitBtn.classList.remove('is-transmitting');
        submitBtn.classList.add('is-success');
        if (labelEl) labelEl.textContent = 'FLEET REQUEST SENT - WE WILL CONTACT YOU SHORTLY';
        var arrow = submitBtn.querySelector('.flq1-arrow');
        if (arrow) arrow.textContent = 'OK';
        var idEl2 = document.getElementById('flq1-submit-id');
        if (idEl2) idEl2.textContent = window.flq1State.client_request_id + ' / LOGGED';
      }).catch(function(err) {
        submitBtn.classList.remove('is-transmitting');
        submitBtn.classList.add('is-error');
        if (labelEl) labelEl.textContent = 'FAILED - PLEASE TRY AGAIN';
        submitBtn.disabled = false;
        if (window.console && console.error) console.error('[flq1 submit]', err);
      });
    });
  }
})();
FLQ1FORMJS;

	$html .= '<script>' . $js . '</script>';

	return [
		'id' => eid(),
		'elType' => 'section',
		'isInner' => false,
		'settings' => [
			'layout' => 'full_width',
			'padding' => pad(0,0,0,0),
			'column_gap' => 'no',
			'background_background' => 'classic',
			'background_color' => '#0D0D0D',
		],
		'elements' => [ col( 100, [ w_raw( $html ) ] ) ],
	];
}

// Main task — Phase D: Fleet Quote V1 single-page form
function task_build_fleet_quote_v1() {
	plog( '→ task_build_fleet_quote_v1 START (Phase D: fleet quote single-page form)' );
	task_backup();

	$slug = 'fleet-quote';
	$existing = get_page_by_path( $slug );
	if ( ! $existing ) {
		$post_id = wp_insert_post( [
			'post_title'  => 'Fleet & Dealership Auto Glass Quote',
			'post_name'   => $slug,
			'post_status' => 'publish',
			'post_type'   => 'page',
		] );
		if ( ! $post_id || is_wp_error( $post_id ) ) {
			err( 'wp_insert_post failed for /fleet-quote/' );
			exit( 1 );
		}
		out( "✓ Created page ID {$post_id} (slug: {$slug})" );
	} else {
		$post_id = $existing->ID;
		out( "✓ Using existing page ID {$post_id} (slug: {$slug})" );
	}

	global $wpdb;
	$wpdb->update( $wpdb->posts, [ 'post_content' => '', 'post_content_filtered' => '' ], [ 'ID' => $post_id ] );
	out( '✓ post_content cleared via wpdb->update' );

	delete_post_meta( $post_id, '_elementor_css' );
	out( '✓ _elementor_css cache cleared' );

	// CRITICAL — all 4 Elementor meta fields (per BLANK_PAGE_BUG.md)
	update_post_meta( $post_id, '_wp_page_template',        'elementor_canvas' );
	update_post_meta( $post_id, '_elementor_edit_mode',     'builder' );
	update_post_meta( $post_id, '_elementor_template_type', 'wp-page' );
	update_post_meta( $post_id, '_elementor_version',       '3.21.0' );
	out( '✓ Elementor meta set (all four fields including _elementor_version=3.21.0)' );

	// AIOSEO metadata
	update_post_meta( $post_id, '_aioseo_title', 'Fleet & Dealership Auto Glass Quote | Proset Auto Glass' );
	$desc = 'Volume pricing and account terms for dealerships, body shops, fleet operators, and rental companies. Mobile auto glass service across Central Florida. Net payment terms available.';
	update_post_meta( $post_id, '_aioseo_description', $desc );
	update_post_meta( $post_id, '_aioseo_og_description',      $desc );
	update_post_meta( $post_id, '_aioseo_twitter_description', $desc );
	out( '✓ AIOSEO title + description + OG/Twitter descriptions set' );

	// Featured image — same van photo as qf3
	$upload    = wp_upload_dir();
	$feat_url  = $upload['baseurl'] . '/2026/05/proset-van-hero-v3.jpg';
	$feat_id   = attachment_url_to_postid( $feat_url );
	if ( $feat_id ) {
		set_post_thumbnail( $post_id, $feat_id );
		update_post_meta( $post_id, '_aioseo_og_image_type', 'featured' );
		out( "✓ Featured image set — attachment ID {$feat_id} (proset-van-hero-v3.jpg)" );
	} else {
		out( '⚠ Featured image: attachment_url_to_postid returned 0 — check media library.' );
	}

	delete_post_meta( $post_id, '_aioseo_schema' );
	out( '✓ _aioseo_schema cleared' );

	// Three sections — Hero + Form + reused qf3 footer trust
	$sections = [
		flq1_hero(),
		flq1_form(),
		qf3_footer_trust(),
	];

	$elementor_data = wp_json_encode( $sections );
	if ( ! $elementor_data ) { err( 'JSON encode failed' ); exit( 1 ); }
	out( '✓ JSON encoded: ' . strlen( $elementor_data ) . ' bytes' );

	$decoded = json_decode( $elementor_data );
	if ( ! $decoded ) { err( 'JSON decode verification failed.' ); exit( 1 ); }
	out( '✓ JSON decode verified: ' . count( $decoded ) . ' top-level sections (expect 3)' );

	update_post_meta( $post_id, '_elementor_data', wp_slash( $elementor_data ) );
	$wpdb->update( $wpdb->posts, [ 'post_status' => 'publish' ], [ 'ID' => $post_id ] );
	clean_post_cache( $post_id );
	clear_el_cache();
	proset_purge_local_page_cache();
	out( '✓ Saved to DB' );

	// ── Banned image check (ID 609 globally banned) ──
	out( "\n── Banned image check ─────────────────────────────" );
	$banned_found = (int)( strpos( $elementor_data, '2-proset-auto-glass-techs-next-to-vehicle-they-just-replaced-the-front-windshield-on' ) !== false );
	out( '  ' . ( $banned_found ? '✗ FOUND — ID 609 STILL PRESENT' : '✓ Not present: ID 609 — banned $50 off promo' ) );

	// ── Link check ──
	out( "\n── Link check ──────────────────────────────────────" );
	$links = [ '/quote-request-2/', '/contact/', '/about-us-2/' ];
	$broken = 0;
	foreach ( $links as $lnk ) {
		$p = get_page_by_path( trim( $lnk, '/' ) );
		if ( ! $p ) { $broken++; }
		out( '  ' . ( $p ? '✓' : '✗ 404' ) . ' ' . $lnk . ( $p ? ' (ID ' . $p->ID . ')' : '' ) );
	}

	// ── Fleet individuality markers ──
	out( "\n── Fleet individuality markers ─────────────────────" );
	$flq1_checks = [
		'flq1-header'         => 'Sticky header with FLEET QUOTE pill',
		'flq1-intro'          => 'Page intro section',
		'flq1-form'           => 'Single-page form section',
		'flq1-company-name'   => 'Company name field',
		'flq1-company-type'   => 'Company type select',
		'flq1-num-vehicles'   => '# of vehicles select',
		'flq1-vehicle-types'  => 'Multi-select vehicle types',
		'flq1-submit'         => 'Submit button',
		'flq1State'           => 'State init JS',
		'lead_type'           => 'lead_type:"fleet" routing flag',
		'qf3-footer'          => 'Reused qf3 footer trust strip',
	];
	$flq1_present = 0;
	foreach ( $flq1_checks as $marker => $label ) {
		$found = strpos( $elementor_data, $marker ) !== false;
		if ( $found ) { $flq1_present++; }
		out( '  ' . ( $found ? '✓' : '✗ MISSING' ) . ' ' . $marker . ' — ' . $label );
	}

	// ── Vehicle type slug check (must match qf3 body classes) ──
	out( "\n── Vehicle type slug check ─────────────────────────" );
	$slug_count = 0;
	foreach ( [ 'sedan', 'suv', 'pickup', 'cargo_van', 'box_truck', 'semi_truck' ] as $vs ) {
		$found = strpos( $elementor_data, 'value="' . $vs . '"' ) !== false;
		if ( $found ) $slug_count++;
		out( '  ' . ( $found ? '✓' : '✗ MISSING' ) . ' value="' . $vs . '"' );
	}

	// ── Meta check ──
	out( "\n── Meta check ───────────────────────────────────────" );
	$desc_set = get_post_meta( $post_id, '_aioseo_description', true );
	$og   = get_post_meta( $post_id, '_aioseo_og_description', true );
	$tw   = get_post_meta( $post_id, '_aioseo_twitter_description', true );
	$feat = get_post_thumbnail_id( $post_id );
	$ogt  = get_post_meta( $post_id, '_aioseo_og_image_type', true );
	$eem  = get_post_meta( $post_id, '_elementor_edit_mode', true );
	$ever = get_post_meta( $post_id, '_elementor_version', true );
	out( '  AIOSEO desc has "fleet":              ' . ( stripos( $desc_set, 'fleet' ) !== false ? 'yes ✓' : 'MISSING ✗' ) );
	out( '  AIOSEO desc no pricing:               ' . ( strpos( $desc_set, '$' ) === false ? 'clean ✓' : 'FOUND ✗' ) );
	out( '  OG desc set:                          ' . ( $og ? 'yes ✓' : 'empty ✗' ) );
	out( '  Twitter desc set:                     ' . ( $tw ? 'yes ✓' : 'empty ✗' ) );
	out( '  Featured image set:                   ' . ( $feat ? "ID {$feat} ✓" : 'not set ✗' ) );
	out( '  OG image type:                        ' . ( $ogt === 'featured' ? 'featured ✓' : ( $ogt ?: '(none)' ) . ' ✗' ) );
	out( '  _elementor_edit_mode = builder:       ' . ( $eem === 'builder' ? 'yes ✓' : 'MISSING ✗' ) );
	out( '  _elementor_version = 3.21.0:          ' . ( $ever === '3.21.0' ? 'yes ✓' : 'MISSING ✗ — blank page risk!' ) );

	// ── Content safety check ──
	out( "\n── Content safety check ────────────────────────────" );
	$banned = [ 'same-day guaranteed', '$0 out of pocket', 'guaranteed OEM', 'guaranteed approval', 'perfect chip repair' ];
	$safety = 0;
	foreach ( $banned as $b ) {
		$found = stripos( $elementor_data, $b ) !== false;
		if ( $found ) { $safety++; }
		out( '  ' . ( $found ? '✗ FOUND' : '✓ Not present' ) . ': ' . $b );
	}
	out( '  Safety issues: ' . $safety . ( $safety === 0 ? ' — all clear ✓' : ' — REVIEW ✗' ) );

	// ── Build summary ──
	out( "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" );
	out( '✓ Fleet Quote V1 built — Page ID: ' . $post_id );
	out( '  Preview: http://prosetautoglass.local/fleet-quote/' );
	out( '  JSON size: ' . strlen( $elementor_data ) . ' bytes' );
	out( '  Sections: ' . count( $sections ) . ' (expect 3: hero + form + footer)' );
	out( '  Banned image: ' . ( $banned_found === 0 ? 'ID 609 clear ✓' : 'ID 609 STILL PRESENT ✗' ) );
	out( '  Vehicle slugs: ' . $slug_count . '/6 match qf3 body classes' );
	out( '  Safety issues: ' . $safety );
	out( '  _elementor_version: ' . ( $ever === '3.21.0' ? '3.21.0 ✓' : "{$ever} ✗ blank page risk" ) );
	out( '  Fleet markers: ' . $flq1_present . '/' . count( $flq1_checks ) . ' present' );
	out( '' );
	out( '  Architecture: single-page form (no wizard)' );
	out( '  Submit: POST to /webhook/proset/lead-v3-staging with lead_type:"fleet"' );
	out( '  n8n Schema Router: routes lead_type=fleet to fleet handler (Sheets + Gmail)' );
	out( '  NOTE: "Fleet Leads" Google Sheets tab must be created manually before production cutover' );
}
