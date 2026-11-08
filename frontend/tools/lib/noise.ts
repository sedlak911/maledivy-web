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
