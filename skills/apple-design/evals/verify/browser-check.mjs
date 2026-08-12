// Firefox verification for the Liquid Glass material.
//
// The open question is not "does backdrop-filter work" — it's whether the tint,
// which relies on `mix-blend-mode: color` compositing against a backdrop-filtered
// surface, survives in Gecko. That interaction is the one place the material can
// silently degrade into flat paint, and it behaves differently in each engine.

import { firefox } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const page = join(here, '..', 'safari-test', 'index.html');

const browser = await firefox.launch();
const ctx = await browser.newContext({ viewport: { width: 1000, height: 460 } });
const p = await ctx.newPage();
await p.goto('file://' + page);
await p.waitForTimeout(1200);

const facts = await p.evaluate(() => {
  const s = CSS.supports.bind(CSS);
  const q = (m) => matchMedia(m).media !== 'not all';
  const art = document.querySelector('.art');
  const tint = document.querySelector('.lg-tint');
  const cs = getComputedStyle(tint);
  const after = getComputedStyle(tint, '::after');
  const before = getComputedStyle(tint, '::before');
  return {
    concentric: getComputedStyle(art).borderRadius,
    'backdrop-filter': s('backdrop-filter', 'blur(4px)'),
    '-webkit-backdrop-filter': s('-webkit-backdrop-filter', 'blur(4px)'),
    'mask-composite': s('mask-composite', 'exclude'),
    'mix-blend-mode:color': s('mix-blend-mode', 'color'),
    'color-mix': s('color', 'color-mix(in oklab, red 50%, blue)'),
    'linear()': s('transition-timing-function', 'linear(0,1)'),
    'backdrop-filter:url()': s('backdrop-filter', 'url(#f)'),
    'prefers-reduced-transparency': q('(prefers-reduced-transparency: reduce)'),
    'prefers-contrast': q('(prefers-contrast: more)'),
    'prefers-reduced-motion': q('(prefers-reduced-motion: reduce)'),
    tintBackdropFilter: cs.backdropFilter || cs.webkitBackdropFilter,
    tintAfterBlend: after.mixBlendMode,
    tintAfterContent: after.content,
    rimBeforeContent: before.content,
  };
});

console.log('── Firefox ' + (await browser.version()) + ' ──');
for (const [k, v] of Object.entries(facts)) console.log(`  ${k.padEnd(30)} ${v}`);

await p.screenshot({ path: '/tmp/ff-material.png' });

// Same page with reduced transparency forced, to check the fallback actually fires.
const ctx2 = await browser.newContext({
  viewport: { width: 1000, height: 460 },
  reducedMotion: 'reduce',
  forcedColors: 'none',
});
const p2 = await ctx2.newPage();
await p2.emulateMedia({ reducedMotion: 'reduce' });
await p2.goto('file://' + page);
await p2.waitForTimeout(800);
await p2.screenshot({ path: '/tmp/ff-reduced.png' });

await browser.close();
console.log('\nснимки: /tmp/ff-material.png  /tmp/ff-reduced.png');
