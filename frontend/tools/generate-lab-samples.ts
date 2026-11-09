/**
 * Placeholder photos for lab pages: flat SVG scenes rasterised to JPEG. No people, no faces.
 * Real camp photos replace these in phase 2 (PRODUCT.md § Obsah a data).
 *
 * Usage: tsx tools/generate-lab-samples.ts
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const outDir = resolve(fileURLToPath(import.meta.url), '../../src/assets/lab');

const scenes: Record<string, string> = {
  instax: `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6C445"/><stop offset=".55" stop-color="#D8453A"/><stop offset=".56" stop-color="#2F8FB0"/><stop offset="1" stop-color="#173F5F"/></linearGradient></defs><rect width="1200" height="1200" fill="url(#g)"/><circle cx="600" cy="620" r="150" fill="#FBF3E0" opacity=".9"/><path d="M0 760 Q150 720 300 760 T600 760 T900 760 T1200 760 V1200 H0Z" fill="#12304A" opacity=".55"/></svg>`,
  drone: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#5FA05A"/><path d="M0 0 L1600 0 L1600 420 Q1200 520 800 420 T0 440 Z" fill="#2F6B35"/><path d="M-100 600 Q400 520 900 640 T1700 560 V900 H-100Z" fill="#9FD3DC"/><rect x="620" y="300" width="360" height="220" fill="#E8CFA0"/><rect x="700" y="340" width="90" height="60" fill="#8A5A33"/><rect x="830" y="340" width="90" height="60" fill="#8A5A33"/></svg>`,
  gopro: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><defs><radialGradient id="r" cx=".5" cy=".4"><stop offset="0" stop-color="#CBE8EE"/><stop offset="1" stop-color="#2F8FB0"/></radialGradient></defs><rect width="1600" height="1200" fill="url(#r)"/><ellipse cx="800" cy="900" rx="700" ry="160" fill="#173F5F" opacity=".5"/><circle cx="500" cy="500" r="90" fill="#FBF3E0" opacity=".7"/><circle cx="1150" cy="380" r="60" fill="#FBF3E0" opacity=".5"/></svg>`,
};

mkdirSync(outDir, { recursive: true });
for (const [name, svg] of Object.entries(scenes)) {
  await sharp(Buffer.from(svg))
    .blur(1.2)
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(`${outDir}/sample-${name}.jpg`);
  console.log(`wrote sample-${name}.jpg`);
}

/**
 * What a phone hands over: an upper-case extension, the picture stored on its side and turned by a
 * tag, and the place it was taken at (here 0, 0). The site-check integration fails a build in which
 * any of that reaches `dist/`.
 */
const phone = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="600" height="900" fill="#7fb7c9"/><rect x="600" width="600" height="900" fill="#e3c98f"/></svg>`;
await sharp(Buffer.from(phone))
  .jpeg({ quality: 78, mozjpeg: true })
  .withExif({
    IFD3: {
      GPSLatitudeRef: 'N',
      GPSLatitude: '0/1 0/1 0/1',
      GPSLongitudeRef: 'E',
      GPSLongitude: '0/1 0/1 0/1',
    },
  })
  .withMetadata({ orientation: 6 })
  .toFile(`${outDir}/sample-phone.JPG`);
console.log('wrote sample-phone.JPG');
