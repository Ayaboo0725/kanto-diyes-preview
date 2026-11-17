/**
 * Image pipeline: source-images/*.jpg  ->  public/images/<name>-<width>.webp
 * Also writes src/data/images.json (widths + intrinsic size) so <Img> can build
 * srcset/sizes and reserve aspect ratio (no layout shift).
 *
 * Sources: the restaurant's own Facebook page (Kanto 10) and diner photos on its
 * Google Maps listing. Replace with owner-supplied originals before launch.
 *
 *   node scripts/process-images.mjs
 */
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'source-images');
const OUT = path.join(root, 'public', 'images');
const MANIFEST = path.join(root, 'src', 'data', 'images.json');

const WIDTHS = [480, 960, 1600];

/** crop = [left, top, width, height] in source pixels; upscale = min output width */
const jobs = [
  { name: 'inasal-hero', src: 'g4.jpg', credit: 'Google Maps diner photo' },
  { name: 'inasal-plate', src: 'g9.jpg', credit: 'Google Maps diner photo' },
  { name: 'pork-ribs', src: 'g2.jpg', credit: 'Google Maps diner photo' },
  { name: 'prawns', src: 'g3.jpg', credit: 'Google Maps diner photo' },
  { name: 'prawns-ribs', src: 'g6.jpg', credit: 'Google Maps diner photo' },
  { name: 'ribs-chicken', src: 'g8.jpg', credit: 'Google Maps diner photo' },
  { name: 'storefront-night', src: 'g1.jpg', credit: 'Google Maps diner photo' },
  { name: 'shell-cabinet', src: 'g5.jpg', credit: 'Google Maps diner photo' },
  { name: 'takeout-beach', src: 'g7.jpg', credit: 'Google Maps diner photo' },
  { name: 'batchoy-egg', src: 'batchoy2.jpg', credit: 'Kanto 10 on Facebook' },
  { name: 'batchoy-dry', src: 'batchoy1.jpg', credit: 'Kanto 10 on Facebook' },
  { name: 'halo-halo', src: 'halohalo.jpg', credit: 'Kanto 10 on Facebook' },
  { name: 'wall-sign', src: 'oct2_text.jpg', crop: [150, 180, 1003, 720], credit: 'Kanto 10 on Facebook' },
  { name: 'set-short-ribs', src: 'promo.jpg', crop: [30, 600, 400, 250], upscale: 960, credit: 'Kanto 10 on Facebook' },
  { name: 'set-squid', src: 'promo.jpg', crop: [40, 820, 360, 330], upscale: 960, credit: 'Kanto 10 on Facebook' },
  { name: 'set-inasal', src: 'promo.jpg', crop: [370, 840, 400, 260], upscale: 960, credit: 'Kanto 10 on Facebook' },
  { name: 'set-pork-ribs', src: 'promo.jpg', crop: [250, 540, 330, 200], upscale: 960, credit: 'Kanto 10 on Facebook' },
  { name: 'set-pork-belly', src: 'promo.jpg', crop: [540, 640, 280, 250], upscale: 960, credit: 'Kanto 10 on Facebook' },
  { name: 'logo-rooster', src: 'cover.jpg', credit: 'Kanto 10 logo' },
  { name: 'logo-round', src: 'profile.jpg', credit: 'Kanto 10 logo' },
];

await mkdir(OUT, { recursive: true });
const manifest = {};

for (const job of jobs) {
  let base = sharp(path.join(SRC, job.src)).rotate();
  if (job.crop) {
    const [left, top, width, height] = job.crop;
    base = base.extract({ left, top, width, height });
  }
  let buf = await base.toBuffer();
  let meta = await sharp(buf).metadata();

  if (job.upscale && meta.width < job.upscale) {
    buf = await sharp(buf)
      .resize({ width: job.upscale, kernel: 'lanczos3' })
      .sharpen({ sigma: 0.8 })
      .toBuffer();
    meta = await sharp(buf).metadata();
  }

  const widths = WIDTHS.filter((w) => w < meta.width);
  widths.push(Math.min(meta.width, 2000));
  const unique = [...new Set(widths)].sort((a, b) => a - b);

  for (const w of unique) {
    await sharp(buf)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 78, effort: 5 })
      .toFile(path.join(OUT, `${job.name}-${w}.webp`));
  }
  const h = Math.round((meta.height / meta.width) * unique[unique.length - 1]);
  manifest[job.name] = { widths: unique, w: unique[unique.length - 1], h, credit: job.credit };
  console.log(`${job.name.padEnd(18)} ${unique.join(', ')}`);
}

// Open Graph card (1200x630)
const og = await sharp(path.join(SRC, 'g4.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .modulate({ brightness: 0.8 })
  .toBuffer();
const overlay = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0d0b09" stop-opacity="0.95"/><stop offset="0.65" stop-color="#0d0b09" stop-opacity="0.35"/><stop offset="1" stop-color="#0d0b09" stop-opacity="0"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="70" y="300" font-family="Impact, 'Arial Black', sans-serif" font-size="150" fill="#f4ecdc" letter-spacing="2">KANTO DIYES</text>
  <text x="74" y="370" font-family="Georgia, serif" font-style="italic" font-size="40" fill="#ff7a35">Original Bacolod chicken inasal</text>
  <text x="74" y="430" font-family="Arial, sans-serif" font-size="26" fill="#d9cdb6">Charcoal BBQ · Garapan, Saipan · (670) 233-2228</text>
</svg>`);
await sharp(og).composite([{ input: overlay }]).jpeg({ quality: 84 }).toFile(path.join(OUT, 'og-card.jpg'));

await mkdir(path.dirname(MANIFEST), { recursive: true });
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
console.log('wrote', path.relative(root, MANIFEST));
