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
  // a 10 × 15 print on its side, 3 : 2: a jetty and a red canoe on a lake, hills behind
  classic: `<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FB7D9"/><stop offset="1" stop-color="#E4F1F2"/></linearGradient></defs><rect width="1500" height="1000" fill="url(#s)"/><path d="M0 470 Q220 330 470 420 T980 380 T1500 430 V560 H0Z" fill="#3E7A45"/><path d="M0 520 Q300 470 650 520 T1500 500 V600 H0Z" fill="#2F6B35"/><rect y="560" width="1500" height="440" fill="#2F8FB0"/><path d="M0 640 H1500 M0 720 H1500 M0 820 H1500" stroke="#CBE8EE" stroke-width="6" opacity=".35"/><path d="M180 1000 L520 690 H600 L330 1000Z" fill="#B07A45"/><path d="M200 990 L530 700" stroke="#7A4E2A" stroke-width="8"/><path d="M860 760 Q1050 800 1240 760 Q1210 810 1050 818 Q900 812 860 760Z" fill="#D8453A"/><circle cx="1240" cy="190" r="70" fill="#F6C445"/></svg>`,
  // a 10 × 15 print standing, 2 : 3: a tent among pines in the evening
  portrait: `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500"><defs><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173F5F"/><stop offset=".45" stop-color="#D8453A"/><stop offset=".7" stop-color="#F6C445"/></linearGradient></defs><rect width="1000" height="1500" fill="url(#e)"/><path d="M120 1050 L250 380 L380 1050Z M640 1050 L800 300 L960 1050Z M0 1050 L60 640 L130 1050Z" fill="#1F4A2A"/><rect y="1040" width="1000" height="460" fill="#5FA05A"/><path d="M330 1260 L520 930 L710 1260Z" fill="#E8CFA0"/><path d="M520 930 L470 1260 H570Z" fill="#8A5A33"/><circle cx="720" cy="1330" r="26" fill="#F6C445"/><path d="M690 1350 L750 1312 M690 1312 L750 1350" stroke="#5B3A22" stroke-width="12"/></svg>`,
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
