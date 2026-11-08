/**
 * Turns a CC0 photographic texture into the same kind of tile generate-textures.ts produces:
 * 512×512 single-channel PNG, light enough to multiply over a paper colour, contrast stretched to
 * a chosen standard deviation so it reads as material and not as a tint. Sources live in
 * tools/sources/ with their provenance in public/textures/SOURCES.md.
 *
 * Usage: tsx tools/import-texture.ts public/textures
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { encodeTexture } from './generate-textures';

export interface TextureSource {
  /** path relative to tools/ */
  file: string;
  /** target mean luminance of the tile (0–255) */
  mean: number;
  /** target standard deviation: how visible the material is under multiply */
  sd: number;
  size?: number;
  license: string;
  url: string;
}

export const TEXTURE_SOURCES: Record<'cardboard', TextureSource> = {
  cardboard: {
    file: 'sources/cardboard002-ambientcg-1k.jpg',
    mean: 0xd8,
    sd: 11,
    license: 'CC0 1.0',
    url: 'https://ambientcg.com/view?id=Cardboard002',
  },
};

const clamp8 = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

export async function importTexture(src: Buffer, spec: TextureSource): Promise<Buffer> {
  const size = spec.size ?? 512;
  const { data } = await sharp(src)
    .toColourspace('b-w')
    .resize(size, size, { fit: 'fill', kernel: 'lanczos3' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let sum = 0;
  for (const v of data) sum += v;
  const mean = sum / data.length;
  let sq = 0;
  for (const v of data) sq += (v - mean) ** 2;
  const sd = Math.sqrt(sq / data.length) || 1;

  const out = Buffer.alloc(size * size);
  for (let i = 0; i < out.length; i++) {
    out[i] = clamp8(spec.mean + ((data[i] - mean) * spec.sd) / sd);
  }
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
    const base = join(outDir, `${name}-${spec.size ?? 512}`);
    writeFileSync(`${base}.png`, png);
    writeFileSync(`${base}.avif`, await encodeTexture(png, 'avif'));
    writeFileSync(`${base}.webp`, await encodeTexture(png, 'webp'));
    console.log(`wrote ${base}.{png,avif,webp} from ${spec.file} (${spec.license})`);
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
