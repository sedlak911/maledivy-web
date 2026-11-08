/**
 * Turns a CC0 photographic texture into the same kind of tile generate-textures.ts produces:
 * single-channel PNG centred on mid grey for `soft-light`, high-passed so lighting and large
 * stains from the photo do not repeat every tile, contrast stretched to a chosen standard
 * deviation so it reads as material and not as a tint. Sources live in tools/sources/ with their
 * provenance in public/textures/SOURCES.md.
 *
 * Usage: tsx tools/import-texture.ts public/textures
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { boxBlurWrap } from './lib/noise';
import { encodeTexture, TEXTURE_CENTRE, type TextureOutput } from './generate-textures';

export interface TextureSource {
  /** path relative to tools/ */
  file: string;
  /** target standard deviation: how visible the material is under soft-light */
  sd: number;
  /** high-pass radius in px: anything slower than this is lighting or a stain, not texture */
  highPass: number;
  size: number;
  output: TextureOutput;
  license: string;
  url: string;
}

export const TEXTURE_SOURCES: Record<'cardboard' | 'formation', TextureSource> = {
  cardboard: {
    file: 'sources/cardboard002-ambientcg-1k.jpg',
    sd: 7,
    highPass: 48,
    size: 1024,
    output: { format: 'avif', quality: 60 },
    license: 'CC0 1.0',
    url: 'https://ambientcg.com/view?id=Cardboard002',
  },
  /* the table's slow paper formation (spec § 4.1): the Color map of the same paper whose
     Displacement drives the relief tiles; shown at 701 px so its period is coprime with the
     512 px relief and the repeat disappears */
  formation: {
    file: 'sources/paper001-ambientcg-1k.jpg',
    sd: 6,
    highPass: 48,
    size: 1024,
    output: { format: 'avif', quality: 50 }, // photographic like cardboard: AVIF keeps SD 1.00 at 58 kB, WebP q50 lost 22 %
    license: 'CC0 1.0',
    url: 'https://ambientcg.com/view?id=Paper001',
  },
};

const clamp8 = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

export async function importTexture(src: Buffer, spec: TextureSource): Promise<Buffer> {
  const size = spec.size;
  const { data } = await sharp(src)
    .toColourspace('b-w')
    .resize(size, size, { fit: 'fill', kernel: 'lanczos3' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px = Float32Array.from(data);
  const low = boxBlurWrap(px, size, spec.highPass);
  const high = new Float32Array(size * size);
  let sq = 0;
  for (let i = 0; i < high.length; i++) {
    high[i] = px[i] - low[i];
    sq += high[i] ** 2;
  }
  const sd = Math.sqrt(sq / high.length) || 1;

  const out = Buffer.alloc(size * size);
  for (let i = 0; i < out.length; i++) out[i] = clamp8(TEXTURE_CENTRE + (high[i] * spec.sd) / sd);
  return sharp(out, { raw: { width: size, height: size, channels: 1 } })
    .toColourspace('b-w')
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function writeAll(outDir: string): Promise<void> {
  mkdirSync(outDir, { recursive: true });
  for (const [name, spec] of Object.entries(TEXTURE_SOURCES)) {
    const src = readFileSync(new URL(spec.file, import.meta.url));
    const png = await importTexture(src, spec);
    const base = join(outDir, `${name}-${spec.size}`);
    writeFileSync(`${base}.png`, png);
    writeFileSync(`${base}.${spec.output.format}`, await encodeTexture(png, spec.output));
    console.log(`wrote ${base}.{png,${spec.output.format}} from ${spec.file} (${spec.license})`);
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error('usage: import-texture <outDir>');
    process.exit(2);
  }
  writeAll(outDir).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
