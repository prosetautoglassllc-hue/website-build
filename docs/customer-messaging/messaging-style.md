# Customer messaging style

Tone, voice, and content rules for any customer-facing copy Proset sends — SMS, email, voice, or website.

## Tone

- **Professional** — Proset isn't a fly-by-night operation; messaging should sound it
- **Friendly** — warm, not corporate-cold
- **Concise** — busy customers, often on a phone
- **Natural** — never sound robotic or templated
- **Plain language** — avoid jargon (e.g. "OEM," "FRP," "ADAS bracket calibration") in customer-facing text unless explained
- **Not pushy** — Proset competes on trust, not pressure

## Always include

- The correct public phone: **407-653-2775** (not 4072526450 — that was a prior bug; verified eliminated)
- A clear next step (call, text, email, click a link, reply YES, etc.)
- Friendly sign-off ("— Proset Auto Glass" works)

## Insurance messaging

For comprehensive Florida policyholders:

- "You may have $0 out-of-pocket for windshield replacement under your comprehensive coverage." (factual; don't promise more than this)
- "You can choose your own shop." (their legal right; confidently state it)
- "We handle the paperwork — just send us your insurance info and we'll do the rest."

Never overclaim — don't promise the customer a specific dollar outcome until claim is approved.

## Chip repair messaging

Required honest expectation-setting:

> "Chip repair is a structural repair, not a cosmetic restoration. The damaged area usually remains visible to some degree — especially in certain light or at certain angles. Chips with legs or spread may stay more noticeable after repair."

This text appears on the V3.x quote form Step 2 helper note (V3.5+).

In SMS / email follow-ups, the friendlier short version:

> "Quick note on chip repair: it's a structural fix, not a polish. The chip will usually still be a bit visible after — but it stops the spread and saves the windshield."

## Replacement messaging

- Typical install time: 1–2 hours (without recalibration)
- ADAS recalibration may be required depending on vehicle features. ~40% of customers need it.
- Mobile service to home or work.
- Cleanup after broken-glass work is included.
- Same-day service when glass is in stock — confirm at quote time.

## SMS templates (n8n WF1 source)

Customer Ack SMS, Chip Repair SMS, Customer Quote Email all live in the n8n workflow. Source-of-truth: n8n itself. To audit message wording, open the relevant node in the n8n UI:

- `Send Customer Ack SMS` (Twilio) — initial ack after lead intake
- `Send Twilio SMS (Chip Repair)` (Twilio) — chip-specific quote
- `Customer Quote Email` (Gmail) — email version of the customer quote
- `Insurance Approval Needed Email` (Gmail) — to CSR (not customer)

## Phone number rules

- **Customer-facing:** always **407-653-2775**
- **Forbidden customer-facing:** `4072526450` — was a literal bug in `Build Contact Context.proset_phone_safe` until V3.4 corrected it. Verify never resurfaces (regression check: 0 occurrences in any execution data — see V3.5 onward UATs)
- **AI front-desk:** `+18446814195` (toll-free)
- **Local backup:** `+18105436793`
- **Test phone:** `5555550100` — synthetic, never reach a real device

## Email templates

- From: `prosetautoglassllc@gmail.com` (n8n Gmail OAuth credential)
- Reply-to: same
- Subject lines should be concise and identify the topic (e.g. "Your Proset quote — 2019 Toyota Camry windshield replacement")
- Body: HTML-formatted, friendly, includes the public phone

## Voice (ElevenLabs AI agent)

- Voice ID: `cjVigY5qzO86Huf0OWal`
- Model: `eleven_flash_v2`
- LLM: `claude-sonnet-4-6`
- Agent persona: "Proset Auto Glass — AI Front Desk"

The AI agent handles inbound and outbound calls on the toll-free number. It should sound friendly, competent, and explain that it's an AI assistant when asked. Detailed agent prompting lives in the ElevenLabs dashboard (not in this repo — managed by the owner).

## Things to avoid in customer copy

- Owner's first name as a brand identifier ("Ben from Proset") — keeps the brand owner-independent
- Cartoonish or off-brand imagery / icons
- Jargon without explanation
- Excessive emojis (light, occasional use is fine if it matches the message tone)
- Anything that overclaims insurance outcomes
- Anything that promises chip-repair invisibility
