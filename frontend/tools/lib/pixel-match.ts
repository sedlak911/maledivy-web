import sharp from 'sharp';

/**
 * Decoded pixels of two images against each other. Tiles are compared as pixels, never as
 * bytes: the bytes of a PNG or JPEG depend on the libvips build inside sharp, the pixels of a
 * tile that did not change do not (beyond a rounding level).
 */
export async function pixelDrift(a: Buffer, b: Buffer): Promise<{ mean: number; far: number }> {
  const [x, y] = await Promise.all(
    [a, b].map((png) => sharp(png).toColourspace('b-w').raw().toBuffer()),
  );
  if (x.length !== y.length) return { mean: Infinity, far: 1 };
  let sum = 0;
  let far = 0;
  for (let i = 0; i < x.length; i++) {
    const d = Math.abs(x[i] - y[i]);
    sum += d;
    if (d > 2) far++;
  }
  return { mean: sum / x.length, far: far / x.length };
}

/** a changed tile drifts by whole levels over the tile; a decoder or rounding change by ~0 */
export const SAME_TILE = { mean: 0.1, far: 0.001 } as const;
