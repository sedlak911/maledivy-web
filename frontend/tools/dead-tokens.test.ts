import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  codeOutsideCss,
  cssDeclarations,
  lineAt,
  parseCss,
  scriptCode,
  type CssDeclaration,
} from './lib/css-walk';

/**
 * No token nobody reads (review C3). Every custom property the token sheets define is read
 * somewhere: by a `var()` in CSS, in a style an .astro file or a script writes, or by a script that
 * asks for its value (`getPropertyValue`). A read counts only from what is itself alive: a token
 * read by nothing but another dead token is dead too.
 *
 * Some names are composed in code (`var(--edge-${edge}-top-${variant})`): CSS cannot index a token
 * by number, so materials/types.ts picks one by seed. Each composed name reaches the family of one
 * generated sheet, and the head it starts with is listed below with why. The ones DESIGN.md defines
 * because the design.md format asks for them stay unread, listed with why (decision 3 of plan 7A).
 */
const SHEETS = [
  'src/styles/tokens.css',
  'src/styles/tokens.generated.css',
  'src/styles/edges.generated.css',
  'src/styles/motion.generated.css',
];

/** the colours of `PaperColor` in materials/types.ts as tokens, `--paper-cream` and so on */
function paperColors(
  types = readFileSync(
    resolve(import.meta.dirname, '../src/components/materials/types.ts'),
    'utf8',
  ),
): string[] {
  const union = /export type PaperColor =([^;]*);/.exec(types)?.[1] ?? '';
  const colours = [...union.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/'([\w-]+)'/g)].map(
    (m) => `--paper-${m[1]}`,
  );
  if (!colours.length) throw new Error('materials/types.ts holds no PaperColor union');
  return colours;
}

/** how names composed in code begin: the sheet whose tokens they reach, and why they are composed */
const COMPOSED: Record<string, { sheet: string; why: string; allowed?: string[] }> = {
  '--edge-': {
    sheet: 'src/styles/edges.generated.css',
    why: 'Paper, Cardboard, the rip and the tape pick one of three strip profiles by seed (materials/types.ts); CSS cannot index a token by number',
  },
  '--paper-': {
    sheet: 'src/styles/tokens.generated.css',
    why: 'a piece takes its paper colour from a prop (materials/types.ts, PaperTape, hardware.ts, FramedPhoto): the colour is data of the page',
    // only a colour the type of a paper allows is reachable by such a name; the rest need a read of their own
    allowed: paperColors(),
  },
  '--mask-': {
    sheet: 'src/components/materials/shapes.ts',
    why: 'the three cuts of a shape laid many times over: sharedCuts declares them once on the element round the copies and each copy takes one by its seed; no token sheet holds them',
  },
};

/** what DESIGN.md defines for the design.md format and the site does not read */
const FOR_DESIGN_MD: Record<string, string> = {
  '--color-primary':
    "the format's one colour it requires (lint rule missing-primary): the ink of the headings, read on the site as --color-heading",
  '--color-secondary':
    "the format's second key colour role (spec color_roles), the yellow of the CTA, read on the site as --color-cta",
  '--color-surface-alt':
    'component card-parchment references {colors.surface-alt}, the format fails a reference that does not resolve (broken-ref), and tokens-from-design checks text on it at 7:1',
  '--color-shadow':
    'component shadow-layer references {colors.shadow} and generate-brand.ts draws the shadows of the kit from it; CSS takes the colour as channels for an alpha (--shadow-table-rgb)',
  '--rounded-none':
    'components button-primary, button-secondary and input reference {rounded.none} (§ Shapes: no radius is the norm); a cut piece has no radius to set',
};

interface Token {
  name: string;
  file: string;
  line: number;
}

interface Code {
  file: string;
  text: string;
}

const show = ({ name, file, line }: Token) => `${file}:${line} ${name}`;

/** the first definition of every custom property of the sheets */
function tokensOf(definitions: CssDeclaration[]): Token[] {
  const first = new Map<string, Token>();
  for (const { prop, file, line } of definitions) {
    if (prop.startsWith('--') && !first.has(prop)) first.set(prop, { name: prop, file, line });
  }
  return [...first.values()];
}

/**
 * Every name composed in a text, `--edge-${…}-top-${…}`, as its literal head and a pattern of the
 * whole name (an expression in it stands for a part of a name).
 */
function composed(text: string): { head: string; pattern: RegExp; at: number }[] {
  const found: { head: string; pattern: RegExp; at: number }[] = [];
  for (const m of text.matchAll(/var\(\s*(--[\w-]*)\$\{/g)) {
    let i = m.index + m[0].length - 2;
    let source = escape(m[1]);
    while (i < text.length) {
      if (text.startsWith('${', i)) {
        let depth = 0;
        for (; i < text.length; i++) {
          if (text[i] === '{') depth++;
          else if (text[i] === '}' && --depth === 0) break;
        }
        i++;
        source += '[\\w-]+';
      } else if (/[\w-]/.test(text[i])) {
        source += escape(text[i++]);
      } else break;
    }
    found.push({ head: m[1], pattern: new RegExp(`^${source}$`), at: m.index });
  }
  return found;
}

const escape = (s: string) => s.replace(/[-]/g, '\\-');

/** the listed beginning a composed name starts with */
const listedHead = (head: string, heads = COMPOSED) =>
  Object.keys(heads).find((listed) => head.startsWith(listed));

/** names read straight: `var(--x)`, or a script asking for `getPropertyValue('--x')` */
function readsIn(text: string): string[] {
  return [
    ...[...text.matchAll(/var\(\s*(--[\w-]+)(?![\w-]|\$\{)/g)].map((m) => m[1]),
    ...[...text.matchAll(/getPropertyValue\(\s*['"`](--[\w-]+)['"`]\s*\)/g)].map((m) => m[1]),
  ];
}

/**
 * The tokens of the sheets that nothing alive reads. Alive is a token read outside the value of a
 * token (by a property, a style in code, a script), and then every token read in the value of an
 * alive one. A composed name reads the tokens of its family it fits.
 */
function deadTokens(
  definitions: CssDeclaration[],
  declarations: CssDeclaration[],
  code: Code[],
  composedHeads = COMPOSED,
): Token[] {
  const tokens = tokensOf(definitions);
  const names = new Set(tokens.map((t) => t.name));
  const family = new Map<string, Set<string>>(); // sheet → the tokens it defines
  for (const { prop, file } of definitions) {
    if (!family.has(file)) family.set(file, new Set());
    family.get(file)!.add(prop);
  }
  const read = (text: string) => [
    ...readsIn(text).filter((name) => names.has(name)),
    ...composed(text).flatMap(({ head, pattern }) => {
      const listed = composedHeads[listedHead(head, composedHeads) ?? ''];
      return [...(family.get(listed?.sheet ?? '') ?? [])].filter(
        (name) => pattern.test(name) && (!listed.allowed || listed.allowed.includes(name)),
      );
    }),
  ];
  const alive = new Set<string>();
  const readBy = new Map<string, string[]>(); // a token → the tokens its values read
  for (const { prop, value } of declarations) {
    if (names.has(prop)) readBy.set(prop, [...(readBy.get(prop) ?? []), ...read(value)]);
    else for (const name of read(value)) alive.add(name);
  }
  for (const { text } of code) for (const name of read(text)) alive.add(name);
  const queue = [...alive];
  while (queue.length) {
    for (const name of readBy.get(queue.pop()!) ?? []) {
      if (!alive.has(name)) {
        alive.add(name);
        queue.push(name);
      }
    }
  }
  return tokens.filter((t) => !alive.has(t.name));
}

const site = () => {
  const declarations = cssDeclarations();
  return {
    definitions: declarations.filter((d) => SHEETS.includes(d.file)),
    declarations,
    code: [...codeOutsideCss(), ...scriptCode()],
  };
};

describe('tokens', () => {
  it('every custom property of the tokens is read somewhere', () => {
    const { definitions, declarations, code } = site();
    expect(tokensOf(definitions).length).toBeGreaterThan(250);
    const dead = deadTokens(definitions, declarations, code).filter(
      (t) => !(t.name in FOR_DESIGN_MD),
    );
    expect(dead.map(show), 'nothing reads it: remove it (DESIGN.md for a generated one)').toEqual(
      [],
    );
  });

  it('what stays for design.md is in DESIGN.md, has a reason and is still unread', () => {
    const { definitions, declarations, code } = site();
    const dead = new Set(deadTokens(definitions, declarations, code).map((t) => t.name));
    for (const [name, why] of Object.entries(FOR_DESIGN_MD)) {
      expect(why.length, name).toBeGreaterThan(20);
      const generated = definitions.some(
        (d) => d.prop === name && d.file === 'src/styles/tokens.generated.css',
      );
      expect(generated, `${name} is not generated from DESIGN.md`).toBe(true);
      expect(dead.has(name), `${name} is read now: drop it from the list`).toBe(true);
    }
  });

  it('every name composed in code has its head on the list, and every listed head is composed', () => {
    const { declarations, code } = site();
    const texts = [...declarations.map((d) => ({ file: d.file, text: d.value })), ...code];
    const heads = new Set<string>();
    const unlisted: string[] = [];
    for (const { file, text } of texts) {
      for (const { head, at } of composed(text)) {
        const listed = listedHead(head);
        if (listed) heads.add(listed);
        else unlisted.push(`${file}:${lineAt(text, at)} ${head}`);
      }
    }
    expect(unlisted, 'a composed name the list does not know').toEqual([]);
    expect([...heads].sort(), 'a listed beginning nobody composes').toEqual(
      Object.keys(COMPOSED).sort(),
    );
    for (const [head, { why }] of Object.entries(COMPOSED)) {
      expect(why.length, head).toBeGreaterThan(20);
    }
  });

  it('a token read by a dead one, or named in a comment, is dead; a composed name keeps its family', () => {
    const sheet = parseCss(
      [
        '@layer tokens {',
        '  :root {',
        '    --a: 1px;',
        '    --b: var(--a);',
        '    --c: 2px;',
        '    --d: 3;',
        '    --in-a-block-comment: 4;',
        '    --edge-torn-top-1: url(a.svg);',
        '    --edge-torn-amp: 8px;',
        '    --paper-sun: #f6c445;',
        '  }',
        '}',
      ].join('\n'),
      'src/styles/edges.generated.css',
    ).declarations;
    const component = parseCss('.x { margin: var(--c); }', 'x.css').declarations;
    const code = scriptCode(['tools/lib/__fixtures__/script-code.ts']);
    const own = { '--edge-': COMPOSED['--edge-'] };
    const dead = deadTokens(sheet, [...sheet, ...component], code, own).map((t) => t.name);
    // --a only feeds --b, which nobody reads; the script names one in a comment only; its composed
    // --edge-…-top-1 reaches its family but not the amplitude, and --paper-sun is no edge
    expect(dead).toEqual([
      '--a',
      '--b',
      '--d',
      '--in-a-block-comment',
      '--edge-torn-amp',
      '--paper-sun',
    ]);
    // a script asking for the value reads it
    const asked = [{ file: 'x.ts', text: "style.getPropertyValue('--d')" }];
    expect(
      deadTokens(sheet, [...sheet, ...component], asked, own).map((t) => t.name),
    ).not.toContain('--d');
  });

  it('a token only a comment of the frontmatter or a script names is not read', () => {
    const [{ text }] = codeOutsideCss(['tools/lib/__fixtures__/frontmatter-comments.astro']);
    expect(readsIn(text).sort()).toEqual(['--read-by-a-script', '--read-in-a-string']);
    expect(text).toContain('https://example.org/a//b');
    expect(text).not.toContain('!important');
  });

  it('a composed paper name keeps alive only the colours PaperColor allows', () => {
    const colours = paperColors("export type PaperColor = /** a note */ | 'sun' | 'palm-dark';");
    expect(colours).toEqual(['--paper-sun', '--paper-palm-dark']);
    expect(paperColors()).toContain('--paper-cream');
    const sheet = parseCss(
      ':root { --paper-sun: #f6c445; --paper-dusk: #f0a67a; --paper-palm-dark: #2f6b35; }',
      'src/styles/tokens.generated.css',
    ).declarations;
    const code = [{ file: 'x.ts', text: 'const s = `--c: var(--paper-${color})`;' }];
    const own = { '--paper-': { ...COMPOSED['--paper-'], allowed: colours } };
    expect(deadTokens(sheet, sheet, code, own).map((t) => t.name)).toEqual(['--paper-dusk']);
  });
});
