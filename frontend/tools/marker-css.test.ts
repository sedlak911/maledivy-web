import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import {
  cssDeclarations,
  cssRules,
  parseCss,
  type CssDeclaration,
  type CssRule,
} from './lib/css-walk';

/**
 * The marker headings (spec § 4.7, DESIGN.md § Typography), read declaration by declaration
 * (tools/lib/css-walk.ts): which properties the gate sets and what their values may be, not the
 * strings they are written as today. Tuning a value within its rule, or formatting, passes.
 */
interface Sheet {
  declarations: CssDeclaration[];
  rules: CssRule[];
}

const BASE = 'src/styles/base.css';
const TOKENS = ['src/styles/tokens.css', 'src/styles/tokens.generated.css'];

/** the feature gate: both features, nothing else that could open it */
const isGate = (at: string) =>
  at.startsWith('@supports ') &&
  at.includes('(background-clip: text)') &&
  at.includes('(paint-order: stroke fill)') &&
  !/\b(or|not)\b/.test(at);
/** on screen and without forced colours */
const isScreen = (at: string) =>
  at.startsWith('@media ') &&
  /\bscreen\b/.test(at) &&
  at.includes('(forced-colors: none)') &&
  !/\b(or|not)\b|,/.test(at);

const TEXT_FILL = /^(color|-webkit-text-fill-color)$/;
/** every property that carries a colour of the heading's text: fill, edge, decoration, emphasis */
const TEXT_COLOUR =
  /^(color|-webkit-text-fill-color|(-webkit-)?text-stroke(-color)?|text-decoration(-color)?|(-webkit-)?text-emphasis(-color)?|caret-color)$/;
const hasTransparent = (value: string) => /(^|[\s,(])transparent(?=$|[\s,)])/i.test(value);
const MOTION_OR_BLUR =
  /^(text-shadow|(-webkit-)?filter|backdrop-filter|(-webkit-)?animation(-[a-z-]+)?|(-webkit-)?transition(-[a-z-]+)?)$/;
/** a solid fill of the heading colour as a background layer */
const NAVY_FILL = /^linear-gradient\(var\(--color-heading\)( 0 0)?\)$/;

/** the four sides of a padding or margin shorthand */
function sides(value: string): string[] {
  const [top, right = top, bottom = top, left = right] = postcss.list.space(value);
  return [top, right, bottom, left];
}

const negate = (length: string) =>
  length.startsWith('-') ? length.slice(1) : /^0([a-z%]*)$/.test(length) ? length : `-${length}`;

/** the arguments of every :not() of a compound selector, whitespace squashed */
function notArguments(selector: string): string[] {
  const found: string[] = [];
  for (let at = selector.indexOf(':not('); at >= 0; at = selector.indexOf(':not(', at + 1)) {
    let depth = 0;
    let end = at + 4;
    for (; end < selector.length; end++) {
      if (selector[end] === '(') depth++;
      if (selector[end] === ')' && --depth === 0) break;
    }
    found.push(...postcss.list.comma(selector.slice(at + 5, end)));
  }
  return found;
}

/** a selector that spares .flat-ink and anything on dark paper, in each of its parts */
const spares = (selector: string) =>
  postcss.list
    .comma(selector)
    .every((one) => ['.flat-ink', '.on-dark *'].every((n) => notArguments(one).includes(n)));

/** what a heading token is by day: its :root value, through var() to the end */
function dayValue(tokens: CssDeclaration[], name: string, depth = 0): string | undefined {
  const value = tokens.find((d) => d.prop === name && d.selector === ':root')?.value;
  const next = value && /^var\((--[\w-]+)\)$/.exec(value)?.[1];
  return next && depth < 8 ? dayValue(tokens, next, depth + 1) : value;
}

function hexChannels(hex: string | undefined): string | undefined {
  const m = hex && /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return undefined;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(' ');
}

/** everything the marker headings break, as `file:line prop: value — why` or a sentence */
function markerFindings(base: Sheet, tokens: CssDeclaration[]): string[] {
  const found: string[] = [];
  const at = (d: CssDeclaration, why: string) =>
    found.push(`${d.file}:${d.line} ${d.prop}: ${d.value} — ${why}`);
  const gate = base.declarations.filter((d) => d.atRules.some(isGate));
  const gateRules = base.rules.filter((r) => r.atRules.some(isGate));

  // the fill goes transparent only behind the gate, on screen, without forced colours
  const clear = base.declarations.filter(
    (d) => TEXT_FILL.test(d.prop) && d.value.toLowerCase() === 'transparent',
  );
  if (!clear.some((d) => d.atRules.some(isGate))) found.push('no heading gets its marker tile');
  for (const d of clear) {
    if (!(d.atRules.some(isGate) && d.atRules.some(isScreen))) {
      at(d, 'a transparent fill outside the gate, the screen or forced-colors: none');
    }
  }

  // nothing else that carries the text colour is transparent: not the edge, the decoration, the caret
  for (const d of base.declarations) {
    if (TEXT_COLOUR.test(d.prop) && hasTransparent(d.value) && !clear.includes(d)) {
      at(d, 'a transparent colour of the text beyond the one fill the gate allows');
    }
  }

  // the rules that make the fill transparent: a solid navy edge, an opaque tile over a navy fill
  for (const selector of new Set(
    clear.filter((d) => d.atRules.some(isGate)).map((d) => d.selector),
  )) {
    const own = gate.filter((d) => d.selector === selector);
    const last = (prop: RegExp) => own.filter((d) => prop.test(d.prop)).at(-1);
    const where = gateRules.find((r) => r.selector === selector) ?? own[0];
    const stroke = last(/^-webkit-text-stroke$/);
    const width = stroke && /^(\d*\.?\d+)em var\(--color-heading\)$/.exec(stroke.value);
    if (!width || Number(width[1]) <= 0 || Number(width[1]) > 0.05) {
      if (stroke) at(stroke, 'the edge is a thin solid line of --color-heading, up to 0.05em');
      else found.push(`${where.file}:${where.line} ${selector} — no -webkit-text-stroke edge`);
    }
    const paint = last(/^paint-order$/);
    if (!paint || postcss.list.space(paint.value)[0] !== 'stroke') {
      found.push(`${where.file}:${where.line} ${selector} — paint-order must put the stroke first`);
    }
    const clip = last(/^(-webkit-)?background-clip$/);
    if (!clip || !postcss.list.comma(clip.value).every((layer) => layer === 'text')) {
      found.push(`${where.file}:${where.line} ${selector} — background-clip must be text`);
    }
    const image = last(/^background(-image)?$/);
    const layers = image ? postcss.list.comma(image.value) : [];
    const tile = layers.indexOf('var(--tex-marker)');
    const fill = layers.findIndex((layer) => NAVY_FILL.test(layer));
    if (!image || tile < 0 || fill < 0 || tile > fill) {
      found.push(
        `${where.file}:${where.line} ${selector} — the --tex-marker tile lies over a solid --color-heading fill`,
      );
    }
    // the padding keeps diacritics and descenders unclipped, the margin gives the space back
    const padding = last(/^padding$/);
    const margin = last(/^margin$/);
    if (!padding || !margin) {
      found.push(
        `${where.file}:${where.line} ${selector} — padding and a margin that takes it back`,
      );
    } else if (sides(margin.value).some((m, i) => m !== negate(sides(padding.value)[i]))) {
      at(margin, `the margin must take the padding back (${padding.value})`);
    }
    if (padding && [0, 2].some((side) => !(parseFloat(sides(padding.value)[side]) > 0))) {
      at(padding, 'diacritics and descenders need room above and below');
    }
  }

  for (const rule of gateRules) {
    if (!spares(rule.selector)) {
      found.push(`${rule.file}:${rule.line} ${rule.selector} — spare .flat-ink and .on-dark *`);
    }
  }

  // WebKit ignored blend modes under background-clip: text until 2026: grey headings at 3 : 1
  for (const d of gate.filter((d) => /^(-webkit-)?background-blend-mode$/.test(d.prop))) {
    at(d, 'no blend mode under background-clip: text');
  }

  // a child of a heading inherits the transparent colour and gets a solid one back
  const kids = gateRules.filter((r) =>
    postcss.list.comma(r.selector).every((one) => / > \*$/.test(one)),
  );
  if (
    !kids.some((r) =>
      gate.some(
        (d) =>
          d.selector === r.selector && d.prop === 'color' && d.value === 'var(--color-heading)',
      ),
    )
  ) {
    found.push('a child of a marker heading gets color: var(--color-heading) back');
  }

  const selection = gateRules.filter((r) =>
    postcss.list.comma(r.selector).every((one) => one.endsWith('::selection')),
  );
  if (
    !selection.some((r) =>
      gate.some(
        (d) =>
          d.selector === r.selector &&
          d.prop === '-webkit-text-fill-color' &&
          /^var\(--[\w-]+\)$/.test(d.value),
      ),
    )
  ) {
    found.push('selected text of a marker heading gets a fill colour of its own');
  }

  for (const d of gate) {
    if (MOTION_OR_BLUR.test(d.prop) || /feTurbulence|blur\(/.test(d.value)) {
      at(d, 'a heading is never blurred or animated');
    }
  }

  // the tokens of the gate, every definition of each (a second one would win the cascade)
  const check = (name: string, ok: (value: string) => boolean, rule: string) => {
    const definitions = tokens.filter((d) => d.prop === name);
    if (!definitions.length) found.push(`${name} is not declared`);
    for (const d of definitions) if (!ok(d.value)) at(d, rule);
  };
  check(
    '--tex-marker',
    (v) => /^url\((['"]?)\/textures\/marker-1024\.webp\1\)$/.test(v),
    'the opaque tile /textures/marker-1024.webp',
  );
  check('--marker-size', (v) => /^\d*\.?\d+em$/.test(v) && parseFloat(v) > 0, 'a size in em');
  for (const name of ['--marker-veil-md', '--marker-veil-sm']) {
    check(name, (v) => /^\d*\.?\d+$/.test(v) && Number(v) <= 1, 'an alpha between 0 and 1');
  }
  const navy = hexChannels(dayValue(tokens, '--color-heading'));
  check(
    '--heading-rgb',
    (v) => v === navy,
    `--color-heading by day as a triplet (${navy ?? 'not a hex colour'})`,
  );
  return found;
}

const sheet = (files: string[]): Sheet => ({
  declarations: cssDeclarations(files),
  rules: cssRules(files),
});

const SHIFTED = 'tools/lib/__fixtures__/marker-shifted.css';
const BROKEN = 'tools/lib/__fixtures__/marker-broken.css';

describe('marker headings CSS (spec § 4.7)', () => {
  it('base.css and the tokens keep every rule of the marker headings', () => {
    expect(markerFindings(sheet([BASE]), cssDeclarations(TOKENS))).toEqual([]);
  });

  it('a value tuned within its rule passes (review focus 2)', () => {
    // the old test failed on each of these: it read exact strings
    const read = (f: string) => readFileSync(resolve(import.meta.dirname, '..', f), 'utf8');
    const swap = (text: string, pairs: [string, string][]) =>
      pairs.reduce((t, [from, to]) => {
        expect(t, from).toContain(from);
        return t.replace(from, to);
      }, text);
    const base = parseCss(
      swap(read(BASE), [
        ['padding: 0.25em 0.1em;', 'padding: 0.3em 0.12em;'],
        ['margin: -0.25em -0.1em;', 'margin: -0.3em -0.12em;'],
        ['0.012em var(--color-heading)', '0.02em var(--color-heading)'],
        [':not(.flat-ink, .on-dark *)', ':not(.on-dark *, .flat-ink)'],
        [
          '-webkit-text-fill-color: var(--paper-cream)',
          '-webkit-text-fill-color: var(--paper-white)',
        ],
      ]),
      BASE,
    );
    const tokens = parseCss(
      swap(read(TOKENS[0]), [
        ['--marker-size: 8em;', '--marker-size: 9.5em;'],
        ['--marker-veil-md: 0.2;', '--marker-veil-md: 0.25;'],
        ['--marker-veil-sm: 0.5;', '--marker-veil-sm: 0.45;'],
      ]),
      TOKENS[0],
    );
    expect(markerFindings(base, [...tokens.declarations, ...cssDeclarations([TOKENS[1]])])).toEqual(
      [],
    );
    // a sheet written another way, with another navy and its triplet, passes too
    expect(markerFindings(sheet([SHIFTED]), cssDeclarations([SHIFTED]))).toEqual([]);
  });

  it('a value that breaks its rule fails, with its line', () => {
    expect(markerFindings(sheet([BROKEN]), cssDeclarations([BROKEN]))).toEqual([
      `${BROKEN}:34 color: transparent — a transparent fill outside the gate, the screen or forced-colors: none`,
      `${BROKEN}:19 -webkit-text-stroke: 0.012em var(--ink-coral) — the edge is a thin solid line of --color-heading, up to 0.05em`,
      `${BROKEN}:15 :is(.display-hero, .display-lg):not(.flat-ink) — the --tex-marker tile lies over a solid --color-heading fill`,
      `${BROKEN}:17 margin: -0.25em -0.1em — the margin must take the padding back (0.3em 0.1em)`,
      `${BROKEN}:15 :is(.display-hero, .display-lg):not(.flat-ink) — spare .flat-ink and .on-dark *`,
      `${BROKEN}:23 background-blend-mode: multiply — no blend mode under background-clip: text`,
      'a child of a marker heading gets color: var(--color-heading) back',
      'selected text of a marker heading gets a fill colour of its own',
      `${BROKEN}:24 text-shadow: 0 1px 0 var(--paper-cream) — a heading is never blurred or animated`,
      `${BROKEN}:5 --tex-marker: url('/textures/marker-512.png') — the opaque tile /textures/marker-1024.webp`,
      `${BROKEN}:6 --marker-size: 120px — a size in em`,
      `${BROKEN}:7 --marker-veil-md: 1.2 — an alpha between 0 and 1`,
      `${BROKEN}:9 --heading-rgb: 18 48 74 — --color-heading by day as a triplet (18 52 86)`,
    ]);
  });

  it('every definition of a token of the gate is checked, not the first', () => {
    const tokens = cssDeclarations(TOKENS);
    const later = parseCss(
      ':root { --marker-size: 120px; --tex-marker: url(/x.png); }',
      'later.css',
    );
    expect(markerFindings(sheet([BASE]), [...tokens, ...later.declarations])).toEqual([
      'later.css:1 --tex-marker: url(/x.png) — the opaque tile /textures/marker-1024.webp',
      'later.css:1 --marker-size: 120px — a size in em',
    ]);
  });

  it('transparent is caught in every property that carries the text colour', () => {
    const css = `@layer base {
      .display-md { -webkit-text-stroke: 0.01em transparent; }
      .display-lg { text-decoration-color: Transparent; }
      .display-sm { -webkit-text-stroke-color: transparent; caret-color: transparent; }
      .display-xs { background: transparent; text-decoration: underline transparent; }
    }`;
    const base = parseCss(css, 'c.css');
    const found = markerFindings({ ...base, rules: [] }, cssDeclarations(TOKENS)).filter((f) =>
      f.startsWith('c.css'),
    );
    expect(found.map((f) => f.split(' — ')[0])).toEqual([
      'c.css:2 -webkit-text-stroke: 0.01em transparent',
      'c.css:3 text-decoration-color: Transparent',
      'c.css:4 -webkit-text-stroke-color: transparent',
      'c.css:4 caret-color: transparent',
      'c.css:5 text-decoration: underline transparent',
    ]);
  });
});
