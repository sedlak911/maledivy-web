import { mulberry32 } from '../../../tools/lib/noise';
import type { ShapeName } from './shapes';
import { svgUri } from './svg-uri';

export type { ShapeName };

/** paper colours from DESIGN.md front matter (tokens --paper-<name>) */
export type PaperColor =
  | 'cream'
  | 'parchment'
  | 'sand'
  | 'sky'
  | 'sea'
  | 'lagoon'
  | 'logo'
  | 'moon'
  /** skin of the drawn people: the same by night (lib/people.ts) */
  | 'dawn'
  | 'deep'
  | 'sun'
  | 'palm'
  | 'palm-dark'
  | 'coral'
  | 'coral-text'
  | 'wine'
  | 'wood'
  | 'kraft'
  /** coated photo paper, as a print's frame is made of: a photo printed on a sheet of it */
  | 'gloss'
  /** the four tones of the notes on the big sheet (ADR 0017) */
  | 'note-yellow'
  | 'note-sky'
  | 'note-white'
  | 'note-brown';

/** height above the table: drives shadow, parallax depth and z order (DESIGN.md § Elevation) */
export type Lift = 0 | 1 | 2 | 3 | 4 | 5;

export type Tilt = 'none' | 'xs' | 'sm' | 'md' | 'lg';

export type Edge = 'cut' | 'torn' | 'deckle' | 'pinking';

export type Fastener = 'tape' | 'washi' | 'peg' | 'pin' | 'clip' | 'none';

export interface MaterialProps {
  /** SVG shape from src/assets/shapes (masked) */
  shape?: ShapeName;
  /** raster with alpha used as a mask (scanned paper), URL under public/ or media/ */
  cutout?: string;
  color?: PaperColor;
  lift?: Lift;
  /** lift of the piece this one lies on: the shadow is cast by the difference (spec § 4.3) */
  onLift?: Lift;
  tilt?: Tilt;
  tiltSign?: 1 | -1;
  edge?: Edge;
  /** lift 4–5 must be static: the piece never sits in an animated layer */
  static?: boolean;
  /**
   * Rectangular sheets only: the paper relief at half the table's strength and a calmer grain
   * (spec § 4.1). Meant for the big content sheet; cards and labels keep grain alone.
   */
  relief?: boolean;
  /**
   * Rectangular `cut` sheets only: the bottom-right corner — the one turned away from the day
   * light — folds over and shows the back of the paper (spec § 4.3). One per screen; never on a
   * session card or a form.
   */
  dogEar?: boolean;
  /**
   * Seed for the per-instance irregularities (scissor polygon, torn-strip variant). Defaults to
   * a build-time counter, so pass one when two instances must look identical.
   */
  seed?: number;
  /** `span` makes the whole piece phrasing content (a logo inside an h1 or a link) */
  as?: 'div' | 'section' | 'article' | 'figure' | 'aside' | 'header' | 'footer' | 'nav' | 'span';
  class?: string;
}

export interface PhotoProps {
  src: ImageMetadata | string;
  alt: string;
  caption?: string | undefined;
  /** the print becomes a link over its whole area and lies on lift 2 (DESIGN.md § Motion) */
  href?: string | undefined;
  fastener?: Fastener;
  /** colour of a pin or clip; left out, a pin takes one from the seed and a clip is steel */
  fastenerColor?: 'coral' | 'sea' | 'palm' | 'deep' | 'wine' | 'steel';
  lift?: Lift;
  /** lift of the piece this one lies on: the shadow is cast by the difference (spec § 4.3) */
  onLift?: Lift;
  tilt?: Tilt;
  tiltSign?: 1 | -1;
  /** lift 4–5 must be static, same as for paper */
  static?: boolean;
  /** picks the torn tape ends; defaults to the build-time counter like Paper's */
  seed?: number;
  /** view-transition-name of the photo, so a print lifts into its own page (DESIGN.md § Fotka) */
  transitionName?: string | undefined;
  /** the page's main picture: fetched at once, not when scrolled to */
  eager?: boolean;
  class?: string;
}

/** a photo on a device screen: no caption, no fastener, the crop is the caller's to aim */
export interface DeviceProps extends Omit<PhotoProps, 'caption' | 'fastener' | 'href'> {
  /** CSS object-position of the photo inside the fixed screen */
  objectPosition?: string;
}

export const svgUrl = (width: number, height: number, body: string): string =>
  `url("${svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${body}</svg>`,
  )}")`;

/** one path as a CSS mask; `evenodd` makes the inner subpaths holes */
export const svgMask = (path: string, width: number, height: number, rule?: 'evenodd'): string =>
  svgUrl(width, height, `<path${rule ? ` fill-rule="${rule}"` : ''} d="${path}"/>`);

const HULL_STEPS = 16;

/**
 * The thickness of a device whose silhouette is too intricate to draw by hand as a hull: the face
 * path laid 17 times along the sweep from (dx, 0) to (0, dy), each copy overlapping the last, so
 * no curve of the face can show a stair. The result is one shape, for --device-hull.
 */
export function sweptHull(
  path: string,
  width: number,
  height: number,
  dx: number,
  dy: number,
): string {
  const copies = Array.from({ length: HULL_STEPS + 1 }, (_, i) => {
    const x = +(dx * (1 - i / HULL_STEPS)).toFixed(3);
    const y = +((dy * i) / HULL_STEPS).toFixed(3);
    return `<use href="#h" x="${x}" y="${y}"/>`;
  }).join('');
  return svgUrl(width, height, `<defs><path id="h" d="${path}"/></defs>${copies}`);
}

export const MAX_MOVING_LIFT: Lift = 3;

/** the lift a shadow is cast from: the step down to the piece beneath. A piece on something
 *  higher than itself would lose its shadow without a word, so that is an error. */
export const castLift = (lift: Lift, onLift: Lift = 0): Lift => {
  if (lift < onLift) {
    throw new Error(
      `A piece on lift ${lift} cannot lie on onLift ${onLift} (DESIGN.md § Elevation)`,
    );
  }
  return (lift - onLift) as Lift;
};

/** FNV-1a of a string, 32-bit */
export const hash32 = (text: string): number => {
  let h = 0x811c9dc5;
  for (const ch of text) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
};

/** a page's address without its trailing slash: one page, one set of seeds, however it was reached */
export function normalizePath(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
}

/**
 * Default `seed` for a piece: a function of the page it is on and its position on that page
 * (a per-request counter in Astro.locals), never of the order pages happen to build in. Two
 * pieces that must look identical get the same `seed` by hand.
 */
export function pageSeed(astro: { url: URL; locals: App.Locals }): number {
  const index = (astro.locals.seedIndex ?? 0) + 1;
  astro.locals.seedIndex = index;
  return (hash32(normalizePath(astro.url.pathname)) + index * 7919) >>> 0;
}

/** neighbours lean opposite ways unless told otherwise */
export const defaultTiltSign = (seed: number): 1 | -1 => (seed % 2 ? 1 : -1);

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
  /**
   * A piece of a drawing (props/Cutting.astro): it lies straight and nothing lies on it, so it needs
   * neither a lean of its own nor its own place in the grain. A page has over a hundred of them, and
   * these two lines were 2 kB of the landing page.
   */
  isPiece?: boolean;
}

/**
 * Inline custom properties shared by Paper and Cardboard. Strip variants are chosen here (CSS
 * cannot index a token by number): three profiles exist per edge style, picked by seed.
 */
export function materialStyle(i: MaterialStyleInput): string {
  const variant = 1 + (Math.abs(i.seed) % 3);
  const parts: Array<string | false | undefined> = [
    `--paper-color: var(--paper-${i.color})`,
    !i.isPiece && `--tilt-sign: ${i.tiltSign}`,
    !i.isPiece && texOffset(i.seed),
    i.mask && `--mask: ${i.mask}`,
    i.maskRim && `--mask-rim: ${i.maskRim}`,
    i.ratio !== undefined && `--ratio: ${i.ratio.toFixed(4)}`,
    i.isSheet && `--cut: ${i.cut(i.seed)}`,
    i.isSheet && i.faces && `--face-left: ${i.faces(i.seed).faceLeft}`,
    i.isSheet && i.faces && `--face-bottom: ${i.faces(i.seed).faceBottom}`,
    i.isSheet && i.faces && `--flute-x: ${flutePhase(i.seed)}px`,
    i.isSheet && i.edge !== 'cut' && `--strip-top: var(--edge-${i.edge}-top-${variant})`,
    i.isSheet && i.edge !== 'cut' && `--strip-bottom: var(--edge-${i.edge}-bottom-${variant})`,
    i.isSheet && i.edge !== 'cut' && `--strip-depth: var(--edge-${i.edge}-depth)`,
    i.isSheet && i.edge !== 'cut' && `--strip-x: ${stripPhase(i.seed)}px`,
    i.isSheet && hasRim(i.edge) && `--strip-rim-top: var(--edge-${i.edge}-rim-top-${variant})`,
    i.isSheet &&
      hasRim(i.edge) &&
      `--strip-rim-bottom: var(--edge-${i.edge}-rim-bottom-${variant})`,
  ];
  return parts.filter(Boolean).join('; ');
}

/** torn edges show the fibre core, deckle edges their pale feather: both need the rim element */
export const hasRim = (edge: Edge): boolean => edge === 'torn' || edge === 'deckle';

/**
 * Where this piece's copy of the shared texture tile starts (0–511 px): with the tile at the
 * same offset on every piece the grain looked stamped (review 3). Shared by every texture layer
 * of the piece through `background-position: var(--tex-offset)`.
 */
export function texOffset(seed: number): string {
  const rand = mulberry32(seed * 17 + 5);
  return `--tex-offset: ${Math.floor(rand() * 512)}px ${Math.floor(rand() * 512)}px`;
}

/** where this board's flute tile starts (0–263 px): two boards never share a crushed flute */
export const flutePhase = (seed: number): number => Math.floor(mulberry32(seed * 37 + 1)() * 264);

/** where this sheet's torn strip starts (0–1919 px): two full-width sheets never share a tear */
export const stripPhase = (seed: number): number => Math.floor(mulberry32(seed * 29 + 3)() * 1920);

/**
 * Where this print's gloss band starts (30–55 % along the 125° axis) and how strong it is
 * (α .08–.14): the same stripe on every print became a pattern in a gallery (review 6).
 */
export function glossStyle(seed: number): string {
  const rand = mulberry32(seed * 43 + 17);
  return `--gloss-at: ${(30 + rand() * 25).toFixed(1)}%; --gloss-alpha: ${(0.08 + rand() * 0.06).toFixed(3)}`;
}

/** a picture this close to 3 : 2 (or 2 : 3) is printed at exactly that: a crop nobody sees */
export const CLASSIC_SNAP = 0.02;
const CLASSIC_SHAPES = [3 / 2, 2 / 3];
/** the border of a classic print, in parts of its shorter side */
const CLASSIC_BORDER = 0.04;

export interface ClassicPrint {
  /** width over height of the picture's window */
  ratio: number;
  /** the border on every side, in parts of the print's width (what a padding % is measured by) */
  border: number;
  /** width over height of the whole print, border included */
  frameRatio: number;
}

/**
 * A classic print (plan 5A, ruling 4): the picture keeps its own shape, so a phone's 4 : 3 or a
 * drone's 16 : 9 is never squeezed or cut to 3 : 2; only a picture within 2 % of 3 : 2 or 2 : 3 is
 * printed at exactly that. One even border runs round it, 4 % of the print's shorter side, no chin.
 */
export function classicPrint(width: number, height: number): ClassicPrint {
  const own = width / height;
  const ratio = CLASSIC_SHAPES.find((shape) => Math.abs(own / shape - 1) <= CLASSIC_SNAP) ?? own;
  // on its side the shorter side is the height, which grows by the border itself: b = 4 % of
  // (h + 2b), with the width as the unit
  const border =
    ratio > 1
      ? CLASSIC_BORDER / ((1 - 2 * CLASSIC_BORDER) * ratio + 2 * CLASSIC_BORDER)
      : CLASSIC_BORDER;
  const frameRatio = ratio / (1 - 2 * border + 2 * border * ratio);
  return { ratio, border, frameRatio };
}

/**
 * The borders of an instax in parts of its width, as materials.css draws them (`padding: 7% 7%
 * 22%` round a square window): real Instax Square proportions.
 */
export const INSTAX_BORDER = { side: 0.07, top: 0.07, chin: 0.22 } as const;

/** width over height of a whole print, borders included: what a page or a screen fits it by */
export function printFrameRatio(format: 'square' | 'classic', width: number, height: number) {
  if (format === 'classic') return classicPrint(width, height).frameRatio;
  const { side, top, chin } = INSTAX_BORDER;
  return 1 / (top + (1 - 2 * side) + chin);
}

/**
 * The line a caption takes under a classic print, at most: --text-note at its largest (1.5rem),
 * line-height 1, and .4em above it (materials.css).
 */
export const CLASSIC_CAPTION_LINE = '2.1rem';

/** the custom properties materials.css lays a classic print out by; the border is a number of percent */
export function classicStyle(width: number, height: number): string {
  const { ratio, border, frameRatio } = classicPrint(width, height);
  return `--print-ratio: ${ratio.toFixed(4)}; --print-border: ${(border * 100).toFixed(4)}; --print-frame-ratio: ${frameRatio.toFixed(4)}`;
}

/** the tilt tokens of tokens.css, in degrees, for maths done at build time */
export const TILT_DEG: Record<Tilt, number> = { none: 0, xs: 0.5, sm: 1.25, md: 2.5, lg: 5 };

/**
 * Inline custom properties for a taped photo: its tile offset, one of three tape masks and a
 * hand placement — rotation −7…+5° relative to the photo, left 38–62 %, width 28–40 % — so no
 * two photos carry the same tape in the same spot (review 4). `tiltDeg` is the photo's own
 * signed tilt: the tape must never end up within ±2° of level *on screen*, where it reads as
 * a machine-placed label (review 5).
 */
export function tapeStyle(
  seed: number,
  tiltDeg = 0,
  [minWidth, maxWidth]: [number, number] = [28, 40],
): string {
  const rand = mulberry32(seed * 41 + 13);
  let rotate = -7 + rand() * 12;
  for (let tries = 0; tries < 24 && Math.abs(tiltDeg + rotate) < 2; tries++)
    rotate = -7 + rand() * 12;
  if (Math.abs(tiltDeg + rotate) < 2) rotate = tiltDeg > 0 ? -7 : 5;
  const left = 38 + rand() * 24;
  const width = minWidth + rand() * (maxWidth - minWidth);
  return [
    texOffset(seed),
    `--tape-mask: var(--edge-tape-${1 + (Math.abs(seed) % 3)})`,
    `--tape-rotate: ${rotate.toFixed(1)}deg`,
    `--tape-left: ${left.toFixed(1)}%`,
    `--tape-width: ${width.toFixed(1)}%`,
  ].join('; ');
}

/**
 * Inline custom properties of a rip (spec § 4.3): the tear's phase and variant, derived from the
 * seed exactly as `materialStyle` derives them for the torn under-paper, so the shade and rim bands
 * follow the very tear that masks the paper.
 */
export function ripStyle(seed: number): string {
  const variant = 1 + (Math.abs(seed) % 3);
  return [
    `--strip-x: ${stripPhase(seed)}px`,
    `--rip-shade-near: var(--edge-rip-shade-near-top-${variant})`,
    `--rip-shade-far: var(--edge-rip-shade-far-top-${variant})`,
    `--rip-rim: var(--edge-rip-rim-bottom-${variant})`,
  ].join('; ');
}
