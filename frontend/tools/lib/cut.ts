/**
 * Scissor-cut outline for a rectangular sheet as a CSS polygon. Corners are pulled in 0.6–2 px;
 * each side is three straight strokes (two breaks at 15–85 %) whose offsets scale with the sheet
 * (`min(P% + Qpx, 2px)`, so a hero sheet is as hand-cut as a button), plus one small nick 0.8–1 px
 * deep on one side. Deterministic per seed. Used at build time by Paper/Cardboard (clip-path)
 * and PaperButton; the same corners give Cardboard its two mitred faces.
 */
import { mulberry32 } from './noise';

export interface CutOutline {
  /** clip-path for the paper itself */
  polygon: string;
  /** dog-ear only: clip-path of the folded-over corner (the back of the paper), apex inward */
  flap?: string;
  /** clip-path for Cardboard's left face (box: left −E, width E + 1.5 px, bottom −E) */
  faceLeft: string;
  /** clip-path for Cardboard's bottom face (box: left −E, right 0, height E + 1.5 px, bottom −E) */
  faceBottom: string;
}

const fmt = (n: number) => (Math.round(n * 100) / 100).toString();
const E = 'var(--edge-cardboard)';
/** dog-ear (spec § 4.3): the bottom-right corner, the one turned away from the day light, folds
 *  over along a chord 18 px from the corner on both sides */
export const DOG_EAR_PX = 18;

export interface CutOptions {
  dogEar?: boolean;
}
/** [share of the side in %, floor in px] */
type Offset = [string, string];

export function cutOutline(seed: number, opts: CutOptions = {}): CutOutline {
  const rand = mulberry32(seed * 31 + 11);
  const between = (lo: number, hi: number) => lo + rand() * (hi - lo);
  const corner = () => ({ x: fmt(between(0.6, 2)), y: fmt(between(0.6, 2)) });
  const tl = corner();
  const tr = corner();
  const br = corner();
  const bl = corner();
  /** inward offset of a stroke break: a share of the sheet plus a floor, as [%, px] */
  const inward = (): Offset => [fmt(between(0.15, 0.5)), fmt(between(0.3, 1))];
  /** two positions along a side, 15–85 %, at least 15 % apart */
  const along = () => {
    const a = between(15, 50);
    const b = between(a + 15, 85);
    return [fmt(a), fmt(b)];
  };
  const nickSide = Math.floor(rand() * 4);
  const nick = (side: number, at: string, build: (pos: string, off: Offset) => string) => {
    if (side !== nickSide) return [];
    const p = +at;
    const base = inward();
    const tip: Offset = [base[0], fmt(between(0.8, 1))];
    return [build(fmt(p - 0.1), base), build(fmt(p), tip), build(fmt(p + 0.1), base)];
  };
  const [t1, t2] = along();
  const [r1, r2] = along();
  const [b1, b2] = along();
  const [l1, l2] = along();
  // every break is capped at 2 px: a 3.5 px peak mid-edge read as a crease (review 3)
  const cap = ([p, q]: Offset) => `min(${p}% + ${q}px, 2px)`;
  const top = (pos: string, off: Offset) => `${pos}% ${cap(off)}`;
  const right = (pos: string, off: Offset) => `calc(100% - ${cap(off)}) ${pos}%`;
  const bottom = (pos: string, off: Offset) => `${pos}% calc(100% - ${cap(off)})`;
  const left = (pos: string, off: Offset) => `${cap(off)} ${pos}%`;
  const nickAt = (a: string, b: string) => fmt((+a + +b) / 2);
  const points = [
    `${tl.x}px ${tl.y}px`,
    top(t1, inward()),
    ...nick(0, nickAt(t1, t2), top),
    top(t2, inward()),
    `calc(100% - ${tr.x}px) ${tr.y}px`,
    right(r1, inward()),
    ...nick(1, nickAt(r1, r2), right),
    right(r2, inward()),
    ...(opts.dogEar
      ? [
          `calc(100% - ${br.x}px) calc(100% - ${DOG_EAR_PX}px)`,
          `calc(100% - ${DOG_EAR_PX}px) calc(100% - ${br.y}px)`,
        ]
      : [`calc(100% - ${br.x}px) calc(100% - ${br.y}px)`]),
    bottom(b2, inward()),
    ...nick(2, nickAt(b1, b2), bottom).reverse(),
    bottom(b1, inward()),
    `${bl.x}px calc(100% - ${bl.y}px)`,
    left(l2, inward()),
    ...nick(3, nickAt(l1, l2), left).reverse(),
    left(l1, inward()),
  ];
  const faceLeft = [
    `calc(${E} + ${tl.x}px) ${tl.y}px`,
    `calc(${E} + ${bl.x}px) calc(100% - ${E} - ${bl.y}px)`,
    `${bl.x}px calc(100% - ${bl.y}px)`,
    `${tl.x}px calc(${E} + ${tl.y}px)`,
  ];
  const faceBottom = [
    `calc(${E} + ${bl.x}px) calc(1.5px - ${bl.y}px)`,
    `calc(100% - ${br.x}px) calc(1.5px - ${br.y}px)`,
    `calc(100% - ${E} - ${br.x}px) calc(100% - ${br.y}px)`,
    `${bl.x}px calc(100% - ${bl.y}px)`,
  ];
  const poly = (pts: string[]) => `polygon(${pts.join(', ')})`;
  // the corner mirrored across the chord: a right triangle whose apex points into the sheet
  const flap = opts.dogEar
    ? poly([
        `calc(100% - ${br.x}px) calc(100% - ${DOG_EAR_PX}px)`,
        `calc(100% - ${DOG_EAR_PX}px) calc(100% - ${br.y}px)`,
        `calc(100% - ${DOG_EAR_PX}px) calc(100% - ${DOG_EAR_PX}px)`,
      ])
    : undefined;
  return {
    polygon: poly(points),
    faceLeft: poly(faceLeft),
    faceBottom: poly(faceBottom),
    ...(flap && { flap }),
  };
}

export const cutPolygon = (seed: number, opts: CutOptions = {}): string =>
  cutOutline(seed, opts).polygon;
