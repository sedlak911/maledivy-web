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
  | 'wood';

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
  class?: string;
}

export const MAX_MOVING_LIFT: Lift = 3;

export function assertLift(lift: Lift, isStatic: boolean, component: string): void {
  if (lift > MAX_MOVING_LIFT && !isStatic) {
    throw new Error(
      `${component}: lift ${lift} must be static — set the "static" prop (DESIGN.md § Elevation & Depth)`,
    );
  }
}
