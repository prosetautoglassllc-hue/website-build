
// =============================================================================
// QUOTE FORM V3 — Standard customer quote form
// Target page: /quote-request-2/ (ID 213)
// Runner command: proset build-quote-form-v3
// CSS prefix: qf3-
// 4-step wizard: Vehicle → Damage → Contact → Review
// VIN decode via n8n proxy to NHTSA
// Asset library: 24 PNGs uploaded by qf3_ensure_card_assets()
// Visual aesthetic: Industrial Precision — Barlow Condensed + Inter + JetBrains Mono
// Reference prototype: .superpowers/brainstorm/1827-1777858588/content/proset-quote-v1.html
// =============================================================================

// Section function: Hero (sticky header + progress bar + step nav)
function qf3_hero() {
	$css = <<<'QF3HEROCSS'
/* Quote Form V3 — Hero (sticky header + progress + step nav) */
/* V3.7: ensure the page-level background is dark so any inter-section gap between Elementor sections doesn't expose a bright theme background and read as a white/beige divider stripe. Scoped to /quote-request-2/ via the Elementor section wrappers. */
body.page-id-213,body.page-id-213 .elementor,body.page-id-213 .elementor-section-wrap{background:#0D0D0D}
.qf3-header{position:sticky;top:0;z-index:50;background:linear-gradient(180deg,rgba(13,13,13,.96),rgba(13,13,13,.86));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,.08);font-family:'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.92)}
.qf3-header *,.qf3-header *::before,.qf3-header *::after{box-sizing:border-box}
.qf3-progress{height:2px;width:100%;background:rgba(255,255,255,.08);position:relative;overflow:hidden}
.qf3-progress::after{content:'';position:absolute;top:0;left:0;height:100%;width:var(--qf3-progress,25%);background:linear-gradient(90deg,#F2C200 0%,#FFD84D 50%,#F2C200 100%);box-shadow:0 0 14px rgba(242,194,0,.5);transition:width .55s cubic-bezier(.25,.46,.45,.94)}
.qf3-header-inner{max-width:1240px;margin:0 auto;padding:14px 28px;display:flex;justify-content:space-between;align-items:center;gap:24px}
.qf3-brand{display:flex;align-items:center;gap:10px;text-decoration:none}
.qf3-brand-mark{width:30px;height:30px;background:#F2C200;border-radius:5px;position:relative;overflow:hidden;box-shadow:0 6px 18px rgba(242,194,0,.30);flex-shrink:0;display:inline-flex;align-items:center;justify-content:center}
.qf3-brand-mark svg{display:block;width:22px;height:auto}
.qf3-brand-name{font:900 19px/1 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:1.1px;text-transform:uppercase;margin:0}
.qf3-brand-name span{color:#F2C200}
.qf3-meta{display:flex;align-items:center;gap:18px}
.qf3-phone-cta{display:inline-flex;align-items:center;gap:7px;font:600 13px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;text-decoration:none;padding:8px 14px;border:1px solid rgba(242,194,0,.30);border-radius:6px;background:rgba(242,194,0,.04);transition:all .15s}
.qf3-phone-cta:hover{background:rgba(242,194,0,.10);border-color:#F2C200;color:#F2C200}
.qf3-phone-cta svg{display:block;flex-shrink:0}
.qf3-session-pill{display:flex;align-items:center;gap:8px;font:500 11px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);letter-spacing:.6px;text-transform:uppercase;padding:8px 12px;border:1px solid rgba(255,255,255,.08);border-radius:6px;background:#14181D}
.qf3-session-pill b{color:#F2C200;font-weight:700}
.qf3-stepnav{max-width:1240px;margin:0 auto;padding:14px 28px 0;display:grid;grid-template-columns:repeat(4,1fr);gap:0;border-bottom:1px dotted rgba(242,194,0,.12)}
.qf3-stepnav-item{padding:10px 14px 14px;text-align:left;border-right:1px solid rgba(255,255,255,.08);position:relative;cursor:default}
.qf3-stepnav-item:last-child{border-right:0}
.qf3-stepnav-num{font:500 9px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.42);letter-spacing:1.4px;display:block;margin-bottom:4px}
.qf3-stepnav-name{font:800 16px/1 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:rgba(255,255,255,.42);letter-spacing:.6px;text-transform:uppercase;transition:color .25s}
.qf3-stepnav-item.active::before{content:'';position:absolute;top:0;left:14px;right:14px;height:2px;background:#F2C200}
.qf3-stepnav-item.active .qf3-stepnav-num{color:#F2C200}
.qf3-stepnav-item.active .qf3-stepnav-name{color:#fff}
.qf3-stepnav-item.done::before{content:'';position:absolute;top:0;left:14px;right:14px;height:2px;background:#B08A00}
.qf3-stepnav-item.done .qf3-stepnav-num{color:#B08A00}
.qf3-stepnav-item.done .qf3-stepnav-name{color:rgba(255,255,255,.55)}
@media(max-width:600px){
	.qf3-header-inner{padding:14px 18px}
	.qf3-stepnav{padding:14px 18px 0}
	.qf3-stepnav-name{font-size:11px}
	.qf3-phone-cta{padding:7px 10px;font-size:11px}
	.qf3-session-pill{display:none}
}
QF3HEROCSS;

	$ph_svg = '<svg width="13" height="13" viewBox="0 0 15 15" fill="none"><path d="M13.5 10.8c-.3-.4-1.8-1.4-2.3-1.5-.5-.1-.9.2-1.2.5-.3.3-.5.4-.8.3-1-.4-2.6-1.8-3.3-2.8-.2-.3-.1-.6.2-.8.3-.2.7-.5.7-1 0-.5-.8-2.1-1.2-2.4-.4-.3-.7-.3-1-.3C4 2.8 2.5 4 2.5 5.5c0 1.8 1.2 4.5 3.4 6.5 2.2 2 5.1 3 6.8 3 1.5 0 2.5-1.2 2.5-1.8 0-.4-.2-.8-.7-2.4z" fill="currentColor"/></svg>';

	$html = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">'
		. '<style>' . $css . '</style>'
		. '<header class="qf3-header" id="qf3-header">'
		.   '<div class="qf3-progress" id="qf3-progress" style="--qf3-progress:25%"></div>'
		.   '<div class="qf3-header-inner">'
		.     '<a href="#" class="qf3-brand">'
		.       '<div class="qf3-brand-mark" aria-hidden="true">'
		.         '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" fill="none" aria-hidden="true" focusable="false">'
		.           '<path d="M4 5.5C7 2.5 17 2.5 20 5.5L18.6 14.5C18.5 15.3 17.8 16 17 16H7C6.2 16 5.5 15.3 5.4 14.5L4 5.5Z" fill="rgba(13,13,13,0.10)" stroke="#0D0D0D" stroke-width="1.6" stroke-linejoin="round"/>'
		.           '<path d="M5.7 14.4H18.3" stroke="#0D0D0D" stroke-width="1.4" stroke-linecap="round"/>'
		.           '<path d="M11 4.5C11 4.5 13 8 18 9.8" stroke="#0D0D0D" stroke-width="1" stroke-linecap="round" opacity="0.55"/>'
		.         '</svg>'
		.       '</div>'
		.       '<div class="qf3-brand-name">PRO<span>SET</span></div>'
		.     '</a>'
		.     '<div class="qf3-meta">'
		.       '<a href="tel:+14076532775" class="qf3-phone-cta">' . $ph_svg . ' 407.653.2775</a>'
		.       '<div class="qf3-session-pill" id="qf3-session-pill"><b>SESSION</b> <span id="qf3-session-id">QR-A1F9-2026</span></div>'
		.     '</div>'
		.   '</div>'
		.   '<nav class="qf3-stepnav" id="qf3-stepnav">'
		.     '<div class="qf3-stepnav-item active" data-step="1"><span class="qf3-stepnav-num">001 / 004</span><div class="qf3-stepnav-name">Vehicle</div></div>'
		.     '<div class="qf3-stepnav-item" data-step="2"><span class="qf3-stepnav-num">002 / 004</span><div class="qf3-stepnav-name">Damage</div></div>'
		.     '<div class="qf3-stepnav-item" data-step="3"><span class="qf3-stepnav-num">003 / 004</span><div class="qf3-stepnav-name">Contact</div></div>'
		.     '<div class="qf3-stepnav-item" data-step="4"><span class="qf3-stepnav-num">004 / 004</span><div class="qf3-stepnav-name">Review</div></div>'
		.   '</nav>'
		. '</header>';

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

// Section function: Step 1 — Vehicle (Phase C2)
// HTML/CSS only. JS for cascade behavior + VIN decode lives in Task 5.
function qf3_step1( $asset_ids = [] ) {
	$css = <<<'QF3STEP1CSS'
/* Quote Form V3 — Step 1 (Vehicle) */
.qf3-step{display:none;padding:48px 28px 60px;background:#0D0D0D;color:#fff;font-family:'Inter','Helvetica Neue',sans-serif;animation:qf3StepIn .42s cubic-bezier(.25,.46,.45,.94) both;box-sizing:border-box}
.qf3-step *,.qf3-step *::before,.qf3-step *::after{box-sizing:border-box}
.qf3-step.is-active{display:block}
.qf3-step-1{display:block}
@keyframes qf3StepIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

.qf3-step-shell{max-width:1100px;margin:0 auto}

/* Step heading */
.qf3-step-head{margin-bottom:28px;padding-bottom:18px;border-bottom:1px dotted rgba(242,194,0,.12);display:flex;justify-content:space-between;align-items:end;gap:18px}
.qf3-step-head .qf3-step-head-left{flex:1;min-width:0}
.qf3-eyebrow{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);letter-spacing:1.6px;text-transform:uppercase;margin-bottom:10px;display:inline-block;padding-bottom:5px;border-bottom:1px dotted rgba(242,194,0,.30)}
.qf3-step-h1{font:900 44px/1.0 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:-.5px;margin:0 0 6px;text-transform:uppercase}
.qf3-step-sub{font:400 14px/1.55 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.62);margin:0;max-width:520px}
.qf3-step-tag{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;padding:7px 11px;border:1px solid rgba(242,194,0,.30);border-radius:4px;background:rgba(242,194,0,.04);white-space:nowrap;flex-shrink:0}

/* VIN shortcut bar */
.qf3-vin{margin-bottom:24px;padding:0;border:1px solid rgba(242,194,0,.30);border-radius:10px;background:linear-gradient(135deg,rgba(242,194,0,.04),rgba(242,194,0,.01));position:relative;overflow:hidden}
.qf3-vin-corner{position:absolute;width:14px;height:14px;border-color:#F2C200;border-style:solid}
.qf3-vin-corner.tl{top:-1px;left:-1px;border-width:2px 0 0 2px;border-radius:5px 0 0 0}
.qf3-vin-corner.tr{top:-1px;right:-1px;border-width:2px 2px 0 0;border-radius:0 5px 0 0}
.qf3-vin-corner.bl{bottom:-1px;left:-1px;border-width:0 0 2px 2px;border-radius:0 0 0 5px}
.qf3-vin-corner.br{bottom:-1px;right:-1px;border-width:0 0 2px 2px;border-radius:0 0 5px 0}
.qf3-vin-inner{padding:18px 22px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:18px}
.qf3-vin-icon{width:38px;height:38px;background:rgba(242,194,0,.10);border:1px solid rgba(242,194,0,.30);border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.qf3-vin-icon svg{width:20px;height:20px;color:#F2C200;display:block}
.qf3-vin-copy h3{font:700 13px/1.2 'Inter','Helvetica Neue',sans-serif;color:#fff;margin:0 0 3px}
.qf3-vin-copy p{font:400 11px/1.4 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);margin:0;letter-spacing:.3px}
.qf3-vin-recommended{color:#4DD0E1;font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;margin-left:6px;letter-spacing:1px}
.qf3-vin-input-wrap{position:relative;display:flex;gap:8px;align-items:center}
.qf3-vin-input{font:600 13px/1 'JetBrains Mono','SF Mono','Menlo',monospace;background:#0D0D0D;color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:6px;padding:11px 14px;width:240px;letter-spacing:1px;text-transform:uppercase;transition:border-color .15s}
.qf3-vin-input::placeholder{color:rgba(255,255,255,.42);letter-spacing:.5px;text-transform:none}
.qf3-vin-input:focus{outline:0;border-color:#F2C200;box-shadow:0 0 0 3px rgba(242,194,0,.12)}
.qf3-vin-decode{font:700 11px/1 'Inter','Helvetica Neue',sans-serif;background:#F2C200;color:#0D0D0D;padding:11px 14px;border:0;border-radius:6px;letter-spacing:.5px;text-transform:uppercase;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:6px}
.qf3-vin-decode:hover{background:#FFD84D;box-shadow:0 6px 18px rgba(242,194,0,.30)}
.qf3-vin-decode .qf3-arrow{font-family:'JetBrains Mono','SF Mono','Menlo',monospace;font-weight:500}
.qf3-vin-status{margin:0 22px;padding:10px 0;border-top:1px dotted rgba(242,194,0,.12);font:500 11px/1.4 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;display:none;letter-spacing:.4px}
.qf3-vin-status.is-decoding{display:block;color:#4DD0E1}
.qf3-vin-status.is-success{display:block}
.qf3-vin-status.qf3-vin-loading{display:block;color:#4DD0E1}
.qf3-vin-status.qf3-vin-success{display:block;color:#F2C200}
.qf3-vin-status.qf3-vin-error{display:block;color:#FF9800}

/* Field grid */
.qf3-fields{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.qf3-field{position:relative}
.qf3-field-label{font:600 9.5px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;margin-bottom:7px}
.qf3-field-label .req{color:#FF9800;font-weight:700}
.qf3-input,.qf3-select{width:100%;background:#1A1F25;color:#fff;border:1px solid rgba(255,255,255,.08);border-radius:6px;padding:13px 14px;font:500 14px/1.2 'Inter','Helvetica Neue',sans-serif;transition:border-color .15s,background .15s}
.qf3-select{cursor:pointer;appearance:none;-webkit-appearance:none;-moz-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M3 5l4 4 4-4' stroke='%23F2C200' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;padding-right:38px}
.qf3-input:focus,.qf3-select:focus{outline:0;border-color:#F2C200;background:#14181D;box-shadow:0 0 0 3px rgba(242,194,0,.12)}
.qf3-select.is-disabled,.qf3-select:disabled{background-color:rgba(255,255,255,.025);color:rgba(255,255,255,.42);cursor:not-allowed;opacity:.55}
.qf3-input.is-autofilled,.qf3-select.is-autofilled{border-color:#4DD0E1;background:rgba(77,208,225,.04)}

/* Vehicle preview card */
.qf3-vehicle-preview{margin-top:28px;padding:22px;border:1px solid rgba(255,255,255,.08);border-left:3px solid #4DD0E1;border-radius:10px;background:#14181D;display:none}
.qf3-vehicle-preview.is-visible{display:block;animation:qf3StepIn .35s ease-out both}
.qf3-vp-info{min-width:0}
.qf3-vp-tag{font:500 9px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:4px}
.qf3-vp-name{font:800 22px/1 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:-.2px;margin-bottom:6px;text-transform:uppercase}
.qf3-vp-class{display:inline-flex;align-items:center;gap:8px;font:500 11px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);padding:5px 10px;border:1px solid rgba(255,255,255,.08);border-radius:4px;background:#0D0D0D;margin-right:6px}
.qf3-vp-class b{color:#4DD0E1;font-weight:700}
.qf3-vp-trim{display:inline-flex;align-items:center;gap:8px;font:500 11px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);padding:5px 10px;border:1px solid rgba(255,255,255,.08);border-radius:4px;background:#0D0D0D;margin-top:6px}
.qf3-vp-trim b{color:#fff;font-weight:700}

/* Manual vehicle entry fallback */
.qf3-manual-link-row{margin-top:8px;text-align:right}
.qf3-manual-link{font:500 11px/1 'JetBrains Mono','Menlo',monospace;color:#94A3B8;text-decoration:none;letter-spacing:.4px;border-bottom:1px dotted rgba(148,163,184,.3);padding-bottom:2px}
.qf3-manual-link:hover{color:#F2C200;border-bottom-color:rgba(242,194,0,.5)}
.qf3-manual-back{font:500 11px/1 'JetBrains Mono',monospace;color:#94A3B8;text-decoration:none;letter-spacing:.4px;display:inline-block;margin-top:14px}
.qf3-manual-back:hover{color:#F2C200}
.qf3-manual-block{display:none}
.qf3-manual-block.is-active{display:block}
.qf3-dropdowns.is-hidden{display:none}

/* Fleet callout card (V3.2 Task 3) */
.qf3-fleet-callout{display:flex;align-items:center;gap:16px;background:rgba(255,255,255,.04);border:1.5px solid rgba(77,208,225,.25);border-radius:12px;padding:18px 22px;margin-top:36px;transition:all .2s ease}
.qf3-fleet-callout:hover{border-color:rgba(77,208,225,.50);background:rgba(77,208,225,.04)}
.qf3-fleet-callout-icon{width:44px;height:44px;background:rgba(77,208,225,.10);border:1px solid rgba(77,208,225,.35);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#4DD0E1}
.qf3-fleet-callout-icon svg{width:24px;height:24px}
.qf3-fleet-callout-text{flex:1;min-width:0}
.qf3-fleet-callout-text h4{font:700 14px/1.3 'Inter','Helvetica Neue',sans-serif;color:#FFFFFF;margin:0 0 3px;letter-spacing:.2px}
.qf3-fleet-callout-text p{font:500 12px/1.5 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.62);margin:0}
.qf3-fleet-callout-link{font:600 12px/1 'Inter','Helvetica Neue',sans-serif;color:#F2C200;text-decoration:none;display:inline-flex;align-items:center;gap:6px;padding:10px 14px;border:1px solid rgba(242,194,0,.35);border-radius:6px;letter-spacing:.4px;white-space:nowrap;transition:all .15s;flex-shrink:0}
.qf3-fleet-callout-link:hover{background:rgba(242,194,0,.10);border-color:#F2C200;color:#FFD84D;transform:translateX(2px)}
.qf3-fleet-callout-link .qf3-arrow{font-family:'JetBrains Mono','SF Mono','Menlo',monospace;font-weight:500}

/* Step 1 actions (Continue button) */
.qf3-step-1 .qf3-actions{margin-top:36px;padding-top:24px;border-top:1px dotted rgba(255,255,255,.08);display:flex;justify-content:space-between;align-items:center;gap:14px}
.qf3-step-1 .qf3-next{font:700 14px/1 'Inter','Helvetica Neue',sans-serif;background:#F2C200;color:#0F172A;padding:14px 28px;border:0;border-radius:6px;letter-spacing:.4px;text-transform:uppercase;cursor:pointer;transition:all .18s;display:inline-flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(242,194,0,.20)}
.qf3-step-1 .qf3-next:hover:not(:disabled){background:#FFD84D;transform:translateY(-1px)}
.qf3-step-1 .qf3-next:disabled{background:rgba(255,255,255,.08);color:rgba(255,255,255,.42);cursor:not-allowed;box-shadow:none}
.qf3-step-1 .qf3-next .qf3-arrow{font-family:'JetBrains Mono','SF Mono','Menlo',monospace;font-weight:500}

@media(max-width:768px){
  .qf3-step{padding:32px 16px 60px}
  .qf3-step-h1{font-size:30px}
  .qf3-fields{grid-template-columns:1fr;gap:14px}
  .qf3-vin-inner{grid-template-columns:1fr;text-align:center;gap:14px}
  .qf3-vin-icon{margin:0 auto}
  .qf3-vin-input{width:100%}
  .qf3-vin-input-wrap{flex-direction:column;gap:10px}
  .qf3-vin-decode{width:100%;justify-content:center;padding:13px}
  .qf3-step-head{flex-direction:column;align-items:flex-start;gap:10px}
  .qf3-fleet-callout{flex-direction:column;align-items:flex-start;gap:14px}
  .qf3-fleet-callout-link{width:100%;justify-content:center}
}

/* V3.2 Task 3 — defeat Elementor kit a:hover (which forces theme accent green) */
.qf3-step a.qf3-manual-link, .qf3-step a.qf3-manual-back, .qf3-step a.qf3-fleet-callout-link, .qf3-step a.qf3-vehicle-banner-edit, .qf3-step a.qf3-change-type-link{transition:color .15s,border-color .15s,background .15s}
.qf3-step a.qf3-manual-link:hover, .qf3-step a.qf3-manual-back:hover{color:#F2C200 !important}
.qf3-step a.qf3-manual-link:hover{border-bottom-color:rgba(242,194,0,.5) !important}
.qf3-step a.qf3-fleet-callout-link{color:#F2C200 !important}
.qf3-step a.qf3-fleet-callout-link:hover{color:#FFD84D !important;background:rgba(242,194,0,.10);border-color:#F2C200}
.qf3-step a.qf3-vehicle-banner-edit:hover{color:#B08A00 !important}
.qf3-step a.qf3-change-type-link:hover{color:#B08A00 !important;border-bottom-color:rgba(242,194,0,.5) !important}
QF3STEP1CSS;

	// Year options — 2027 down to 1995 (33 years). Expanded in V3.1 Task 2.
	$year_options = '<option value="">Select year</option>';
	foreach ( range( 2027, 1995 ) as $y ) {
		$year_options .= '<option>' . $y . '</option>';
	}

	// VIN icon — barcode/text lines
	$vin_icon_svg = '<svg viewBox="0 0 24 24" fill="none"><path d="M5 8h14M5 12h14M5 16h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

	$html = '<style>' . $css . '</style>'
		. '<section class="qf3-step qf3-step-1" id="qf3-step-1" data-step="1">'
		.   '<div class="qf3-step-shell">'
		.     '<header class="qf3-step-head">'
		.       '<div class="qf3-step-head-left">'
		.         '<div class="qf3-eyebrow">Step 1 of 4</div>'
		.         '<h1 class="qf3-step-h1">Tell us about your vehicle</h1>'
		.         '<p class="qf3-step-sub">Pick year, make, model, and trim &mdash; or paste a 17-digit VIN to auto-fill everything.</p>'
		.       '</div>'
		.       '<span class="qf3-step-tag">VEHICLE &middot; 001/004</span>'
		.     '</header>'

		.     '<div class="qf3-vin">'
		.       '<span class="qf3-vin-corner tl"></span><span class="qf3-vin-corner tr"></span>'
		.       '<span class="qf3-vin-corner bl"></span><span class="qf3-vin-corner br"></span>'
		.       '<div class="qf3-vin-inner">'
		.         '<div class="qf3-vin-icon">' . $vin_icon_svg . '</div>'
		.         '<div class="qf3-vin-copy">'
		.           '<h3>VIN Shortcut <span class="qf3-vin-recommended">RECOMMENDED</span></h3>'
		.           '<p>17-digit VIN &rarr; auto-fills year, make, model, trim, body class</p>'
		.         '</div>'
		.         '<div class="qf3-vin-input-wrap">'
		.           '<input class="qf3-vin-input" id="qf3-vin" placeholder="Enter VIN" maxlength="17" autocomplete="off">'
		.           '<button class="qf3-vin-decode" id="qf3-vin-go" type="button">DECODE <span class="qf3-arrow">&rarr;</span></button>'
		.         '</div>'
		.       '</div>'
		.       '<div class="qf3-vin-status" id="qf3-vin-status"></div>'
		.     '</div>'

		.     '<div class="qf3-fields qf3-dropdowns" id="qf3-dropdowns">'
		.       '<div class="qf3-field">'
		.         '<label class="qf3-field-label" for="qf3-year">YEAR <span class="req">REQUIRED</span></label>'
		.         '<select class="qf3-select" id="qf3-year" name="qf3_year">' . $year_options . '</select>'
		.       '</div>'
		.       '<div class="qf3-field">'
		.         '<label class="qf3-field-label" for="qf3-make">MAKE <span class="req">REQUIRED</span></label>'
		.         '<select class="qf3-select is-disabled" id="qf3-make" name="qf3_make" disabled><option value="">Pick year first</option></select>'
		.       '</div>'
		.       '<div class="qf3-field">'
		.         '<label class="qf3-field-label" for="qf3-model">MODEL <span class="req">REQUIRED</span></label>'
		.         '<select class="qf3-select is-disabled" id="qf3-model" name="qf3_model" disabled><option value="">Pick make first</option></select>'
		.       '</div>'
		.       '<div class="qf3-field">'
		.         '<label class="qf3-field-label" for="qf3-trim">TRIM / BODY STYLE (OPTIONAL)</label>'
		.         '<select class="qf3-select is-disabled" id="qf3-trim" name="qf3_trim" disabled><option value="">Pick model first</option></select>'
		.       '</div>'
		.     '</div>'

		.     '<div class="qf3-manual-link-row">'
		.       '<a href="#" class="qf3-manual-link" id="qf3-toggle-manual">Don&rsquo;t see your vehicle? Type it manually &rarr;</a>'
		.     '</div>'

		.     '<div class="qf3-manual-block" id="qf3-manual-block">'
		.       '<div class="qf3-fields">'
		.         '<div class="qf3-field">'
		.           '<label class="qf3-field-label">YEAR <span class="req">REQUIRED</span></label>'
		.           '<input class="qf3-input" type="text" id="qf3-manual-year" inputmode="numeric" maxlength="4" placeholder="e.g., 2023" autocomplete="off">'
		.         '</div>'
		.         '<div class="qf3-field">'
		.           '<label class="qf3-field-label">MAKE <span class="req">REQUIRED</span></label>'
		.           '<input class="qf3-input" type="text" id="qf3-manual-make" placeholder="e.g., Volkswagen" autocomplete="off">'
		.         '</div>'
		.         '<div class="qf3-field">'
		.           '<label class="qf3-field-label">MODEL <span class="req">REQUIRED</span></label>'
		.           '<input class="qf3-input" type="text" id="qf3-manual-model" placeholder="e.g., Tiguan" autocomplete="off">'
		.         '</div>'
		.         '<div class="qf3-field">'
		.           '<label class="qf3-field-label">TRIM (OPTIONAL)</label>'
		.           '<input class="qf3-input" type="text" id="qf3-manual-trim" placeholder="optional" autocomplete="off">'
		.         '</div>'
		.       '</div>'
		.       '<a href="#" class="qf3-manual-back" id="qf3-back-to-dropdowns">&larr; Back to dropdown selection</a>'
		.     '</div>'

		.     '<div class="qf3-vehicle-preview" id="qf3-vehicle-preview">'
		.       '<div class="qf3-vp-info">'
		.         '<div class="qf3-vp-tag">VEHICLE DETECTED</div>'
		.         '<div class="qf3-vp-name" id="qf3-vp-name">2024 Toyota Camry</div>'
		.         '<div class="qf3-vp-class">Body class: <b id="qf3-vp-bodyclass">Unknown</b></div>'
		.         '<div class="qf3-vp-trim" id="qf3-vp-trim" style="display:none">Trim: <b id="qf3-vp-trim-value"></b></div>'
		.       '</div>'
		.     '</div>'

		.     '<div class="qf3-fleet-callout">'
		.       '<div class="qf3-fleet-callout-icon">'
		.         '<svg viewBox="0 0 24 24" fill="none">'
		.           '<rect x="2" y="9" width="14" height="9" rx="1.5" stroke="currentColor" stroke-width="1.6"/>'
		.           '<path d="M16 11h4l2 3v4h-6" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
		.           '<circle cx="6" cy="19.5" r="2" stroke="currentColor" stroke-width="1.6" fill="#0D0D0D"/>'
		.           '<circle cx="18" cy="19.5" r="2" stroke="currentColor" stroke-width="1.6" fill="#0D0D0D"/>'
		.         '</svg>'
		.       '</div>'
		.       '<div class="qf3-fleet-callout-text">'
		.         '<h4>Business, dealer, or fleet request?</h4>'
		.         '<p>Use the fleet quote form for multiple vehicles or account-based service.</p>'
		.       '</div>'
		.       '<a href="/fleet-quote/" class="qf3-fleet-callout-link">Switch to fleet quote <span class="qf3-arrow">&rarr;</span></a>'
		.     '</div>'

		.     '<div class="qf3-actions">'
		.       '<span></span>'
		.       '<button type="button" class="qf3-next" id="qf3-next-1" disabled>Continue to damage <span class="qf3-arrow">&rarr;</span></button>'
		.     '</div>'

		.   '</div>';

	// Step 1 JavaScript — global state init, source-city detection, cascade behavior, VIN decode
	$js = <<<'QF3STEP1JS'
(function() {
  // 1. Global state object
  window.qf3State = {
    step: 1,
    client_request_id: 'QR-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + new Date().getFullYear(),
    vehicle: { year: null, make: null, model: null, trim: null, vin: null, body_type: 'unknown', body_type_source: 'unknown', manual_vehicle_entry: false },
    damage: { glass_area: null, service_type: null, damage_type: null, chip_count: null, side: null, window_position: null, condition: null, features: [], pickup_rear_glass_type: null, photo_url: null },
    contact: { phone: null, email: null, zip: null, city_detected: null, preferred_contact: 'text', preferred_date: null },
    insurance: { filing_claim: false, carrier: null, deductible: null, policy_number: null, claim_number: null, date_of_loss: null, policyholder_name: null },
    source: { page_url: location.href, source_city: null, user_agent: navigator.userAgent, form_version: 'v3.8' },
    fleet: null,
    submitted_at: null,
    lead_type: 'consumer',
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
      window.qf3State.test_mode = true;
      window.qf3State.test_run_id = testRunId || ('UAT-' + new Date().toISOString().slice(0,16).replace(/[-:T]/g,'') + '-' + Math.random().toString(36).slice(2,5).toUpperCase());
      window.qf3State.test_owner = 'owner_uat';
      function qf3InstallTestBanner() {
        if (document.getElementById('qf3-test-mode-banner')) return;
        var banner = document.createElement('div');
        banner.id = 'qf3-test-mode-banner';
        banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#FF9800;color:#0D0D0D;font:700 12px/1.3 "JetBrains Mono",monospace;letter-spacing:1.4px;text-transform:uppercase;text-align:center;padding:8px 14px;box-shadow:0 4px 16px rgba(255,152,0,.4)';
        banner.textContent = 'TEST MODE · ' + window.qf3State.test_run_id + ' · submissions will be marked test_mode=true';
        document.body.appendChild(banner);
        document.body.style.paddingTop = '36px';
      }
      if (document.body) {
        qf3InstallTestBanner();
      } else {
        document.addEventListener('DOMContentLoaded', qf3InstallTestBanner);
      }
    }
  })();

  // 2. Update session pill
  var sessionEl = document.getElementById('qf3-session-id');
  if (sessionEl) sessionEl.textContent = window.qf3State.client_request_id;

  // 3. Source-city detection from referrer
  var ref = document.referrer || '';
  var cityMatch = ref.match(/\/([^\/]+)-auto-glass\//);
  if (cityMatch) {
    window.qf3State.source.source_city = cityMatch[1].split('-').map(function(w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(' ');
  }

  // 4. Vehicle data
  function qf3MakesForYear(year) {
    var y = parseInt(year, 10);
    var makes = [
      'Acura','Audi','BMW','Buick','Cadillac','Chevrolet','Chrysler',
      'Dodge','Ford','GMC','Honda','Hyundai','Infiniti','Isuzu','Jaguar',
      'Jeep','Kia','Land Rover','Lexus','Lincoln','Mazda','Mercedes-Benz',
      'Mini','Mitsubishi','Nissan','Porsche','Ram','Subaru','Suzuki',
      'Toyota','Volkswagen','Volvo'
    ];
    if (y >= 2017) makes.push('Genesis');
    if (y >= 2021) makes.push('Rivian','Lucid');
    if (y >= 2003 && y <= 2016) makes.push('Scion');
    if (y >= 2008) makes.push('Tesla');
    if (y <= 2010) makes.push('Pontiac','Saturn','Mercury','Oldsmobile');
    if (y <= 2010 || y >= 2022) makes.push('Hummer');
    makes.push('Alfa Romeo','Bentley','Fiat','Maserati','Rolls-Royce');
    makes.push('Freightliner','International','Kenworth','Mack','Peterbilt','Western Star','Workhorse');
    // Dedupe + sort
    var seen = {};
    var out = [];
    for (var i = 0; i < makes.length; i++) {
      if (!seen[makes[i]]) { seen[makes[i]] = 1; out.push(makes[i]); }
    }
    return out.sort();
  }
  var QF3_MODELS = {
    Acura: ['Integra','MDX','RDX','TLX','ILX','NSX'],
    Audi: ['A3','A4','A5','A6','Q3','Q5','Q7','Q8','e-tron'],
    BMW: ['1 Series','2 Series','3 Series','4 Series','5 Series','7 Series','X1','X3','X5','X7'],
    Buick: ['Encore','Enclave','Envision','Regal','LaCrosse'],
    Cadillac: ['ATS','CT4','CT5','XT4','XT5','XT6','Escalade'],
    Chevrolet: ['Bolt','Camaro','Colorado','Corvette','Equinox','Impala','Malibu','Silverado 1500','Silverado 2500','Silverado 3500','Sonic','Spark','Suburban','Tahoe','Trailblazer','Traverse','Trax','Blazer','Express'],
    Chrysler: ['200','300','Pacifica','Town & Country'],
    Dodge: ['Avenger','Caravan','Challenger','Charger','Dart','Durango','Grand Caravan','Journey','Magnum'],
    Ford: ['Bronco','Bronco Sport','EcoSport','Edge','Escape','Expedition','Explorer','F-150','F-250','F-350','Fiesta','Focus','Fusion','Maverick','Mustang','Ranger','Taurus','Transit','Transit Connect','E-Transit'],
    GMC: ['Acadia','Canyon','Sierra 1500','Sierra 2500','Sierra 3500','Terrain','Yukon','Yukon XL','Savana'],
    Honda: ['Accord','Civic','CR-V','CR-Z','Crosstour','Element','Fit','HR-V','Insight','Odyssey','Passport','Pilot','Ridgeline','S2000'],
    Hyundai: ['Accent','Azera','Elantra','Genesis','Ioniq','Kona','Palisade','Santa Cruz','Santa Fe','Sonata','Tucson','Veloster','Venue'],
    Infiniti: ['Q50','Q60','QX50','QX55','QX60','QX80'],
    Jeep: ['Cherokee','Compass','Gladiator','Grand Cherokee','Grand Wagoneer','Liberty','Patriot','Renegade','Wagoneer','Wrangler'],
    Kia: ['Cadenza','Carnival','Forte','K5','Niro','Optima','Rio','Seltos','Sorento','Soul','Sportage','Stinger','Telluride'],
    Lexus: ['CT','ES','GS','GX','IS','LC','LS','LX','NX','RC','RX','UX'],
    Lincoln: ['Aviator','Continental','Corsair','MKC','MKS','MKT','MKX','MKZ','Nautilus','Navigator'],
    Mazda: ['CX-3','CX-30','CX-5','CX-9','CX-50','CX-90','Mazda3','Mazda5','Mazda6','MX-5 Miata'],
    'Mercedes-Benz': ['A-Class','C-Class','CLA','CLS','E-Class','G-Class','GLA','GLB','GLC','GLE','GLS','S-Class','SL','SLK','Metris','Sprinter'],
    Mitsubishi: ['Eclipse Cross','Lancer','Mirage','Outlander','Outlander Sport'],
    Nissan: ['350Z','370Z','Altima','Armada','Cube','Frontier','GT-R','Juke','Kicks','Leaf','Maxima','Murano','NV200','NV1500','NV2500','NV3500','Pathfinder','Quest','Rogue','Sentra','Titan','Versa','Xterra'],
    Pontiac: ['G6','G8','Grand Prix','Solstice','Vibe'],
    Porsche: ['911','Boxster','Cayenne','Cayman','Macan','Panamera','Taycan'],
    Ram: ['1500','2500','3500','ProMaster','ProMaster City'],
    Saturn: ['Aura','Ion','Outlook','Sky','Vue'],
    Subaru: ['Ascent','Baja','BRZ','Crosstrek','Forester','Impreza','Legacy','Outback','Tribeca','WRX'],
    Tesla: ['Model 3','Model S','Model X','Model Y','Cybertruck','Roadster'],
    Toyota: ['4Runner','Avalon','C-HR','Camry','Corolla','Corolla Cross','Highlander','Land Cruiser','Matrix','Mirai','Prius','RAV4','Sequoia','Sienna','Tacoma','Tundra','Venza','Yaris'],
    Volkswagen: ['Atlas','Atlas Cross Sport','Beetle','CC','Eos','Golf','GTI','ID.4','Jetta','Passat','Routan','Tiguan','Touareg'],
    Volvo: ['S60','S90','V60','V90','XC40','XC60','XC90'],
    Freightliner: ['Cascadia','M2','Sprinter','Coronado','108SD','114SD'],
    Peterbilt: ['389','579','567','337','348'],
    Kenworth: ['T680','T880','W900','T370','T270'],
    Mack: ['Anthem','Pinnacle','Granite','TerraPro'],
    International: ['LT','HV','MV','CV','DuraStar','ProStar'],
    Isuzu: ['NPR','NRR','NQR','FTR','FVR'],
    'Alfa Romeo': ['Giulia','Stelvio','4C'],
    Bentley: ['Bentayga','Continental GT','Flying Spur'],
    Fiat: ['500','500X','500L','124 Spider'],
    Genesis: ['G70','G80','G90','GV70','GV80'],
    Hummer: ['H1','H2','H3','EV'],
    Jaguar: ['F-PACE','E-PACE','I-PACE','XF','XE','F-TYPE'],
    'Land Rover': ['Defender','Discovery','Discovery Sport','Range Rover','Range Rover Sport','Range Rover Velar','Range Rover Evoque'],
    Lucid: ['Air','Gravity'],
    Maserati: ['Ghibli','Levante','Quattroporte','GranTurismo'],
    Mercury: ['Mariner','Milan','Mountaineer','Sable'],
    Mini: ['Cooper','Countryman','Clubman'],
    Oldsmobile: ['Alero','Aurora','Bravada','Intrigue'],
    Rivian: ['R1T','R1S'],
    'Rolls-Royce': ['Cullinan','Ghost','Phantom','Wraith'],
    Scion: ['FR-S','iA','iM','iQ','tC','xB','xD'],
    Suzuki: ['Grand Vitara','SX4','XL7','Equator'],
    'Western Star': ['4700','4800','5700','5800'],
    Workhorse: ['W4','W750','C-Series']
  };
  var QF3_TRIMS = ['Not sure','Base','LE','SE','XLE','XSE','Limited','Sport','Touring','Premium','Platinum','Special Edition'];

  // V3.1 Task 2 — make+model → body_type lookup table (lowercased "make model" key).
  var QF3_MODEL_TO_BODY = {
    // SUVs
    'volkswagen tiguan':'suv','volkswagen atlas':'suv','volkswagen atlas cross sport':'suv','volkswagen touareg':'suv','volkswagen id.4':'suv',
    'honda cr-v':'suv','honda pilot':'suv','honda hr-v':'suv','honda passport':'suv','honda crosstour':'suv','honda element':'suv',
    'toyota rav4':'suv','toyota highlander':'suv','toyota 4runner':'suv','toyota sequoia':'suv','toyota land cruiser':'suv','toyota c-hr':'suv','toyota corolla cross':'suv','toyota venza':'suv',
    'ford explorer':'suv','ford escape':'suv','ford expedition':'suv','ford bronco':'suv','ford bronco sport':'suv','ford edge':'suv','ford ecosport':'suv','ford flex':'suv',
    'chevrolet tahoe':'suv','chevrolet suburban':'suv','chevrolet equinox':'suv','chevrolet traverse':'suv','chevrolet blazer':'suv','chevrolet trailblazer':'suv','chevrolet trax':'suv',
    'gmc yukon':'suv','gmc yukon xl':'suv','gmc terrain':'suv','gmc acadia':'suv',
    'jeep grand cherokee':'suv','jeep cherokee':'suv','jeep wrangler':'suv','jeep compass':'suv','jeep renegade':'suv','jeep liberty':'suv','jeep wagoneer':'suv','jeep grand wagoneer':'suv','jeep patriot':'suv',
    'nissan rogue':'suv','nissan murano':'suv','nissan pathfinder':'suv','nissan armada':'suv','nissan kicks':'suv','nissan juke':'suv','nissan xterra':'suv',
    'hyundai tucson':'suv','hyundai santa fe':'suv','hyundai palisade':'suv','hyundai kona':'suv','hyundai venue':'suv',
    'kia sorento':'suv','kia sportage':'suv','kia telluride':'suv','kia seltos':'suv','kia soul':'suv','kia niro':'suv',
    'subaru forester':'suv','subaru outback':'suv','subaru ascent':'suv','subaru crosstrek':'suv','subaru tribeca':'suv',
    'mazda cx-3':'suv','mazda cx-30':'suv','mazda cx-5':'suv','mazda cx-9':'suv','mazda cx-50':'suv','mazda cx-90':'suv',
    'mitsubishi outlander':'suv','mitsubishi outlander sport':'suv','mitsubishi eclipse cross':'suv',
    'lexus rx':'suv','lexus gx':'suv','lexus lx':'suv','lexus nx':'suv','lexus ux':'suv',
    'acura mdx':'suv','acura rdx':'suv',
    'infiniti qx50':'suv','infiniti qx55':'suv','infiniti qx60':'suv','infiniti qx80':'suv',
    'genesis gv70':'suv','genesis gv80':'suv',
    'bmw x1':'suv','bmw x3':'suv','bmw x5':'suv','bmw x7':'suv',
    'mercedes-benz gla':'suv','mercedes-benz glb':'suv','mercedes-benz glc':'suv','mercedes-benz gle':'suv','mercedes-benz gls':'suv','mercedes-benz g-class':'suv',
    'audi q3':'suv','audi q5':'suv','audi q7':'suv','audi q8':'suv','audi e-tron':'suv',
    'cadillac xt4':'suv','cadillac xt5':'suv','cadillac xt6':'suv','cadillac escalade':'suv',
    'lincoln aviator':'suv','lincoln corsair':'suv','lincoln navigator':'suv','lincoln mkc':'suv','lincoln mkx':'suv','lincoln nautilus':'suv','lincoln mkt':'suv',
    'buick enclave':'suv','buick envision':'suv','buick encore':'suv',
    'land rover defender':'suv','land rover discovery':'suv','land rover discovery sport':'suv','land rover range rover':'suv','land rover range rover sport':'suv','land rover range rover velar':'suv','land rover range rover evoque':'suv',
    'jaguar f-pace':'suv','jaguar e-pace':'suv','jaguar i-pace':'suv',
    'volvo xc40':'suv','volvo xc60':'suv','volvo xc90':'suv',
    'porsche cayenne':'suv','porsche macan':'suv',
    'tesla model x':'suv','tesla model y':'suv',
    'rivian r1s':'suv','lucid gravity':'suv',
    'mini countryman':'suv','mini clubman':'suv',
    'bentley bentayga':'suv','maserati levante':'suv','rolls-royce cullinan':'suv',
    'mercury mariner':'suv','mercury mountaineer':'suv','saturn outlook':'suv','saturn vue':'suv',
    'oldsmobile bravada':'suv','dodge durango':'suv','dodge journey':'suv',
    'hummer h1':'suv','hummer h2':'suv','hummer h3':'suv','hummer ev':'suv',
    'suzuki grand vitara':'suv','suzuki xl7':'suv',
    // Pickups
    'ford f-150':'pickup','ford f-250':'pickup','ford f-350':'pickup','ford f-450':'pickup','ford ranger':'pickup','ford maverick':'pickup',
    'chevrolet silverado':'pickup','chevrolet silverado 1500':'pickup','chevrolet silverado 2500':'pickup','chevrolet silverado 3500':'pickup','chevrolet colorado':'pickup','chevrolet avalanche':'pickup',
    'gmc sierra':'pickup','gmc sierra 1500':'pickup','gmc sierra 2500':'pickup','gmc sierra 3500':'pickup','gmc canyon':'pickup',
    'ram 1500':'pickup','ram 2500':'pickup','ram 3500':'pickup',
    'dodge ram 1500':'pickup','dodge ram 2500':'pickup','dodge ram 3500':'pickup','dodge dakota':'pickup',
    'toyota tacoma':'pickup','toyota tundra':'pickup',
    'nissan frontier':'pickup','nissan titan':'pickup',
    'honda ridgeline':'pickup','jeep gladiator':'pickup','hyundai santa cruz':'pickup',
    'rivian r1t':'pickup','tesla cybertruck':'pickup','suzuki equator':'pickup','mitsubishi raider':'pickup',
    // Cargo Vans (incl minivans)
    'ram promaster':'cargo_van','ram promaster city':'cargo_van',
    'ford transit':'cargo_van','ford transit connect':'cargo_van','ford e-transit':'cargo_van','ford econoline':'cargo_van','ford e-150':'cargo_van','ford e-250':'cargo_van','ford e-350':'cargo_van',
    'mercedes-benz sprinter':'cargo_van','mercedes sprinter':'cargo_van','mercedes-benz metris':'cargo_van',
    'chevrolet express':'cargo_van','chevrolet express 1500':'cargo_van','chevrolet express 2500':'cargo_van','chevrolet express 3500':'cargo_van',
    'gmc savana':'cargo_van','gmc savana 1500':'cargo_van','gmc savana 2500':'cargo_van','gmc savana 3500':'cargo_van',
    'nissan nv200':'cargo_van','nissan nv1500':'cargo_van','nissan nv2500':'cargo_van','nissan nv3500':'cargo_van',
    'dodge sprinter':'cargo_van','freightliner sprinter':'cargo_van',
    'workhorse w4':'cargo_van','workhorse w750':'cargo_van',
    'honda odyssey':'cargo_van','toyota sienna':'cargo_van','kia carnival':'cargo_van','kia sedona':'cargo_van',
    'chrysler pacifica':'cargo_van','chrysler town & country':'cargo_van',
    'dodge caravan':'cargo_van','dodge grand caravan':'cargo_van','volkswagen routan':'cargo_van','nissan quest':'cargo_van','mazda mazda5':'cargo_van',
    // Box Trucks
    'isuzu npr':'box_truck','isuzu nrr':'box_truck','isuzu nqr':'box_truck','isuzu ftr':'box_truck','isuzu fvr':'box_truck',
    'freightliner m2':'box_truck','international durastar':'box_truck','international workstar':'box_truck','international mv':'box_truck','international hv':'box_truck',
    'hino 195':'box_truck','hino 268':'box_truck','hino 338':'box_truck',
    // Semi Tractors
    'freightliner cascadia':'semi_truck','freightliner coronado':'semi_truck','freightliner columbia':'semi_truck','freightliner classic':'semi_truck',
    'peterbilt 379':'semi_truck','peterbilt 389':'semi_truck','peterbilt 579':'semi_truck','peterbilt 567':'semi_truck','peterbilt 387':'semi_truck','peterbilt 386':'semi_truck',
    'kenworth t680':'semi_truck','kenworth t880':'semi_truck','kenworth w900':'semi_truck','kenworth t800':'semi_truck','kenworth t660':'semi_truck','kenworth t370':'semi_truck',
    'mack anthem':'semi_truck','mack pinnacle':'semi_truck','mack granite':'semi_truck','mack vision':'semi_truck',
    'western star 4700':'semi_truck','western star 4800':'semi_truck','western star 5700':'semi_truck','western star 5800':'semi_truck',
    'international lt':'semi_truck','international lonestar':'semi_truck','international 9900':'semi_truck','international prostar':'semi_truck',
    // Sedans
    'honda civic':'sedan','honda accord':'sedan','honda insight':'sedan','honda fit':'sedan','honda cr-z':'sedan','honda s2000':'sedan',
    'toyota camry':'sedan','toyota corolla':'sedan','toyota avalon':'sedan','toyota prius':'sedan','toyota mirai':'sedan','toyota matrix':'sedan','toyota yaris':'sedan',
    'nissan altima':'sedan','nissan sentra':'sedan','nissan maxima':'sedan','nissan versa':'sedan','nissan leaf':'sedan','nissan cube':'sedan','nissan 350z':'sedan','nissan 370z':'sedan','nissan gt-r':'sedan',
    'hyundai elantra':'sedan','hyundai sonata':'sedan','hyundai accent':'sedan','hyundai veloster':'sedan','hyundai ioniq':'sedan','hyundai azera':'sedan','hyundai genesis':'sedan',
    'kia forte':'sedan','kia k5':'sedan','kia rio':'sedan','kia stinger':'sedan','kia cadenza':'sedan','kia optima':'sedan',
    'mazda mazda3':'sedan','mazda mazda6':'sedan','mazda mx-5 miata':'sedan',
    'subaru impreza':'sedan','subaru legacy':'sedan','subaru wrx':'sedan','subaru brz':'sedan','subaru baja':'sedan',
    'mitsubishi mirage':'sedan','mitsubishi lancer':'sedan',
    'ford fiesta':'sedan','ford focus':'sedan','ford fusion':'sedan','ford mustang':'sedan','ford taurus':'sedan',
    'chevrolet malibu':'sedan','chevrolet impala':'sedan','chevrolet camaro':'sedan','chevrolet corvette':'sedan','chevrolet sonic':'sedan','chevrolet spark':'sedan','chevrolet bolt':'sedan',
    'chrysler 300':'sedan','chrysler 200':'sedan',
    'dodge avenger':'sedan','dodge challenger':'sedan','dodge charger':'sedan','dodge dart':'sedan','dodge magnum':'sedan',
    'lexus es':'sedan','lexus is':'sedan','lexus ls':'sedan','lexus gs':'sedan','lexus rc':'sedan','lexus lc':'sedan','lexus ct':'sedan',
    'acura ilx':'sedan','acura tlx':'sedan','acura integra':'sedan','acura nsx':'sedan',
    'infiniti q50':'sedan','infiniti q60':'sedan',
    'genesis g70':'sedan','genesis g80':'sedan','genesis g90':'sedan',
    'bmw 3 series':'sedan','bmw 5 series':'sedan','bmw 7 series':'sedan','bmw 2 series':'sedan','bmw 4 series':'sedan','bmw 1 series':'sedan',
    'mercedes-benz a-class':'sedan','mercedes-benz c-class':'sedan','mercedes-benz e-class':'sedan','mercedes-benz s-class':'sedan','mercedes-benz cla':'sedan','mercedes-benz cls':'sedan','mercedes-benz sl':'sedan','mercedes-benz slk':'sedan',
    'audi a3':'sedan','audi a4':'sedan','audi a5':'sedan','audi a6':'sedan',
    'cadillac ats':'sedan','cadillac ct4':'sedan','cadillac ct5':'sedan',
    'lincoln continental':'sedan','lincoln mks':'sedan','lincoln mkz':'sedan',
    'buick regal':'sedan','buick lacrosse':'sedan',
    'volkswagen jetta':'sedan','volkswagen passat':'sedan','volkswagen golf':'sedan','volkswagen gti':'sedan','volkswagen beetle':'sedan','volkswagen cc':'sedan','volkswagen eos':'sedan',
    'volvo s60':'sedan','volvo s90':'sedan','volvo v60':'sedan','volvo v90':'sedan',
    'porsche 911':'sedan','porsche boxster':'sedan','porsche cayman':'sedan','porsche panamera':'sedan','porsche taycan':'sedan',
    'tesla model 3':'sedan','tesla model s':'sedan','tesla roadster':'sedan',
    'lucid air':'sedan',
    'fiat 500':'sedan','fiat 500x':'suv','fiat 500l':'sedan','fiat 124 spider':'sedan',
    'alfa romeo giulia':'sedan','alfa romeo stelvio':'suv','alfa romeo 4c':'sedan',
    'jaguar xf':'sedan','jaguar xe':'sedan','jaguar f-type':'sedan',
    'mini cooper':'sedan',
    'scion fr-s':'sedan','scion ia':'sedan','scion im':'sedan','scion iq':'sedan','scion tc':'sedan','scion xb':'sedan','scion xd':'sedan',
    'suzuki sx4':'sedan',
    'pontiac g6':'sedan','pontiac g8':'sedan','pontiac grand prix':'sedan','pontiac solstice':'sedan','pontiac vibe':'sedan',
    'saturn aura':'sedan','saturn ion':'sedan','saturn sky':'sedan',
    'mercury milan':'sedan','mercury sable':'sedan',
    'oldsmobile alero':'sedan','oldsmobile aurora':'sedan','oldsmobile intrigue':'sedan',
    'maserati ghibli':'sedan','maserati quattroporte':'sedan','maserati granturismo':'sedan',
    'bentley continental gt':'sedan','bentley flying spur':'sedan',
    'rolls-royce ghost':'sedan','rolls-royce phantom':'sedan','rolls-royce wraith':'sedan'
  };

  // V3.1 Task 2 — make-level default body type (covers commercial-only brands).
  var QF3_MAKE_DEFAULT_BODY = {
    'freightliner': 'semi_truck', 'peterbilt': 'semi_truck', 'kenworth': 'semi_truck',
    'mack': 'semi_truck', 'western star': 'semi_truck', 'international': 'semi_truck',
    'isuzu': 'box_truck', 'workhorse': 'cargo_van'
  };

  function qf3BodyTypeName(slug) {
    var map = { sedan: 'Sedan / 4-Door', suv: 'SUV / Crossover', pickup: 'Pickup Truck',
      cargo_van: 'Cargo Van', box_truck: 'Box Truck', semi_truck: 'Semi Truck', unknown: 'Unknown' };
    return map[slug] || 'Unknown';
  }
  window.qf3BodyTypeName = qf3BodyTypeName;

  function qf3DetectBodyType(make, model, vinDecodedBodyClass) {
    if (vinDecodedBodyClass && vinDecodedBodyClass !== 'unknown') {
      return { type: vinDecodedBodyClass, source: 'vin_decode' };
    }
    if (make && model) {
      var key = (make + ' ' + model).toLowerCase().trim();
      if (QF3_MODEL_TO_BODY[key]) return { type: QF3_MODEL_TO_BODY[key], source: 'model_lookup' };
    }
    if (make) {
      var mkey = make.toLowerCase().trim();
      if (QF3_MAKE_DEFAULT_BODY[mkey]) return { type: QF3_MAKE_DEFAULT_BODY[mkey], source: 'make_default' };
    }
    return { type: 'unknown', source: 'unknown' };
  }
  window.qf3DetectBodyType = qf3DetectBodyType;

  function qf3UpdateBodyType() {
    var v = window.qf3State.vehicle;
    var detected = qf3DetectBodyType(v.make, v.model);
    v.body_type = detected.type;
    v.body_type_source = detected.source;
    qf3UpdatePreviewBodyClass();
  }
  window.qf3UpdateBodyType = qf3UpdateBodyType;

  function qf3UpdatePreviewBodyClass() {
    var bcEl = document.getElementById('qf3-vp-bodyclass');
    if (!bcEl) return;
    var t = window.qf3State.vehicle.body_type || 'unknown';
    if (t === 'unknown') {
      bcEl.innerHTML = '<span style="color:#FF9800">Unknown &mdash; we&rsquo;ll ask on the next step</span>';
    } else {
      bcEl.textContent = qf3BodyTypeName(t);
    }
  }
  window.qf3UpdatePreviewBodyClass = qf3UpdatePreviewBodyClass;

  // 5. Cascade behavior
  var yearSel  = document.getElementById('qf3-year');
  var makeSel  = document.getElementById('qf3-make');
  var modelSel = document.getElementById('qf3-model');
  var trimSel  = document.getElementById('qf3-trim');
  var preview  = document.getElementById('qf3-vehicle-preview');
  var previewName = document.getElementById('qf3-vp-name');

  function qf3Populate(sel, options, placeholder) {
    sel.innerHTML = '<option value="">' + placeholder + '</option>' +
      options.map(function(o) { return '<option>' + o + '</option>'; }).join('');
    sel.disabled = false;
    sel.classList.remove('is-disabled');
  }
  function qf3Disable(sel, placeholder) {
    sel.innerHTML = '<option value="">' + placeholder + '</option>';
    sel.disabled = true;
    sel.classList.add('is-disabled');
  }
  function qf3HidePreview() {
    if (preview) preview.classList.remove('is-visible');
  }
  function qf3ShowPreview() {
    if (!preview) return;
    var v = window.qf3State.vehicle;
    if (previewName) previewName.textContent = (v.year || '?') + ' ' + (v.make || '?') + ' ' + (v.model || '?');
    var trimRow = document.getElementById('qf3-vp-trim');
    var trimValue = document.getElementById('qf3-vp-trim-value');
    if (v.trim && v.trim !== 'Not sure') {
      if (trimRow) trimRow.style.display = 'block';
      if (trimValue) trimValue.textContent = v.trim;
    } else {
      if (trimRow) trimRow.style.display = 'none';
    }
    preview.classList.add('is-visible');
    qf3UpdatePreviewBodyClass();
  }
  function qf3CheckStep1Validity() {
    var v = window.qf3State.vehicle;
    var ok = !!(v.year && v.make && v.model);
    window.qf3StepValid = window.qf3StepValid || {};
    window.qf3StepValid[1] = ok;
    var btn = document.getElementById('qf3-next-1');
    if (btn) btn.disabled = !ok;
  }

  if (yearSel) {
    yearSel.addEventListener('change', function() {
      var y = yearSel.value;
      window.qf3State.vehicle.year = y || null;
      if (y) qf3Populate(makeSel, qf3MakesForYear(y), 'Select make');
      else qf3Disable(makeSel, 'Pick year first');
      qf3Disable(modelSel, 'Pick make first');
      qf3Disable(trimSel, 'Pick model first');
      window.qf3State.vehicle.make = null;
      window.qf3State.vehicle.model = null;
      window.qf3State.vehicle.trim = null;
      window.qf3State.vehicle.body_type = 'unknown';
      window.qf3State.vehicle.body_type_source = 'unknown';
      qf3HidePreview();
      qf3CheckStep1Validity();
    });
  }
  if (makeSel) {
    makeSel.addEventListener('change', function() {
      var m = makeSel.value;
      window.qf3State.vehicle.make = m || null;
      if (m && QF3_MODELS[m] && QF3_MODELS[m].length) qf3Populate(modelSel, QF3_MODELS[m], 'Select model');
      else qf3Disable(modelSel, 'Pick make first');
      qf3Disable(trimSel, 'Pick model first');
      window.qf3State.vehicle.model = null;
      window.qf3State.vehicle.trim = null;
      qf3UpdateBodyType();
      qf3HidePreview();
      qf3CheckStep1Validity();
    });
  }
  if (modelSel) {
    modelSel.addEventListener('change', function() {
      var m = modelSel.value;
      window.qf3State.vehicle.model = m || null;
      if (m) qf3Populate(trimSel, QF3_TRIMS, 'Select trim (or Not sure)');
      else qf3Disable(trimSel, 'Pick model first');
      window.qf3State.vehicle.trim = null;
      qf3UpdateBodyType();
      if (m) qf3ShowPreview();
      else qf3HidePreview();
      qf3CheckStep1Validity();
    });
  }
  if (trimSel) {
    trimSel.addEventListener('change', function() {
      var t = trimSel.value;
      window.qf3State.vehicle.trim = t || null;
      qf3UpdateBodyType();
      qf3ShowPreview();
      qf3CheckStep1Validity();
    });
  }

  // Manual vehicle entry fallback toggle
  var toggleManual = document.getElementById('qf3-toggle-manual');
  var backToDropdowns = document.getElementById('qf3-back-to-dropdowns');
  var manualBlock = document.getElementById('qf3-manual-block');
  var dropdowns = document.getElementById('qf3-dropdowns');
  var manualLinkRow = toggleManual ? toggleManual.parentElement : null;

  if (toggleManual) {
    toggleManual.addEventListener('click', function(e) {
      e.preventDefault();
      manualBlock.classList.add('is-active');
      dropdowns.classList.add('is-hidden');
      if (manualLinkRow) manualLinkRow.style.display = 'none';
      window.qf3State.vehicle.manual_vehicle_entry = true;
      // Clear dropdown-set values so user starts fresh
      window.qf3State.vehicle.year = null;
      window.qf3State.vehicle.make = null;
      window.qf3State.vehicle.model = null;
      window.qf3State.vehicle.trim = null;
      window.qf3State.vehicle.body_type = 'unknown';
      window.qf3State.vehicle.body_type_source = 'unknown';
      qf3HidePreview();
      qf3CheckStep1Validity();
    });
  }
  if (backToDropdowns) {
    backToDropdowns.addEventListener('click', function(e) {
      e.preventDefault();
      manualBlock.classList.remove('is-active');
      dropdowns.classList.remove('is-hidden');
      if (manualLinkRow) manualLinkRow.style.display = 'block';
      window.qf3State.vehicle.manual_vehicle_entry = false;
      window.qf3State.vehicle.year = yearSel && yearSel.value ? yearSel.value : null;
      window.qf3State.vehicle.make = makeSel && makeSel.value ? makeSel.value : null;
      window.qf3State.vehicle.model = modelSel && modelSel.value ? modelSel.value : null;
      window.qf3State.vehicle.trim = trimSel && trimSel.value ? trimSel.value : null;
      qf3UpdateBodyType();
      qf3HidePreview();
      qf3CheckStep1Validity();
    });
  }

  // Bind manual inputs to state
  ['year','make','model','trim'].forEach(function(field) {
    var el = document.getElementById('qf3-manual-' + field);
    if (!el) return;
    el.addEventListener('input', function() {
      window.qf3State.vehicle[field] = el.value.trim() || null;
      qf3UpdateBodyType();
      var v = window.qf3State.vehicle;
      if (v.year && v.make && v.model) {
        qf3ShowPreview();
      } else {
        qf3HidePreview();
      }
      qf3CheckStep1Validity();
    });
  });

  // 6. VIN decode integration
  var vinInput = document.getElementById('qf3-vin');
  var vinGo    = document.getElementById('qf3-vin-go');
  var vinStatus = document.getElementById('qf3-vin-status');

  function vinFilter(s) {
    var out = '';
    var allowed = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i).toUpperCase();
      if (allowed.indexOf(c) !== -1) out += c;
    }
    return out.slice(0, 17);
  }

  if (vinInput) {
    vinInput.addEventListener('input', function(e) {
      e.target.value = vinFilter(e.target.value);
    });
  }

  function ensureOption(sel, val) {
    var match = null;
    for (var i = 0; i < sel.options.length; i++) {
      var o = sel.options[i];
      if (o.value && o.value.toLowerCase() === val.toLowerCase()) { match = o; break; }
    }
    if (match) {
      sel.value = match.value;
    } else {
      var opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      sel.appendChild(opt);
      sel.value = val;
    }
  }

  // V3.7: VIN decoder refactored into a callable named function exposed on window.
  // Step 1 button reuses it with populateSelects:true; Step 3 inline VIN field
  // reuses it with populateSelects:false.
  window.qf3DecodeVin = function(vinValue, opts) {
    opts = opts || {};
    var populateSelects = opts.populateSelects !== false; // default true
    var vin = (vinValue || '').toString().toUpperCase();
    if (vin.length !== 17) {
      var lengthErr = { ok: false, error: 'VIN must be exactly 17 characters (entered ' + vin.length + ')', reason: 'length', length: vin.length };
      if (typeof opts.onFailure === 'function') opts.onFailure(lengthErr);
      return Promise.resolve(lengthErr);
    }
    if (typeof opts.onLoading === 'function') opts.onLoading(vin);
    return fetch('https://n8n.srv1325345.hstgr.cloud/webhook/proset/vin-decode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vin: vin })
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (!data || !data.ok) {
        var failPayload = { ok: false, error: (data && data.error) || 'Decode failed', reason: 'decode', raw: data };
        if (typeof opts.onFailure === 'function') opts.onFailure(failPayload);
        return failPayload;
      }
      // Persist core decoded values into state.vehicle
      window.qf3State.vehicle.vin = vin;
      var detected = qf3DetectBodyType(data.make, data.model, data.body_class);
      window.qf3State.vehicle.body_type = detected.type;
      window.qf3State.vehicle.body_type_source = detected.source;
      if (data.year) window.qf3State.vehicle.year = String(data.year);
      if (data.make) window.qf3State.vehicle.make = data.make;
      if (data.model) window.qf3State.vehicle.model = data.model;
      if (data.trim) window.qf3State.vehicle.trim = data.trim;
      qf3UpdatePreviewBodyClass();

      if (populateSelects && yearSel && makeSel && modelSel && trimSel) {
        if (data.year) {
          var yopt = null;
          for (var i = 0; i < yearSel.options.length; i++) {
            if (yearSel.options[i].value === String(data.year)) { yopt = yearSel.options[i]; break; }
          }
          if (yopt) {
            yearSel.value = String(data.year);
            yearSel.dispatchEvent(new Event('change'));
          }
        }
        setTimeout(function() {
          if (data.make) {
            ensureOption(makeSel, data.make);
            makeSel.dispatchEvent(new Event('change'));
          }
        }, 80);
        setTimeout(function() {
          if (data.model) {
            ensureOption(modelSel, data.model);
            modelSel.dispatchEvent(new Event('change'));
          }
        }, 160);
        setTimeout(function() {
          if (data.trim) {
            ensureOption(trimSel, data.trim);
            trimSel.dispatchEvent(new Event('change'));
          }
          [yearSel, makeSel, modelSel, trimSel].forEach(function(s) { if (s) s.classList.add('is-autofilled'); });
        }, 240);
      }

      var successPayload = { ok: true, vehicle: { year: data.year, make: data.make, model: data.model, trim: data.trim, body_class: data.body_class, body_type: detected.type, body_type_source: detected.source } };
      if (typeof opts.onSuccess === 'function') opts.onSuccess(successPayload);
      return successPayload;
    })
    .catch(function(err) {
      var netErr = { ok: false, error: 'Network error: ' + err.message, reason: 'network', message: err.message };
      if (typeof opts.onFailure === 'function') opts.onFailure(netErr);
      return netErr;
    });
  };

  if (vinGo) {
    vinGo.addEventListener('click', function() {
      window.qf3DecodeVin(vinInput.value, {
        populateSelects: true,
        onLoading: function(v) {
          vinStatus.textContent = String.fromCharCode(0x25EF) + ' DECODING ' + v + '...';
          vinStatus.className = 'qf3-vin-status qf3-vin-loading';
        },
        onFailure: function(e) {
          if (e.reason === 'length') {
            vinStatus.textContent = String.fromCharCode(0x2717) + ' VIN must be exactly 17 characters (excluding I, O, Q) ' + String.fromCharCode(0x2014) + ' entered ' + e.length;
          } else if (e.reason === 'network') {
            vinStatus.textContent = String.fromCharCode(0x2717) + ' Network error: ' + e.message + ' ' + String.fromCharCode(0x2014) + ' fill manually below';
          } else {
            vinStatus.textContent = String.fromCharCode(0x2717) + ' Decode failed: ' + (e.error || 'unknown') + ' ' + String.fromCharCode(0x2014) + ' fill manually below';
          }
          vinStatus.className = 'qf3-vin-status qf3-vin-error';
        },
        onSuccess: function(res) {
          var ve = res.vehicle || {};
          var bc = (ve.body_type || 'unknown').toString().toUpperCase().replace('_', ' ');
          vinStatus.innerHTML = String.fromCharCode(0x2713) + ' DECODED &middot; ' + (ve.year || '?') + ' ' + (ve.make || '?') + ' ' + (ve.model || '?') +
            (ve.trim ? ' &middot; ' + ve.trim : '') + ' &middot; BODY: ' + bc;
          vinStatus.className = 'qf3-vin-status qf3-vin-success';
        }
      });
    });
  }
})();
QF3STEP1JS;

	$html .= '<script>' . $js . '</script>'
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
// Section function: Step 2 — Glass picker + conditional damage questions + Photo (V3.1 Task 3)
// Single-screen layout: vehicle banner, optional body-type override, 3 glass cards,
// progressive damage questions, photo upload, actions.
function qf3_step2( $asset_ids = [] ) {
	// Build asset URL map for JS injection
	$asset_urls = [];
	foreach ( $asset_ids as $key => $id ) {
		$asset_urls[ $key ] = $id ? wp_get_attachment_url( $id ) : '';
	}
	$asset_urls_json = wp_json_encode( $asset_urls );

	$bodies = qf3_body_classes();

	$css = <<<'QF3STEP2CSS'
/* Quote Form V3.1 — Step 2 (Glass picker + conditional damage questions + Photo) */
.qf3-step-2{display:none;padding:48px 28px 60px;background:#FBF8F2;color:#1F2937;font-family:'Inter','Helvetica Neue',sans-serif;animation:qf3StepIn .42s cubic-bezier(.25,.46,.45,.94) both;box-sizing:border-box}
.qf3-step-2 *,.qf3-step-2 *::before,.qf3-step-2 *::after{box-sizing:border-box}
.qf3-step-2.is-active{display:block}
.qf3-step-2 button{appearance:none;-webkit-appearance:none}
.qf3-s2-shell{max-width:1100px;margin:0 auto}

/* Step heading */
.qf3-s2-head{margin-bottom:28px;padding-bottom:18px;border-bottom:1px dotted rgba(15,23,42,.12);display:flex;justify-content:space-between;align-items:end;gap:18px}
.qf3-s2-head>div{flex:1;min-width:0}
.qf3-eyebrow{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#B08A00;letter-spacing:1.6px;text-transform:uppercase;margin-bottom:10px;display:inline-block;padding-bottom:5px;border-bottom:1px dotted rgba(242,194,0,.40)}
.qf3-step-h1{font:900 44px/1.0 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#0F172A;letter-spacing:-.5px;margin:0 0 6px;text-transform:uppercase}
.qf3-step-sub{font:400 14px/1.55 'Inter','Helvetica Neue',sans-serif;color:#475569;margin:0;max-width:560px}
.qf3-step-tag{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#B08A00;letter-spacing:1.6px;text-transform:uppercase;padding:7px 11px;border:1px solid rgba(242,194,0,.40);border-radius:4px;background:rgba(242,194,0,.06);white-space:nowrap;flex-shrink:0}

/* Vehicle banner */
.qf3-vehicle-banner{display:flex;align-items:center;justify-content:center;gap:14px;background:#FFFFFF;border:1.5px dotted rgba(15,23,42,.18);border-radius:10px;padding:12px 18px;margin:0 auto 20px;max-width:620px}
.qf3-vehicle-banner-tag{font:600 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#B08A00;letter-spacing:1.4px;text-transform:uppercase}
.qf3-vehicle-banner-name{font:700 16px/1 'Inter','Helvetica Neue',sans-serif;color:#0F172A;flex:1;text-align:left}
.qf3-vehicle-banner-edit{font:600 11px/1 'Inter','Helvetica Neue',sans-serif;color:#475569;text-decoration:none;border:1px solid rgba(15,23,42,.12);padding:7px 12px;border-radius:5px;transition:all .15s}
.qf3-vehicle-banner-edit:hover{color:#B08A00;border-color:#F2C200;background:rgba(242,194,0,.06)}

/* Body type override row */
.qf3-body-override-row{display:flex;align-items:center;justify-content:space-between;gap:12px;background:rgba(77,208,225,.08);border:1px solid rgba(77,208,225,.30);border-radius:8px;padding:12px 18px;margin:0 auto 24px;max-width:620px;font:500 12px/1.4 'Inter',sans-serif;color:#1F2937}
.qf3-body-override-row b{color:#0F172A;font-weight:700}
.qf3-change-type-link{font:600 11px/1 'JetBrains Mono','Menlo',monospace;color:#475569;text-decoration:none;letter-spacing:.4px;border-bottom:1px dotted rgba(71,85,105,.3);padding-bottom:2px;white-space:nowrap;cursor:pointer}
.qf3-change-type-link:hover{color:#B08A00;border-bottom-color:rgba(242,194,0,.5)}
.qf3-body-picker{margin:0 auto 24px;max-width:920px}
.qf3-body-picker-help{font:500 13px/1.4 'Inter',sans-serif;color:#475569;margin:0 0 14px;text-align:center}

/* Vehicle picker grid (only shown for unknown body type) */
.qf3-vehicle-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.qf3-step-2 .qf3-vehicle-card{background:#FFFFFF;border:1.5px solid rgba(15,23,42,.10);border-radius:14px;padding:18px;cursor:pointer;transition:all .18s;display:flex;flex-direction:column;align-items:center;gap:10px;position:relative;overflow:hidden;color:#1F2937;font-family:inherit;text-align:center;letter-spacing:normal;text-transform:none;box-shadow:none;text-shadow:none}
.qf3-step-2 .qf3-vehicle-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:#F2C200;transform:scaleX(0);transform-origin:center;transition:transform .25s}
.qf3-step-2 .qf3-vehicle-card:hover{border-color:rgba(242,194,0,.55);box-shadow:0 8px 24px rgba(242,194,0,.10);transform:translateY(-2px)}
.qf3-step-2 .qf3-vehicle-card:hover::before{transform:scaleX(1)}
.qf3-step-2 .qf3-vehicle-card.is-selected{border:2px solid #F2C200;background:rgba(242,194,0,.06);box-shadow:0 8px 28px rgba(242,194,0,.20)}
.qf3-step-2 .qf3-vehicle-card.is-selected::before{transform:scaleX(1)}
.qf3-step-2 .qf3-vehicle-card.is-selected::after{content:'';position:absolute;top:10px;right:10px;width:24px;height:24px;border-radius:50%;background:#F2C200 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3 8.5l3 3 7-8' stroke='%230F172A' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat;box-shadow:0 4px 12px rgba(242,194,0,.40)}
.qf3-vehicle-thumb{width:100%;aspect-ratio:1.4/1;background-color:#FBF8F2;background-position:center;background-repeat:no-repeat;background-size:contain;border-radius:8px}
.qf3-vehicle-name{font:700 14px/1.2 'Inter','Helvetica Neue',sans-serif;color:#0F172A;text-align:center}
.qf3-vehicle-tag{font:500 9px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#94A3B8;letter-spacing:.8px;text-transform:uppercase}

/* 3 glass cards */
.qf3-glass-row{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;max-width:920px;margin:0 auto 0}
.qf3-step-2 .qf3-glass-card{background:#FFFFFF;border:1.5px solid rgba(15,23,42,.10);border-radius:14px;cursor:pointer;transition:all .18s;overflow:hidden;position:relative;color:#1F2937;font-family:inherit;padding:0;display:block;text-align:left;letter-spacing:normal;text-transform:none;box-shadow:none;text-shadow:none}
.qf3-step-2 .qf3-glass-card:hover{border-color:rgba(242,194,0,.55);box-shadow:0 12px 32px rgba(242,194,0,.14);transform:translateY(-3px)}
.qf3-step-2 .qf3-glass-card.is-selected{border:2.5px solid #F2C200;box-shadow:0 12px 36px rgba(242,194,0,.28);transform:translateY(-3px)}
.qf3-glass-img{width:100%;aspect-ratio:1/1;background-color:#FBF8F2;display:block;object-fit:contain}
.qf3-glass-check{position:absolute;top:14px;right:14px;width:30px;height:30px;border-radius:50%;background:#fff;border:1.5px solid rgba(15,23,42,.18);display:flex;align-items:center;justify-content:center;transition:all .2s;z-index:2}
.qf3-glass-check svg{width:16px;height:16px;color:#0F172A;opacity:0;transition:opacity .15s}
.qf3-glass-card.is-selected .qf3-glass-check{background:#F2C200;border-color:#F2C200;transform:scale(1.05)}
.qf3-glass-card.is-selected .qf3-glass-check svg{opacity:1}

/* Conditional question blocks */
.qf3-q-block{margin:24px auto 0;padding-top:24px;border-top:1px dotted rgba(15,23,42,.12);max-width:920px;animation:qf3FadeIn .25s ease-out}
@keyframes qf3FadeIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
.qf3-q-h{font:700 14px/1 'Inter',sans-serif;color:#0F172A;margin:0 0 12px;letter-spacing:.2px}
.qf3-q-h:not(:first-child){margin-top:24px}
.qf3-q-h-opt{font-weight:500;color:#94A3B8;font-size:11px;margin-left:6px}
.qf3-q-note{font:400 11px/1.5 'Inter',sans-serif;color:#475569;margin:14px 0 0;font-style:italic}
.qf3-radio-group,.qf3-checkbox-group{display:flex;flex-direction:column;gap:8px}
.qf3-radio,.qf3-checkbox{display:flex;align-items:center;gap:10px;background:#FFFFFF;border:1.5px solid rgba(15,23,42,.10);border-radius:6px;padding:12px 16px;cursor:pointer;transition:all .15s;font:500 13px/1.3 'Inter',sans-serif;color:#1F2937}
.qf3-radio:hover,.qf3-checkbox:hover{border-color:rgba(242,194,0,.55)}
.qf3-radio input,.qf3-checkbox input{accent-color:#F2C200;cursor:pointer}
.qf3-radio:has(input:checked),.qf3-checkbox:has(input:checked){background:rgba(242,194,0,.06);border-color:#F2C200}
.qf3-radio:has(input:checked) span,.qf3-checkbox:has(input:checked) span{color:#0F172A;font-weight:700}

/* V3.3: Service cards — premium chip-vs-replacement chooser */
.qf3-service-cards{display:flex;flex-direction:column;gap:10px}
.qf3-service-card{display:flex;flex-direction:column;align-items:flex-start;background:#FFFFFF;border:1.5px solid rgba(15,23,42,.10);border-radius:10px;padding:16px 18px;cursor:pointer;transition:all .18s;position:relative;padding-left:46px}
.qf3-service-card input{position:absolute;top:18px;left:18px}
.qf3-service-card:hover{border-color:rgba(242,194,0,.55);transform:translateY(-1px);box-shadow:0 4px 14px rgba(242,194,0,.10)}
.qf3-service-card:has(input:checked){border-color:#F2C200;background:rgba(242,194,0,.04);box-shadow:0 6px 20px rgba(242,194,0,.18)}
.qf3-service-card-h{font:700 14px/1.3 'Inter',sans-serif;color:#0F172A;margin-bottom:4px;letter-spacing:.2px}
.qf3-service-card-sub{font:400 12px/1.5 'Inter',sans-serif;color:#475569}
/* V3.4: chip-repair primary card emphasis + badge */
.qf3-service-card.qf3-service-card--primary{border-width:2px;border-color:rgba(242,194,0,.45);padding-top:22px;background:linear-gradient(180deg,rgba(242,194,0,.05) 0%,#FFFFFF 60%)}
.qf3-service-card.qf3-service-card--primary::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(180deg,#F2C200 0%,#FFD84D 100%);border-radius:10px 0 0 10px}
.qf3-service-card.qf3-service-card--primary:hover{border-color:#F2C200;box-shadow:0 6px 18px rgba(242,194,0,.16)}
.qf3-service-card.qf3-service-card--primary:has(input:checked){border-color:#F2C200;background:rgba(242,194,0,.07);box-shadow:0 8px 24px rgba(242,194,0,.22)}
.qf3-service-badge{position:absolute;top:10px;right:12px;display:inline-block;font:700 9.5px/1 'Inter',sans-serif;letter-spacing:.7px;text-transform:uppercase;color:#7A5A00;background:rgba(242,194,0,.18);border:1px solid rgba(242,194,0,.45);padding:4px 8px;border-radius:999px;white-space:nowrap}
@media (max-width:480px){.qf3-service-badge{font-size:9px;letter-spacing:.5px;padding:3px 7px;top:8px;right:10px}}
.qf3-q-chip-followup{margin-top:24px;padding-top:24px;border-top:1px dotted rgba(15,23,42,.12);animation:qf3FadeIn .25s ease-out}
/* V3.6: optimized image illustration inside the bordered service card */
.qf3-service-card-illust{display:block;margin:0 auto 12px;width:100%;max-width:220px;text-align:center}
.qf3-service-card-illust img{display:block;width:100%;height:auto;margin:0 auto;image-rendering:-webkit-optimize-contrast;image-rendering:crisp-edges}
@media (max-width:480px){.qf3-service-card-illust{max-width:180px}}
/* V3.6: 3-up chip count grid (no per-option price label) */
.qf3-chip-count-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.qf3-chip-count-grid .qf3-radio{flex-direction:column;align-items:flex-start;gap:6px;padding:12px 14px}
.qf3-chip-count-grid .qf3-chip-opt-label{font:700 13px/1.2 'Inter',sans-serif;color:#0F172A;display:block}
@media (max-width:640px){.qf3-chip-count-grid{grid-template-columns:repeat(3,1fr)}}
@media (max-width:420px){.qf3-chip-count-grid{grid-template-columns:1fr}}

/* V3.2: collapsed optional question (details/summary) */
.qf3-q-optional{margin-top:18px;background:rgba(15,23,42,.04);border:1px solid rgba(15,23,42,.08);border-radius:8px;overflow:hidden}
.qf3-q-optional-summary{padding:12px 16px;cursor:pointer;display:flex;align-items:center;gap:10px;font:600 12px/1 'JetBrains Mono','Menlo',monospace;color:#475569;letter-spacing:1.2px;text-transform:uppercase;list-style:none;transition:color .15s,background .15s}
.qf3-q-optional-summary::-webkit-details-marker{display:none}
.qf3-q-optional-summary:hover{color:#B08A00;background:rgba(242,194,0,.04)}
.qf3-q-optional-tag{color:#94A3B8;font-weight:500;text-transform:none;letter-spacing:.4px;margin-left:4px}
.qf3-q-optional-arrow{color:#B08A00;transition:transform .25s ease;margin-left:auto}
details[open] .qf3-q-optional-arrow{transform:rotate(180deg)}
.qf3-q-optional-body{padding:0 16px 16px;animation:qf3FadeIn .25s ease-out}

/* Photo upload zone (V3.2 Task 3 — premium callout) */
.qf3-photo-zone{display:flex;align-items:center;gap:16px;background:linear-gradient(135deg,rgba(242,194,0,.06),rgba(77,208,225,.04));border:1.5px solid rgba(242,194,0,.35);border-radius:12px;padding:20px 22px;margin:24px auto 18px;max-width:920px;cursor:pointer;transition:all .2s ease;box-shadow:0 2px 12px rgba(242,194,0,.08);position:relative}
.qf3-photo-zone:hover{border-color:#F2C200;background:linear-gradient(135deg,rgba(242,194,0,.10),rgba(77,208,225,.06));box-shadow:0 6px 24px rgba(242,194,0,.20);transform:translateY(-1px)}
.qf3-photo-icon{width:56px;height:56px;background:rgba(242,194,0,.12);border:1.5px solid rgba(242,194,0,.40);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#F2C200}
.qf3-photo-icon svg{width:26px;height:26px}
.qf3-photo-input{display:none}
.qf3-photo-text{flex:1;min-width:0}
.qf3-photo-text h4{font:700 15px/1.3 'Inter','Helvetica Neue',sans-serif;color:#1F2937;margin:0 0 4px;letter-spacing:.2px}
.qf3-photo-text p{font:500 12px/1.5 'Inter','Helvetica Neue',sans-serif;color:#475569;margin:0}
.qf3-photo-cta{display:inline-flex;align-items:center;gap:6px;background:#F2C200;color:#0D0D0D !important;font:700 12px/1 'Inter','Helvetica Neue',sans-serif;padding:10px 16px;border-radius:6px;letter-spacing:.4px;text-transform:uppercase;flex-shrink:0;border:0;cursor:pointer;transition:background .15s}
.qf3-photo-zone:hover .qf3-photo-cta{background:#FFD84D}

/* Action bar */
.qf3-actions{margin:36px auto 0;padding-top:24px;border-top:1px dotted rgba(15,23,42,.12);display:flex;justify-content:space-between;align-items:center;gap:14px;max-width:920px}
.qf3-step-2 .qf3-back{font:600 13px/1 'Inter','Helvetica Neue',sans-serif;color:#475569;background:none;border:0;cursor:pointer;padding:10px 4px;display:inline-flex;align-items:center;gap:7px;transition:color .15s;letter-spacing:normal;text-transform:none;box-shadow:none;text-shadow:none}
.qf3-step-2 .qf3-back:hover{color:#B08A00}
.qf3-step-2 .qf3-next{font:700 14px/1 'Inter','Helvetica Neue',sans-serif;background:#F2C200;color:#0F172A;padding:14px 28px;border:0;border-radius:6px;letter-spacing:.4px;text-transform:uppercase;cursor:pointer;transition:all .18s;display:inline-flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(242,194,0,.20);text-shadow:none}
.qf3-step-2 .qf3-next:hover:not(:disabled){background:#FFD84D;box-shadow:0 12px 32px rgba(242,194,0,.30);transform:translateY(-1px)}
.qf3-step-2 .qf3-next:disabled{background:rgba(15,23,42,.08);color:#94A3B8;cursor:not-allowed;box-shadow:none;transform:none}
.qf3-next .qf3-arrow{font-family:'JetBrains Mono','SF Mono','Menlo',monospace;font-weight:500}

/* Mobile */
@media(max-width:768px){
  .qf3-step-2{padding:32px 14px 60px}
  .qf3-step-h1{font-size:28px}
  .qf3-s2-head{flex-direction:column;align-items:flex-start;gap:10px}
  .qf3-vehicle-grid{grid-template-columns:repeat(3,1fr);gap:8px}
  .qf3-step-2 .qf3-vehicle-card{padding:10px 6px;gap:6px;border-radius:10px}
  .qf3-vehicle-thumb{aspect-ratio:1.3/1;border-radius:6px}
  .qf3-vehicle-name{font-size:11px;line-height:1.2}
  .qf3-vehicle-tag{display:none}
  .qf3-glass-row{grid-template-columns:1fr;gap:14px}
  .qf3-photo-zone{flex-direction:column;align-items:flex-start;text-align:left;gap:12px}
  .qf3-photo-cta{width:100%;justify-content:center}
  .qf3-actions{flex-direction:column-reverse}
  .qf3-step-2 .qf3-next{width:100%;justify-content:center}
  .qf3-vehicle-banner{flex-wrap:wrap;justify-content:flex-start}
  .qf3-radio,.qf3-checkbox{padding:14px 16px;font-size:14px}
  .qf3-body-override-row{flex-direction:column;align-items:flex-start;gap:8px}
}
@media(max-width:480px){
  .qf3-step-h1{font-size:24px}
  .qf3-vehicle-grid{gap:6px}
  .qf3-step-2 .qf3-vehicle-card{padding:8px 4px}
  .qf3-vehicle-name{font-size:10px;font-weight:700}
  .qf3-step-2 .qf3-vehicle-card.is-selected::after{width:18px;height:18px;background-size:11px;top:6px;right:6px}
}
QF3STEP2CSS;

	// SVGs
	$check_svg = '<svg viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3 3 7-8" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
	$camera_svg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none">'
		. '<path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
		. '<circle cx="12" cy="13" r="3.5" stroke="currentColor" stroke-width="1.6"/>'
		. '</svg>';

	// Build vehicle picker cards (used inside body-type override picker)
	$vehicle_cards_html = '';
	foreach ( $bodies as $slug => $info ) {
		$thumb_key = $info['asset'] . '-thumb';
		$thumb_url = isset( $asset_urls[ $thumb_key ] ) ? $asset_urls[ $thumb_key ] : '';
		$bg_style  = $thumb_url ? ' style="background-image:url(\'' . esc_url( $thumb_url ) . '\')"' : '';
		$vehicle_cards_html .= '<button type="button" class="qf3-vehicle-card" '
			. 'data-vehicle-type="' . esc_attr( $slug ) . '" '
			. 'data-vehicle-name="' . esc_attr( $info['name'] ) . '" '
			. 'data-asset-key="' . esc_attr( $info['asset'] ) . '">'
			. '<div class="qf3-vehicle-thumb" data-img="' . esc_attr( $thumb_key ) . '"' . $bg_style . '></div>'
			. '<div class="qf3-vehicle-name">' . esc_html( $info['name'] ) . '</div>'
			. '<div class="qf3-vehicle-tag">SELECT &rarr;</div>'
			. '</button>';
	}

	// Default glass image src — sedan (JS will swap based on detected body type)
	$ws_url   = isset( $asset_urls['sedan-windshield'] )  ? $asset_urls['sedan-windshield']  : '';
	$side_url = isset( $asset_urls['sedan-side-window'] ) ? $asset_urls['sedan-side-window'] : '';
	$rear_url = isset( $asset_urls['sedan-rear-window'] ) ? $asset_urls['sedan-rear-window'] : '';

	$html = '<style>' . $css . '</style>'
		. '<section class="qf3-step qf3-step-2" id="qf3-step-2" data-step="2">'
		.   '<div class="qf3-s2-shell">'
		.     '<header class="qf3-s2-head">'
		.       '<div>'
		.         '<div class="qf3-eyebrow">Step 2 of 4</div>'
		.         '<h1 class="qf3-step-h1" id="qf3-s2-h1">We found your vehicle. What glass do you need help with?</h1>'
		.         '<p class="qf3-step-sub">Pick the area that needs service. We&rsquo;ll only ask the questions that matter.</p>'
		.       '</div>'
		.       '<span class="qf3-step-tag">DAMAGE &middot; 002/004</span>'
		.     '</header>'

		.     '<div class="qf3-vehicle-banner">'
		.       '<span class="qf3-vehicle-banner-tag">Vehicle:</span>'
		.       '<span class="qf3-vehicle-banner-name" id="qf3-banner-name">Vehicle not specified</span>'
		.       '<a href="#" class="qf3-vehicle-banner-edit" data-back-to-step="1">Change vehicle &larr;</a>'
		.     '</div>'

		.     '<div class="qf3-body-picker" id="qf3-body-picker" hidden>'
		.       '<p class="qf3-body-picker-help">We couldn&rsquo;t auto-detect your vehicle type. Pick the closest match:</p>'
		.       '<div class="qf3-vehicle-grid" id="qf3-vehicle-grid">' . $vehicle_cards_html . '</div>'
		.     '</div>'

		.     '<div class="qf3-body-override-row" id="qf3-body-override-row" hidden>'
		.       '<span>Detected as <b id="qf3-detected-type">SUV / Crossover</b>.</span>'
		.       '<a href="#" class="qf3-change-type-link" id="qf3-change-type">Change vehicle type &rarr;</a>'
		.     '</div>'

		.     '<div class="qf3-glass-row" id="qf3-glass-row" hidden>'
		.       '<button type="button" class="qf3-glass-card" data-glass="windshield" aria-label="Windshield">'
		.         '<div class="qf3-glass-check">' . $check_svg . '</div>'
		.         '<img class="qf3-glass-img skip-lazy" data-skip-lazy="1" data-no-lazy="1" loading="eager" data-view="windshield" src="' . esc_url( $ws_url ) . '" alt="Windshield">'
		.       '</button>'
		.       '<button type="button" class="qf3-glass-card" data-glass="side_window" aria-label="Side Window">'
		.         '<div class="qf3-glass-check">' . $check_svg . '</div>'
		.         '<img class="qf3-glass-img skip-lazy" data-skip-lazy="1" data-no-lazy="1" loading="eager" data-view="side-window" src="' . esc_url( $side_url ) . '" alt="Side Window">'
		.       '</button>'
		.       '<button type="button" class="qf3-glass-card" data-glass="rear_window" aria-label="Rear Window">'
		.         '<div class="qf3-glass-check">' . $check_svg . '</div>'
		.         '<img class="qf3-glass-img skip-lazy" data-skip-lazy="1" data-no-lazy="1" loading="eager" data-view="rear-window" src="' . esc_url( $rear_url ) . '" alt="Rear Window">'
		.       '</button>'
		.     '</div>'

		.     '<div class="qf3-q-block qf3-q-windshield" id="qf3-q-windshield" hidden>'
		.       '<h3 class="qf3-q-h">What kind of windshield service do you need?</h3>'
		.       '<div class="qf3-radio-group qf3-service-cards" data-state-key="service_type">'
		.         '<label class="qf3-radio qf3-service-card qf3-service-card--primary">'
		.           '<input type="radio" name="qf3-windshield-service" value="chip_repair">'
		.           '<span class="qf3-service-badge">Standard Proset service</span>'
		.           '<picture class="qf3-service-card-illust">'
		.             '<source type="image/webp" srcset="/wp-content/uploads/quote/cards/chip-card-480.webp 480w, /wp-content/uploads/quote/cards/chip-card-960.webp 960w" sizes="(max-width: 640px) 90vw, 220px">'
		.             '<img src="/wp-content/uploads/quote/cards/chip-card-480.png" alt="Windshield with small chips &mdash; chip repair option" width="480" height="480" loading="lazy" decoding="async">'
		.           '</picture>'
		.           '<span class="qf3-service-card-h">Windshield chip repair</span>'
		.           '<span class="qf3-service-card-sub">Quick same-day fix for rock chips, bullseye, or star damage.</span>'
		.         '</label>'
		.         '<label class="qf3-radio qf3-service-card">'
		.           '<input type="radio" name="qf3-windshield-service" value="replacement">'
		.           '<picture class="qf3-service-card-illust">'
		.             '<source type="image/webp" srcset="/wp-content/uploads/quote/cards/replace-card-480.webp 480w, /wp-content/uploads/quote/cards/replace-card-960.webp 960w" sizes="(max-width: 640px) 90vw, 220px">'
		.             '<img src="/wp-content/uploads/quote/cards/replace-card-480.png" alt="Windshield with a large crack &mdash; replacement option" width="480" height="480" loading="lazy" decoding="async">'
		.           '</picture>'
		.           '<span class="qf3-service-card-h">Windshield replacement</span>'
		.           '<span class="qf3-service-card-sub">For larger cracks, long lines, or damage that&rsquo;s not safely repairable.</span>'
		.         '</label>'
		.       '</div>'
		.       '<div class="qf3-q-chip-followup" id="qf3-q-chip-followup" hidden>'
		.         '<p class="qf3-q-note">Chip repair is a structural repair, not a cosmetic restoration. The damaged area usually remains visible &mdash; especially in certain light or angles. Chips with legs or spread may stay more noticeable after repair.</p>'
		.         '<h3 class="qf3-q-h">How many chips need repair?</h3>'
		.         '<div class="qf3-radio-group qf3-chip-count-grid" data-state-key="chip_count">'
		.           '<label class="qf3-radio"><input type="radio" name="qf3-chip-count" value="1"> <span><span class="qf3-chip-opt-label">1 chip</span></span></label>'
		.           '<label class="qf3-radio"><input type="radio" name="qf3-chip-count" value="2"> <span><span class="qf3-chip-opt-label">2 chips</span></span></label>'
		.           '<label class="qf3-radio"><input type="radio" name="qf3-chip-count" value="3"> <span><span class="qf3-chip-opt-label">3 chips</span></span></label>'
		.         '</div>'
		.       '</div>'
		.     '</div>'

		.     '<div class="qf3-q-block qf3-q-side" id="qf3-q-side" hidden>'
		.       '<h3 class="qf3-q-h">Which side?</h3>'
		.       '<div class="qf3-radio-group" data-state-key="side">'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-side" value="driver"> <span>Driver side</span></label>'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-side" value="passenger"> <span>Passenger side</span></label>'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-side" value="not_sure"> <span>Not sure</span></label>'
		.       '</div>'
		.       '<h3 class="qf3-q-h">Which window?</h3>'
		.       '<div class="qf3-radio-group" data-state-key="window_position">'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-pos" value="front_door"> <span>Front door glass</span></label>'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-pos" value="rear_door"> <span>Rear door glass</span></label>'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-pos" value="quarter"> <span>Quarter glass</span></label>'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-pos" value="vent"> <span>Vent glass</span></label>'
		.         '<label class="qf3-radio"><input type="radio" name="qf3-side-pos" value="not_sure"> <span>Not sure</span></label>'
		.       '</div>'
		.       '<details class="qf3-q-optional">'
		.         '<summary class="qf3-q-optional-summary">'
		.           'Damage details <span class="qf3-q-optional-tag">(optional)</span>'
		.           '<span class="qf3-q-optional-arrow">&#9662;</span>'
		.         '</summary>'
		.         '<div class="qf3-q-optional-body">'
		.           '<div class="qf3-radio-group" data-state-key="condition">'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-side-condition" value="broken"> <span>Broken / shattered</span></label>'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-side-condition" value="missing"> <span>Glass missing</span></label>'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-side-condition" value="off_track"> <span>Window off track or not working</span></label>'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-side-condition" value="not_sure"> <span>Not sure</span></label>'
		.           '</div>'
		.         '</div>'
		.       '</details>'
		.     '</div>'

		.     '<div class="qf3-q-block qf3-q-rear" id="qf3-q-rear" hidden>'
		.       '<details class="qf3-q-optional">'
		.         '<summary class="qf3-q-optional-summary">'
		.           'Condition details <span class="qf3-q-optional-tag">(optional)</span>'
		.           '<span class="qf3-q-optional-arrow">&#9662;</span>'
		.         '</summary>'
		.         '<div class="qf3-q-optional-body">'
		.           '<div class="qf3-radio-group" data-state-key="condition">'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-rear-condition" value="broken"> <span>Broken / shattered</span></label>'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-rear-condition" value="cracked"> <span>Cracked</span></label>'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-rear-condition" value="missing"> <span>Glass missing</span></label>'
		.             '<label class="qf3-radio"><input type="radio" name="qf3-rear-condition" value="not_sure"> <span>Not sure</span></label>'
		.           '</div>'
		.         '</div>'
		.       '</details>'
		.       '<h3 class="qf3-q-h">Features <span class="qf3-q-h-opt">(optional, select any that apply)</span></h3>'
		.       '<div class="qf3-checkbox-group" data-state-key="features">'
		.         '<label class="qf3-checkbox"><input type="checkbox" name="qf3-rear-feature" value="defrost"> <span>Defrost lines</span></label>'
		.         '<label class="qf3-checkbox"><input type="checkbox" name="qf3-rear-feature" value="wiper"> <span>Rear wiper</span></label>'
		.         '<label class="qf3-checkbox"><input type="checkbox" name="qf3-rear-feature" value="power_slider"> <span>Power slider (pickups)</span></label>'
		.         '<label class="qf3-checkbox"><input type="checkbox" name="qf3-rear-feature" value="antenna"> <span>Antenna</span></label>'
		.       '</div>'
		.       '<div class="qf3-pickup-rear" id="qf3-pickup-rear" hidden>'
		.         '<h3 class="qf3-q-h">Rear glass type</h3>'
		.         '<div class="qf3-radio-group" data-state-key="pickup_rear_glass_type">'
		.           '<label class="qf3-radio"><input type="radio" name="qf3-pickup-rear-type" value="solid"> <span>Solid back glass</span></label>'
		.           '<label class="qf3-radio"><input type="radio" name="qf3-pickup-rear-type" value="sliding"> <span>Sliding back glass</span></label>'
		.           '<label class="qf3-radio"><input type="radio" name="qf3-pickup-rear-type" value="not_sure"> <span>Not sure</span></label>'
		.         '</div>'
		.       '</div>'
		.     '</div>'

		.     '<label class="qf3-photo-zone" for="qf3-photo-input">'
		.       '<input type="file" id="qf3-photo-input" class="qf3-photo-input" accept="image/jpeg,image/png" capture="environment" hidden>'
		.       '<div class="qf3-photo-icon">'
		.         '<svg viewBox="0 0 24 24" fill="none">'
		.           '<rect x="3" y="6" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.7"/>'
		.           '<circle cx="12" cy="13" r="4" stroke="currentColor" stroke-width="1.7"/>'
		.           '<circle cx="12" cy="13" r="1.5" fill="currentColor"/>'
		.           '<path d="M9 6 L10 4 L14 4 L15 6" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'
		.         '</svg>'
		.       '</div>'
		.       '<div class="qf3-photo-text">'
		.         '<h4>Add a photo to speed up your quote</h4>'
		.         '<p>Optional, but helpful for broken side glass, rear glass, chips, or unclear damage.</p>'
		.       '</div>'
		.       '<span class="qf3-photo-cta">Upload photo</span>'
		.     '</label>'

		.     '<div class="qf3-actions">'
		.       '<button type="button" class="qf3-back" data-back-to-step="1">&larr; Back to vehicle</button>'
		.       '<button type="button" class="qf3-next" id="qf3-next-2" disabled>Continue to contact <span class="qf3-arrow">&rarr;</span></button>'
		.     '</div>'

		.   '</div>'
		. '<script>window.QF3_ASSETS = ' . $asset_urls_json . ';</script>'
		. '<script>' . qf3_step2_js() . '</script>'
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
			// V3.7: was #FBF8F2 (cream) — caused a cream stripe to show between
			// adjacent sections when Step 2 was hidden (collapsed to 20px high).
			// The interior cream cards each have their own #FBF8F2 / #FFFFFF
			// backgrounds, so the section wrapper can be dark to match the rest.
			'background_color' => '#0D0D0D',
		],
		'elements' => [ col( 100, [ w_raw( $html ) ] ) ],
	];
}

function qf3_step2_js() {
	return <<<'QF3STEP2JS'
(function() {
  var bodyPicker  = document.getElementById('qf3-body-picker');
  var overrideRow = document.getElementById('qf3-body-override-row');
  var glassRow    = document.getElementById('qf3-glass-row');
  var detectedTypeEl = document.getElementById('qf3-detected-type');
  var bannerName  = document.getElementById('qf3-banner-name');
  var changeTypeLink = document.getElementById('qf3-change-type');
  var pickupRear  = document.getElementById('qf3-pickup-rear');

  function qf3GetAssetSlug(bodyType) {
    var map = { sedan: 'sedan', suv: 'suv', pickup: 'pickup',
      cargo_van: 'cargo-van', box_truck: 'box-truck', semi_truck: 'semi-truck' };
    return map[bodyType] || 'sedan';
  }

  function qf3InitVehicleThumbs() {
    document.querySelectorAll('#qf3-step-2 .qf3-vehicle-thumb').forEach(function(thumb) {
      var url = (window.QF3_ASSETS || {})[thumb.dataset.img];
      if (url) thumb.style.backgroundImage = "url('" + url + "')";
    });
  }

  function qf3LoadGlassImages(assetSlug) {
    document.querySelectorAll('#qf3-step-2 .qf3-glass-card img[data-view]').forEach(function(img) {
      var view = img.dataset.view;
      var url = (window.QF3_ASSETS || {})[assetSlug + '-' + view];
      if (url) img.src = url;
    });
  }

  function qf3UpdateBannerName() {
    if (!bannerName) return;
    var v = window.qf3State && window.qf3State.vehicle;
    if (!v) { bannerName.textContent = 'Vehicle not specified'; return; }
    var bits = [v.year, v.make, v.model, v.trim].filter(function(x) {
      return x && x !== 'Not sure';
    });
    bannerName.textContent = bits.length ? bits.join(' ') : 'Vehicle not specified';
  }

  function qf3UpdateConditionalBlocks() {
    var d = (window.qf3State && window.qf3State.damage) || {};
    var v = (window.qf3State && window.qf3State.vehicle) || {};
    var ga = d.glass_area;
    var ws = document.getElementById('qf3-q-windshield');
    var sd = document.getElementById('qf3-q-side');
    var rr = document.getElementById('qf3-q-rear');
    if (ws) ws.hidden = (ga !== 'windshield');
    if (sd) sd.hidden = (ga !== 'side_window');
    if (rr) rr.hidden = (ga !== 'rear_window');
    if (pickupRear) {
      pickupRear.hidden = !(ga === 'rear_window' && v.body_type === 'pickup');
    }
  }

  function qf3CheckStep2Validity() {
    var d = (window.qf3State && window.qf3State.damage) || {};
    var v = (window.qf3State && window.qf3State.vehicle) || {};
    var ok = false;
    if (d.glass_area === 'windshield') {
      // V3.6: service_type must be 'chip_repair' or 'replacement' (not_sure removed)
      ok = (d.service_type === 'chip_repair' || d.service_type === 'replacement');
      // V3.6: if chip_repair, also require chip_count to be one of '1' | '2' | '3' (not_sure removed)
      if (d.service_type === 'chip_repair') {
        ok = ok && (d.chip_count === '1' || d.chip_count === '2' || d.chip_count === '3');
      }
      // V3.6: replacement no longer requires damage_type (replace-followup section removed)
    } else if (d.glass_area === 'side_window') {
      // V3.2: side + window_position required; condition is now optional
      ok = !!(d.side && d.window_position);
    } else if (d.glass_area === 'rear_window') {
      // V3.2: condition is now optional
      ok = true;
      if (v.body_type === 'pickup') {
        // Pickup-specific glass type stays required
        ok = ok && !!d.pickup_rear_glass_type;
      }
    }
    var btn = document.getElementById('qf3-next-2');
    if (btn) btn.disabled = !ok;
    window.qf3StepValid = window.qf3StepValid || {};
    window.qf3StepValid[2] = ok;
  }
  window.qf3CheckStep2Validity = qf3CheckStep2Validity;

  function qf3ShowBodyPicker() {
    if (bodyPicker)  bodyPicker.hidden  = false;
    if (overrideRow) overrideRow.hidden = true;
    if (glassRow)    glassRow.hidden    = true;
    qf3InitVehicleThumbs();
    var bt = (window.qf3State && window.qf3State.vehicle && window.qf3State.vehicle.body_type) || null;
    document.querySelectorAll('#qf3-step-2 .qf3-vehicle-card').forEach(function(c) {
      c.classList.toggle('is-selected', !!bt && bt !== 'unknown' && c.dataset.vehicleType === bt);
    });
  }

  function qf3ShowGlassRow() {
    var v = (window.qf3State && window.qf3State.vehicle) || {};
    var bt = v.body_type || 'sedan';
    if (bodyPicker)  bodyPicker.hidden  = true;
    if (overrideRow) overrideRow.hidden = false;
    if (glassRow)    glassRow.hidden    = false;
    if (detectedTypeEl) {
      detectedTypeEl.textContent = (typeof window.qf3BodyTypeName === 'function')
        ? window.qf3BodyTypeName(bt)
        : bt;
    }
    qf3LoadGlassImages(qf3GetAssetSlug(bt));
    // Reflect current glass selection on cards (in case state was set externally)
    var ga = (window.qf3State && window.qf3State.damage && window.qf3State.damage.glass_area) || null;
    document.querySelectorAll('#qf3-step-2 .qf3-glass-card').forEach(function(c) {
      c.classList.toggle('is-selected', !!ga && c.dataset.glass === ga);
    });
  }

  function qf3InitStep2() {
    qf3UpdateBannerName();
    var v = (window.qf3State && window.qf3State.vehicle) || {};
    var bt = v.body_type || 'unknown';
    if (bt === 'unknown') {
      qf3ShowBodyPicker();
    } else {
      qf3ShowGlassRow();
    }
    qf3UpdateConditionalBlocks();
    qf3CheckStep2Validity();
  }
  window.qf3InitStep2 = qf3InitStep2;
  // Keep step controller compatibility — it calls qf3PreselectVehicle on step 2 entry
  window.qf3PreselectVehicle = qf3InitStep2;

  // Body picker card click — manual override
  document.querySelectorAll('#qf3-step-2 .qf3-vehicle-card').forEach(function(card) {
    card.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('#qf3-step-2 .qf3-vehicle-card').forEach(function(c) {
        c.classList.remove('is-selected');
      });
      card.classList.add('is-selected');
      var bt = card.dataset.vehicleType;
      if (window.qf3State && window.qf3State.vehicle) {
        window.qf3State.vehicle.body_type = bt;
        window.qf3State.vehicle.body_type_source = 'manual_override';
      }
      qf3ShowGlassRow();
      qf3UpdateConditionalBlocks();
      qf3CheckStep2Validity();
    });
  });

  // "Change vehicle type" link
  if (changeTypeLink) {
    changeTypeLink.addEventListener('click', function(e) {
      e.preventDefault();
      qf3ShowBodyPicker();
    });
  }

  // Glass card click
  document.querySelectorAll('#qf3-step-2 .qf3-glass-card').forEach(function(card) {
    card.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('#qf3-step-2 .qf3-glass-card').forEach(function(c) {
        c.classList.remove('is-selected');
      });
      card.classList.add('is-selected');
      if (window.qf3State && window.qf3State.damage) {
        window.qf3State.damage.glass_area = card.dataset.glass;
        // Reset all conditional fields when glass changes
        window.qf3State.damage.service_type = null;
        window.qf3State.damage.damage_type = null;
        window.qf3State.damage.chip_count = null;
        window.qf3State.damage.side = null;
        window.qf3State.damage.window_position = null;
        window.qf3State.damage.condition = null;
        window.qf3State.damage.features = [];
        window.qf3State.damage.pickup_rear_glass_type = null;
      }
      // Clear all radio/checkbox inputs in question blocks
      document.querySelectorAll('#qf3-step-2 .qf3-q-block input').forEach(function(input) {
        input.checked = false;
      });
      // Hide chip follow-up (V3.6: replace-followup removed entirely)
      var chipBlock = document.getElementById('qf3-q-chip-followup');
      if (chipBlock) chipBlock.hidden = true;
      qf3UpdateConditionalBlocks();
      qf3CheckStep2Validity();
    });
  });

  // V3.6: Service type for windshield — reveals chip follow-up only (replacement has no follow-up)
  document.querySelectorAll('input[name="qf3-windshield-service"]').forEach(function(input) {
    input.addEventListener('change', function() {
      if (!input.checked) return;
      var st = input.value;
      if (window.qf3State && window.qf3State.damage) {
        window.qf3State.damage.service_type = st;
      }
      var chipBlock = document.getElementById('qf3-q-chip-followup');
      if (chipBlock) chipBlock.hidden = (st !== 'chip_repair');
      // Reset cross-state when switching paths
      if (window.qf3State && window.qf3State.damage) {
        // chip_count: always reset on service-type change; user must pick 1/2/3 again if chip_repair
        window.qf3State.damage.chip_count = null;
        document.querySelectorAll('#qf3-q-chip-followup input').forEach(function(i){ i.checked = false; });
        // V3.6: damage_type — auto-fill 'chip' for chip path, empty string for replacement
        // (WF1 tolerates empty damage_type for non-chip flows)
        if (st === 'chip_repair') {
          window.qf3State.damage.damage_type = 'chip';
        } else if (st === 'replacement') {
          window.qf3State.damage.damage_type = '';
        }
      }
      qf3CheckStep2Validity();
    });
  });

  // Wire all radio groups to update state
  document.querySelectorAll('#qf3-step-2 .qf3-radio-group').forEach(function(group) {
    var key = group.dataset.stateKey;
    if (!key) return;
    group.querySelectorAll('input[type="radio"]').forEach(function(input) {
      input.addEventListener('change', function() {
        if (input.checked && window.qf3State && window.qf3State.damage) {
          window.qf3State.damage[key] = input.value;
          qf3CheckStep2Validity();
        }
      });
    });
  });

  // Wire checkbox groups (features)
  document.querySelectorAll('#qf3-step-2 .qf3-checkbox-group').forEach(function(group) {
    var key = group.dataset.stateKey;
    if (!key) return;
    group.querySelectorAll('input[type="checkbox"]').forEach(function(input) {
      input.addEventListener('change', function() {
        var checked = [];
        group.querySelectorAll('input[type="checkbox"]:checked').forEach(function(x) {
          checked.push(x.value);
        });
        if (window.qf3State && window.qf3State.damage) {
          window.qf3State.damage[key] = checked;
          qf3CheckStep2Validity();
        }
      });
    });
  });

  // Photo upload (V3.1: store marker — actual upload deferred)
  var photoInput = document.getElementById('qf3-photo-input');
  if (photoInput) {
    photoInput.addEventListener('change', function(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        alert('Photo must be smaller than 5 MB');
        e.target.value = '';
        return;
      }
      if (window.qf3State && window.qf3State.damage) {
        window.qf3State.damage.photo_url = '__pending_upload__:' + file.name;
        window.qf3State.damage._photo_size = file.size;
      }
      var textEl = document.querySelector('#qf3-step-2 .qf3-photo-text h4');
      if (textEl) textEl.textContent = '✓ Photo attached: ' + file.name;
      var paraEl = document.querySelector('#qf3-step-2 .qf3-photo-text p');
      if (paraEl) paraEl.textContent = 'You can submit now or change the photo before submitting.';
      var ctaEl = document.querySelector('#qf3-step-2 .qf3-photo-cta');
      if (ctaEl) ctaEl.textContent = 'Change photo';
    });
  }

  // Initial setup
  qf3InitStep2();
})();
QF3STEP2JS;
}

// Section function: Step 3 — Contact (Phase C6)
// Phone, email, ZIP→city auto-detect, preferred contact, preferred date,
// and conditional insurance toggle revealing 5 fields.
function qf3_step3() {
	$css = <<<'QF3STEP3CSS'
/* Quote Form V3 — Step 3 (Contact) */
.qf3-step-3{display:none;padding:48px 28px 60px;background:#0D0D0D;color:#fff;font-family:'Inter','Helvetica Neue',sans-serif;animation:qf3StepIn .42s cubic-bezier(.25,.46,.45,.94) both;box-sizing:border-box}
.qf3-step-3 *,.qf3-step-3 *::before,.qf3-step-3 *::after{box-sizing:border-box}
.qf3-step-3.is-active{display:block}

.qf3-step-3 .qf3-step-shell{max-width:920px;margin:0 auto}

/* Step head */
.qf3-step-3 .qf3-step-head{margin-bottom:28px;padding-bottom:18px;border-bottom:1px dotted rgba(242,194,0,.12);display:flex;justify-content:space-between;align-items:end;gap:18px}
.qf3-step-3 .qf3-step-head-left{flex:1;min-width:0}
.qf3-step-3 .qf3-eyebrow{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);letter-spacing:1.6px;text-transform:uppercase;margin-bottom:10px;display:inline-block;padding-bottom:5px;border-bottom:1px dotted rgba(242,194,0,.30)}
.qf3-step-3 .qf3-step-h1{font:900 44px/1.0 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:-.5px;margin:0 0 6px;text-transform:uppercase}
.qf3-step-3 .qf3-step-sub{font:400 14px/1.55 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.62);margin:0;max-width:560px}
.qf3-step-3 .qf3-step-tag{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;padding:7px 11px;border:1px solid rgba(242,194,0,.30);border-radius:4px;background:rgba(242,194,0,.04);white-space:nowrap;flex-shrink:0}

/* Field grid */
.qf3-step-3 .qf3-fields{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.qf3-step-3 .qf3-field{position:relative}
.qf3-step-3 .qf3-field-label{font:600 9.5px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;display:flex;justify-content:space-between;align-items:center;margin-bottom:7px}
.qf3-step-3 .qf3-field-label .req{color:#FF9800;font-weight:700}
.qf3-step-3 .qf3-field-label .opt{color:rgba(255,255,255,.42);font-weight:500}
.qf3-step-3 .qf3-input,.qf3-step-3 .qf3-select{width:100%;background:#1A1F25;color:#fff;border:1px solid rgba(255,255,255,.08);border-radius:6px;padding:13px 14px;font:500 14px/1.2 'Inter','Helvetica Neue',sans-serif;transition:border-color .15s,background .15s}
.qf3-step-3 .qf3-input::placeholder{color:rgba(255,255,255,.30)}
.qf3-step-3 .qf3-select{cursor:pointer;appearance:none;-webkit-appearance:none;-moz-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M3 5l4 4 4-4' stroke='%23F2C200' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;padding-right:38px}
.qf3-step-3 .qf3-input:focus,.qf3-step-3 .qf3-select:focus{outline:0;border-color:#F2C200;background:#14181D;box-shadow:0 0 0 3px rgba(242,194,0,.12)}
.qf3-step-3 .qf3-input.is-mono{font-family:'JetBrains Mono','SF Mono','Menlo',monospace;letter-spacing:.5px}
.qf3-step-3 input.qf3-input[type="date"]{color:#fff;font-family:'JetBrains Mono','SF Mono','Menlo',monospace}
.qf3-step-3 input.qf3-input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(1) opacity(.6);cursor:pointer}

.qf3-step-3 .qf3-helper{font:500 10px/1.4 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.42);margin-top:6px;letter-spacing:.3px}
.qf3-step-3 .qf3-helper-ok{color:#10B981}
.qf3-step-3 .qf3-helper-warn{color:#FF9800}

/* Insurance toggle row */
.qf3-step-3 .qf3-insurance{margin-top:32px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:#14181D;overflow:hidden}
.qf3-step-3 .qf3-insurance-head{padding:18px 22px;display:flex;align-items:center;gap:18px;cursor:pointer;user-select:none}
.qf3-step-3 .qf3-insurance-head-copy{flex:1;min-width:0}
.qf3-step-3 .qf3-insurance-head-copy h3{font:700 13px/1.2 'Inter','Helvetica Neue',sans-serif;color:#fff;margin:0 0 4px}
.qf3-step-3 .qf3-insurance-head-copy p{font:400 11.5px/1.45 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);margin:0;letter-spacing:.3px}
.qf3-step-3 .qf3-insurance-head-copy p b{color:#F2C200;font-weight:700}

/* Custom toggle */
.qf3-step-3 .qf3-toggle{flex-shrink:0;width:42px;height:24px;background:#0D0D0D;border:1px solid rgba(255,255,255,.16);border-radius:12px;position:relative;cursor:pointer;transition:background .25s,border-color .25s}
.qf3-step-3 .qf3-toggle-circle{width:18px;height:18px;background:rgba(255,255,255,.42);border-radius:50%;position:absolute;top:2px;left:2px;transition:left .25s,background .25s}
.qf3-step-3 .qf3-insurance.is-on .qf3-toggle{background:#FF9800;border-color:#FF9800}
.qf3-step-3 .qf3-insurance.is-on .qf3-toggle-circle{left:21px;background:#0D0D0D}

/* Insurance body (5 fields) */
.qf3-step-3 .qf3-insurance-body{display:none;padding:0 22px 22px;border-top:1px dotted rgba(255,255,255,.08)}
.qf3-step-3 .qf3-insurance.is-on .qf3-insurance-body{display:block;animation:qf3StepIn .35s ease-out both}
.qf3-step-3 .qf3-insurance-body .qf3-fields{margin-top:18px}

/* Action bar */
.qf3-step-3 .qf3-actions{margin-top:36px;padding-top:24px;border-top:1px dotted rgba(255,255,255,.08);display:flex;justify-content:space-between;align-items:center;gap:14px}
.qf3-step-3 .qf3-back{font:600 13px/1 'Inter','Helvetica Neue',sans-serif;color:rgba(148,163,184,.85);background:none;border:0;cursor:pointer;padding:10px 4px;display:inline-flex;align-items:center;gap:7px;transition:color .15s;letter-spacing:normal;text-transform:none;box-shadow:none;text-shadow:none}
.qf3-step-3 .qf3-back:hover{color:#F2C200}
.qf3-step-3 .qf3-next{font:700 14px/1 'Inter','Helvetica Neue',sans-serif;background:#F2C200;color:#0F172A;padding:14px 28px;border:0;border-radius:6px;letter-spacing:.4px;text-transform:uppercase;cursor:pointer;transition:all .18s;display:inline-flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(242,194,0,.20);text-shadow:none}
.qf3-step-3 .qf3-next:hover:not(:disabled){background:#FFD84D;box-shadow:0 12px 32px rgba(242,194,0,.30);transform:translateY(-1px)}
.qf3-step-3 .qf3-next:disabled{background:rgba(255,255,255,.06);color:rgba(255,255,255,.30);cursor:not-allowed;box-shadow:none;transform:none}
.qf3-step-3 .qf3-next .qf3-arrow{font-family:'JetBrains Mono','SF Mono','Menlo',monospace;font-weight:500}

/* Optional details group (V3.1 Task 4) */
.qf3-step-3 .qf3-optional-group{margin-top:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:8px;overflow:hidden}
.qf3-step-3 .qf3-optional-summary{padding:14px 18px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;font:600 12px/1 'JetBrains Mono','Menlo',monospace;color:rgba(255,255,255,.62);letter-spacing:1.4px;text-transform:uppercase;list-style:none;transition:color .15s,background .15s}
.qf3-step-3 .qf3-optional-summary::-webkit-details-marker{display:none}
.qf3-step-3 .qf3-optional-summary:hover{color:#F2C200;background:rgba(255,255,255,.06)}
.qf3-step-3 .qf3-optional-arrow{display:inline-block;color:#F2C200;transition:transform .25s ease}
.qf3-step-3 details[open] .qf3-optional-arrow{transform:rotate(180deg)}
.qf3-step-3 .qf3-optional-body{padding:0 18px 18px;animation:qf3FadeIn .25s ease-out}
.qf3-step-3 .qf3-optional-body .qf3-fields{margin-top:14px}
.qf3-step-3 .qf3-fields-full{grid-column:1 / -1}
@keyframes qf3FadeIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}

@media(max-width:768px){
  .qf3-step-3{padding:32px 16px 60px}
  .qf3-step-3 .qf3-step-h1{font-size:30px}
  .qf3-step-3 .qf3-fields{grid-template-columns:1fr;gap:14px}
  .qf3-step-3 .qf3-step-head{flex-direction:column;align-items:flex-start;gap:10px}
  .qf3-step-3 .qf3-actions{flex-direction:column-reverse}
  .qf3-step-3 .qf3-next{width:100%;justify-content:center}
  .qf3-step-3 .qf3-insurance-head{flex-wrap:wrap}
}
QF3STEP3CSS;

	// Carrier options
	$carriers = [ 'State Farm', 'Allstate', 'Progressive', 'GEICO', 'USAA', 'Liberty Mutual', 'Nationwide', 'Travelers', 'Farmers', 'Other / not listed' ];
	$carrier_options = '<option value="">Select carrier</option>';
	foreach ( $carriers as $c ) {
		$carrier_options .= '<option value="' . esc_attr( $c ) . '">' . esc_html( $c ) . '</option>';
	}

	// Deductible options
	$deductibles = [ '$0', '$50', '$100', '$250', '$500', '$1,000' ];
	$deductible_options = '<option value="">Select deductible</option>';
	foreach ( $deductibles as $d ) {
		$deductible_options .= '<option value="' . esc_attr( $d ) . '">' . esc_html( $d ) . '</option>';
	}

	$html = '<style>' . $css . '</style>'
		. '<section class="qf3-step qf3-step-3" id="qf3-step-3" data-step="3">'
		.   '<div class="qf3-step-shell">'

		.     '<div class="qf3-step-head">'
		.       '<div class="qf3-step-head-left">'
		.         '<div class="qf3-eyebrow">Step 3 of 4</div>'
		.         '<h1 class="qf3-step-h1">How can we reach you?</h1>'
		.         '<p class="qf3-step-sub">We&rsquo;ll text or call within one business hour with your quote. No spam, ever &mdash; your info stays with us.</p>'
		.       '</div>'
		.       '<div class="qf3-step-tag">CONTACT &middot; 003/004</div>'
		.     '</div>'

		.     '<div class="qf3-fields">'

		.       '<div class="qf3-field">'
		.         '<label class="qf3-field-label" for="qf3-phone">Phone <span class="req">REQUIRED</span></label>'
		.         '<input type="tel" id="qf3-phone" class="qf3-input is-mono" inputmode="tel" autocomplete="tel" placeholder="(555) 555-5555" maxlength="14">'
		.         '<div class="qf3-helper">For text or call &middot; we won&rsquo;t share with anyone</div>'
		.       '</div>'

		.       '<div class="qf3-field">'
		.         '<label class="qf3-field-label" for="qf3-zip">Service Location ZIP <span class="req">REQUIRED</span></label>'
		.         '<input type="text" id="qf3-zip" class="qf3-input is-mono" inputmode="numeric" autocomplete="postal-code" placeholder="32708" maxlength="5">'
		.         '<div class="qf3-helper" id="qf3-zip-helper"><span>Where should we dispatch &mdash; your home, work, anywhere</span></div>'
		.       '</div>'

		.     '</div>' // .qf3-fields

		// Optional fields collapsed by default (V3.1 Task 4)
		.     '<details class="qf3-optional-group">'
		.       '<summary class="qf3-optional-summary">More options (optional) <span class="qf3-optional-arrow">&#9662;</span></summary>'
		.       '<div class="qf3-optional-body">'
		.         '<div class="qf3-fields">'

		.           '<div class="qf3-field">'
		.             '<label class="qf3-field-label" for="qf3-email">Email <span class="opt">OPTIONAL</span></label>'
		.             '<input type="email" id="qf3-email" class="qf3-input" autocomplete="email" placeholder="you@example.com">'
		.           '</div>'

		.           '<div class="qf3-field">'
		.             '<label class="qf3-field-label" for="qf3-pref-contact">Preferred Contact Method <span class="opt">OPTIONAL</span></label>'
		.             '<select id="qf3-pref-contact" class="qf3-select">'
		.               '<option value="text">Text (recommended)</option>'
		.               '<option value="call">Call</option>'
		.               '<option value="either">Either is fine</option>'
		.             '</select>'
		.           '</div>'

		.           '<div class="qf3-field qf3-fields-full">'
		.             '<label class="qf3-field-label" for="qf3-pref-date">Preferred Service Date <span class="opt">OPTIONAL</span></label>'
		.             '<input type="date" id="qf3-pref-date" class="qf3-input">'
		.           '</div>'

		.         '</div>'
		.       '</div>'
		.     '</details>'

		// Insurance toggle row
		.     '<div class="qf3-insurance" id="qf3-insurance">'
		.       '<div class="qf3-insurance-head" id="qf3-insurance-toggle">'
		.         '<div class="qf3-insurance-head-copy">'
		.           '<h3>Filing through insurance?</h3>'
		.           '<p>We handle the paperwork. Florida law: <b>you choose your shop</b>.</p>'
		.         '</div>'
		.         '<div class="qf3-toggle" role="switch" aria-checked="false">'
		.           '<div class="qf3-toggle-circle"></div>'
		.         '</div>'
		.       '</div>'

		.       '<div class="qf3-insurance-body">'
		.         '<div class="qf3-fields">'

		.           '<div class="qf3-field qf3-fields-full">'
		.             '<label class="qf3-field-label" for="qf3-ins-name">NAME ON POLICY <span class="req">REQUIRED</span></label>'
		.             '<input class="qf3-input" type="text" id="qf3-ins-name" placeholder="Full name as it appears on the insurance policy" autocomplete="name">'
		.             '<div class="qf3-helper">Enter the name the insurance claim should be filed under.</div>'
		.           '</div>'

		.           '<div class="qf3-field">'
		.             '<label class="qf3-field-label" for="qf3-ins-carrier">INSURANCE CARRIER <span class="req">REQUIRED</span></label>'
		.             '<select id="qf3-ins-carrier" class="qf3-select">' . $carrier_options . '</select>'
		.           '</div>'

		.           '<div class="qf3-field">'
		.             '<label class="qf3-field-label" for="qf3-ins-deductible">DEDUCTIBLE <span class="req">REQUIRED</span></label>'
		.             '<select id="qf3-ins-deductible" class="qf3-select">' . $deductible_options . '</select>'
		.           '</div>'

		.           '<div class="qf3-field">'
		.             '<label class="qf3-field-label" for="qf3-ins-policy">POLICY NUMBER <span class="req">REQUIRED</span></label>'
		.             '<input type="text" id="qf3-ins-policy" class="qf3-input is-mono" autocomplete="off">'
		.           '</div>'

		.           '<div class="qf3-field">'
		.             '<label class="qf3-field-label" for="qf3-ins-claim">CLAIM NUMBER <span class="opt">IF YOU HAVE ONE</span></label>'
		.             '<input type="text" id="qf3-ins-claim" class="qf3-input is-mono" autocomplete="off" placeholder="Leave blank if not filed">'
		.           '</div>'

		.           '<div class="qf3-field qf3-fields-full" id="qf3-ins-vin-block" style="display:none">'
		.             '<label class="qf3-field-label" for="qf3-ins-vin-input">VIN <span class="req">REQUIRED FOR INSURANCE</span></label>'
		.             '<div class="qf3-ins-vin-sub" style="font:400 12px/1.5 \'Inter\',\'Helvetica Neue\',sans-serif;color:rgba(255,255,255,.62);margin:-2px 0 8px">Enter the 17-character VIN so we can verify the correct glass and claim details. You can find it on the lower-left corner of the windshield or your insurance card.</div>'
		.             '<div class="qf3-vin-input-wrap" style="display:flex;gap:8px;align-items:stretch">'
		.               '<input type="text" id="qf3-ins-vin-input" class="qf3-input is-mono" maxlength="17" autocapitalize="characters" autocomplete="off" placeholder="17 characters" style="flex:1">'
		.               '<button type="button" id="qf3-ins-vin-decode" class="qf3-vin-decode" style="white-space:nowrap">DECODE <span class="qf3-arrow">&rarr;</span></button>'
		.             '</div>'
		.             '<div class="qf3-vin-status" id="qf3-ins-vin-status" aria-live="polite"></div>'
		.           '</div>'

		.           '<div class="qf3-field">'
		.             '<label class="qf3-field-label" for="qf3-ins-date">DATE OF LOSS <span class="opt">OPTIONAL</span></label>'
		.             '<input type="date" id="qf3-ins-date" class="qf3-input">'
		.           '</div>'

		.         '</div>'
		.       '</div>'
		.     '</div>' // .qf3-insurance

		.     '<div class="qf3-actions">'
		.       '<button type="button" class="qf3-back" id="qf3-back-3" data-back-to-step="2">&larr; Back to damage</button>'
		.       '<button type="button" class="qf3-next" id="qf3-next-3" disabled>Review &amp; submit <span class="qf3-arrow">&rarr;</span></button>'
		.     '</div>'

		.   '</div>'
		. '<script>' . qf3_step3_js() . '</script>'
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

function qf3_step3_js() {
	return <<<'QF3STEP3JS'
(function() {
  // V3.6: customer_name field removed from Step 3 standard path.
  // For insurance leads, insurance.policyholder_name fulfills the same role.
  var phoneInput  = document.getElementById('qf3-phone');
  var emailInput  = document.getElementById('qf3-email');
  var zipInput    = document.getElementById('qf3-zip');
  var zipHelper   = document.getElementById('qf3-zip-helper');
  var prefContact = document.getElementById('qf3-pref-contact');
  var prefDate    = document.getElementById('qf3-pref-date');

  var QF3_ZIP_CITY = {
    // Seminole / N Orange core
    '32701': 'Altamonte Springs', '32714': 'Altamonte Springs',
    '32703': 'Apopka', '32712': 'Apopka',
    '32708': 'Winter Springs',
    '32746': 'Lake Mary',
    '32750': 'Longwood', '32752': 'Longwood', '32779': 'Longwood',
    '32751': 'Maitland',
    '32762': 'Oviedo', '32765': 'Oviedo', '32766': 'Oviedo',
    '32771': 'Sanford', '32772': 'Sanford', '32773': 'Sanford',
    '32789': 'Winter Park', '32792': 'Winter Park', '32793': 'Winter Park',
    // Orlando
    '32801': 'Orlando','32803':'Orlando','32804':'Orlando','32805':'Orlando','32806':'Orlando','32807':'Orlando','32808':'Orlando','32809':'Orlando','32810':'Orlando','32811':'Orlando','32812':'Orlando','32814':'Orlando','32817':'Orlando','32818':'Orlando','32819':'Orlando','32821':'Orlando','32822':'Orlando','32824':'Orlando','32825':'Orlando','32826':'Orlando','32827':'Orlando','32828':'Orlando','32829':'Orlando','32831':'Orlando','32832':'Orlando','32833':'Orlando','32835':'Orlando','32836':'Orlando','32837':'Orlando','32839':'Orlando',
    // Volusia (DeLand / Deltona / Orange City / Osteen)
    '32720': 'DeLand', '32721': 'DeLand', '32724': 'DeLand',
    '32725': 'Deltona', '32738': 'Deltona',
    '32763': 'Orange City',
    '32764': 'Osteen',
    // Volusia East (Daytona / New Smyrna / Edgewater)
    '32114': 'Daytona Beach', '32117': 'Daytona Beach', '32118': 'Daytona Beach', '32119': 'Daytona Beach', '32124': 'Daytona Beach',
    '32127': 'Port Orange', '32128': 'Port Orange', '32129': 'Port Orange',
    '32132': 'Edgewater',
    '32168': 'New Smyrna Beach', '32169': 'New Smyrna Beach',
    // North Brevard (Titusville / Mims)
    '32754': 'Mims',
    '32780': 'Titusville', '32796': 'Titusville',
    // Lake County (Mount Dora / Tavares / Eustis / Leesburg / Clermont area)
    '32702': 'Astatula',
    '32726': 'Eustis', '32727': 'Eustis', '32735': 'Eustis', '32736': 'Eustis',
    '32748': 'Leesburg',
    '32757': 'Mount Dora', '32776': 'Mount Dora', '32778': 'Mount Dora',
    '32787': 'Tavares', '32788': 'Tavares',
    '34731': 'Fruitland Park',
    '34748': 'Leesburg',
    '34788': 'Leesburg',
    '34797': 'Yalaha',
    // The Villages / Lady Lake / Sumter
    '32159': 'The Villages', '32162': 'The Villages', '32163': 'The Villages',
    '32195': 'Weirsdale',
    // Osceola (Kissimmee / St. Cloud)
    '34741': 'Kissimmee', '34743': 'Kissimmee', '34744': 'Kissimmee', '34745': 'Kissimmee', '34746': 'Kissimmee', '34747': 'Kissimmee', '34758': 'Kissimmee', '34759': 'Kissimmee',
    '34769': 'St. Cloud', '34771': 'St. Cloud', '34772': 'St. Cloud', '34773': 'St. Cloud',
    // Polk North (Davenport / Haines City / ChampionsGate)
    '33837': 'Davenport',
    '33844': 'Haines City',
    '33896': 'Davenport',
    '33897': 'Davenport'
  };

  function qf3OnlyDigits(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch >= '0' && ch <= '9') out += ch;
    }
    return out;
  }

  // Phone formatter — auto-format US digits
  if (phoneInput) {
    phoneInput.addEventListener('input', function(e) {
      var digits = qf3OnlyDigits(e.target.value).slice(0, 10);
      var formatted = digits;
      if (digits.length > 6) {
        formatted = '(' + digits.slice(0,3) + ') ' + digits.slice(3,6) + '-' + digits.slice(6);
      } else if (digits.length > 3) {
        formatted = '(' + digits.slice(0,3) + ') ' + digits.slice(3);
      } else if (digits.length > 0) {
        formatted = '(' + digits;
      }
      e.target.value = formatted;
      if (window.qf3State && window.qf3State.contact) {
        window.qf3State.contact.phone = digits.length === 10 ? '+1' + digits : null;
      }
      qf3CheckStep3Validity();
    });
  }

  // Email
  if (emailInput) {
    emailInput.addEventListener('input', function(e) {
      if (window.qf3State && window.qf3State.contact) {
        var v = e.target.value.replace(/^\s+|\s+$/g, '');
        window.qf3State.contact.email = v || null;
      }
    });
  }

  // ZIP + city detect
  if (zipInput) {
    zipInput.addEventListener('input', function(e) {
      var z = qf3OnlyDigits(e.target.value).slice(0, 5);
      e.target.value = z;
      if (z.length === 5) {
        var city = QF3_ZIP_CITY[z];
        if (city) {
          if (zipHelper) zipHelper.innerHTML = '<span class="qf3-helper-ok">&#x2713; ' + city + ', FL &mdash; service area confirmed</span>';
          if (window.qf3State && window.qf3State.contact) window.qf3State.contact.city_detected = city;
        } else {
          if (zipHelper) zipHelper.innerHTML = '<span class="qf3-helper-warn">! ZIP not in standard service area &mdash; call to confirm</span>';
          if (window.qf3State && window.qf3State.contact) window.qf3State.contact.city_detected = null;
        }
        if (window.qf3State && window.qf3State.contact) window.qf3State.contact.zip = z;
      } else {
        if (zipHelper) zipHelper.innerHTML = '<span>Where should we dispatch &mdash; your home, work, anywhere</span>';
        if (window.qf3State && window.qf3State.contact) {
          window.qf3State.contact.zip = null;
          window.qf3State.contact.city_detected = null;
        }
      }
      qf3CheckStep3Validity();
    });
  }

  // Preferred contact method
  if (prefContact) {
    prefContact.addEventListener('change', function() {
      if (window.qf3State && window.qf3State.contact) {
        window.qf3State.contact.preferred_contact = prefContact.value || 'text';
      }
    });
  }

  // Preferred service date
  if (prefDate) {
    prefDate.addEventListener('change', function() {
      if (window.qf3State && window.qf3State.contact) {
        window.qf3State.contact.preferred_date = prefDate.value || null;
      }
    });
  }

  // Insurance toggle
  var insuranceWrap = document.getElementById('qf3-insurance');
  var insuranceHead = document.getElementById('qf3-insurance-toggle');
  if (insuranceHead && insuranceWrap) {
    insuranceHead.addEventListener('click', function() {
      var on = insuranceWrap.classList.toggle('is-on');
      var toggle = insuranceWrap.querySelector('.qf3-toggle');
      if (toggle) toggle.setAttribute('aria-checked', on ? 'true' : 'false');
      if (window.qf3State && window.qf3State.insurance) {
        window.qf3State.insurance.filing_claim = on;
      }
      qf3CheckStep3Validity();
    });
  }

  // Insurance fields — bind for state capture; some required when filing_claim is on
  function bindInsField(id, key) {
    var el = document.getElementById(id);
    if (!el) return;
    var ev = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(ev, function() {
      if (window.qf3State && window.qf3State.insurance) {
        window.qf3State.insurance[key] = el.value || null;
      }
      qf3CheckStep3Validity();
    });
  }
  bindInsField('qf3-ins-name',       'policyholder_name');
  bindInsField('qf3-ins-carrier',    'carrier');
  bindInsField('qf3-ins-deductible', 'deductible');
  bindInsField('qf3-ins-policy',     'policy_number');
  bindInsField('qf3-ins-claim',      'claim_number');
  bindInsField('qf3-ins-date',       'date_of_loss');

  // V3.7: Step 3 inline VIN field (replaces V3.6 "Go back to Step 1" warn block).
  // Shown only when insurance toggle is on AND vehicle.vin is empty.
  var insVinBlock  = document.getElementById('qf3-ins-vin-block');
  var insVinInput  = document.getElementById('qf3-ins-vin-input');
  var insVinBtn    = document.getElementById('qf3-ins-vin-decode');
  var insVinStatus = document.getElementById('qf3-ins-vin-status');

  function qf3SyncStep3VinBlockVisibility() {
    if (!insVinBlock) return;
    var i = (window.qf3State && window.qf3State.insurance) || {};
    var v = (window.qf3State && window.qf3State.vehicle) || {};
    var shouldShow = !!(i.filing_claim && !v.vin);
    insVinBlock.style.display = shouldShow ? '' : 'none';
  }
  window.qf3SyncStep3VinBlockVisibility = qf3SyncStep3VinBlockVisibility;

  // VIN input filter: uppercase + strip illegal chars (same as Step 1)
  if (insVinInput) {
    var vinAllowed = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    insVinInput.addEventListener('input', function(e) {
      var raw = e.target.value || '';
      var clean = '';
      for (var k = 0; k < raw.length; k++) {
        var ch = raw.charAt(k).toUpperCase();
        if (vinAllowed.indexOf(ch) !== -1) clean += ch;
      }
      e.target.value = clean.slice(0, 17);
    });
  }

  if (insVinBtn) {
    insVinBtn.addEventListener('click', function() {
      if (typeof window.qf3DecodeVin !== 'function') {
        if (insVinStatus) {
          insVinStatus.textContent = String.fromCharCode(0x2717) + ' VIN decoder not ready. Refresh the page and try again.';
          insVinStatus.className = 'qf3-vin-status qf3-vin-error';
        }
        return;
      }
      var raw = insVinInput ? insVinInput.value : '';
      window.qf3DecodeVin(raw, {
        populateSelects: false,
        onLoading: function(v) {
          if (insVinStatus) {
            insVinStatus.textContent = String.fromCharCode(0x25EF) + ' DECODING ' + v + '...';
            insVinStatus.className = 'qf3-vin-status qf3-vin-loading';
          }
        },
        onFailure: function(e) {
          if (!insVinStatus) return;
          var msg;
          if (e.reason === 'length') {
            msg = 'VIN must be exactly 17 characters (entered ' + e.length + ')';
          } else if (e.reason === 'network') {
            msg = 'Network error: ' + e.message + ' ' + String.fromCharCode(0x2014) + ' check connection and retry';
          } else {
            msg = 'Decode failed: ' + (e.error || 'unknown') + ' ' + String.fromCharCode(0x2014) + ' check VIN and retry';
          }
          insVinStatus.textContent = String.fromCharCode(0x2717) + ' ' + msg;
          insVinStatus.className = 'qf3-vin-status qf3-vin-error';
        },
        onSuccess: function(res) {
          var ve = res.vehicle || {};
          if (insVinStatus) {
            insVinStatus.innerHTML = String.fromCharCode(0x2713) + ' DECODED &middot; ' + (ve.year || '?') + ' ' + (ve.make || '?') + ' ' + (ve.model || '?') +
              (ve.trim ? ' &middot; ' + ve.trim : '');
            insVinStatus.className = 'qf3-vin-status qf3-vin-success';
          }
          // Re-evaluate Step 3 validity now that VIN is set
          qf3CheckStep3Validity();
        }
      });
    });
  }

  // V3.6: Validity check (V3.7: toggles inline VIN block instead of warn block)
  // - Standard path: phone + ZIP + preferred_contact required
  // - Insurance path (filing_claim=true): also requires policyholder_name + carrier
  //   + deductible + policy_number + vehicle.vin (V3.6)
  function qf3CheckStep3Validity() {
    var c = (window.qf3State && window.qf3State.contact) || {};
    var i = (window.qf3State && window.qf3State.insurance) || {};
    var v = (window.qf3State && window.qf3State.vehicle) || {};
    var ok = !!(c.phone && c.zip && c.preferred_contact);
    if (i && i.filing_claim) {
      ok = ok && !!i.policyholder_name && !!i.carrier && !!i.deductible && !!i.policy_number;
      // V3.6: VIN required for insurance claims
      if (!v.vin) ok = false;
    }
    // V3.7: toggle inline VIN block visibility
    qf3SyncStep3VinBlockVisibility();

    var btn = document.getElementById('qf3-next-3');
    if (btn) btn.disabled = !ok;
    window.qf3StepValid = window.qf3StepValid || {};
    window.qf3StepValid[3] = ok;
  }
  window.qf3CheckStep3Validity = qf3CheckStep3Validity;
  qf3CheckStep3Validity();
})();
QF3STEP3JS;
}
// Section function: Step 4 — Review summary cards + Submit (Phase C7)
// Three summary cards (Vehicle / Damage / Contact) clickable to edit prior steps,
// "What happens next" callout, and primary Submit button POSTing to n8n WF1 staging.
function qf3_step4( $asset_ids = [] ) {
	$css = <<<'QF3STEP4CSS'
/* Quote Form V3 — Step 4 (Review & Submit) */
.qf3-step-4{display:none;padding:48px 28px 60px;background:#0D0D0D;color:#fff;font-family:'Inter','Helvetica Neue',sans-serif;animation:qf3StepIn .42s cubic-bezier(.25,.46,.45,.94) both;box-sizing:border-box}
.qf3-step-4 *,.qf3-step-4 *::before,.qf3-step-4 *::after{box-sizing:border-box}
.qf3-step-4.is-active{display:block}

.qf3-step-4 .qf3-s4-shell{max-width:920px;margin:0 auto}

/* Step head */
.qf3-step-4 .qf3-s4-head{margin-bottom:28px;padding-bottom:18px;border-bottom:1px dotted rgba(242,194,0,.12);display:flex;justify-content:space-between;align-items:end;gap:18px}
.qf3-step-4 .qf3-s4-head-left{flex:1;min-width:0}
.qf3-step-4 .qf3-eyebrow{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.62);letter-spacing:1.6px;text-transform:uppercase;margin-bottom:10px;display:inline-block;padding-bottom:5px;border-bottom:1px dotted rgba(242,194,0,.30)}
.qf3-step-4 .qf3-s4-h1{font:900 44px/1.0 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:-.5px;margin:0 0 6px;text-transform:uppercase}
.qf3-step-4 .qf3-s4-sub{font:400 14px/1.55 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.62);margin:0;max-width:560px}
.qf3-step-4 .qf3-s4-tag{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;padding:7px 11px;border:1px solid rgba(242,194,0,.30);border-radius:4px;background:rgba(242,194,0,.04);white-space:nowrap;flex-shrink:0}

/* Summary cards grid */
.qf3-step-4 .qf3-rv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:24px;min-width:0}
.qf3-step-4 .qf3-rv-grid > *{min-width:0}
.qf3-step-4 .qf3-rv-card{background:#1A1F25;border:1px solid rgba(255,255,255,.08);border-left:3px solid #F2C200;border-radius:0 8px 8px 0;padding:16px 18px;text-align:left;cursor:pointer;transition:all .15s;color:#fff;font-family:inherit;width:100%;display:block;min-width:0;max-width:100%;overflow:hidden;white-space:normal}
.qf3-step-4 .qf3-rv-card:hover{border-left-color:#FFD84D;background:#14181D}
.qf3-step-4 .qf3-rv-card:focus{outline:0;border-color:#F2C200;box-shadow:0 0 0 3px rgba(242,194,0,.12)}
.qf3-step-4 .qf3-rv-card-tag{font:500 9px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center}
.qf3-step-4 .qf3-rv-card-h,.qf3-step-4 .qf3-rv-card-meta{overflow-wrap:anywhere;word-break:break-word;min-width:0;max-width:100%;white-space:normal}
.qf3-step-4 .qf3-rv-muted{color:rgba(255,255,255,.42);font-style:italic}
.qf3-step-4 .qf3-rv-edit{font:600 9px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(255,255,255,.42);transition:color .15s}
.qf3-step-4 .qf3-rv-card:hover .qf3-rv-edit{color:#FFD84D}
.qf3-step-4 .qf3-rv-card-h{font:800 17px/1.15 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;color:#fff;letter-spacing:0;margin-bottom:3px;text-transform:uppercase}
.qf3-step-4 .qf3-rv-card-meta{font:400 12px/1.55 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.62)}

/* What happens next */
.qf3-step-4 .qf3-rv-next{background:linear-gradient(135deg,rgba(242,194,0,.06),rgba(242,194,0,.01));border:1px solid rgba(242,194,0,.30);border-radius:10px;padding:22px 24px;margin-bottom:24px}
.qf3-step-4 .qf3-rv-next-h{font:700 12px/1.2 'Inter','Helvetica Neue',sans-serif;color:#F2C200;text-transform:uppercase;letter-spacing:1.4px;margin-bottom:14px;display:flex;align-items:center;gap:8px}
.qf3-step-4 .qf3-rv-next-h svg{flex-shrink:0}
.qf3-step-4 .qf3-rv-next-list{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;counter-reset:idx}
.qf3-step-4 .qf3-rv-next-list li{padding-left:32px;position:relative;font:400 12px/1.55 'Inter','Helvetica Neue',sans-serif;color:rgba(255,255,255,.62)}
.qf3-step-4 .qf3-rv-next-list li::before{content:counter(idx,decimal-leading-zero);counter-increment:idx;position:absolute;top:-2px;left:0;font:600 11px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:#F2C200;background:#0D0D0D;border:1px solid rgba(242,194,0,.30);width:22px;height:22px;border-radius:5px;display:flex;align-items:center;justify-content:center}
.qf3-step-4 .qf3-rv-next-list li b{color:#fff;font-weight:700}

/* Submit button */
.qf3-step-4 .qf3-submit{font:800 16px/1 'Barlow Condensed','Bebas Neue','Arial Narrow',sans-serif;background:#F2C200;color:#0D0D0D;padding:20px 28px;border:0;border-radius:8px;text-transform:uppercase;letter-spacing:1px;cursor:pointer;width:100%;display:flex;align-items:center;justify-content:center;gap:14px;box-shadow:0 14px 40px rgba(242,194,0,.32);transition:all .2s;margin-bottom:24px}
.qf3-step-4 .qf3-submit:hover:not(:disabled):not(.is-success):not(.is-transmitting):not(.is-error){background:#FFD84D;transform:translateY(-1px)}
.qf3-step-4 .qf3-submit:disabled{cursor:wait}
.qf3-step-4 .qf3-submit.is-transmitting{background:#4DD0E1;color:#0D0D0D;cursor:wait;box-shadow:0 14px 40px rgba(77,208,225,.32)}
.qf3-step-4 .qf3-submit.is-success{background:linear-gradient(135deg,#047857 0%,#065F46 50%,#064E3B 100%);color:#ECFDF5;border:1px solid rgba(16,185,129,.30);box-shadow:0 8px 32px rgba(6,95,70,.30),inset 0 1px 0 rgba(255,255,255,.08);cursor:default;padding:18px 28px;font-size:15px;letter-spacing:.5px;text-transform:none}
.qf3-step-4 .qf3-submit.is-success .qf3-submit-label{font-weight:600;display:inline-flex;align-items:center;gap:10px;justify-content:center}
.qf3-step-4 .qf3-submit.is-success .qf3-submit-label::before{content:'';display:inline-block;width:22px;height:22px;border-radius:50%;background:rgba(16,185,129,.20) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3 8.5l3 3 7-8' stroke='%23A7F3D0' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat;flex-shrink:0;border:1px solid rgba(167,243,208,.30)}
.qf3-step-4 .qf3-submit.is-success .qf3-submit-id{color:rgba(236,253,245,.55);font-size:10px;font-weight:500;letter-spacing:1px}
.qf3-step-4 .qf3-submit.is-error{background:#DC2626;color:#fff;box-shadow:0 14px 40px rgba(220,38,38,.32)}
.qf3-step-4 .qf3-submit-label{flex:1;text-align:center}
.qf3-step-4 .qf3-submit-id{font:500 10px/1 'JetBrains Mono','SF Mono','Menlo',monospace;color:rgba(13,13,13,.55);letter-spacing:1.4px;text-transform:uppercase;flex-shrink:0}
.qf3-step-4 .qf3-submit.is-transmitting .qf3-submit-id,
.qf3-step-4 .qf3-submit.is-success .qf3-submit-id,
.qf3-step-4 .qf3-submit.is-error .qf3-submit-id{color:rgba(255,255,255,.6)}

/* Action bar */
.qf3-step-4 .qf3-actions{margin-top:8px;padding-top:18px;border-top:1px dotted rgba(255,255,255,.08);display:flex;justify-content:space-between;align-items:center;gap:14px}
.qf3-step-4 .qf3-back{font:600 13px/1 'Inter','Helvetica Neue',sans-serif;color:rgba(148,163,184,.85);background:none;border:0;cursor:pointer;padding:10px 4px;display:inline-flex;align-items:center;gap:7px;transition:color .15s;letter-spacing:normal;text-transform:none;box-shadow:none;text-shadow:none}
.qf3-step-4 .qf3-back:hover{color:#F2C200}

@media(max-width:768px){
  .qf3-step-4{padding:32px 16px 60px}
  .qf3-step-4 .qf3-s4-h1{font-size:30px}
  .qf3-step-4 .qf3-rv-grid{grid-template-columns:1fr}
  .qf3-step-4 .qf3-rv-next-list{grid-template-columns:1fr}
  .qf3-step-4 .qf3-s4-head{flex-direction:column;align-items:flex-start;gap:10px}
  .qf3-step-4 .qf3-submit{flex-direction:column;gap:6px;padding:18px 20px}
  .qf3-step-4 .qf3-submit-label{font-size:18px}
}

QF3STEP4CSS;

	$html = '<style>' . $css . '</style>'
		. '<section class="qf3-step qf3-step-4" id="qf3-step-4" data-step="4">'
		.   '<div class="qf3-s4-shell">'

		.     '<header class="qf3-s4-head">'
		.       '<div class="qf3-s4-head-left">'
		.         '<div class="qf3-eyebrow">Step 4 of 4</div>'
		.         '<h1 class="qf3-s4-h1">Confirm and send</h1>'
		.         '<p class="qf3-s4-sub">Tap any card to edit. When you submit, we lock the request and start working on your quote.</p>'
		.       '</div>'
		.       '<div class="qf3-s4-tag">REVIEW &middot; 004/004</div>'
		.     '</header>'

		.     '<div class="qf3-rv-grid">'
		.       '<button type="button" class="qf3-rv-card" data-back-to-step="1" aria-label="Edit vehicle">'
		.         '<div class="qf3-rv-card-tag">VEHICLE <span class="qf3-rv-edit">EDIT &rarr;</span></div>'
		.         '<div class="qf3-rv-card-h" id="qf3-rv-vehicle">No vehicle selected</div>'
		.         '<div class="qf3-rv-card-meta" id="qf3-rv-vehicle-meta">&mdash;</div>'
		.       '</button>'
		.       '<button type="button" class="qf3-rv-card" data-back-to-step="2" aria-label="Edit damage">'
		.         '<div class="qf3-rv-card-tag">DAMAGE <span class="qf3-rv-edit">EDIT &rarr;</span></div>'
		.         '<div class="qf3-rv-card-h" id="qf3-rv-damage">No damage selected</div>'
		.         '<div class="qf3-rv-card-meta" id="qf3-rv-damage-meta">&mdash;</div>'
		.       '</button>'
		.       '<button type="button" class="qf3-rv-card" data-back-to-step="3" aria-label="Edit contact">'
		.         '<div class="qf3-rv-card-tag">CONTACT <span class="qf3-rv-edit">EDIT &rarr;</span></div>'
		.         '<div class="qf3-rv-card-h" id="qf3-rv-contact">No phone provided</div>'
		.         '<div class="qf3-rv-card-meta" id="qf3-rv-contact-meta">&mdash;</div>'
		.       '</button>'
		.       '<button type="button" class="qf3-rv-card" id="qf3-rv-insurance-card" data-back-to-step="3" aria-label="Edit insurance" style="display:none">'
		.         '<div class="qf3-rv-card-tag">INSURANCE <span class="qf3-rv-edit">EDIT &rarr;</span></div>'
		.         '<div class="qf3-rv-card-h" id="qf3-rv-insurance">Carrier name</div>'
		.         '<div class="qf3-rv-card-meta" id="qf3-rv-insurance-meta">Insurance details</div>'
		.       '</button>'
		.     '</div>'

		.     '<div class="qf3-rv-next">'
		.       '<div class="qf3-rv-next-h">'
		.         '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.4"/><path d="M7 4v3l2 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
		.         'What happens next'
		.       '</div>'
		.       '<ol class="qf3-rv-next-list">'
		.         '<li><b>Quote within 1 business hour</b> &mdash; we text or call you with the price</li>'
		.         '<li><b>Schedule mobile service</b> &mdash; we come to your driveway, work, anywhere</li>'
		.         '<li><b>No shop trip required</b> &mdash; full service in 1&ndash;2 hours on-site</li>'
		.       '</ol>'
		.     '</div>'

		.     '<button type="button" class="qf3-submit" id="qf3-submit">'
		.       '<span class="qf3-submit-label">Send my quote request</span>'
		.       '<span class="qf3-submit-id" id="qf3-submit-id">REQ &middot; QR-XXXX-2026 &rarr;</span>'
		.     '</button>'

		.     '<div class="qf3-actions">'
		.       '<button type="button" class="qf3-back" id="qf3-back-4" data-back-to-step="3">&larr; Back to contact</button>'
		.       '<span></span>'
		.     '</div>'

		.   '</div>'
		. '<script>' . qf3_step4_js() . '</script>'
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

function qf3_step4_js() {
	return <<<'QF3STEP4JS'
(function() {
  // V3.7: Unicode constants used by review summary builders.
  // Use String.fromCharCode (not literal bytes) so the source file stays
  // ASCII-clean and immune to future re-encoding cycles.
  var QF3_DOT    = String.fromCharCode(0x00B7); // middle dot
  var QF3_RARROW = String.fromCharCode(0x2192); // right arrow

  function qf3FormatPhone(p) {
    if (!p) return null;
    var d = String(p).replace(/\D/g, '');
    if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
    if (d.length !== 10) return p;
    return '(' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6);
  }

  function qf3EscapeHtml(s) {
    var div = document.createElement('div');
    div.textContent = String(s == null ? '' : s);
    return div.innerHTML;
  }

  function qf3FormatDateUS(iso) {
    if (!iso) return '';
    var str = String(iso);
    var m = null;
    if (str.length === 10 && str.charAt(4) === '-' && str.charAt(7) === '-') {
      var y = str.slice(0, 4), mo = str.slice(5, 7), d = str.slice(8, 10);
      if (/^\d+$/.test(y) && /^\d+$/.test(mo) && /^\d+$/.test(d)) {
        return mo + '/' + d + '/' + y;
      }
    }
    return str;
  }

  function qf3RenderSummary() {
    var s = window.qf3State || {};

    // VEHICLE card
    var v = s.vehicle || {};
    var vehicleEl = document.getElementById('qf3-rv-vehicle');
    if (vehicleEl) {
      var bits = [v.year, v.make, v.model, v.trim].filter(function(x) { return x && x !== 'Not sure'; });
      vehicleEl.textContent = bits.length ? bits.join(' ').toUpperCase() : 'NO VEHICLE SELECTED';
    }
    var vehicleMetaEl = document.getElementById('qf3-rv-vehicle-meta');
    if (vehicleMetaEl) {
      var bcMap = {
        sedan: 'SEDAN ' + QF3_DOT + ' 4-DR',
        suv: 'SUV / CROSSOVER',
        pickup: 'PICKUP TRUCK',
        cargo_van: 'CARGO VAN',
        box_truck: 'BOX TRUCK',
        semi_truck: 'SEMI TRUCK',
        unknown: 'UNKNOWN BODY TYPE'
      };
      var bcText = bcMap[v.body_type] || (v.body_type ? String(v.body_type).toUpperCase() : 'UNKNOWN');
      var vinText = v.vin ? 'VIN ' + String(v.vin).slice(0, 8) + '...' + String(v.vin).slice(-4) : 'No VIN';
      if (v.manual_vehicle_entry) vinText = 'Manual entry';
      vehicleMetaEl.textContent = bcText + ' ' + QF3_DOT + ' ' + vinText;
    }

    // DAMAGE card — V3.1 conditional rendering
    var d = s.damage || {};
    var damageEl = document.getElementById('qf3-rv-damage');
    if (damageEl) {
      var glassMap = {
        windshield: 'FRONT WINDSHIELD',
        side_window: 'SIDE WINDOW',
        rear_window: 'REAR WINDOW'
      };
      damageEl.textContent = glassMap[d.glass_area] || 'NO GLASS SELECTED';
    }
    var damageMetaEl = document.getElementById('qf3-rv-damage-meta');
    if (damageMetaEl) {
      var metaParts = [];
      if (d.glass_area === 'windshield') {
        // V3.6: chip path shows "Chip repair · N chip(s)"; replacement shows just "Windshield replacement"
        if (d.service_type === 'chip_repair') {
          var ccMap = { '1': '1 chip', '2': '2 chips', '3': '3 chips' };
          if (d.chip_count && ccMap[d.chip_count]) {
            metaParts.push('Chip repair ' + QF3_DOT + ' ' + ccMap[d.chip_count]);
          } else {
            metaParts.push('Chip repair');
          }
        } else if (d.service_type === 'replacement') {
          metaParts.push('Windshield replacement');
        }
      } else if (d.glass_area === 'side_window') {
        var sideMap = { driver: 'Driver side', passenger: 'Passenger side', not_sure: 'Side TBD' };
        var posMap = { front_door: 'front door', rear_door: 'rear door', quarter: 'quarter glass', vent: 'vent', not_sure: 'window TBD' };
        var condMap = { broken: 'broken', missing: 'missing', off_track: 'off track', not_sure: 'condition TBD' };
        var line = '';
        if (d.side) line += (sideMap[d.side] || d.side);
        if (d.window_position) line += (line ? ' ' + QF3_DOT + ' ' : '') + (posMap[d.window_position] || d.window_position);
        if (d.condition) line += (line ? ' ' + QF3_DOT + ' ' : '') + (condMap[d.condition] || d.condition);
        if (line) metaParts.push(line);
      } else if (d.glass_area === 'rear_window') {
        var rearCondMap = { broken: 'Broken / shattered', cracked: 'Cracked', missing: 'Glass missing', not_sure: 'Condition TBD' };
        if (d.condition) metaParts.push(rearCondMap[d.condition] || d.condition);
        if (d.features && d.features.length > 0) {
          var featureMap = { defrost: 'defrost', wiper: 'wiper', power_slider: 'power slider', antenna: 'antenna' };
          metaParts.push('Features: ' + d.features.map(function(f) { return featureMap[f] || f; }).join(', '));
        }
        if (d.pickup_rear_glass_type) {
          var prgtMap = { solid: 'Solid back glass', sliding: 'Sliding back glass', not_sure: 'Type TBD' };
          metaParts.push(prgtMap[d.pickup_rear_glass_type] || d.pickup_rear_glass_type);
        }
      }
      if (d.photo_url) metaParts.push('photo attached');
      damageMetaEl.textContent = metaParts.join(' ' + QF3_DOT + ' ') || 'No damage details';
    }

    // CONTACT card (V3.6: customer_name removed; insurance leads use policyholder_name as primary)
    var c = s.contact || {};
    var ins0 = s.insurance || {};
    var contactEl = document.getElementById('qf3-rv-contact');
    if (contactEl) {
      var primary = (ins0.filing_claim && ins0.policyholder_name) ? ins0.policyholder_name : qf3FormatPhone(c.phone);
      contactEl.textContent = primary || 'NO CONTACT INFO';
    }
    var contactMetaEl = document.getElementById('qf3-rv-contact-meta');
    if (contactMetaEl) {
      var locBits = [];
      // If insurance lead with policyholder_name as primary, surface phone in meta too
      if (ins0.filing_claim && ins0.policyholder_name && c.phone) locBits.push(qf3FormatPhone(c.phone));
      if (c.city_detected) locBits.push(c.city_detected);
      if (c.zip) locBits.push(c.zip);
      var prefMap = { text: 'text', call: 'call', either: 'text or call' };
      var prefText = (prefMap[c.preferred_contact] || 'text') + ' preferred';
      contactMetaEl.textContent = (locBits.length ? locBits.join(', ') : 'Location unknown') + ' ' + QF3_DOT + ' ' + prefText;
    }

    // INSURANCE card (V3.2 — stacked meta layout, render only if filing_claim is true)
    var ins = s.insurance || {};
    var insCardEl = document.getElementById('qf3-rv-insurance-card');
    if (insCardEl) {
      if (ins.filing_claim) {
        insCardEl.style.display = '';
        var insLine1 = document.getElementById('qf3-rv-insurance');
        if (insLine1) insLine1.textContent = (ins.carrier || 'Carrier TBD').toUpperCase();
        var insMetaEl = document.getElementById('qf3-rv-insurance-meta');
        if (insMetaEl) {
          var lines = [];
          if (ins.policyholder_name) lines.push('Name: ' + qf3EscapeHtml(ins.policyholder_name));
          if (ins.deductible) lines.push('Deductible: ' + qf3EscapeHtml(ins.deductible));
          if (ins.policy_number) lines.push('Policy: ' + qf3EscapeHtml(ins.policy_number));
          if (ins.date_of_loss) lines.push('Date of loss: ' + qf3EscapeHtml(qf3FormatDateUS(ins.date_of_loss)));
          if (ins.claim_number) lines.push('Claim #: ' + qf3EscapeHtml(ins.claim_number));
          else if (ins.filing_claim) lines.push('Claim #: <span class="qf3-rv-muted">Not filed yet</span>');
          insMetaEl.innerHTML = lines.length ? lines.join('<br>') : 'Filing through insurance';
        }
      } else {
        insCardEl.style.display = 'none';
      }
    }

    // Submit button request ID
    var idEl = document.getElementById('qf3-submit-id');
    if (idEl) idEl.textContent = 'REQ ' + QF3_DOT + ' ' + (s.client_request_id || 'QR-???') + ' ' + QF3_RARROW + '';
  }
  window.qf3RenderSummary = qf3RenderSummary;

  // Wire up edit links to dispatch a custom event
  var cards = document.querySelectorAll('.qf3-rv-card[data-back-to-step]');
  for (var i = 0; i < cards.length; i++) {
    (function(card) {
      card.addEventListener('click', function() {
        var step = parseInt(card.getAttribute('data-back-to-step'), 10);
        document.dispatchEvent(new CustomEvent('qf3:edit-step', { detail: { step: step } }));
      });
    })(cards[i]);
  }

  // Back button
  var backBtn = document.getElementById('qf3-back-4');
  if (backBtn) {
    backBtn.addEventListener('click', function() {
      document.dispatchEvent(new CustomEvent('qf3:edit-step', { detail: { step: 3 } }));
    });
  }

  // Submit handler
  var submitBtn = document.getElementById('qf3-submit');
  if (submitBtn) {
    submitBtn.addEventListener('click', function() {
      submitBtn.disabled = true;
      submitBtn.classList.remove('is-error', 'is-success');
      submitBtn.classList.add('is-transmitting');
      var labelEl = submitBtn.querySelector('.qf3-submit-label');
      if (labelEl) labelEl.innerHTML = 'TRANSMITTING ◯ ◯ ◯';

      // Mark submitted_at
      if (!window.qf3State) window.qf3State = {};
      window.qf3State.submitted_at = new Date().toISOString();
      window.qf3State.lead_type = 'consumer';

      // V3.2: ensure condition has a fallback value for downstream consumers
      if (window.qf3State.damage && (window.qf3State.damage.glass_area === 'side_window' || window.qf3State.damage.glass_area === 'rear_window')) {
        if (!window.qf3State.damage.condition) {
          window.qf3State.damage.condition = 'not_sure';
        }
      }

      // V3.8: AbortController-based 15s timeout + resilient response parsing.
      // The button must always transition out of "Transmitting" — never hang.
      var QF3_SUBMIT_TIMEOUT_MS = 15000;
      var ac = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = setTimeout(function(){
        try { if (ac) ac.abort(); } catch (e) {}
      }, QF3_SUBMIT_TIMEOUT_MS);

      var fetchOpts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(window.qf3State)
      };
      if (ac) fetchOpts.signal = ac.signal;

      function showSuccess(data) {
        submitBtn.classList.remove('is-transmitting', 'is-error');
        submitBtn.classList.add('is-success');
        if (labelEl) labelEl.innerHTML = "Request sent — we'll contact you shortly";
        var idEl = document.getElementById('qf3-submit-id');
        if (idEl) idEl.textContent = (window.qf3State.client_request_id || 'QR-???') + ' · LOGGED';
        document.dispatchEvent(new CustomEvent('qf3:submit-success', { detail: { state: window.qf3State, response: data || null } }));
      }
      function showFallbackError(err) {
        submitBtn.classList.remove('is-transmitting', 'is-success');
        submitBtn.classList.add('is-error');
        if (labelEl) labelEl.innerHTML = "We couldn't confirm — call or text 407-653-2775";
        submitBtn.disabled = false;
        if (window.console && console.error) console.error('[qf3 submit]', err);
        document.dispatchEvent(new CustomEvent('qf3:submit-error', { detail: { error: err && err.message ? err.message : String(err || 'unknown') } }));
      }

      fetch('https://n8n.srv1325345.hstgr.cloud/webhook/proset/lead-v3-staging', fetchOpts)
      .then(function(r) {
        clearTimeout(timer);
        var statusOk = r && r.ok;
        // V3.8: parse text first; treat empty/non-JSON body as still-success when 2xx
        return r.text().then(function(txt) {
          var parsed = null;
          if (txt && txt.length) {
            try { parsed = JSON.parse(txt); } catch (e) { parsed = null; }
          }
          // Resilient success acceptance:
          //   - HTTP 2xx AND any of:
          //     - parsed.ok === true
          //     - parsed.success === true
          //     - parsed.status === 'received'
          //     - parsed.branch present
          //     - parsed.client_request_id echoed
          //     - empty/non-JSON body (n8n parallel-respond quirk fallback)
          var success = false;
          if (statusOk) {
            if (parsed && (parsed.ok === true || parsed.success === true || parsed.status === 'received' || !!parsed.branch || !!parsed.client_request_id)) {
              success = true;
            } else if (!parsed) {
              // empty body or non-JSON, but HTTP 2xx — accept (back-compat with v3.7 quirk)
              success = true;
            }
          }
          return { success: success, parsed: parsed, status: r ? r.status : 0 };
        });
      })
      .then(function(result) {
        if (result.success) {
          showSuccess(result.parsed);
        } else {
          showFallbackError(new Error('HTTP ' + (result.status || '?')));
        }
      })
      .catch(function(err) {
        clearTimeout(timer);
        // AbortError, network failure, or other — show fallback message.
        showFallbackError(err);
      });
    });
  }
})();
QF3STEP4JS;
}
function qf3_footer_trust() {
	$css = <<<'QF3FOOTERCSS'
/* Quote Form V3 — Footer trust strip */
.qf3-footer{background:#F5F0E8;padding:70px 28px 40px;color:#1F2937;font-family:'Inter',sans-serif}
.qf3-footer-shell{max-width:1100px;margin:0 auto}
.qf3-footer-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;margin-bottom:24px}
.qf3-tcard{background:#fff;border:1px solid rgba(15,23,42,.08);border-radius:10px;padding:18px 20px}
.qf3-tcard.gold{border-left:3px solid #F2C200}
.qf3-tcard-eyebrow{font:600 9px/1 'JetBrains Mono','Menlo',monospace;color:#F2C200;letter-spacing:1.6px;text-transform:uppercase;margin-bottom:8px}
.qf3-tcard-stars{display:flex;gap:3px;margin-bottom:6px}
.qf3-tcard-stars svg{width:14px;height:14px;color:#F2C200}
.qf3-tcard-score{font:900 32px/1 'Barlow Condensed','Bebas Neue',sans-serif;color:#0F172A;letter-spacing:-1px}
.qf3-tcard-score-x{font:600 12px/1 'JetBrains Mono','Menlo',monospace;color:#475569;margin-left:6px}
.qf3-tcard-sub{font:400 11px/1.5 'Inter',sans-serif;color:#475569;margin-top:4px}
.qf3-tcard-list{list-style:none;padding:0;margin:0}
.qf3-tcard-list li{font:500 12px/1.5 'Inter',sans-serif;color:#475569;padding:7px 0;border-bottom:1px dotted rgba(15,23,42,.08);display:flex;align-items:center;gap:10px}
.qf3-tcard-list li:last-child{border-bottom:0}
.qf3-tcard-list li svg{width:13px;height:13px;color:#F2C200;flex-shrink:0}
.qf3-tcard-help{font:500 11px/1.4 'Inter',sans-serif;color:#475569}
.qf3-tcard-help a{color:#F2C200;text-decoration:none;font-weight:600}
.qf3-footer-bottom{font:500 10px/1.4 'JetBrains Mono','Menlo',monospace;color:#94A3B8;text-align:center;padding-top:18px;border-top:1px dotted rgba(15,23,42,.08);letter-spacing:.6px}
@media(max-width:768px){
  .qf3-footer{padding:48px 16px 32px}
  .qf3-footer-grid{grid-template-columns:1fr;gap:12px}
}
QF3FOOTERCSS;

	$star_svg = '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M6 1l1.4 3 3.2.3-2.3 2.2.7 3.2L6 8.2 3 9.7l.7-3.2L1.4 4.3l3.2-.3z"/></svg>';
	$check_svg = '<svg viewBox="0 0 13 13" fill="none"><path d="M2 6.5l3 3 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

	$why_items = [
		'FDACS Licensed &amp; insured',
		'Mobile to your driveway',
		'OEM-spec urethane bonding',
		'ADAS recalibration on-site',
		'Insurance paperwork handled',
	];
	$why_list_html = '';
	foreach ( $why_items as $item ) {
		$why_list_html .= '<li>' . $check_svg . '<span>' . $item . '</span></li>';
	}

	$html = '<style>' . $css . '</style>'
		. '<section class="qf3-footer" id="qf3-footer">'
		.   '<div class="qf3-footer-shell">'
		.     '<div class="qf3-footer-grid">'

		.       '<div class="qf3-tcard gold">'
		.         '<div class="qf3-tcard-eyebrow">OWNER &middot; OPERATED</div>'
		.         '<div class="qf3-tcard-stars">' . str_repeat( $star_svg, 5 ) . '</div>'
		.         '<div><span class="qf3-tcard-score">5.0</span><span class="qf3-tcard-score-x">&times; 105 reviews</span></div>'
		.         '<p class="qf3-tcard-sub">Verified Google reviews from Central Florida customers</p>'
		.       '</div>'

		.       '<div class="qf3-tcard">'
		.         '<div class="qf3-tcard-eyebrow">WHY PROSET</div>'
		.         '<ul class="qf3-tcard-list">' . $why_list_html . '</ul>'
		.       '</div>'

		.       '<div class="qf3-tcard">'
		.         '<div class="qf3-tcard-eyebrow">NEED HELP</div>'
		.         '<p class="qf3-tcard-help">Call <a href="tel:+14076532775">(407) 653-2775</a> any time during business hours. Real human, no menu trees.</p>'
		.       '</div>'

		.     '</div>'
		.     '<div class="qf3-footer-bottom">Quote Form V3 &middot; Proset Auto Glass &middot; FDACS Licensed &middot; Central Florida &middot; Florida law: you choose your shop.</div>'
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
			'background_color' => '#F5F0E8',
		],
		'elements' => [ col( 100, [ w_raw( $html ) ] ) ],
	];
}

// Section function: Step transition controller (Phase C9)
// Wires up navigation between qf3-step-1 / -2 / -3 / -4
// Updates progress bar + stepnav state. Catches qf3:edit-step events from Step 4.
// Returns a section containing only a script (no visible UI).
function qf3_step_controller() {
	$js = <<<'QF3CTRLJS'
(function() {
  // === Step transition controller ===
  var STEP_LABELS = {
    1: 'Tell us about your vehicle',
    2: 'Where is the damage?',
    3: 'How can we reach you?',
    4: 'Confirm and send'
  };

  function qf3GoToStep(n) {
    n = parseInt(n, 10);
    if (!(n >= 1 && n <= 4)) return;

    // Hide all steps, show target
    var steps = document.querySelectorAll('.qf3-step');
    for (var i = 0; i < steps.length; i++) {
      steps[i].style.display = 'none';
      steps[i].classList.remove('is-active');
    }
    var target = document.getElementById('qf3-step-' + n);
    if (target) {
      target.style.display = 'block';
      target.classList.add('is-active');
    }

    // Update progress bar
    var progressEl = document.getElementById('qf3-progress');
    if (progressEl) {
      progressEl.style.setProperty('--qf3-progress', (n * 25) + '%');
    }

    // Update stepnav indicators
    var navItems = document.querySelectorAll('.qf3-stepnav-item');
    for (var j = 0; j < navItems.length; j++) {
      var step = parseInt(navItems[j].getAttribute('data-step'), 10);
      navItems[j].classList.remove('active', 'done');
      if (step === n) navItems[j].classList.add('active');
      else if (step < n) navItems[j].classList.add('done');
    }

    // Update step pill in hero (gracefully no-op if absent)
    var pillEl = document.getElementById('qf3-meta-step') || document.getElementById('qf3-step-pill');
    if (pillEl) {
      pillEl.innerHTML = '<b>STEP ' + n + '</b> &middot; ' + (STEP_LABELS[n] || '');
    }

    // Update state
    if (window.qf3State) window.qf3State.step = n;

    // Per-step entry hooks
    if (n === 2 && typeof window.qf3PreselectVehicle === 'function') {
      window.qf3PreselectVehicle();
    }
    // V3.6: re-check Step 3 validity on entry so VIN-required warning reflects current state
    if (n === 3 && typeof window.qf3CheckStep3Validity === 'function') {
      window.qf3CheckStep3Validity();
    }
    if (n === 4 && typeof window.qf3RenderSummary === 'function') {
      window.qf3RenderSummary();
    }

    // Smooth scroll to top
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  }
  window.qf3GoToStep = qf3GoToStep;

  // Continue buttons
  var n1 = document.getElementById('qf3-next-1');
  if (n1) n1.addEventListener('click', function() {
    if (window.qf3StepValid && window.qf3StepValid[1]) qf3GoToStep(2);
  });
  var n2 = document.getElementById('qf3-next-2');
  if (n2) n2.addEventListener('click', function() {
    if (window.qf3StepValid && window.qf3StepValid[2]) qf3GoToStep(3);
  });
  var n3 = document.getElementById('qf3-next-3');
  if (n3) n3.addEventListener('click', function() {
    if (window.qf3StepValid && window.qf3StepValid[3]) qf3GoToStep(4);
  });

  // Back buttons — generic listener for [data-back-to-step].
  // EXCLUDES .qf3-rv-card (Step 4 summary cards already dispatch qf3:edit-step)
  // EXCLUDES #qf3-back-4 (already dispatches qf3:edit-step) — to avoid double-fires.
  var backBtns = document.querySelectorAll('[data-back-to-step]');
  for (var k = 0; k < backBtns.length; k++) {
    (function(btn) {
      if (btn.classList.contains('qf3-rv-card')) return;
      if (btn.id === 'qf3-back-4') return;
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        qf3GoToStep(btn.getAttribute('data-back-to-step'));
      });
    })(backBtns[k]);
  }

  // qf3:edit-step custom event (from Step 4 summary cards + qf3-back-4)
  document.addEventListener('qf3:edit-step', function(e) {
    if (e.detail && e.detail.step) qf3GoToStep(e.detail.step);
  });

  // Stepnav click — allow navigation back to active or done steps
  var navItems2 = document.querySelectorAll('.qf3-stepnav-item');
  for (var m = 0; m < navItems2.length; m++) {
    (function(item) {
      item.addEventListener('click', function() {
        var step = parseInt(item.getAttribute('data-step'), 10);
        var current = (window.qf3State && window.qf3State.step) ? window.qf3State.step : 1;
        if (step <= current) qf3GoToStep(step);
      });
      item.style.cursor = 'pointer';
    })(navItems2[m]);
  }

  // Initial state — ensure step 1 visible
  qf3GoToStep(1);
})();
QF3CTRLJS;

	$html = '<script>' . $js . '</script>';

	return [
		'id' => eid(),
		'elType' => 'section',
		'isInner' => false,
		'settings' => [
			'layout' => 'full_width',
			'padding' => pad(0,0,0,0),
			'column_gap' => 'no',
		],
		'elements' => [ col( 100, [ w_raw( $html ) ] ) ],
	];
}

// Body class taxonomy — used by both qf3_step1 (vehicle preview) and qf3_step2 (vehicle picker)
function qf3_body_classes() {
	return [
		'sedan'      => [ 'name' => 'Sedan',           'asset' => 'sedan' ],
		'suv'        => [ 'name' => 'SUV / Crossover', 'asset' => 'suv' ],
		'pickup'     => [ 'name' => 'Pickup Truck',    'asset' => 'pickup' ],
		'cargo_van'  => [ 'name' => 'Cargo Van',       'asset' => 'cargo-van' ],
		'box_truck'  => [ 'name' => 'Box Truck',       'asset' => 'box-truck' ],
		'semi_truck' => [ 'name' => 'Semi Truck',      'asset' => 'semi-truck' ],
	];
}

// Main task function — Phase C10: production-grade meta, schemas, and self-checks
function task_build_quote_form_v3() {
	plog( '→ task_build_quote_form_v3 START (Phase C10: full form + meta + self-checks)' );
	task_backup();

	$slug = 'quote-request-2';
	$existing = get_page_by_path( $slug );
	if ( ! $existing ) { err( 'page 213 not found by slug — abort' ); exit( 1 ); }
	$post_id = $existing->ID;

	global $wpdb;
	$wpdb->update( $wpdb->posts, [ 'post_content' => '', 'post_content_filtered' => '' ], [ 'ID' => $post_id ] );
	out( "✓ Using existing page ID {$post_id} — post_content cleared via wpdb->update" );

	delete_post_meta( $post_id, '_elementor_css' );
	out( '✓ _elementor_css cache cleared' );

	// CRITICAL — all 4 Elementor meta fields (per BLANK_PAGE_BUG.md)
	update_post_meta( $post_id, '_wp_page_template',        'elementor_canvas' );
	update_post_meta( $post_id, '_elementor_edit_mode',     'builder' );
	update_post_meta( $post_id, '_elementor_template_type', 'wp-page' );
	update_post_meta( $post_id, '_elementor_version',       '3.21.0' );
	out( '✓ Elementor meta set (all four fields including _elementor_version=3.21.0)' );

	// AIOSEO metadata
	update_post_meta( $post_id, '_aioseo_title', 'Get a Free Auto Glass Quote | Proset Auto Glass' );
	update_post_meta( $post_id, '_aioseo_description', 'Free auto glass quote for Central Florida drivers. Mobile windshield replacement, chip repair, ADAS recalibration, side glass, rear glass, and insurance claim guidance. Quote within 1 business hour. No shop visit required.' );

	$og_desc = 'Get a free auto glass quote in Central Florida. Mobile service to your home, work, or anywhere. Windshield replacement, chip repair, ADAS recalibration, insurance claims handled. Quote within 1 business hour.';
	update_post_meta( $post_id, '_aioseo_og_description',      $og_desc );
	update_post_meta( $post_id, '_aioseo_twitter_description', $og_desc );
	out( '✓ AIOSEO title + description + OG/Twitter descriptions set' );

	// Featured image — use the same hero photo as city pages for now (van photo, ID 2951)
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

	// Clear stale AIOSEO schema (we don't add inline schemas to the quote form for now)
	delete_post_meta( $post_id, '_aioseo_schema' );
	out( '✓ _aioseo_schema cleared' );

	// Hero + Step 1 + Step 2 + Step 3 + Step 4 + Footer Trust + Step Controller
	$asset_ids = qf3_ensure_card_assets();
	$missing_assets = array_filter( $asset_ids, function($id) { return ! $id; } );
	if ( count( $missing_assets ) > 0 ) {
		err( 'qf3 assets incomplete — ' . count( $missing_assets ) . ' missing of 24. Aborting.' );
		exit( 1 );
	}
	out( '✓ All 24 vehicle PNG asset IDs resolved' );

	$sections = [
		qf3_hero(),
		qf3_step1( $asset_ids ),
		qf3_step2( $asset_ids ),
		qf3_step3(),
		qf3_step4( $asset_ids ),
		qf3_footer_trust(),
		qf3_step_controller(),
	];

	$elementor_data = wp_json_encode( $sections );
	if ( ! $elementor_data ) { err( 'JSON encode failed' ); exit( 1 ); }
	out( '✓ JSON encoded: ' . strlen( $elementor_data ) . ' bytes' );

	$decoded = json_decode( $elementor_data );
	if ( ! $decoded ) { err( 'JSON decode verification failed.' ); exit( 1 ); }
	out( '✓ JSON decode verified: ' . count( $decoded ) . ' top-level sections (expect 7)' );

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
	$links = [
		'/windshield-replacement/', '/windshield-chip-crack-repair/', '/adas-windshield-recalibration/',
		'/rear-windshield-back-glass-replacement/', '/side-door-window-replacement/', '/insurance-claims/',
		'/quote-request-2/', '/about-us-2/', '/faq/', '/service-areas/', '/contact/',
		'/privacy-policy/', '/sms-consent/', '/warranty/',
		'/sanford-auto-glass/', '/orlando-auto-glass/', '/apopka-auto-glass/',
		'/lake-mary-auto-glass/', '/altamonte-springs-auto-glass/', '/longwood-auto-glass/',
		'/winter-springs-auto-glass/', '/deltona-auto-glass/', '/deland-auto-glass/',
		'/fleet-quote/',  // NEW — Phase D will create this page; for now this will be a 404 which is OK
	];
	$broken = 0;
	foreach ( $links as $lnk ) {
		$p = get_page_by_path( trim( $lnk, '/' ) );
		if ( ! $p ) { $broken++; }
		out( '  ' . ( $p ? '✓' : '✗ 404' ) . ' ' . $lnk . ( $p ? ' (ID ' . $p->ID . ')' : '' ) );
	}

	// ── V3 individuality markers ──
	out( "\n── V3 individuality markers ────────────────────────" );
	$v3_checks = [
		'qf3-header'           => 'Hero with sticky progress + step nav',
		'qf3-vin'              => 'Step 1 VIN shortcut card',
		'qf3-vehicle-grid'     => 'Step 2 vehicle picker grid',
		'qf3-glass-row'        => 'Step 2 glass picker row',
		'qf3-dt-chips'         => 'Step 2 damage type chips',
		'qf3-insurance-toggle' => 'Step 3 insurance toggle',
		'qf3-rv-grid'          => 'Step 4 review summary cards',
		'qf3-submit'           => 'Step 4 submit button',
		'qf3-footer'           => 'Footer trust strip',
		'qf3GoToStep'          => 'Step transition controller JS',
	];
	$v3_present = 0;
	foreach ( $v3_checks as $marker => $label ) {
		$found = strpos( $elementor_data, $marker ) !== false;
		if ( $found ) { $v3_present++; }
		out( '  ' . ( $found ? '✓' : '✗ MISSING' ) . ' ' . $marker . ' — ' . $label );
	}

	// ── Asset URL check (24 PNGs referenced) ──
	out( "\n── Asset URL check ──────────────────────────────────" );
	$asset_count = 0;
	foreach ( [ 'sedan', 'suv', 'pickup', 'cargo-van', 'box-truck', 'semi-truck' ] as $v ) {
		foreach ( [ 'thumb', 'windshield', 'side-window', 'rear-window' ] as $view ) {
			if ( strpos( $elementor_data, $v . '-' . $view . '.png' ) !== false ) $asset_count++;
		}
	}
	out( '  Vehicle PNG references in HTML: ' . $asset_count . '/24' );

	// ── Meta check ──
	out( "\n── Meta check ───────────────────────────────────────" );
	$desc = get_post_meta( $post_id, '_aioseo_description', true );
	$og   = get_post_meta( $post_id, '_aioseo_og_description', true );
	$tw   = get_post_meta( $post_id, '_aioseo_twitter_description', true );
	$feat = get_post_thumbnail_id( $post_id );
	$ogt  = get_post_meta( $post_id, '_aioseo_og_image_type', true );
	$eem  = get_post_meta( $post_id, '_elementor_edit_mode', true );
	$ever = get_post_meta( $post_id, '_elementor_version', true );
	out( '  AIOSEO desc has "auto glass":         ' . ( stripos( $desc, 'auto glass' ) !== false ? 'yes ✓' : 'MISSING ✗' ) );
	out( '  AIOSEO desc no pricing:               ' . ( strpos( $desc, '$' ) === false ? 'clean ✓' : 'FOUND ✗' ) );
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
	out( '✓ Quote Form V3 built — Page ID: ' . $post_id );
	out( '  Preview: http://prosetautoglass.local/quote-request-2/' );
	out( '  JSON size: ' . strlen( $elementor_data ) . ' bytes' );
	out( '  Sections: ' . count( $sections ) . ' (expect 7: hero + 4 steps + footer + controller)' );
	out( '  Links:   ' . ( $broken === 0 ? 'all clean ✓' : $broken . ' broken (expected: /fleet-quote/ until Phase D)' ) );
	out( '  Banned image: ' . ( $banned_found === 0 ? 'ID 609 clear ✓' : 'ID 609 STILL PRESENT ✗' ) );
	out( '  Asset references: ' . $asset_count . '/24 vehicle PNGs' );
	out( '  Safety issues: ' . $safety );
	out( '  _elementor_version: ' . ( $ever === '3.21.0' ? '3.21.0 ✓' : "{$ever} ✗ blank page risk" ) );
	out( '  V3 markers: ' . $v3_present . '/10 individuality markers present' );
	out( '' );
	out( '  Architecture: 4-step wizard (Vehicle → Damage → Contact → Review)' );
	out( '  VIN decode: live via n8n staging endpoint' );
	out( '  Submit: POST to /webhook/proset/lead-v3-staging' );
	out( '  Production untouched: yes (live WF1 not modified)' );
	out( '  Quote form deploy gate: must pass owner UAT before production cutover' );
}
