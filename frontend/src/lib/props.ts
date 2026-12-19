import type { PaperColor } from '../components/materials/types';

/**
 * The things lying about on the big sheet (owner, 2026-12-18: crayons, scissors, glue, whatever a
 * child has on the table when it makes a collage, to fill the empty places). Each is cut from paper
 * like everything else: a few pieces, one colour each, bottom first. They say nothing and do
 * nothing: decoration, hidden from a screen reader.
 */
export interface PropPiece {
  color: PaperColor | 'tone';
  d: string;
  evenodd?: boolean;
}

export interface PropKind {
  /** the box the pieces are drawn in */
  width: number;
  height: number;
  /** its width on the page, in rem */
  size: number;
  pieces: PropPiece[];
  /** the colours a piece marked `tone` may take */
  tones?: readonly PaperColor[];
}

const n = (value: number) => Number(value.toFixed(1));
const disc = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
const ticks = Array.from({ length: 21 }, (_, i) => {
  const x = 8 + i * 10.2;
  return `M${n(x)} 0H${n(x + 1.6)}V${i % 5 ? 8 : 14}H${n(x)}Z`;
}).join('');
const CRAYON_TONES = ['coral', 'sun', 'palm', 'lagoon', 'wine'] as const;

export const PROPS = {
  crayon: {
    width: 140,
    height: 22,
    size: 12.5,
    tones: CRAYON_TONES,
    pieces: [
      { color: 'tone', d: 'M4 3H112L136 11 112 19H4Z' },
      { color: 'gloss', d: 'M26 2H96V20H26Z' },
      { color: 'tone', d: 'M34 2H39V20H34ZM83 2H88V20H83Z' },
    ],
  },
  pencil: {
    width: 150,
    height: 18,
    size: 14.0,
    pieces: [
      { color: 'sun', d: 'M22 1H124V17H22Z' },
      { color: 'kraft', d: 'M124 1 144 9 124 17Z' },
      { color: 'logo', d: 'M138 6.6 148 9 138 11.4Z' },
      { color: 'sand', d: 'M12 1H22V17H12Z' },
      { color: 'coral', d: 'M2 2H12V16H2Z' },
    ],
  },
  scissors: {
    width: 120,
    height: 150,
    size: 10.2,
    tones: ['coral', 'lagoon', 'palm'],
    pieces: [
      { color: 'moon', d: 'M54 74 30 4 44 2 66 64ZM66 74 90 4 76 2 54 64Z' },
      {
        color: 'tone',
        evenodd: true,
        d: `${disc(38, 114, 23)}${disc(38, 114, 12)}${disc(82, 114, 23)}${disc(82, 114, 12)}M48 96 56 66 64 68 60 100ZM72 96 64 66 56 68 60 100Z`,
      },
      { color: 'logo', d: disc(60, 70, 3.2) },
    ],
  },
  glue: {
    width: 60,
    height: 140,
    size: 5.0,
    pieces: [
      { color: 'sun', d: 'M10 30H50V134H10Z' },
      { color: 'coral', d: 'M8 4H52V30H8Z' },
      { color: 'gloss', d: 'M10 56H50V106H10Z' },
      { color: 'coral', d: 'M10 74H50V88H10Z' },
    ],
  },
  eraser: {
    width: 70,
    height: 36,
    size: 5.6,
    pieces: [
      { color: 'coral', d: 'M6 4H36L32 32H2Z' },
      { color: 'lagoon', d: 'M36 4H66L62 32H32Z' },
      { color: 'gloss', d: 'M22 4H48L44 32H18Z' },
    ],
  },
  ruler: {
    width: 220,
    height: 30,
    size: 18.7,
    pieces: [
      { color: 'kraft', d: 'M0 0H220V30H0Z' },
      { color: 'logo', d: ticks },
    ],
  },
  boat: {
    width: 140,
    height: 90,
    size: 10.9,
    tones: ['gloss', 'note-sky', 'note-yellow'],
    pieces: [
      { color: 'tone', d: 'M70 6 104 52H36Z' },
      { color: 'sand', d: 'M70 6V52H36Z' },
      { color: 'tone', d: 'M6 50H134L104 84H36Z' },
    ],
  },
  shell: {
    width: 90,
    height: 80,
    size: 6.6,
    pieces: [
      { color: 'sand', d: 'M45 6C78 6 88 40 80 62L56 76H34L10 62C2 40 12 6 45 6Z' },
      {
        color: 'kraft',
        d: 'M43 74 20 22 24 20 46 72ZM44 74 43 10H47L47 74ZM47 72 66 20 70 22 48 74Z',
      },
    ],
  },
  button: {
    width: 60,
    height: 60,
    size: 3.7,
    tones: ['coral', 'lagoon', 'sun', 'palm'],
    pieces: [
      {
        color: 'tone',
        evenodd: true,
        d: `${disc(30, 30, 27)}${disc(23, 23, 3.4)}${disc(37, 23, 3.4)}${disc(23, 37, 3.4)}${disc(37, 37, 3.4)}`,
      },
      { color: 'gloss', evenodd: true, d: `${disc(30, 30, 20)}${disc(30, 30, 17.5)}` },
    ],
  },
  sharpener: {
    width: 64,
    height: 44,
    size: 4.7,
    tones: ['lagoon', 'coral', 'palm'],
    pieces: [
      { color: 'tone', d: 'M4 6H60L52 38H4Z' },
      { color: 'moon', d: 'M12 12H48L44 21H12Z' },
      { color: 'logo', d: disc(28, 16.5, 2.4) },
    ],
  },
  star: {
    width: 70,
    height: 70,
    size: 4.7,
    tones: ['sun', 'coral', 'note-sky'],
    pieces: [
      {
        color: 'tone',
        d: 'M35 4 44 26 67 27 49 42 55 65 35 52 15 65 21 42 3 27 26 26Z',
      },
    ],
  },
} as const satisfies Record<string, PropKind>;

/** one piece as the mask Paper cuts its colour by */
export function propCut(kind: PropKind, piece: PropPiece): string {
  const rule = piece.evenodd ? ' fill-rule="evenodd"' : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${kind.width} ${kind.height}"><path${rule} d="${piece.d}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export type PropName = keyof typeof PROPS;
export const PROP_NAMES = Object.keys(PROPS) as PropName[];

/** a seeded generator, the same at every build */
function random(seed: number): () => number {
  // neighbouring seeds must not start alike: stir the seed first
  let state = Math.imul(seed ^ 0x9e3779b9, 2654435761) >>> 0 || 1;
  return () => {
    state ^= state >>> 15;
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export interface LaidProp {
  kind: PropName;
  tone: PaperColor | undefined;
  /** degrees */
  turn: number;
  /** how far it is pushed down from the row's line, in rem */
  drop: number;
  seed: number;
}

/**
 * A handful of things for one place on a page: which, in what colour, how they lie. The same seed
 * gives the same handful; no kind twice in a handful except crayons, which come in a box.
 */
export function handful(
  seed: number,
  count: number,
  kinds: readonly PropName[] = PROP_NAMES,
): LaidProp[] {
  const next = random(seed);
  const pool = [...kinds];
  const out: LaidProp[] = [];
  const used = new Set<string>();
  for (let i = 0; i < count && pool.length > 0; i++) {
    const at = Math.floor(next() * pool.length);
    const kind = pool[at]!;
    if (kind !== 'crayon' || out.filter((p) => p.kind === 'crayon').length >= 2) pool.splice(at, 1);
    const tones: readonly PaperColor[] | undefined = (PROPS[kind] as PropKind).tones;
    let tone = tones?.[Math.floor(next() * tones.length)];
    // two crayons of one colour would read as a mistake
    if (tones && used.has(`${kind}-${tone}`))
      tone = tones.find((t) => !used.has(`${kind}-${t}`)) ?? tone;
    used.add(`${kind}-${tone}`);
    const long = PROPS[kind].width > PROPS[kind].height * 2;
    out.push({
      kind,
      tone,
      // long things lie at any angle a hand leaves them; the rest only lean
      turn: Math.round((next() - 0.5) * (long ? 70 : 36)),
      drop: Number((next() * 2.5).toFixed(2)),
      seed: seed * 31 + i,
    });
  }
  return out;
}
