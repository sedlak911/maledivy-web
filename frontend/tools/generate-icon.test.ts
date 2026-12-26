import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ICON_SPEC, iconSvg, writeIcons } from './generate-icon';
import { contrastRatio } from './lib/contrast';
import { parseDesignMd } from './tokens-from-design';

const { colors } = parseDesignMd(readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8'));
const [board, ink] = [colors['paper-wine']!, colors['paper-cream']!];
const committed = (file: string) => readFileSync(new URL(`../public/${file}`, import.meta.url));
const FILES = ['apple-touch-icon.png', 'favicon.ico', 'favicon.svg'];

let dir: string;
beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'icon-'));
  await writeIcons(dir);
});
afterAll(() => rmSync(dir, { recursive: true }));

/** the images of an .ico: what each entry says of itself and the PNG it points to */
function entries(ico: Buffer) {
  expect(ico.readUInt16LE(0)).toBe(0);
  expect(ico.readUInt16LE(2), 'an icon, not a cursor').toBe(1);
  return Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const entry = 6 + 16 * i;
    const [length, offset] = [ico.readUInt32LE(entry + 8), ico.readUInt32LE(entry + 12)];
    return { size: ico.readUInt8(entry), png: ico.subarray(offset, offset + length) };
  });
}

/** the share of the picture nearer to the paper than to the board */
async function inkShare(image: Buffer): Promise<number> {
  const { data, info } = await sharp(image)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const middle = (rgb(board)[1]! + rgb(ink)[1]!) / 2;
  let inked = 0;
  for (let i = 1; i < data.length; i += info.channels) if (data[i]! > middle) inked++;
  return inked / (info.width * info.height);
}

describe('the icon of the site', () => {
  it('writes the files the head of every page links, and nothing else', () => {
    expect(readdirSync(dir).sort()).toEqual(FILES);
    const layout = readFileSync(new URL('../src/layouts/Layout.astro', import.meta.url), 'utf8');
    for (const file of FILES) expect(layout, file).toContain(`href="/${file}"`);
  });

  it('the committed vector is what the generator gives, in the colours of DESIGN.md', () => {
    // until 2026-12-26 this was the starter's own logo, Astro's, and nobody noticed
    expect(committed('favicon.svg').toString()).toBe(iconSvg(board, ink));
    expect(contrastRatio(board, ink)).toBeGreaterThan(7);
  });

  it.each(['generated', 'committed'])(
    'the %s .ico has every size a browser asks for',
    async (which) => {
      const ico =
        which === 'generated' ? readFileSync(join(dir, 'favicon.ico')) : committed('favicon.ico');
      const images = entries(ico);
      expect(images.map(({ size }) => size)).toEqual([...ICON_SPEC.icoSizes]);
      for (const { size, png } of images) {
        const { width, height, format } = await sharp(png).metadata();
        expect([format, width, height]).toEqual(['png', size, size]);
        // the palm is there and leaves the board its room
        expect(await inkShare(png), `${size} px`).toBeGreaterThan(0.15);
        expect(await inkShare(png), `${size} px`).toBeLessThan(0.4);
      }
    },
  );

  it.each(['generated', 'committed'])(
    'the %s icon of a home screen is whole and opaque',
    async (which) => {
      const file = 'apple-touch-icon.png';
      const png = which === 'generated' ? readFileSync(join(dir, file)) : committed(file);
      const { width, height, hasAlpha } = await sharp(png).metadata();
      expect([width, height]).toEqual([ICON_SPEC.touchSize, ICON_SPEC.touchSize]);
      expect(hasAlpha, 'a phone paints what is transparent black').toBe(false);
      expect(await inkShare(png)).toBeGreaterThan(0.12);
    },
  );

  it('is the same every time', async () => {
    const again = mkdtempSync(join(tmpdir(), 'icon-'));
    await writeIcons(again);
    for (const file of FILES) {
      expect(readFileSync(join(again, file)).equals(readFileSync(join(dir, file))), file).toBe(
        true,
      );
    }
    rmSync(again, { recursive: true });
  });
});
