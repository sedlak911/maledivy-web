import { mulberry32 } from '../../tools/lib/noise';

/**
 * What lies in the hero, decided at build from the year: positions and phases are seeded, so the
 * same year always shows the same island and nothing is random at run time (DESIGN.md § Motion).
 */
export interface HeroCloud {
  near: boolean;
  topPct: number;
  scale: number;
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

const LOOP_NEAR_S = 70;
const LOOP_FAR_S = 120;
const LOOP_LEAF_S = 3.5;
const LEAF_ANGLES = [20, -5, -35];
/** the clouds a phone shows come first */
const CLOUDS = [
  { near: true, phone: true },
  { near: false, phone: true },
  { near: true, phone: true },
  { near: false, phone: true },
  { near: true, phone: false },
  { near: false, phone: false },
  { near: false, phone: false },
];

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
  return {
    clouds: CLOUDS.map(({ near, phone }) => ({
      near,
      phone,
      topPct: near ? between(rand, -5, 5) : between(rand, 20, 40),
      scale: between(rand, near ? 0.7 : 0.75, 1),
      delayS: -rand() * (near ? LOOP_NEAR_S : LOOP_FAR_S),
      flip: rand() > 0.5,
      seed: Math.floor(rand() * 2 ** 31),
    })),
    palms: { left: palm(rand), right: palm(rand) },
  };
}
