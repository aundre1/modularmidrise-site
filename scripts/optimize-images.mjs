// Re-runnable image optimizer. Run from the site folder: node scripts/optimize-images.mjs
// Never modifies sources. Writes AVIF/WebP variants and og.jpg into public/img/.
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, '..', 'public', 'img');
const DECK = 'D:/CoWork/_System/Temp/modularmidrise-research/deck-media';
const TEAM = 'D:/Documents/Real Estate/Modular/Modular Midrise/Team';

const AVIF_Q = 50;
const WEBP_Q = 72;

// cropTop: fraction of the image height removed from the top (baked in screen text and numbers).
const concepts = [
  { src: 'image1.jpeg', name: 'concept-factory-hall', cropTop: 0.26 },
  { src: 'image3.jpeg', name: 'concept-building-night' },
  { src: 'image6.jpeg', name: 'concept-facade-robot', blur: [0.25, 0.1, 0.18, 0.1] }, // blur vendor style lettering on the arm
  { src: 'image8.jpeg', name: 'concept-crane-flatpack' },
  // Top 22% held a screen with counts and a sign; removed.
  { src: 'image9.jpeg', name: 'concept-mep-cobot', cropTop: 0.22 },
];

const team = [
  { src: 'Headshot Dre.jpg', name: 'team-aundre-oldacre', position: 'north' },
  { src: 'Jim Garrison.jpg', name: 'team-james-garrison', position: 'attention' },
  { src: 'Mike LaRue.jpg', name: 'team-mike-larue', position: 'attention' },
];

async function writeBoth(pipeline, base) {
  await pipeline.clone().avif({ quality: AVIF_Q }).toFile(`${base}.avif`);
  await pipeline.clone().webp({ quality: WEBP_Q }).toFile(`${base}.webp`);
}

async function concept({ src, name, cropTop = 0, blur }) {
  const input = path.join(DECK, src);
  const meta = await sharp(input).metadata();
  const top = Math.round(meta.height * cropTop);
  // Materialize the crop so later resizes work from the cropped pixels.
  const cropped = await sharp(input)
    .rotate()
    .extract({ left: 0, top, width: meta.width, height: meta.height - top })
    .toBuffer();
  let base = cropped;
  if (blur) {
    // blur: [left, top, width, height] as fractions of the cropped image; hides baked in brand marks
    const cm = await sharp(cropped).metadata();
    const [l, t, bw, bh] = blur;
    const box = { left: Math.round(cm.width * l), top: Math.round(cm.height * t), width: Math.round(cm.width * bw), height: Math.round(cm.height * bh) };
    const patch = await sharp(cropped).extract(box).blur(14).toBuffer();
    base = await sharp(cropped).composite([{ input: patch, left: box.left, top: box.top }]).toBuffer();
  }
  for (const w of [640, 1024]) {
    const pipe = sharp(base).resize({ width: Math.min(w, meta.width) });
    await writeBoth(pipe, path.join(OUT, `${name}-${w}`));
  }
  console.log(`concept ${name} (cropTop ${top}px)`);
}

async function teamPhoto({ src, name, position }) {
  const input = path.join(TEAM, src);
  for (const w of [480, 640]) {
    const pipe = sharp(input)
      .rotate()
      .resize({ width: w, height: w, fit: 'cover', position });
    await writeBoth(pipe, path.join(OUT, `${name}-${w}`));
  }
  console.log(`team ${name} (${position})`);
}

async function og() {
  const W = 1200, H = 630, M = 64;
  const bg = await sharp(path.join(DECK, 'image3.jpeg'))
    .resize(W, W)
    .extract({ left: 0, top: 150, width: W, height: H })
    .toBuffer();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#060706" stop-opacity="0.85"/>
      <stop offset="0.6" stop-color="#060706" stop-opacity="0"/>
      <stop offset="1" stop-color="#060706" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <g font-family="Arial, Helvetica, sans-serif">
    <text x="${M}" y="${M + 36}" font-size="22" font-weight="700" letter-spacing="4" fill="#b4f03c" font-family="Consolas, 'Courier New', monospace">MODULAR MIDRISE</text>
    <text x="${M}" y="${H - M - 150}" font-size="54" font-weight="700" fill="#ece8de">80% of the building finished</text>
    <text x="${M}" y="${H - M - 84}" font-size="54" font-weight="700" fill="#ece8de">before it reaches the site</text>
    <text x="${M}" y="${H - M}" font-size="22" fill="#9aa39a">Target \u00b7 Concept image</text>
  </g>
</svg>`;
  await sharp(bg)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT, 'og.jpg'));
  console.log('og.jpg');
}

await fs.mkdir(OUT, { recursive: true });
for (const c of concepts) await concept(c);
for (const t of team) await teamPhoto(t);
await og();
console.log('done');
