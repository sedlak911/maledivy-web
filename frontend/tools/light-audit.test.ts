import { describe, expect, it } from 'vitest';
import {
  codeOutsideCss,
  cssDeclarations,
  lineAt,
  parseCss,
  type CssDeclaration,
} from './lib/css-walk';

/**
 * Spec § 4.2: nothing reads the light by a fixed number. Angles come from --light-angle(-local),
 * bevel offsets from --light-dx/dy, highlight colour from --light-rgb, face brightness from
 * --face-*-light. A night lighting or a lamp scope must be able to re-aim every one of them.
 *
 * Read declaration by declaration (tools/lib/css-walk.ts), so a colour is caught in any notation
 * and a finding names its line. Generated stylesheets are left out: they are what DESIGN.md and the
 * generators give (tools/generated-files.test.ts), and DESIGN.md's palette is not light.
 */
const GENERATED = /\.generated\.css$/;
/** the light's colour is defined once, here */
const LIGHT_HOME = 'src/styles/tokens.css';

type Rgb = readonly [number, number, number];
const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];
const LIGHT: Rgb = [253, 252, 247];
/** the light from the top left, and its old flatter version, either way round, in degrees */
const FIXED_ANGLES = [135, 125];

const same = (a: Rgb, b: Rgb) => a.every((c, i) => Math.abs(c - b[i]) < 0.5);

/** a channel as 0–255: a number, or a percentage of 255 */
function channel(text: string): number | undefined {
  const m = /^([-+]?\d*\.?\d+)(%?)$/.exec(text);
  if (!m) return undefined;
  return m[2] ? (Number(m[1]) * 255) / 100 : Number(m[1]);
}

interface Colour {
  text: string;
  rgb: Rgb;
  /** a channel triplet without a function round it */
  bare: boolean;
}

/**
 * Each call of rgb(), rgba(), hsl() or hsla() in a value with its arguments, read with the
 * parentheses balanced, so a var() or calc() among them (`rgb(0 0 0 / var(--a))`) does not hide it.
 */
function colourCalls(value: string): { text: string; name: string; args: string[] }[] {
  return [...value.matchAll(/\b(rgba?|hsla?)\(/gi)].map((m) => {
    const open = m.index + m[0].length - 1;
    let depth = 0;
    let end = open;
    for (; end < value.length; end++) {
      if (value[end] === '(') depth++;
      else if (value[end] === ')' && --depth === 0) break;
    }
    const args: string[] = [];
    let current = '';
    let inner = 0;
    for (const ch of value.slice(open + 1, end)) {
      if (ch === '(') inner++;
      if (ch === ')') inner--;
      if (inner === 0 && /[\s,/]/.test(ch)) {
        if (current) args.push(current);
        current = '';
      } else current += ch;
    }
    if (current) args.push(current);
    return { text: value.slice(m.index, end + 1), name: m[1].toLowerCase(), args };
  });
}

/**
 * Every colour a value spells out by number or name: hex, rgb(a), hsl(a) at 0 or 100 % lightness,
 * white, black, and a bare channel triplet like `255 255 255`, the form of the --*-rgb tokens.
 */
function colours(value: string): Colour[] {
  const found: Colour[] = [];
  const add = (text: string, rgb: Rgb, bare = false) => found.push({ text, rgb, bare });
  // strings and url() hold names and fragments (#id), not colours
  let rest = value.replace(/url\([^)]*\)|'[^']*'|"[^"]*"/gi, ' ');
  for (const { text, name, args } of colourCalls(rest)) {
    if (name.startsWith('rgb')) {
      const [r, g, b] = args.slice(0, 3).map(channel);
      if (r !== undefined && g !== undefined && b !== undefined) add(text, [r, g, b]);
    } else {
      const lightness = channel(args[2] ?? '');
      if (lightness === 255) add(text, WHITE);
      if (lightness === 0) add(text, BLACK);
    }
    rest = rest.replace(text, ' ');
  }
  for (const m of rest.matchAll(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi)) {
    const hex = m[1].length <= 4 ? [...m[1]].map((c) => c + c).join('') : m[1];
    const byte = (i: number) => parseInt(hex.slice(i, i + 2), 16);
    add(m[0], [byte(0), byte(2), byte(4)]);
  }
  for (const m of rest.matchAll(/(?<![\w-])(white|black)(?![\w-])/gi)) {
    add(m[0], m[1].toLowerCase() === 'white' ? WHITE : BLACK);
  }
  const triplet =
    /(?<![\w.#%-])(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})(?![\w.%])/g;
  for (const m of rest.matchAll(triplet)) {
    add(m[0], [Number(m[1]), Number(m[2]), Number(m[3])], true);
  }
  return found;
}

/** every angle of a value in degrees, between 0 and 360 */
function angles(value: string): { text: string; deg: number }[] {
  const toDeg = { deg: 1, grad: 0.9, rad: 180 / Math.PI, turn: 360 } as const;
  return [...value.matchAll(/(?<![\w.-])([-+]?\d*\.?\d+)(deg|grad|rad|turn)(?![\w-])/gi)].map(
    (m) => {
      const deg = Number(m[1]) * toDeg[m[2].toLowerCase() as keyof typeof toDeg];
      return { text: m[0], deg: ((deg % 360) + 360) % 360 };
    },
  );
}

/** what in one declaration reads the light by a fixed number, as reasons */
function fixedLight({ file, prop, value }: CssDeclaration): string[] {
  const why: string[] = [];
  for (const { text, deg } of angles(value)) {
    const fixed = FIXED_ANGLES.find((a) => [a, 360 - a].some((d) => Math.abs(deg - d) < 0.05));
    if (fixed) why.push(`${text} is a fixed light angle: use --light-angle(-local)`);
  }
  if (/\binset 1px 1px\b/.test(value)) why.push('a fixed bevel inset: use --light-dx/dy');
  if (/\bto (bottom right|right bottom)\b/.test(value)) {
    why.push('a fixed gradient direction to the light: use --light-angle');
  }
  if (
    (prop === 'translate' && /^-0\.4px -0\.4px\b/.test(value)) ||
    /\btranslate\(-0\.4px,? -0\.4px\)/.test(value)
  ) {
    why.push('a fixed bevel offset: use --light-dx/dy');
  }
  // a darkening is a face in shade: --face-*-light; a lightening (a print's 1.06) is not a face
  for (const m of value.matchAll(/\bbrightness\((\d*\.?\d+)(%?)\)/g)) {
    if (Number(m[1]) / (m[2] ? 100 : 1) < 1) {
      why.push(`${m[0]} is a fixed face brightness: use --face-*-light`);
    }
  }
  if (/\bdrop-shadow\(/.test(value) && !value.includes('var(--light-d') && file !== LIGHT_HOME) {
    why.push('a shadow that does not read the light: use --lift-N');
  }
  for (const { text, rgb, bare } of colours(value)) {
    if (same(rgb, WHITE)) why.push(`${text} is white: the light is --light-rgb`);
    // Black is never a shadow (rgb(60 38 20 / α)). A mask reads only alpha, so there black is just
    // its ink; and three bare zeros are black only as the whole of a channel token, not `inset: 0 0 0`
    const channelToken = prop.startsWith('--') && value === text;
    if (same(rgb, BLACK) && (bare ? channelToken : !prop.startsWith('mask'))) {
      why.push(`${text} is black: a shadow is --shadow-rgb`);
    }
    if (same(rgb, LIGHT) && file !== LIGHT_HOME) {
      why.push(`${text} is the light's colour: read --light-rgb`);
    }
  }
  return why;
}

/** each declaration that reads the light by a fixed number, as `file:line prop: value — why` */
function lightFindings(declarations: CssDeclaration[]): string[] {
  return declarations.flatMap((d) =>
    fixedLight(d).map((why) => `${d.file}:${d.line} ${d.prop}: ${d.value} — ${why}`),
  );
}

/**
 * CSS that no parser reads as CSS: a string in an .astro file's frontmatter or a style={…}
 * expression. The text rules of the audit before the walk stay on it, so nothing they caught is lost.
 */
const TEXT_RULES = [
  /135deg/,
  /125deg/,
  /inset 1px 1px/,
  /to bottom right/,
  /255 255 255/,
  /translate: -0\.4px -0\.4px/,
  /brightness\(0\.(9|62)\)/,
  /rgb\(0 0 0/,
  /253 252 247/,
];

function textFindings(sources: { file: string; text: string }[]): string[] {
  return sources.flatMap(({ file, text }) =>
    TEXT_RULES.flatMap((rule) =>
      [...text.matchAll(new RegExp(rule, 'g'))].map(
        (m) => `${file}:${lineAt(text, m.index)} ${m[0]} — a fixed light in a string`,
      ),
    ),
  );
}

const FIXTURE = 'tools/lib/__fixtures__/light.css';

describe('no hard-coded light (spec § 4.2 audit)', () => {
  const declarations = cssDeclarations().filter((d) => !GENERATED.test(d.file));

  it('walks every stylesheet and component', () => {
    const names = new Set(declarations.map((d) => d.file));
    expect(names).toContain('src/components/materials/materials.css');
    expect(names).toContain('src/components/PaperButton.astro');
    expect(names).toContain('src/styles/base.css');
    expect(names.size).toBeGreaterThan(8);
  });

  it('no declaration has a fixed light angle, bevel offset, white or black literal', () => {
    expect(lightFindings(declarations)).toEqual([]);
  });

  it('no string in an .astro file has one either', () => {
    expect(textFindings(codeOutsideCss())).toEqual([]);
  });

  it('catches white and black in any notation, and the angle either way round', () => {
    // every declaration of the fixture's first rule is a finding, none of its second rule is
    const found = lightFindings(cssDeclarations([FIXTURE])).map((f) =>
      f.replace(/^[^:]+:(\d+) .* — /, '$1 '),
    );
    expect(found).toEqual([
      '3 #fff is white: the light is --light-rgb',
      '4 #ffffff is white: the light is --light-rgb',
      '5 #ffff is white: the light is --light-rgb',
      '6 white is white: the light is --light-rgb',
      '7 rgb(255, 255, 255) is white: the light is --light-rgb',
      '8 rgb(255 255 255 / 0.4) is white: the light is --light-rgb',
      '9 rgba(255, 255, 255, 0.5) is white: the light is --light-rgb',
      '10 hsl(0 0% 100%) is white: the light is --light-rgb',
      '11 255 255 255 is white: the light is --light-rgb',
      '12 0 0 0 is black: a shadow is --shadow-rgb',
      '13 rgba(0, 0, 0, 0.2) is black: a shadow is --shadow-rgb',
      '14 135deg is a fixed light angle: use --light-angle(-local)',
      '15 -135deg is a fixed light angle: use --light-angle(-local)',
      '16 225deg is a fixed light angle: use --light-angle(-local)',
      '17 0.375turn is a fixed light angle: use --light-angle(-local)',
      '18 a fixed gradient direction to the light: use --light-angle',
      '19 brightness(90%) is a fixed face brightness: use --face-*-light',
      '20 a fixed bevel offset: use --light-dx/dy',
      "21 #fdfcf7 is the light's colour: read --light-rgb",
      '22 rgb(0 0 0 / var(--lift-alpha)) is black: a shadow is --shadow-rgb',
      '23 rgba(255, 255, 255, var(--gloss-alpha)) is white: the light is --light-rgb',
      '24 hsl(0 0% 100% / calc(var(--gloss-alpha) * 2)) is white: the light is --light-rgb',
    ]);
    // the message names the file, the line and the declaration
    expect(lightFindings(cssDeclarations([FIXTURE]))[0]).toBe(
      `${FIXTURE}:3 --a: #fff — #fff is white: the light is --light-rgb`,
    );
  });

  it('catches the compact notations a formatter would spread out', () => {
    const { declarations } = parseCss(
      '.a{--e:rgb(255,255,255);--g:rgba(255,255,255,.5);--h:255,255,255;color:WHITE;background:#FFF}',
      'x.css',
    );
    expect(lightFindings(declarations)).toHaveLength(5);
  });

  it('catches a fixed shade and a shadow that does not read the light', () => {
    const found = (css: string, file = 'x.css') => lightFindings(parseCss(css, file).declarations);
    expect(found('.a { filter: brightness(0.72); }')).toEqual([
      'x.css:1 filter: brightness(0.72) — brightness(0.72) is a fixed face brightness: use --face-*-light',
    ]);
    expect(found('.a { filter: brightness(85%); }')).toHaveLength(1);
    expect(found('.a { filter: contrast(0.88) saturate(0.7) brightness(1.06); }')).toEqual([]);
    expect(found('.a { filter: brightness(var(--face-bottom-light)); }')).toEqual([]);
    expect(found('.a { filter: drop-shadow(0 1px 1.5px rgb(var(--shadow-rgb) / 0.28)); }')).toEqual(
      [
        'x.css:1 filter: drop-shadow(0 1px 1.5px rgb(var(--shadow-rgb) / 0.28)) — a shadow that does not read the light: use --lift-N',
      ],
    );
    expect(
      found(
        ':root { --lift-1: drop-shadow(0 0 0.25px rgb(var(--shadow-rgb) / 0.3)); }',
        'src/styles/tokens.css',
      ),
    ).toEqual([]);
  });

  it('keeps the old rules for CSS in strings, with the line', () => {
    const text = "---\nconst look = `--x: 0 0 0`;\nconst glow = 'rgb(255 255 255 / 0.4)';\n---\n";
    expect(textFindings([{ file: 'x.astro', text }])).toEqual([
      'x.astro:3 255 255 255 — a fixed light in a string',
    ]);
  });
});
