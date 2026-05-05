#!/usr/bin/env node
/**
 * Optimize V3.6 chip-card images.
 * Source: ChatGPT-generated 1024×1024 PNGs (~1.2MB each).
 * Output: 480×480 WebP (small) + 480×480 PNG (broad-compat fallback).
 *         Plus 960×960 (2x retina) variants for srcset.
 * Targets: <60KB WebP, <120KB PNG per file.
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SRC = {
  chip:    'C:/Users/benkn/Downloads/ChatGPT Image May 5, 2026, 09_58_26 AM (1).png',
  replace: 'C:/Users/benkn/Downloads/ChatGPT Image May 5, 2026, 09_58_26 AM (2).png',
};
const OUT_DIR = path.join(__dirname, '..', 'proset-website-rebuild', 'runner', 'assets', 'chip-cards');

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const [label, src] of Object.entries(SRC)) {
    if (!fs.existsSync(src)) { console.error(`MISSING ${label} source: ${src}`); process.exit(1); }
    const meta = await sharp(src).metadata();
    console.log(`${label}: in=${meta.width}x${meta.height} ${(fs.statSync(src).size/1024).toFixed(0)}kb format=${meta.format}`);

    // 480×480 PNG (palette/quantized — much smaller, broad fallback)
    const png480 = path.join(OUT_DIR, `${label}-card-480.png`);
    await sharp(src).resize(480, 480, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .png({ compressionLevel: 9, palette: true, quality: 90, colors: 128, dither: 1 })
      .toFile(png480);

    // 480×480 WebP (primary delivery for ~96% of browsers)
    const webp480 = path.join(OUT_DIR, `${label}-card-480.webp`);
    await sharp(src).resize(480, 480, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .webp({ quality: 82, effort: 6 })
      .toFile(webp480);

    // 960×960 WebP only (retina; PNG-only browsers upscale 480px)
    const webp960 = path.join(OUT_DIR, `${label}-card-960.webp`);
    await sharp(src).resize(960, 960, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .webp({ quality: 82, effort: 6 })
      .toFile(webp960);

    for (const f of [png480, webp480, webp960]) {
      console.log(`  ${path.basename(f)}: ${(fs.statSync(f).size/1024).toFixed(1)}kb`);
    }
  }
  console.log('done');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
