import type { CloudName } from '../../tools/generate-clouds';
import { mulberry32 } from '../../tools/lib/noise';
import { compactSvg } from '../../tools/lib/svg-path';

/**
 * What lies in the hero, decided at build from the year: positions and phases are seeded, so the
 * same year always shows the same island and nothing is random at run time (DESIGN.md § Motion).
 */
export interface HeroCloud {
  /** near clouds are big, fast and high, far ones small, slow and low; both pass behind the logo */
  near: boolean;
  topPct: number;
  scale: number;
  /** one crossing of the sky, the same for every cloud of its kind */
  loopS: number;
  /** below zero: how far into its crossing it starts; above: how long it waits off the left edge */
  delayS: number;
  flip: boolean;
  phone: boolean;
  /** its cut (review P11: one shape for the whole sky did not please) */
  shape: CloudName;
  /** a storm hangs a bolt under it (review P12: the bolts come out of the clouds) */
  bolt: boolean;
  /** which bolt flashes when: 0 first, 1 half a storm later (the owner, 2026-11-10); 0 without one */
  boltTurn: number;
  seed: number;
  /** its place in the scene: the weather lets out so many clouds, from the first on */
  index: number;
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
/**
 * The clouds a phone shows come first, in three shapes. The near ones are flat, so that one over
 * the title only grazes it; the far ones are cut in all four. A storm hangs its bolts under a near
 * and a far one a phone shows too, which at the first look lie well apart.
 */
const CLOUDS: { near: boolean; phone: boolean; shape: CloudName; bolt?: true }[] = [
  { near: true, phone: true, shape: 'cloud', bolt: true },
  { near: false, phone: true, shape: 'cloud-puff' },
  { near: false, phone: true, shape: 'cloud-tall', bolt: true },
  { near: true, phone: false, shape: 'cloud-long' },
  { near: false, phone: false, shape: 'cloud-long' },
  { near: true, phone: false, shape: 'cloud' },
  { near: false, phone: false, shape: 'cloud' },
  { near: false, phone: false, shape: 'cloud-puff' },
];
/**
 * A bigger cloud lies higher, so that any of them only grazes the title. The clouds of a kind share
 * one crossing, so none ever closes up on another (the owner, 2026-11-10: they came out right next
 * to each other); a bigger one is still the faster, as it covers a longer way in the same time.
 */
const NEAR = { scale: [0.72, 1], loopS: 68, topPct: [-3, -9] } as const;
const FAR = { scale: [0.72, 1], loopS: 140, topPct: [24, 38] } as const;
/**
 * Where in its crossing each starts, as a share of it: a third apart near, a fifth far, in an order
 * that spreads any first few too, as the weather lets out the first ones. At the first look the
 * title is clear: the near cloud whose place lies over it waits off the left edge for its turn.
 */
const NEAR_PHASE = [
  { at: 0.17, waits: false },
  { at: 0.84, waits: false },
  { at: 0.5, waits: true },
];
const FAR_PHASE = [0.1, 0.7, 0.3, 0.9, 0.5];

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
  const seen = { near: 0, far: 0 };
  let bolts = 0;
  const clouds = CLOUDS.map(({ near, phone, shape, bolt = false }, index) => {
    const band = near ? NEAR : FAR;
    const kind = near ? 'near' : 'far';
    const scale = between(rand, band.scale[0], band.scale[1]);
    const size = (scale - band.scale[0]) / (band.scale[1] - band.scale[0]);
    const loopS = band.loopS;
    const place = seen[kind]++;
    // a far one a little off its fifth, so the row does not look ruled
    const start = near
      ? NEAR_PHASE[place]!
      : { at: FAR_PHASE[place]! + (rand() - 0.5) * 0.04, waits: false };
    // in the loop already, or waiting off the left edge until its place comes round to it
    const delayS = start.waits ? (1 - start.at) * loopS : -start.at * loopS;
    return {
      index,
      near,
      phone,
      shape,
      bolt,
      boltTurn: bolt ? bolts++ : 0,
      topPct: near
        ? band.topPct[0] + size * (band.topPct[1] - band.topPct[0])
        : between(rand, band.topPct[0], band.topPct[1]),
      scale,
      loopS,
      delayS: Math.round(delayS * 10) / 10,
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
  return compactSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><path d="${stars.join('')}"/></svg>`,
  );
}

/** one side of a square tile of falling paper, in px and in viewBox units */
export const TILE = 480;
/** a few leaves on a small tile would fall in a visible grid: this one is wider than a window */
export const FALL_TILE = { width: 1536, height: 960 } as const;

/** what falls: rain and snow with the weather, leaves and blossom with the season */
export const FALLING = ['rain', 'snow', 'fall', 'petals'] as const;
type Pieces = (typeof FALLING)[number];

const path = (points: [number, number][]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/** a closed ring of corners around (x, y), its radius wavering as a hand with scissors would */
function ring(rand: () => number, x: number, y: number, radius: number, corners: number) {
  const start = rand() * Math.PI;
  return Array.from({ length: corners }, (_, i): [number, number] => {
    const angle = start + (i / corners) * Math.PI * 2;
    const r = radius * between(rand, 0.75, 1);
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r];
  });
}

function pieces(kind: Pieces, rand: () => number): string[] {
  if (kind === 'rain') {
    return Array.from({ length: 34 }, () => {
      const long = between(rand, 18, 34);
      const wide = between(rand, 2, 3.4);
      const x = between(rand, 10, TILE - 20);
      const y = between(rand, 2, TILE - long - 2);
      const lean = long * -0.14;
      return path([
        [x, y],
        [x + wide, y],
        [x + wide + lean, y + long],
        [x + lean, y + long],
      ]);
    });
  }
  if (kind === 'snow') {
    return Array.from({ length: 30 }, () => {
      const radius = between(rand, 4, 9);
      const x = between(rand, 10, TILE - 10);
      const y = between(rand, 10, TILE - 10);
      // six points cut with scissors, the notches between them wavering
      return path(
        ring(rand, x, y, radius, 12).map(([px, py], i): [number, number] =>
          i % 2 === 0 ? [px, py] : [x + (px - x) * 0.42, y + (py - y) * 0.42],
        ),
      );
    });
  }
  if (kind === 'petals') {
    // review P16: blossom in spring, small, wide at the top with a notch, narrow where it grew on
    return Array.from({ length: 44 }, () => {
      const long = between(rand, 5, 10);
      const x = between(rand, 16, FALL_TILE.width - 16);
      const y = between(rand, 16, FALL_TILE.height - 16);
      const turn = rand() * Math.PI * 2;
      const at = (along: number, across: number): [number, number] => [
        x + Math.cos(turn) * along - Math.sin(turn) * across,
        y + Math.sin(turn) * along + Math.cos(turn) * across,
      ];
      return path([
        at(-long, 0),
        at(-long * 0.3, long * 0.45),
        at(long * 0.5, long * 0.5),
        at(long, long * 0.2),
        at(long * 0.72, 0),
        at(long, -long * 0.2),
        at(long * 0.5, -long * 0.5),
        at(-long * 0.3, -long * 0.45),
      ]);
    });
  }
  return Array.from({ length: 36 }, () => {
    const long = between(rand, 9, 20);
    const x = between(rand, 24, FALL_TILE.width - 24);
    const y = between(rand, 24, FALL_TILE.height - 24);
    const turn = rand() * Math.PI * 2;
    const at = (along: number, across: number): [number, number] => [
      x + Math.cos(turn) * along - Math.sin(turn) * across,
      y + Math.sin(turn) * along + Math.cos(turn) * across,
    ];
    return path([
      at(-long, 0),
      at(-long * 0.3, long * 0.42),
      at(long * 0.4, long * 0.34),
      at(long, 0),
      at(long * 0.35, -long * 0.3),
      at(-long * 0.35, -long * 0.38),
    ]);
  });
}

/**
 * The two layers of what falls lie in files of their own (public/edges/, tools/generate-edges.ts;
 * ADR 0051): the browser asks for one only when it shows, and a page on a clear day carries none.
 * Until a file comes its mask hides the whole layer, so nothing flashes.
 */
export const FALLING_SEED = { near: 2027, far: 2028 } as const;
export const fallingFile = (kind: Pieces, depth: keyof typeof FALLING_SEED) =>
  `falling-${kind}-${depth}`;
export const fallingUrl = (kind: Pieces, depth: keyof typeof FALLING_SEED) =>
  `/edges/${fallingFile(kind, depth)}.svg`;

/** the mask of one layer of what falls; nothing crosses the edge, so the tile closes on itself */
export function weatherTile(kind: Pieces, seed: number): string {
  const rand = mulberry32(seed * 31 + kind.length);
  const wide = kind === 'fall' || kind === 'petals';
  const [width, height] = wide ? [FALL_TILE.width, FALL_TILE.height] : [TILE, TILE];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path d="${pieces(kind, rand).join('')}"/></svg>`;
}
