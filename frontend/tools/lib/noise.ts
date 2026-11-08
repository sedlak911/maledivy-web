/** Seeded PRNG (mulberry32): returns a function yielding floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal sample (Box–Muller) from a uniform PRNG. */
export function gaussian(rand: () => number): number {
  let u = 0;
  while (u === 0) u = rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/**
 * 1-D value noise in [-1, 1]: random lattice values at integers, smoothstep-interpolated.
 * With `period` the lattice wraps, so n(t) === n(t + period) exactly — handy for closed paths
 * and repeat-x strips.
 */
export function valueNoise1d(seed: number, period?: number): (t: number) => number {
  const rand = mulberry32(seed);
  const cache = new Map<number, number>();
  const lattice = (i: number): number => {
    const key = period ? ((i % period) + period) % period : i;
    let v = cache.get(key);
    if (v === undefined) {
      // derive lattice values from the seed and index so lookups are order-independent
      v = mulberry32((seed * 1_000_003 + key * 7919) >>> 0)() * 2 - 1;
      cache.set(key, v);
    }
    return v;
  };
  void rand;
  return (t: number) => {
    const i = Math.floor(t);
    const f = t - i;
    return lattice(i) + (lattice(i + 1) - lattice(i)) * smoothstep(f);
  };
}

export const smoothstep01 = (t: number): number => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

/**
 * 1-D fractional Brownian motion that repeats exactly every `width` px: each octave is a
 * periodic value noise with an integer number of lattice cells across the width. Amplitudes
 * are taken as given (callers normalise the result to a peak-to-peak they want).
 */
export function fbm1d(
  seed: number,
  width: number,
  octaves: ReadonlyArray<{ period: number; amp: number }>,
): (x: number) => number {
  const layers = octaves.map((o, k) => {
    const count = Math.max(1, Math.round(width / o.period));
    return { fn: valueNoise1d(seed + 1000 * (k + 1), count), count, amp: o.amp };
  });
  return (x) => layers.reduce((acc, l) => acc + l.amp * l.fn((x / width) * l.count), 0);
}

/**
 * 2-D value noise in [-1, 1] on a lattice of cellsX × cellsY cells that wraps in both axes, so
 * a tile sampled over [0, cellsX) × [0, cellsY) is seamless. Bilinear with smoothstep.
 */
export function valueNoise2d(
  seed: number,
  cellsX: number,
  cellsY: number,
): (u: number, v: number) => number {
  const lattice = (i: number, j: number): number => {
    const x = ((i % cellsX) + cellsX) % cellsX;
    const y = ((j % cellsY) + cellsY) % cellsY;
    return mulberry32((seed * 1_000_003 + x * 7919 + y * 104_729) >>> 0)() * 2 - 1;
  };
  return (u, v) => {
    const i = Math.floor(u);
    const j = Math.floor(v);
    const fu = smoothstep01(u - i);
    const fv = smoothstep01(v - j);
    const a = lattice(i, j) + (lattice(i + 1, j) - lattice(i, j)) * fu;
    const b = lattice(i, j + 1) + (lattice(i + 1, j + 1) - lattice(i, j + 1)) * fu;
    return a + (b - a) * fv;
  };
}

/** separable box blur with wrapping, applied `passes` times (3 passes ≈ gaussian) */
export function boxBlurWrap(
  src: Float32Array,
  size: number,
  radius: number,
  passes = 3,
): Float32Array {
  let data = src;
  const w = 2 * radius + 1;
  for (let p = 0; p < passes; p++) {
    const tmp = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) acc += data[y * size + ((k + size) % size)];
      for (let x = 0; x < size; x++) {
        tmp[y * size + x] = acc / w;
        acc +=
          data[y * size + ((x + radius + 1) % size)] -
          data[y * size + ((x - radius + size) % size)];
      }
    }
    const out = new Float32Array(size * size);
    for (let x = 0; x < size; x++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) acc += tmp[((k + size) % size) * size + x];
      for (let y = 0; y < size; y++) {
        out[y * size + x] = acc / w;
        acc +=
          tmp[((y + radius + 1) % size) * size + x] - tmp[((y - radius + size) % size) * size + x];
      }
    }
    data = out;
  }
  return data;
}
