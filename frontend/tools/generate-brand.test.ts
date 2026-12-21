import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BRAND_FILES, BRAND_SIZES } from '../src/lib/brand-kit';
import { BRAND_SPEC, brandKitData, inkBox, writeBrandKit } from './generate-brand';
import { metadataKinds } from './site-check';
import { parseDesignMd } from './tokens-from-design';

const tokens = parseDesignMd(readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8'));
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const committed = (file: string) => new URL(`../public/brand/${file}`, import.meta.url);
const flatSvg = readFileSync(committed('logo-flat.svg'), 'utf8');

const PNGS = BRAND_FILES.filter(({ file }) => file.endsWith('.png')).map(({ file }) => file);
const SVGS = BRAND_FILES.filter(({ file }) => file.endsWith('.svg')).map(({ file }) => file);

let dir: string;
const drawn = (file: string) => join(dir, file);
const pixels = (path: string | URL) =>
  sharp(path instanceof URL ? path.pathname : path)
    .raw()
    .toBuffer({ resolveWithObject: true });

/** the mean colour of a w × h patch at (x, y) */
async function patchMean(path: string, x: number, y: number, w: number, h: number) {
  const { data, info } = await pixels(path);
  const sum = [0, 0, 0];
  for (let row = y; row < y + h; row++) {
    for (let col = x; col < x + w; col++) {
      for (let ch = 0; ch < 3; ch++) sum[ch] += data[(row * info.width + col) * info.channels + ch];
    }
  }
  return sum.map((v) => v / (w * h));
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'brand-'));
  await writeBrandKit(dir);
}, 60_000);

afterAll(() => rmSync(dir, { recursive: true }));

describe('the kit for the media (plan 6A, decision 4)', () => {
  it('writes the files the page offers, and nothing else', () => {
    expect(readdirSync(dir).sort()).toEqual([...PNGS, ...SVGS].sort());
  });

  it('the SVG to download is cropped to the ink like the PNG', async () => {
    const [download] = SVGS;
    const viewBox = readFileSync(drawn(download!), 'utf8')
      .match(/viewBox="([^"]+)"/)![1]!
      .split(' ')
      .map(Number);
    const png = await sharp(drawn('logo-1024.png')).metadata();
    expect(viewBox[2]! / viewBox[3]!).toBeCloseTo(png.width! / png.height!, 1);
    expect(Math.abs(viewBox[2]! / viewBox[3]! / (png.width! / png.height!) - 1)).toBeLessThan(0.01);
    // the same ink: the path of the hero's mask, drawn in the same colour
    const path = (svg: string) => svg.match(/<path[^>]*>/)![0];
    expect(path(readFileSync(drawn(download!), 'utf8'))).toBe(path(flatSvg));
    // and not the 4000 × 800 sheet with 18 % of nothing at the sides
    expect(viewBox[2]! / viewBox[3]!).toBeLessThan(4000 / 800);
  });

  it("logo-flat.svg, the hero's mask, is unchanged", () => {
    const hash = createHash('sha256').update(flatSvg).digest('hex');
    expect(hash).toBe('d725b1549548d85473876e769ce399390ca76fef023004ab3113df874d0f25a8');
  });

  it('each image has its exact size', async () => {
    const size = async (file: string) => {
      const { width, height } = await sharp(drawn(file)).metadata();
      return [width, height];
    };
    expect(await size('profil-1080.png')).toEqual([1080, 1080]);
    expect(await size('uvod-facebook-1640x624.png')).toEqual([1640, 624]);
    // the logo is as wide as its name says; its height follows the ink and the margin around it
    const box = inkBox(flatSvg);
    const width = BRAND_SIZES.logo.width;
    const margin = Math.round(width * BRAND_SPEC.logoMargin);
    const ink = ((width - 2 * margin) * box.height) / box.width;
    expect(await size('logo-1024.png')).toEqual([width, Math.round(ink + 2 * margin)]);
  });

  it('the logo lies on a transparent background, the ink clear of every edge', async () => {
    const { data, info } = await pixels(drawn('logo-1024.png'));
    expect(info.channels).toBe(4);
    const alpha = (x: number, y: number) => data[(y * info.width + x) * 4 + 3];
    let ink = 0;
    const margin = Math.floor(info.width * 0.02);
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        const edge =
          x < margin || y < margin || x >= info.width - margin || y >= info.height - margin;
        if (edge) expect(alpha(x, y), `${x},${y}`).toBe(0);
        else if (alpha(x, y) === 255) ink++;
      }
    }
    expect(ink / (info.width * info.height)).toBeGreaterThan(0.2);
    // the ink is the logo's own, the colour of logo-flat.svg
    const solid = [...Array(info.width * info.height).keys()].find((i) => data[i * 4 + 3] === 255)!;
    expect([...data.subarray(solid * 4, solid * 4 + 3)]).toEqual(rgb(tokens.colors.ink));
  });

  it('no image keeps EXIF or XMP', async () => {
    for (const file of PNGS)
      expect(metadataKinds(await sharp(drawn(file)).metadata()), file).toEqual([]);
  });

  it('the paper and the cardboard keep the colour of their token on average', async () => {
    const near = (mean: number[], hex: string) =>
      mean.forEach((v, ch) => expect(Math.abs(v - rgb(hex)[ch])).toBeLessThan(2.5));
    // a corner of each: the logo and the label lie in the middle
    near(await patchMean(drawn('profil-1080.png'), 0, 0, 256, 256), tokens.colors['paper-cream']);
    near(
      await patchMean(drawn('uvod-facebook-1640x624.png'), 0, 0, 256, 128),
      tokens.colors['paper-wine'],
    );
  });

  it('on the cover the ink lies on a white label, never on the board (DESIGN.md § Logo)', async () => {
    const { data, info } = await pixels(drawn('uvod-facebook-1640x624.png'));
    const at = (x: number, y: number) => [
      ...data.subarray(
        (y * info.width + x) * info.channels,
        (y * info.width + x) * info.channels + 3,
      ),
    ];
    const rim = rgb(tokens.colors['paper-rim']);
    // just inside the label's left edge, halfway down: the label's paper, not the board
    const row = Math.round(info.height / 2);
    let x = 0;
    while (Math.abs(at(x, row)[0] - rim[0]) > 12 && x < info.width / 2) x++;
    expect(x, 'the label begins left of the middle').toBeLessThan(info.width / 2);
    expect(x, 'with the board around it').toBeGreaterThan(info.width / 8);
  });

  it('the data of the kit page is what the committed files and DESIGN.md give', async () => {
    const committedData = JSON.parse(
      readFileSync(new URL('../src/lib/brand-kit.generated.json', import.meta.url), 'utf8'),
    );
    expect(committedData, 'make brand').toEqual(
      brandKitData(new URL('../public/brand', import.meta.url).pathname),
    );
  });

  it('a second run draws the same pixels, and the committed kit is what it draws now', async () => {
    const again = mkdtempSync(join(tmpdir(), 'brand-'));
    await writeBrandKit(again);
    for (const file of SVGS) {
      expect(readFileSync(join(again, file), 'utf8'), file).toBe(readFileSync(drawn(file), 'utf8'));
      expect(readFileSync(committed(file), 'utf8'), `${file}: make brand`).toBe(
        readFileSync(drawn(file), 'utf8'),
      );
    }
    for (const file of PNGS) {
      const fresh = (await pixels(join(again, file))).data;
      expect(Buffer.compare(fresh, (await pixels(drawn(file))).data), file).toBe(0);
      expect(
        Buffer.compare(fresh, (await pixels(committed(file))).data),
        `${file}: make brand`,
      ).toBe(0);
    }
    rmSync(again, { recursive: true });
  }, 60_000);
});
