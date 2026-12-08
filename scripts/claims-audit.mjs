// Claims audit (BUILD-SPEC quality gate). Scans the built site for words and figures that must never ship.
// Zero hits required. Run after `astro build`: node scripts/claims-audit.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const TEXT = /\.(html|xml|txt|json|js|css|svg|webmanifest)$/i;
const rules = [
  ['IRR', /\bIRR\b/],
  ['multiple (returns language)', /\bmultiples?\b/i],
  ['$55 (old cost per square foot)', /\$55(?!\d)/],
  ['34%', /\b34\s?%/],
  ['10.8', /\b10\.8\b/],
  ['Buffalo', /buffalo/i],
  ['Valhalla', /valhalla/i],
  ['Grasslands', /grasslands/i],
  ['iCampus', /icampus/i],
  ['Suffolk', /suffolk/i],
  ['em dash', /\u2014/],
  ['en dash', /\u2013/],
  ['email outside modularmidrise.com', /[A-Z0-9._%+-]+@(?!modularmidrise\.com\b)[A-Z0-9.-]+\.[A-Z]{2,}/i],
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (TEXT.test(name)) yield p;
  }
}

// Third party library code is scanned too; a library hit is reported separately and must be reviewed by hand.
const isVendor = (file, text) => file.split(path.sep).includes('_astro') && text.length > 200000;
let hits = 0, vendorHits = 0;
for (const file of walk(DIST)) {
  const text = readFileSync(file, 'utf8');
  for (const [label, re] of rules) {
    const m = text.match(re);
    if (!m) continue;
    const at = Math.max(0, m.index - 40);
    const ctx = text.slice(at, m.index + m[0].length + 40).replace(/\s+/g, ' ');
    if (isVendor(file, text)) { vendorHits++; console.log(`vendor  ${label}  ${path.relative(DIST, file)}  ...${ctx}...`); }
    else { hits++; console.log(`HIT     ${label}  ${path.relative(DIST, file)}  ...${ctx}...`); }
  }
}
console.log(`claims audit: ${hits} hit(s) in site files, ${vendorHits} in library bundles`);
process.exit(hits ? 1 : 0);
