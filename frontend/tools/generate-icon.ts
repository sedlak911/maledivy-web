/**
 * The icon of the site: a palm cut from cream paper on a board of the camp's burgundy, the two the
 * logo in the bar lies on. The old site had a palm for an icon too. Three files, all from one shape:
 * favicon.svg for browsers that take a vector, favicon.ico (16, 32, 48 px) for the others and for
 * whoever asks for /favicon.ico without reading the page, and apple-touch-icon.png for the home
 * screen of a phone, where it is big enough for paper, cardboard and a shadow.
 *
 * Deterministic; the output is committed. `npm run brand` runs it after the media kit.
 *
 * Usage: tsx tools/generate-icon.ts public
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BRAND_SPEC, paper, readTile, shadowLayer, texStrength } from './generate-brand';
import { LIGHT_DAY } from './generate-relief';
import { isMain } from './lib/is-main.mjs';
import { parseDesignMd } from './tokens-from-design';

/** the ruler everything below is drawn on */
const SIDE = 64;

/** A trunk and six fronds, each a shape of its own: thick enough to be told apart in 16 px. */
export const PALM = [
  'M28 61C33 49 33 38 30 27L36 26C40 38 40 50 38 61Z',
  'M33 27C27 12 17 6 6 11 17 13 24 19 29 30Z',
  'M34 26C22 14 8 19 3 34 12 25 23 24 33 31Z',
  'M33 27C22 26 13 34 13 48 19 38 26 33 35 32Z',
  'M31 27C36 10 48 4 58 10 48 12 41 18 36 30Z',
  'M31 26C43 13 58 18 62 34 53 24 43 24 32 31Z',
  'M32 27C43 26 52 34 51 48 46 38 40 33 30 32Z',
] as const;
/** the middle of the palm on the ruler */
const MIDDLE = { x: 32.5, y: 34 } as const;

export const ICON_SPEC = {
  /** the palm's share of its own size on the board */
  tab: 0.86,
  /** a phone cuts the corners off and leaves less room */
  touch: 0.76,
  /** the rounding of the board in a tab, on the ruler; a phone rounds its icons itself */
  corner: 12,
  icoSizes: [16, 32, 48],
  touchSize: 180,
  /** image px per CSS px of the home screen icon: 60 pt on a phone with three */
  pxPerCss: 3,
} as const;

const DESIGN_MD = fileURLToPath(new URL('../../DESIGN.md', import.meta.url));

const palm = (fill: string, scale: number): string => {
  const at = `translate(${SIDE / 2} ${SIDE / 2})scale(${scale})translate(-${MIDDLE.x} -${MIDDLE.y})`;
  return `<g fill="${fill}" transform="${at}">${PALM.map((d) => `<path d="${d}"/>`).join('')}</g>`;
};

/** The icon as a vector, flat: at the size of a tab there is no paper to see. */
export function iconSvg(board: string, ink: string): string {
  const { corner, tab } = ICON_SPEC;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIDE} ${SIDE}"><rect width="${SIDE}" height="${SIDE}" rx="${corner}" fill="${board}"/>${palm(ink, tab)}</svg>\n`;
}

/** An .ico of PNG images: a header, an entry of 16 bytes for each, then the images one after another. */
export function icoFile(images: readonly { size: number; png: Buffer }[]): Buffer {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(png.length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...images.map(({ png }) => png)]);
}

const at = (svg: string, size: number) =>
  sharp(Buffer.from(svg.replace('<svg ', `<svg width="${size}" height="${size}" `)));

/** The icon of a home screen: grained paper on the board at lift 2, with the shadow of the day's light. */
async function touchIcon(board: string, ink: string, shade: number[]): Promise<Buffer> {
  const { touchSize: size, touch, pxPerCss: px } = ICON_SPEC;
  const [grain, cardboard] = await Promise.all([readTile('grain'), readTile('cardboard')]);
  const cut = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIDE} ${SIDE}">${palm('#fff', touch)}</svg>`;
  const alpha = await at(cut, size).extractChannel(3).raw().toBuffer();
  const sheet = paper(ink, grain, texStrength('deco'), size, size, 4);
  for (let i = 0; i < size * size; i++) sheet[i * 4 + 3] = alpha[i]!;
  const piece = await sharp(sheet, { raw: { width: size, height: size, channels: 4 } })
    .png()
    .toBuffer();
  const { contact, ambient } = BRAND_SPEC.shadow;
  const ground = paper(board, cardboard, texStrength('deco'), size, size);
  return (
    sharp(ground, { raw: { width: size, height: size, channels: 3 } })
      .composite([
        {
          input: await shadowLayer(alpha, size, size, ambient.blur * px, ambient.alpha, shade),
          left: Math.round(LIGHT_DAY.dx * ambient.distance * px),
          top: Math.round(LIGHT_DAY.dy * ambient.distance * px),
        },
        {
          input: await shadowLayer(alpha, size, size, contact.blur * px, contact.alpha, shade),
          left: 0,
          top: Math.round(contact.dy * px),
        },
        { input: piece, left: 0, top: 0 },
      ])
      // a phone paints what is transparent black
      .removeAlpha()
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toBuffer()
  );
}

/** Draws the three files into `outDir`, the root of the site. */
export async function writeIcons(outDir: string): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  const { colors } = parseDesignMd(readFileSync(DESIGN_MD, 'utf8'));
  const [board, ink] = [colors['paper-wine']!, colors['paper-cream']!];
  const svg = iconSvg(board, ink);
  writeFileSync(join(outDir, 'favicon.svg'), svg);
  const images = await Promise.all(
    ICON_SPEC.icoSizes.map(async (size) => ({
      size,
      png: await at(svg, size).png({ compressionLevel: 9 }).toBuffer(),
    })),
  );
  writeFileSync(join(outDir, 'favicon.ico'), icoFile(images));
  const shade = colors.shadow!.match(/\d+/g)!.map(Number);
  writeFileSync(join(outDir, 'apple-touch-icon.png'), await touchIcon(board, ink, shade));
}

if (isMain(import.meta.url)) {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('usage: generate-icon <outDir>');
    process.exit(1);
  }
  await writeIcons(outDir);
}
