import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  codeOutsideCss,
  cssDeclarations,
  cssRules,
  lineAt,
  parseCss,
  scriptCode,
  type CssDeclaration,
  type CssRule,
} from './lib/css-walk';

/**
 * Every rule lives in a cascade layer (review C2): a rule outside the layers outranks all of them,
 * whatever its selector, and nothing showed it. The layer must be one that Layout.astro declares
 * before any stylesheet arrives: a misspelt name opens a layer of its own above `lab`. Read rule
 * by rule through the CSS walk (tools/lib/css-walk.ts), nesting and every <style> block included.
 *
 * At-rules that hold no style rule may stay outside: `@font-face`, `@property`, `@keyframes` and
 * the `@layer` statement with the order; any other one only on the list below, with why.
 *
 * And no `!important`: a rule that has to win goes in a later layer or wins by its selector.
 */
const LAYOUT = resolve(import.meta.dirname, '../src/layouts/Layout.astro');

/** at-rules whose descriptors are not style rules and never compete with one */
const FREE = /^@(font-face|property|(-\w+-)?keyframes)\b/;

/** at-rules outside the layers, by file, with why */
const UNLAYERED: Record<string, { atRule: string; why: string }[]> = {
  'src/styles/view-transitions.css': [
    {
      atRule: '@view-transition',
      why: 'a page asks for a cross-document transition with a descriptor (navigation: auto), not a style: no rule of a component competes with it',
    },
  ],
};

/** helpers that must outrank every component rule, so they sit in `utilities` */
const UTILITIES = ['.visually-hidden'];

/** `!important` by file, as `selector { prop }`, with why: none today */
const IMPORTANT: Record<string, { why: string; declarations: string[] }> = {};

/** the order Layout.astro declares: `@layer tokens, base, …;` */
function layerOrder(layout = readFileSync(LAYOUT, 'utf8')): string[] {
  const statement = layout.match(/@layer\s+([\w\s,.-]+);/);
  if (!statement) throw new Error('Layout.astro declares no order of cascade layers');
  return statement[1].split(',').map((name) => name.trim());
}

/** the rules and at-rules outside a declared layer, as `file:line what` */
function unlayered(
  rules: CssRule[],
  declarations: CssDeclaration[],
  order: string[],
  allowed = UNLAYERED,
): string[] {
  const found: string[] = [];
  const layerOf = (atRules: string[]) =>
    atRules.find((at) => at.startsWith('@layer '))?.slice('@layer '.length);
  for (const { file, line, selector, atRules } of rules) {
    const layer = layerOf(atRules);
    if (layer === undefined) {
      if (!atRules.some((at) => FREE.test(at))) found.push(`${file}:${line} ${selector}: no layer`);
    } else if (!order.includes(layer.split('.')[0])) {
      found.push(`${file}:${line} ${selector}: layer ${layer} is not in the order`);
    }
  }
  // descriptors straight in an at-rule (selector ''); a style attribute has no at-rule round it
  const seen = new Set<string>();
  for (const { file, line, selector, atRules } of declarations) {
    if (selector || !atRules.length || layerOf(atRules) !== undefined) continue;
    if (atRules.some((at) => FREE.test(at))) continue;
    const atRule = atRules.at(-1)!;
    const key = `${file} ${atRules.join(' ')}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (allowed[file]?.some((a) => atRule.startsWith(a.atRule))) continue;
    found.push(`${file}:${line} ${atRule}: no layer`);
  }
  return found;
}

const ROOT = new Set(['html', ':root', ':global(html)', ':global(:root)']);

/**
 * A later layer that sets on the root what tokens.css sets for a light, a phase or a season
 * (`html[…]`): layers beat specificity, so the later one wins and the light never arrives.
 * One message per later declaration, in their order.
 */
export function rootOverrides(declarations: CssDeclaration[], order: string[]): string[] {
  const layerOf = (d: CssDeclaration) => {
    const at = d.atRules.find((a) => a.startsWith('@layer '));
    return at === undefined ? -1 : order.indexOf(at.slice('@layer '.length).split('.')[0]);
  };
  const tokens = order.indexOf('tokens');
  const sources = declarations.filter(
    (d) =>
      d.file === 'src/styles/tokens.css' && layerOf(d) === tokens && d.selector.startsWith('html['),
  );
  const found: string[] = [];
  for (const d of declarations) {
    if (layerOf(d) <= tokens) continue;
    const parts = d.selector.split(',').map((part) => part.trim());
    if (!parts.some((part) => ROOT.has(part))) continue;
    const source = sources.find((s) => s.prop === d.prop);
    if (!source) continue;
    found.push(
      `${d.file}:${d.line} ${d.prop} on ${d.selector} (layer ${d.atRules.find((a) => a.startsWith('@layer '))!.slice(7)}) outranks ${source.file}:${source.line} ${source.selector} (layer tokens)`,
    );
  }
  return found;
}

/** declarations marked !important, and the word in CSS that lives in strings of the code */
function important(
  declarations: CssDeclaration[],
  code: { file: string; text: string }[],
  allowed = IMPORTANT,
): string[] {
  const excused = (d: CssDeclaration) =>
    allowed[d.file]?.declarations.includes(`${d.selector} { ${d.prop} }`) ?? false;
  return [
    ...declarations
      .filter((d) => d.important && !excused(d))
      .map((d) => `${d.file}:${d.line} ${d.selector} { ${d.prop}: ${d.value} !important }`),
    ...code.flatMap(({ file, text }) =>
      [...text.matchAll(/!\s*important\b/g)].map(
        (m) => `${file}:${lineAt(text, m.index)} !important (in a string)`,
      ),
    ),
  ];
}

describe('cascade layers', () => {
  it('the order is declared once, in Layout.astro', () => {
    expect(layerOrder()).toEqual(['tokens', 'base', 'components', 'utilities', 'lab']);
  });

  it('every top-level rule lives in a cascade layer', () => {
    const rules = cssRules();
    expect(rules.length).toBeGreaterThan(1000);
    expect(unlayered(rules, cssDeclarations(), layerOrder()), 'put the rule in a layer').toEqual(
      [],
    );
  });

  it('the helpers that must outrank a component sit in utilities', () => {
    for (const selector of UTILITIES) {
      const rules = cssRules().filter((r) => r.selector === selector);
      expect(rules.length, selector).toBeGreaterThan(0);
      for (const { file, line, atRules } of rules) {
        expect(atRules, `${file}:${line} ${selector}`).toContain('@layer utilities');
      }
    }
  });

  it('every at-rule left outside has a reason and is still there', () => {
    const declarations = cssDeclarations();
    for (const [file, list] of Object.entries(UNLAYERED)) {
      for (const { atRule, why } of list) {
        expect(why.length, `${file} ${atRule}`).toBeGreaterThan(20);
        const there = declarations.some(
          (d) => d.file === file && !d.selector && d.atRules.at(-1)?.startsWith(atRule),
        );
        expect(there, `${file} ${atRule} is gone: drop it from the list`).toBe(true);
      }
    }
  });

  it('finds a rule outside the layers, in a layer the order lacks, and a stray at-rule', () => {
    const css = [
      '@layer components { .a { color: red; } }',
      '.b { color: blue; }',
      '@media (min-width: 1px) { .c { color: green; } }',
      '@layer componets { .d { color: red; } }',
      '@font-face { font-family: X; src: url(x.woff2); }',
      "@property --p { syntax: '<number>'; inherits: false; initial-value: 0; }",
      '@keyframes k { to { opacity: 1; } }',
      '@page { margin: 1cm; size: A4; }',
      '@layer tokens, base;',
      '@layer components { @layer inner { .e { color: red; } } }',
    ].join('\n');
    const { rules, declarations } = parseCss(css, 'x.css');
    expect(unlayered(rules, declarations, ['tokens', 'base', 'components'])).toEqual([
      'x.css:2 .b: no layer',
      'x.css:3 .c: no layer',
      'x.css:4 .d: layer componets is not in the order',
      'x.css:8 @page: no layer',
    ]);
    // a <style is:global> block of a component is no exception
    const astro = parseCss(
      '<div></div>\n\n<style is:global>\n  .faq { color: red; }\n</style>\n',
      'x.astro',
    );
    expect(unlayered(astro.rules, astro.declarations, ['components'])).toEqual([
      'x.astro:4 .faq: no layer',
    ]);
  });
});

describe('!important', () => {
  it('no !important outside the list', () => {
    const declarations = cssDeclarations();
    expect(declarations.length).toBeGreaterThan(3000);
    expect(
      important(declarations, [...codeOutsideCss(), ...scriptCode()]),
      'win by a later layer or by the selector',
    ).toEqual([]);
  });

  it('every !important on the list has a reason', () => {
    for (const [file, { why }] of Object.entries(IMPORTANT)) {
      expect(why.length, file).toBeGreaterThan(20);
    }
  });

  it('finds !important in a stylesheet, a style block and a string of the code', () => {
    const { declarations } = parseCss(
      '@layer components { .a { display: none !important; color: red; } }',
      'x.css',
    );
    const code = [
      { file: 'x.ts', text: "const s = 'a';\nconst look = `display: none ! important`;" },
    ];
    expect(important(declarations, code)).toEqual([
      'x.css:1 .a { display: none !important }',
      'x.ts:2 !important (in a string)',
    ]);
    // an allowance excuses its own declaration only
    const allow = (one: string) => ({
      'x.css': { why: 'a reason long enough', declarations: [one] },
    });
    expect(important(declarations, [], allow('.a { display }'))).toEqual([]);
    expect(important(declarations, [], allow('.a { color }'))).toHaveLength(1);
  });

  it('a comment of the frontmatter saying !important is no !important, a string is', () => {
    const code = codeOutsideCss(['tools/lib/__fixtures__/important-comments.astro']);
    expect(important([], code)).toEqual([
      'tools/lib/__fixtures__/important-comments.astro:4 !important (in a string)',
    ]);
  });
});

describe('the root of a later layer', () => {
  it('nothing in a later layer sets on the root what tokens.css sets for a light, a phase or a season', () => {
    expect(rootOverrides(cssDeclarations(), layerOrder())).toEqual([]);
  });

  it('the check sees a later root declaration that wins over the night', () => {
    const tokens = parseCss(
      "@layer tokens { html[data-lighting='night'] { color-scheme: dark; --x: 1; } }",
      'src/styles/tokens.css',
    ).declarations;
    const base = parseCss(
      '@layer base { html { color-scheme: light; } :root { --x: 0; } }',
      'src/styles/base.css',
    ).declarations;
    expect(rootOverrides([...tokens, ...base], ['tokens', 'base'])).toEqual([
      "src/styles/base.css:1 color-scheme on html (layer base) outranks src/styles/tokens.css:1 html[data-lighting='night'] (layer tokens)",
      "src/styles/base.css:1 --x on :root (layer base) outranks src/styles/tokens.css:1 html[data-lighting='night'] (layer tokens)",
    ]);
  });
});
