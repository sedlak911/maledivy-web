import type { ShapeName } from './shapes';

export type { ShapeName };

/** paper colours from DESIGN.md front matter (tokens --paper-<name>) */
export type PaperColor =
  | 'cream'
  | 'parchment'
  | 'sand'
  | 'sky'
  | 'sea'
  | 'deep'
  | 'sun'
  | 'palm'
  | 'palm-dark'
  | 'coral'
  | 'wine'
  | 'wood'
  | 'kraft';

/** height above the table: drives shadow, parallax depth and z order (DESIGN.md § Elevation) */
export type Lift = 0 | 1 | 2 | 3 | 4 | 5;

export type Tilt = 'none' | 'xs' | 'sm' | 'md' | 'lg';

export type Edge = 'cut' | 'torn' | 'deckle' | 'pinking';

export type Fastener = 'tape' | 'peg' | 'none';

export interface MaterialProps {
  /** SVG shape from src/assets/shapes (masked) */
  shape?: ShapeName;
  /** raster with alpha used as a mask (scanned paper), URL under public/ or media/ */
  cutout?: string;
  color?: PaperColor;
  lift?: Lift;
  tilt?: Tilt;
  tiltSign?: 1 | -1;
  edge?: Edge;
  /** lift 4–5 must be static: the piece never sits in an animated layer */
  static?: boolean;
  /**
   * Seed for the per-instance irregularities (scissor polygon, torn-strip variant). Defaults to
   * a build-time counter, so pass one when two instances must look identical.
   */
  seed?: number;
  as?: 'div' | 'section' | 'article' | 'figure' | 'aside' | 'header' | 'footer' | 'nav';
  class?: string;
}

export interface PhotoProps {
  src: ImageMetadata | string;
  alt: string;
  caption?: string;
  fastener?: Fastener;
  lift?: Lift;
  tilt?: Tilt;
  tiltSign?: 1 | -1;
  /** lift 4–5 must be static, same as for paper */
  static?: boolean;
  /** picks the torn tape ends; defaults to the build-time counter like Paper's */
  seed?: number;
  class?: string;
}

export const MAX_MOVING_LIFT: Lift = 3;

/**
 * Build-time counter behind the default `seed`. It lives in this module (not in a component's
 * frontmatter, which runs per render) so consecutive instances get consecutive seeds and the
 * output is still deterministic for a given render order.
 */
let seedCounter = 0;
export const nextSeed = (): number => (seedCounter += 1);

export function assertLift(lift: Lift, isStatic: boolean, component: string): void {
  if (lift > MAX_MOVING_LIFT && !isStatic) {
    throw new Error(
      `${component}: lift ${lift} must be static — set the "static" prop (DESIGN.md § Elevation & Depth)`,
    );
  }
}

export interface MaterialStyleInput {
  color: PaperColor;
  tiltSign: 1 | -1;
  seed: number;
  edge: Edge;
  cut: (seed: number) => string;
  /** Cardboard only: mitred face polygons built from the same corners as `cut` */
  faces?: (seed: number) => { faceLeft: string; faceBottom: string };
  mask?: string;
  maskRim?: string;
  ratio?: number;
  isSheet: boolean;
}

/**
 * Inline custom properties shared by Paper and Cardboard. Strip variants are chosen here (CSS
 * cannot index a token by number): three profiles exist per edge style, picked by seed.
 */
export function materialStyle(i: MaterialStyleInput): string {
  const variant = 1 + (Math.abs(i.seed) % 3);
  const parts: Array<string | false | undefined> = [
    `--paper-color: var(--paper-${i.color})`,
    `--tilt-sign: ${i.tiltSign}`,
    i.mask && `--mask: ${i.mask}`,
    i.maskRim && `--mask-rim: ${i.maskRim}`,
    i.ratio !== undefined && `--ratio: ${i.ratio.toFixed(4)}`,
    i.isSheet && `--cut: ${i.cut(i.seed)}`,
    i.isSheet && i.faces && `--face-left: ${i.faces(i.seed).faceLeft}`,
    i.isSheet && i.faces && `--face-bottom: ${i.faces(i.seed).faceBottom}`,
    i.isSheet && i.edge !== 'cut' && `--strip-top: var(--edge-${i.edge}-top-${variant})`,
    i.isSheet && i.edge !== 'cut' && `--strip-bottom: var(--edge-${i.edge}-bottom-${variant})`,
    i.isSheet && i.edge !== 'cut' && `--strip-depth: var(--edge-${i.edge}-depth)`,
    i.isSheet && hasRim(i.edge) && `--strip-rim-top: var(--edge-${i.edge}-rim-top-${variant})`,
    i.isSheet &&
      hasRim(i.edge) &&
      `--strip-rim-bottom: var(--edge-${i.edge}-rim-bottom-${variant})`,
  ];
  return parts.filter(Boolean).join('; ');
}

/** torn edges show the fibre core, deckle edges their pale feather: both need the rim element */
export const hasRim = (edge: Edge): boolean => edge === 'torn' || edge === 'deckle';

/** Inline custom properties for a taped photo: which of the three torn tape ends it gets. */
export function tapeStyle(seed: number): string {
  const left = 1 + (Math.abs(seed) % 3);
  const right = 1 + (Math.abs(seed * 7 + 2) % 3);
  return `--tape-left: var(--edge-tape-left-${left}); --tape-right: var(--edge-tape-right-${right})`;
}
