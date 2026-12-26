/**
 * The kit for the media on /ke-stazeni/ (plan 6A, decision 4), drawn from the flat logo that
 * generate-logo.ts derives (public/brand/logo-flat.svg) and the texture tiles the site already has
 * (public/textures): the logo as a PNG on a transparent background, a profile picture (the logo on
 * cream paper) and a Facebook cover (the logo on its white label glued to burgundy cardboard: ink never
 * lies on the board itself, DESIGN.md § Logo). Paper and board are their token's colour with the
 * tile over it in hard-light, as the site's materials are, and keep that colour on average.
 * Deterministic; the output is committed. `npm run brand` runs it after the logo, so the kit shows
 * the logo it was drawn from.
 *
 * Usage: tsx tools/generate-brand.ts public/brand
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp, { type Sharp } from 'sharp';
import { BRAND_FILES, BRAND_PALETTE, BRAND_SIZES } from '../src/lib/brand-kit';
import { roughenPath } from './generate-edges';
import { LIGHT_DAY } from './generate-relief';
import { TEXTURE_SOURCES_DIR } from './generate-textures';
import { parseDesignMd } from './tokens-from-design';
import { isMain } from './lib/is-main.mjs';

export const BRAND_SPEC = {
  /** around the ink of the logo's PNG, a share of its width on every side */
  logoMargin: 0.03,
  /** the ink's share of the profile picture's width: inside the circle a profile is cropped to */
  profilLogo: 0.8,
  /** the ink's share of the cover's width: clear of the corner the profile picture covers */
  uvodLogo: 0.5,
  /** the label around the logo on the cover, a share of the ink's width on every side */
  labelPad: 0.07,
  /** degrees: the label leans like a card (tokens.css --tilt-sm), the nav's board leans the other way */
  labelTilt: -1.25,
  /** image px per CSS px: the images are drawn like a 2× screen, one texel of a tile per pixel */
  pxPerCss: 2,
  /** the label lies on the board at lift 2: the two layers of --lift-2 (tokens.css), in CSS px */
  shadow: {
    contact: { dy: 0.5, blur: 0.5, alpha: 0.28 },
    ambient: { distance: 4, blur: 2, alpha: 0.26 },
  },
  seed: 2027,
} as const;

const LOGO_SVG = fileURLToPath(new URL('../public/brand/logo-flat.svg', import.meta.url));
const DESIGN_MD = fileURLToPath(new URL('../../DESIGN.md', import.meta.url));
const TOKENS_CSS = fileURLToPath(new URL('../src/styles/tokens.css', import.meta.url));

/** what the kit page reads, written beside the code that draws the files (Z50) */
export const KIT_DATA = fileURLToPath(
  new URL('../src/lib/brand-kit.generated.json', import.meta.url),
);

const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** the grain's strength of tokens.css: `text` under words, `deco` on a piece without any */
export function texStrength(kind: 'text' | 'deco'): number {
  const value = readFileSync(TOKENS_CSS, 'utf8').match(
    new RegExp(`--tex-strength-${kind}:\\s*([\\d.]+)`),
  );
  if (!value) throw new Error(`tokens.css has no --tex-strength-${kind}`);
  return Number(value[1]);
}

export interface InkBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The ink's bounding box in the logo's viewBox: its one path is absolute moves and lines. */
export function inkBox(svg: string): InkBox {
  const d = svg.match(/\sd="([^"]+)"/)?.[1];
  if (!d || /[^MLZ\d.\s-]/.test(d)) throw new Error('logo-flat.svg: expected one path of M, L, Z');
  const numbers = d.match(/-?[\d.]+/g)!.map(Number);
  const xs = numbers.filter((_, i) => i % 2 === 0);
  const ys = numbers.filter((_, i) => i % 2 === 1);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/**
 * The logo with its ink `inkWidth` px wide and `margin` px of nothing around it, on a transparent
 * background: the same path, drawn at its size instead of scaled from pixels.
 */
function drawLogo(svg: string, inkWidth: number, margin = 0): Sharp {
  const box = inkBox(svg);
  const scale = inkWidth / box.width;
  const width = inkWidth + 2 * margin;
  const height = Math.round(box.height * scale + 2 * margin);
  const viewBox = [box.x - margin / scale, box.y - margin / scale, width / scale, height / scale];
  const sized = svg.replace(
    /<svg[^>]*>/,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox.join(' ')}">`,
  );
  return sharp(Buffer.from(sized));
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * The logo for download: logo-flat.svg's own path, with the viewBox cut to the ink and the same
 * share of margin the PNG has, so whoever uses both gets the same edges. logo-flat.svg itself is
 * the hero's mask (viewBox 4000 × 800) and stays as it is.
 */
export function downloadSvg(svg: string): string {
  const box = inkBox(svg);
  const { logo } = BRAND_SIZES;
  const margin = Math.round(logo.width * BRAND_SPEC.logoMargin);
  const pad = (box.width * margin) / (logo.width - 2 * margin);
  const viewBox = [box.x - pad, box.y - pad, box.width + 2 * pad, box.height + 2 * pad]
    .map(round1)
    .join(' ');
  if (!/viewBox="[^"]*"/.test(svg)) throw new Error('logo-flat.svg: no viewBox');
  return svg.replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`);
}

/** the sizes of the files in `brandDir` and the hex of the palette: the data of the kit page */
export function brandKitData(brandDir: string): {
  bytes: Record<string, number>;
  colors: Record<string, string>;
} {
  const { colors } = parseDesignMd(readFileSync(DESIGN_MD, 'utf8'));
  return {
    bytes: Object.fromEntries(
      BRAND_FILES.map(({ file }) => [file, statSync(join(brandDir, file)).size]),
    ),
    colors: Object.fromEntries(BRAND_PALETTE.map((c) => [`paper-${c}`, colors[`paper-${c}`]!])),
  };
}

export interface Tile {
  data: Buffer;
  size: number;
}

export async function readTile(name: string): Promise<Tile> {
  const { data, info } = await sharp(join(TEXTURE_SOURCES_DIR, `${name}-1024.png`))
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, size: info.width };
}

/**
 * `hex` paper under the tile in hard-light at `strength`, one texel per pixel, as `channels` raw
 * bytes (an opaque alpha for 4). The tile is grey around 0x80; hard-light on a light colour still
 * darkens it a little, so each channel is shifted back to the token's value on average.
 */
export function paper(
  hex: string,
  tile: Tile,
  strength: number,
  width: number,
  height: number,
  channels: 3 | 4 = 3,
): Buffer {
  const luts = rgb(hex).map((value) => {
    const c = value / 255;
    const lut = new Float32Array(256);
    for (let t = 0; t < 256; t++) {
      const n = t / 255;
      const hard = n < 0.5 ? 2 * c * n : 1 - 2 * (1 - c) * (1 - n);
      lut[t] = value + (hard - c) * 255 * strength;
    }
    let mean = 0;
    for (const t of tile.data) mean += lut[t]!;
    mean /= tile.data.length;
    return lut.map((v) => Math.max(0, Math.min(255, Math.round(v + value - mean))));
  });
  const out = Buffer.alloc(width * height * channels, 255);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const t = tile.data[(y % tile.size) * tile.size + (x % tile.size)]!;
      const i = (y * width + x) * channels;
      for (let ch = 0; ch < 3; ch++) out[i + ch] = luts[ch]![t]!;
    }
  }
  return out;
}

/** one layer of a drop-shadow from a piece's alpha: its colour, blurred by σ, at `alpha` */
export async function shadowLayer(
  alpha: Buffer,
  width: number,
  height: number,
  sigma: number,
  opacity: number,
  colour: number[],
): Promise<Buffer> {
  // sharp hands one channel back as three: keep the first
  const blurred = await sharp(alpha, { raw: { width, height, channels: 1 } })
    .blur(sigma)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    out.set(colour, i * 4);
    out[i * 4 + 3] = Math.round(blurred[i]! * opacity);
  }
  return sharp(out, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
}

/**
 * The cover's label: white paper under the grain for words, cut by scissors around the logo
 * (generate-edges' scissor strokes), leaning, as a PNG with the room its lean needs.
 */
async function label(svg: string, inkWidth: number, rim: string, grain: Tile, strength: number) {
  const S = BRAND_SPEC;
  const { data: logo, info } = await drawLogo(svg, inkWidth)
    .png()
    .toBuffer({ resolveWithObject: true });
  const inkHeight = info.height;
  const pad = Math.round(inkWidth * S.labelPad);
  // around the cut: its strokes wander a pixel or two outside the rectangle
  const room = 8 * S.pxPerCss;
  const [w, h] = [inkWidth + 2 * pad, inkHeight + 2 * pad];
  const [cw, ch] = [w + 2 * room, h + 2 * room];
  const rect = `M${room} ${room} L${room + w} ${room} L${room + w} ${room + h} L${room} ${room + h} Z`;
  const cut = roughenPath(rect, 'cut', S.seed, w / S.pxPerCss, w);
  const coverage = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}"><path fill="#fff" d="${cut}"/></svg>`,
    ),
  )
    .flatten({ background: '#000' })
    .greyscale()
    .raw()
    .toBuffer();
  const sheet = paper(rim, grain, strength, cw, ch, 4);
  for (let i = 0; i < cw * ch; i++) sheet[i * 4 + 3] = coverage[i]!;
  const flat = await sharp(sheet, { raw: { width: cw, height: ch, channels: 4 } })
    .composite([{ input: logo, left: room + pad, top: room + pad }])
    .png()
    .toBuffer();
  return sharp(flat)
    .rotate(S.labelTilt, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer({ resolveWithObject: true });
}

const encode = (image: Sharp) =>
  image.png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();

/** Draws the files of the kit into `outDir`. */
export async function writeBrandKit(outDir: string, logoSvg = LOGO_SVG): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  const S = BRAND_SPEC;
  const svg = readFileSync(logoSvg, 'utf8');
  const { colors } = parseDesignMd(readFileSync(DESIGN_MD, 'utf8'));
  const [grain, cardboard] = await Promise.all([readTile('grain'), readTile('cardboard')]);
  const [text, deco] = [texStrength('text'), texStrength('deco')];

  // the logo to download as a vector: cropped to the ink like the PNG
  writeFileSync(join(outDir, 'logo-download.svg'), downloadSvg(svg));

  // the logo: transparent around the ink, which keeps the colour of logo-flat.svg
  const { width: logoWidth } = BRAND_SIZES.logo;
  const margin = Math.round(logoWidth * S.logoMargin);
  writeFileSync(
    join(outDir, 'logo-1024.png'),
    await encode(drawLogo(svg, logoWidth - 2 * margin, margin)),
  );

  // the profile picture: the logo on cream paper, grained as under words
  const profil = BRAND_SIZES.profil;
  const onProfil = await drawLogo(svg, Math.round(profil.width * S.profilLogo))
    .png()
    .toBuffer({ resolveWithObject: true });
  const profilPaper = paper(colors['paper-cream']!, grain, text, profil.width, profil.height);
  writeFileSync(
    join(outDir, 'profil-1080.png'),
    await encode(
      sharp(profilPaper, { raw: { ...profil, channels: 3 } }).composite([
        {
          input: onProfil.data,
          left: Math.round((profil.width - onProfil.info.width) / 2),
          top: Math.round((profil.height - onProfil.info.height) / 2),
        },
      ]),
    ),
  );

  // the cover: cardboard in the camp's burgundy (ADR 0041), the label on it at lift 2, its shadow thrown by the day's light
  const uvod = BRAND_SIZES.uvod;
  const board = paper(colors['paper-wine']!, cardboard, deco, uvod.width, uvod.height);
  const piece = await label(
    svg,
    Math.round(uvod.width * S.uvodLogo),
    colors['paper-rim']!,
    grain,
    text,
  );
  const { width: pw, height: ph } = piece.info;
  const alpha = await sharp(piece.data).extractChannel(3).raw().toBuffer();
  // DESIGN.md: "rgb(60 38 20)", the one colour of every shadow
  const shade = colors.shadow!.match(/\d+/g)!.map(Number);
  const { contact, ambient } = S.shadow;
  const px = S.pxPerCss;
  const left = Math.round((uvod.width - pw) / 2);
  const top = Math.round((uvod.height - ph) / 2);
  writeFileSync(
    join(outDir, 'uvod-facebook-1640x624.png'),
    await encode(
      sharp(board, { raw: { ...uvod, channels: 3 } }).composite([
        {
          input: await shadowLayer(alpha, pw, ph, ambient.blur * px, ambient.alpha, shade),
          left: left + Math.round(LIGHT_DAY.dx * ambient.distance * px),
          top: top + Math.round(LIGHT_DAY.dy * ambient.distance * px),
        },
        {
          input: await shadowLayer(alpha, pw, ph, contact.blur * px, contact.alpha, shade),
          left,
          top: top + Math.round(contact.dy * px),
        },
        { input: piece.data, left, top },
      ]),
    ),
  );
}

if (isMain(import.meta.url)) {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('usage: generate-brand <outDir>');
    process.exit(2);
  }
  writeBrandKit(outDir)
    .then(() => writeFileSync(KIT_DATA, `${JSON.stringify(brandKitData(outDir), null, 2)}\n`))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
