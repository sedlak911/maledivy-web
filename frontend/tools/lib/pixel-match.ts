import sharp from 'sharp';

/**
 * Decoded pixels of two images against each other. Tiles are compared as pixels, never as
 * bytes: the bytes of a PNG depend on the zlib and libvips inside sharp, its pixels do not.
 */
function grey(png: Buffer): Promise<Buffer> {
  return sharp(png).toColourspace('b-w').raw().toBuffer();
}

/**
 * How many pixels differ at all. For tiles drawn in plain JS and kept as lossless PNG (grain,
 * fibre, plastic): no sharp upgrade can move them, so any moved pixel is a change of the
 * generator (final review of plan 8D).
 */
export async function changedPixels(a: Buffer, b: Buffer): Promise<number> {
  const [x, y] = await Promise.all([grey(a), grey(b)]);
  if (x.length !== y.length) return Infinity;
  let changed = 0;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) changed++;
  return changed;
}

/**
 * The mean drift and the share of pixels more than one level off. For a tile that passes through
 * a lossy decoder inside sharp (cardboard, from a JPEG): a new decoder rounds a level here and
 * there, a changed tile moves whole levels.
 */
export async function pixelDrift(a: Buffer, b: Buffer): Promise<{ mean: number; far: number }> {
  const [x, y] = await Promise.all([grey(a), grey(b)]);
  if (x.length !== y.length) return { mean: Infinity, far: 1 };
  let sum = 0;
  let far = 0;
  for (let i = 0; i < x.length; i++) {
    const d = Math.abs(x[i] - y[i]);
    sum += d;
    if (d > 1) far++;
  }
  return { mean: sum / x.length, far: far / x.length };
}

/** a decoder change rounds by a level at most; 1e-4 of a 1024² tile is about 100 pixels */
export const SAME_TILE = { mean: 0.1, far: 1e-4 } as const;
