// Turn raw canvas snapshots (poster-<scene>.raw, WebP with alpha) into poster images on the stage background.
// Usage: node scripts/make-posters.mjs <dir with poster-*.raw>
import sharp from 'sharp';
import path from 'node:path';
import { existsSync } from 'node:fs';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/make-posters.mjs <dir>'); process.exit(1); }
const out = path.resolve('public/img');
for (const name of ['hero', 'xray', 'line']) {
  const src = path.join(dir, `poster-${name}.raw`);
  if (!existsSync(src)) { console.warn(`skip ${name}: no snapshot`); continue; }
  const img = sharp(src);
  const { width, height } = await img.metadata();
  // stage background: the same radial glow as .stage3d in global.css
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><radialGradient id="g" cx="60%" cy="40%" r="75%"><stop offset="0" stop-color="#0e140c"/><stop offset="0.6" stop-color="#060706"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const flat = await sharp(bg).composite([{ input: await img.png().toBuffer() }]).png().toBuffer();
  for (const w of [960, 1600]) {
    const r = sharp(flat).resize({ width: w, withoutEnlargement: false });
    await r.clone().webp({ quality: 78 }).toFile(path.join(out, `poster-${name}-${w}.webp`));
    await r.clone().avif({ quality: 52 }).toFile(path.join(out, `poster-${name}-${w}.avif`));
  }
  console.log(`poster-${name}: ${width}x${height}`);
}
