import { mulberry32 } from '../../tools/lib/noise';

/**
 * What lies in the hero, decided at build from the year: positions and phases are seeded, so the
 * same year always shows the same island and nothing is random at run time (DESIGN.md § Motion).
 */
export interface HeroCloud {
  /** near clouds are big and fast and lie over the logo; far ones are small and slow behind it */
  near: boolean;
  topPct: number;
  scale: number;
  /** one crossing of the sky: the bigger the cloud the sooner */
  loopS: number;
  delayS: number;
  flip: boolean;
  phone: boolean;
  seed: number;
}

export interface HeroLeaf {
  /** above the horizontal is negative, whichever side the leaf points to */
  angleDeg: number;
  /** the asset points right; a flipped leaf points left */
  flip: boolean;
  delayS: number;
  color: 'palm' | 'palm-dark';
  phone: boolean;
  seed: number;
}

export interface HeroScene {
  clouds: HeroCloud[];
  palms: { left: HeroLeaf[]; right: HeroLeaf[] };
}

const LOOP_LEAF_S = 3.5;
const LEAF_ANGLES = [20, -5, -35];
/** the clouds a phone shows come first */
const CLOUDS = [
  { near: true, phone: true },
  { near: false, phone: true },
  { near: false, phone: true },
  { near: true, phone: false },
  { near: false, phone: false },
  { near: true, phone: false },
  { near: false, phone: false },
  { near: false, phone: false },
];
const NEAR = { scale: [0.72, 1], loopS: [80, 55], topPct: [-5, 5] } as const;
const FAR = { scale: [0.72, 1], loopS: [170, 110], topPct: [24, 38] } as const;

const between = (rand: () => number, low: number, high: number) => low + rand() * (high - low);

function palm(rand: () => number): HeroLeaf[] {
  const slot = LOOP_LEAF_S / 6;
  return [false, true].flatMap((flip, side) =>
    LEAF_ANGLES.map((angle, i) => ({
      angleDeg: angle + between(rand, -3, 3),
      flip,
      // one slot of the loop per leaf, so no two ever sway together
      delayS: -(side * 3 + i + rand()) * slot,
      color: (side + i) % 2 === 0 ? ('palm' as const) : ('palm-dark' as const),
      // a phone has room for five: the top leaf of the second side goes
      phone: !(flip && i === 2),
      seed: Math.floor(rand() * 2 ** 31),
    })),
  );
}

export function heroScene(seed: number): HeroScene {
  const rand = mulberry32(seed);
  const taken = new Set<number>();
  /** spread over the sky: one band of the loop per cloud of its kind, none on the same speed */
  const seen = { near: 0, far: 0 };
  const clouds = CLOUDS.map(({ near, phone }) => {
    const band = near ? NEAR : FAR;
    const kind = near ? 'near' : 'far';
    const count = CLOUDS.filter((cloud) => cloud.near === near).length;
    const scale = between(rand, band.scale[0], band.scale[1]);
    const size = (scale - band.scale[0]) / (band.scale[1] - band.scale[0]);
    let loopS = Math.round((band.loopS[0] + size * (band.loopS[1] - band.loopS[0])) * 10) / 10;
    while (taken.has(loopS)) loopS += 0.3;
    taken.add(loopS);
    const slot = (seen[kind]++ + rand() * 0.7) / count;
    return {
      near,
      phone,
      topPct: between(rand, band.topPct[0], band.topPct[1]),
      scale,
      loopS,
      delayS: -slot * loopS,
      flip: rand() > 0.5,
      seed: Math.floor(rand() * 2 ** 31),
    };
  });
  return { clouds, palms: { left: palm(rand), right: palm(rand) } };
}

/** A tile of little four-pointed paper stars, cut by hand: the same year, the same sky. */
export function starTile(seed: number): string {
  const rand = mulberry32(seed + 5);
  const stars = Array.from({ length: 26 }, () => {
    const x = between(rand, 6, 634);
    const y = between(rand, 6, 414);
    const long = between(rand, 2.5, 6);
    const short = long * 0.28;
    const at = (dx: number, dy: number) => `${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
    return `M${at(0, -long)}L${at(short, -short)}L${at(long, 0)}L${at(short, short)}L${at(0, long)}L${at(-short, short)}L${at(-long, 0)}L${at(-short, -short)}Z`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><path d="${stars.join('')}"/></svg>`;
}
