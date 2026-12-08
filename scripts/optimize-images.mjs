import sharp from 'sharp';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
const source = process.argv[2];
if (!source) throw new Error('Pass the extracted artwork directory.');
const names = ['assembly','bay','materials','solar','geoexchange','recovery'];
await mkdir('public/img', { recursive:true });
const files = (await readdir(source)).sort();
for (const [i, name] of names.entries()) {
  const input = files.find(f => f.startsWith('0' + (i+1) + '_'));
  if (!input) throw new Error('Missing art for ' + name);
  for (const width of [640, 1024, 1440]) {
    const image = sharp(path.join(source,input)).resize({width,withoutEnlargement:true});
    await image.clone().webp({quality:83}).toFile('public/img/' + name + '-' + width + '.webp');
    await image.avif({quality:54}).toFile('public/img/' + name + '-' + width + '.avif');
  }
  if (!i) await sharp(path.join(source,input)).resize({width:1200}).jpeg({quality:86}).toFile('public/img/og.jpg');
}
