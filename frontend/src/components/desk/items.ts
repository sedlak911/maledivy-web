/**
 * The real things on the kids' table (ADR 0012, DESIGN.md § Stůl a předměty). They are drawn as the
 * hardware is, not cut out of paper: a body in its colours, a copy of the body in a darker tone
 * pushed away from the light (the thickness of the thing), and a gloss toward the light. Each item
 * is a few filled paths in its own viewBox; `width` is its size on the table in px. No words, no
 * brands, nothing small enough to melt together at 100 px.
 */
export type DeskKind =
  'scissors' | 'pen' | 'crayons' | 'stamp' | 'stamp-print' | 'glue' | 'eraser' | 'mess-tin';

/** colour tokens without the leading dashes; they follow day and night like every paper. No ink:
 * the ink tokens are for words and turn light at night */
export type DeskTone =
  | 'paper-coral'
  | 'paper-coral-text'
  | 'paper-sea'
  | 'paper-sun'
  | 'paper-palm'
  | 'paper-wood'
  | 'paper-cream'
  | 'color-metal-steel'
  | 'color-metal-steel-dark'
  | 'paper-deep';

/** body: the thing itself, and its thickness; detail: drawn on the body; gloss: the light on it
 * (its tone only names the surface it lies on, the gloss is drawn in the light's colour) */
export interface DeskPart {
  d: string;
  role: 'body' | 'detail' | 'gloss';
  tone: DeskTone;
}

export interface DeskItemShape {
  viewBox: string;
  width: number;
  parts: DeskPart[];
  /** a print is ink on the table: no shadow, no gloss */
  shadow: boolean;
}

/*
 * Shapes fill by the nonzero rule: every solid runs clockwise on screen, so overlapping solids of one
 * path join, and a hole runs the other way round.
 */
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;

const hole = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

/** a wax crayon lying with its tip to the left, in its paper wrapper */
function crayon(x: number, y: number, length: number, tone: DeskTone): DeskPart[] {
  const h = 9;
  const wrapper = { from: x + 0.3 * length, to: x + 0.86 * length };
  return [
    {
      d: `M${x} ${y + h / 2}L${x + 10} ${y}H${x + length}V${y + h}H${x + 10}Z`,
      role: 'body',
      tone,
    },
    { d: rect(wrapper.from, y, wrapper.to - wrapper.from, h), role: 'detail', tone: 'paper-cream' },
    { d: rect(wrapper.from + 3, y, 1.4, h), role: 'detail', tone },
    { d: rect(wrapper.to - 4.4, y, 1.4, h), role: 'detail', tone },
    { d: rect(x + 12, y + 1.2, length - 14, 1.1), role: 'gloss', tone },
  ];
}

export const DESK_ITEMS: Record<DeskKind, DeskItemShape> = {
  // children's scissors: a round tip and two coloured finger loops
  scissors: {
    viewBox: '0 0 120 50',
    width: 104,
    shadow: true,
    parts: [
      {
        d: 'M40 20.5L104 22.4C114 22.8 116 26.6 106 27.4L40 29.5Z',
        role: 'body',
        tone: 'color-metal-steel',
      },
      {
        d: `M28 9C36 12 42 18 46 22L44 27C38 23 32 20 29 21Z${ellipse(17, 15, 14, 10.5)}${hole(17, 15, 8, 5)}`,
        role: 'body',
        tone: 'paper-coral',
      },
      {
        d: `M29 29C32 30 38 27 44 23L46 28C42 32 36 38 28 41Z${ellipse(17, 35, 14, 10.5)}${hole(17, 35, 8, 5)}`,
        role: 'body',
        tone: 'paper-sea',
      },
      { d: 'M48 24.6L104 25L104 25.7L48 25.5Z', role: 'detail', tone: 'color-metal-steel-dark' },
      { d: ellipse(44, 25, 2.6, 2.6), role: 'detail', tone: 'color-metal-steel-dark' },
      { d: 'M50 21.6L100 23.1L100 23.9L50 22.5Z', role: 'gloss', tone: 'color-metal-steel' },
      {
        d: 'M7 11.5C11 7.5 21 7 27 10L26.5 11C21 8.4 12 8.8 7.8 12.3Z',
        role: 'gloss',
        tone: 'paper-coral',
      },
    ],
  },
  // a ballpoint pen with its cap and clip
  pen: {
    viewBox: '0 0 140 16',
    width: 120,
    shadow: true,
    parts: [
      { d: 'M2 8L11 5.2V10.8Z', role: 'body', tone: 'color-metal-steel' },
      { d: rect(11, 4, 79, 8), role: 'body', tone: 'paper-sea' },
      { d: 'M88 3.2H130Q134 3.2 134 8Q134 12.8 130 12.8H88Z', role: 'body', tone: 'paper-deep' },
      { d: rect(30, 4, 3, 8), role: 'detail', tone: 'paper-deep' },
      {
        d: 'M97 6.4H129Q131 6.4 131 7.6Q131 8.8 129 8.8H97Z',
        role: 'detail',
        tone: 'color-metal-steel',
      },
      { d: rect(13, 5, 75, 0.9), role: 'gloss', tone: 'paper-sea' },
      { d: rect(90, 4.1, 38, 0.8), role: 'gloss', tone: 'paper-deep' },
    ],
  },
  // three crayons, the last one rolled a little away from the others
  crayons: {
    viewBox: '0 0 120 64',
    width: 104,
    shadow: true,
    parts: [
      ...crayon(4, 6, 92, 'paper-coral'),
      ...crayon(10, 19, 92, 'paper-palm'),
      ...crayon(22, 46, 72, 'paper-sea'),
    ],
  },
  // a wooden stamp on its rubber, with a round handle
  stamp: {
    viewBox: '0 0 64 56',
    width: 60,
    shadow: true,
    parts: [
      { d: 'M27 16H37L38 26H26Z', role: 'body', tone: 'paper-wood' },
      { d: rect(8, 26, 48, 18), role: 'body', tone: 'paper-wood' },
      { d: rect(6, 44, 52, 6), role: 'body', tone: 'paper-coral-text' },
      { d: ellipse(32, 10, 11, 8), role: 'body', tone: 'paper-coral' },
      { d: rect(8, 41.5, 48, 2.5), role: 'detail', tone: 'paper-coral-text' },
      {
        d: 'M25 6.5C28 3.8 34 3.6 38 5.5L37.3 6.6C33.8 5 28.6 5.2 25.9 7.4Z',
        role: 'gloss',
        tone: 'paper-coral',
      },
      { d: rect(10, 27.2, 44, 1), role: 'gloss', tone: 'paper-wood' },
    ],
  },
  // what the stamp leaves: a palm in a frame, in red ink
  'stamp-print': {
    viewBox: '0 0 60 60',
    width: 52,
    shadow: false,
    parts: [
      { d: `${rect(4, 4, 52, 52)}M7.5 7.5V52.5H52.5V7.5Z`, role: 'body', tone: 'paper-coral-text' },
      {
        d: 'M28 50C29.5 41 31.5 33 30 24L32.6 23.6C34.6 32 33 41 31.4 50Z',
        role: 'body',
        tone: 'paper-coral-text',
      },
      {
        d:
          'M31 23C25 16 17 15 12 19C18 18 25 20 31 23Z' +
          'M31 23C26 22 18 25 15 31C20 27 26 25 31 23Z' +
          'M31 23C36 15 44 14 49 18C43 17.5 37 19.5 31 23Z' +
          'M31 23C37 22 44 25 47 31C42 27 36 25 31 23Z' +
          'M31 23C30 17 32 11 36 8C33.5 13 32.5 18 31 23Z',
        role: 'body',
        tone: 'paper-coral-text',
      },
      { d: rect(12, 50, 36, 2), role: 'body', tone: 'paper-coral-text' },
      { d: ellipse(45, 13, 3.5, 3.5), role: 'body', tone: 'paper-coral-text' },
    ],
  },
  // a glue stick: a twist base, the tube with its label, the cap
  glue: {
    viewBox: '0 0 104 30',
    width: 92,
    shadow: true,
    parts: [
      { d: 'M3 8H10V22H3Q2 22 2 21V9Q2 8 3 8Z', role: 'body', tone: 'paper-coral' },
      { d: 'M10 5H74Q78 5 78 9V21Q78 25 74 25H10Z', role: 'body', tone: 'paper-cream' },
      { d: 'M78 6H96Q101 6 101 11V19Q101 24 96 24H78Z', role: 'body', tone: 'paper-coral' },
      { d: rect(26, 5, 32, 20), role: 'detail', tone: 'paper-sea' },
      { d: rect(26, 13, 32, 4), role: 'detail', tone: 'paper-sun' },
      { d: rect(12, 6.6, 64, 1.2), role: 'gloss', tone: 'paper-cream' },
      { d: rect(80, 7.4, 16, 1), role: 'gloss', tone: 'paper-coral' },
    ],
  },
  // a two-coloured eraser, one end worn round
  eraser: {
    viewBox: '0 0 60 28',
    width: 50,
    shadow: true,
    parts: [
      { d: 'M7 4H30V24H7Q3 24 3 20V8Q3 4 7 4Z', role: 'body', tone: 'paper-coral' },
      { d: 'M30 4H54Q57 4 57 7V21Q57 24 54 24H30Z', role: 'body', tone: 'paper-sea' },
      { d: rect(7, 5.4, 47, 1.2), role: 'gloss', tone: 'paper-coral' },
    ],
  },
  // a square camping mess tin with its folding handle, a spoon and a fork laid across it
  'mess-tin': {
    viewBox: '0 0 124 92',
    width: 112,
    shadow: true,
    parts: [
      {
        d: 'M96 38H118Q122 38 122 42V50Q122 54 118 54H96V50H117V42H96Z',
        role: 'body',
        tone: 'color-metal-steel',
      },
      {
        d: 'M14 12H90Q100 12 100 22V76Q100 86 90 86H14Q4 86 4 76V22Q4 12 14 12Z',
        role: 'body',
        tone: 'color-metal-steel',
      },
      {
        d: 'M16 18H88Q94 18 94 24V74Q94 80 88 80H16Q10 80 10 74V24Q10 18 16 18Z',
        role: 'detail',
        tone: 'color-metal-steel-dark',
      },
      // the spoon: a handle and an oval bowl, both on the dark bottom of the tin
      {
        d: 'M19.1 68.8L65.1 34.8L66.9 37.2L20.9 71.2ZM65.2 36.6A8 5.5 -36.5 1 1 78 27A8 5.5 -36.5 1 1 65.2 36.6Z',
        role: 'body',
        tone: 'color-metal-steel',
      },
      // the fork: a handle and a head, its tines parted by three gaps of the tin's bottom
      {
        d: 'M33.1 74.8L77.1 42.3L78.9 44.7L34.9 77.2ZM75.6 40.3L85.3 33.1L90 39.6L80.4 46.7Z',
        role: 'body',
        tone: 'color-metal-steel',
      },
      {
        d: 'M80.6 38.6L86.2 34.4L86.7 35.1L81 39.2ZM81.8 40.2L87.4 36L87.9 36.7L82.2 40.8ZM83 41.8L88.6 37.6L89.1 38.3L83.4 42.4Z',
        role: 'detail',
        tone: 'color-metal-steel-dark',
      },
      { d: rect(16, 13.4, 72, 1.2), role: 'gloss', tone: 'color-metal-steel' },
      { d: 'M20.3 68.8L64.7 36L65.1 36.6L20.7 69.4Z', role: 'gloss', tone: 'color-metal-steel' },
      { d: 'M34.3 74.8L76.7 43.5L77.1 44.1L34.7 75.4Z', role: 'gloss', tone: 'color-metal-steel' },
      { d: ellipse(69.5, 29.5, 2.2, 1.2), role: 'gloss', tone: 'color-metal-steel' },
    ],
  },
};
