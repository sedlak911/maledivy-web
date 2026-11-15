import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/**
 * Every Czech word the site shows lives in src/i18n/cs.json, the one place to change it (code
 * review A7, plan 6A decision 5). Measured as words with Czech diacritics outside comments, in each
 * .astro file outside the lab and in lib/format.ts: a lone word without any slips through, a Czech
 * sentence hardly ever does.
 */
const ROOT = join(import.meta.dirname, '..');

/** files that keep their words, each with its reason */
const EXCEPTIONS: Record<string, string> = {
  'src/theme/2027/Pribeh.astro':
    "the year's theme brings its own words and is swapped as a whole (theme/current.ts); the story is a sample until the owner brings it",
};

const CZECH = /\p{L}*[áčďéěíňóřšťúůýž]\p{L}*/giu;

/** the markup without its comments: HTML and {/* *\/} ones (script code goes to stringsOf instead) */
export function withoutComments(source: string): string {
  return source.replace(/<!--[\s\S]*?-->/g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
}

/**
 * The text of every string and template part in TypeScript code, found by the TypeScript scanner:
 * comments are trivia it skips, and a // inside a template string stays part of the string.
 */
export function stringsOf(code: string): string[] {
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    ts.LanguageVariant.Standard,
    code,
  );
  const found: string[] = [];
  const templates: number[] = []; // brace depth of each open ${ }
  let depth = 0;
  let previous = ts.SyntaxKind.Unknown;
  // after one of these a slash divides, after anything else it starts a regular expression
  const operand = new Set([
    ts.SyntaxKind.Identifier,
    ts.SyntaxKind.NumericLiteral,
    ts.SyntaxKind.StringLiteral,
    ts.SyntaxKind.CloseParenToken,
    ts.SyntaxKind.CloseBracketToken,
    ts.SyntaxKind.CloseBraceToken,
    ts.SyntaxKind.NoSubstitutionTemplateLiteral,
    ts.SyntaxKind.TemplateTail,
    ts.SyntaxKind.ThisKeyword,
  ]);
  for (let kind = scanner.scan(); kind !== ts.SyntaxKind.EndOfFileToken; kind = scanner.scan()) {
    if (kind === ts.SyntaxKind.OpenBraceToken) depth += 1;
    if (kind === ts.SyntaxKind.CloseBraceToken) {
      if (templates.at(-1) === depth) {
        templates.pop();
        kind = scanner.reScanTemplateToken(false);
      } else {
        depth -= 1;
      }
    }
    if (
      (kind === ts.SyntaxKind.SlashToken || kind === ts.SyntaxKind.SlashEqualsToken) &&
      !operand.has(previous)
    ) {
      kind = scanner.reScanSlashToken();
    }
    if (
      kind === ts.SyntaxKind.StringLiteral ||
      kind === ts.SyntaxKind.NoSubstitutionTemplateLiteral ||
      kind === ts.SyntaxKind.TemplateMiddle ||
      kind === ts.SyntaxKind.TemplateTail ||
      kind === ts.SyntaxKind.TemplateHead
    ) {
      found.push(scanner.getTokenValue());
    }
    if (kind === ts.SyntaxKind.TemplateHead || kind === ts.SyntaxKind.TemplateMiddle) {
      templates.push(depth);
    }
    if (kind !== ts.SyntaxKind.WhitespaceTrivia && kind !== ts.SyntaxKind.NewLineTrivia) {
      previous = kind;
    }
  }
  return found;
}

const cssWithoutComments = (style: string) => style.replace(/\/\*[\s\S]*?\*\//g, '');

/** an .astro file: its frontmatter and scripts are code, the rest is markup */
function textOf(file: string, source: string): string {
  if (!file.endsWith('.astro')) return stringsOf(source).join('\n');
  const code: string[] = [];
  const markup = source
    .replace(/^---\n([\s\S]*?)\n---/, (_all, body: string) => {
      code.push(body);
      return '';
    })
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/g, (_all, body: string) => {
      code.push(body);
      return '';
    });
  return [
    withoutComments(markup).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, cssWithoutComments),
    ...code.flatMap(stringsOf),
  ].join('\n');
}

/**
 * Czech words that English comments, identifiers and strings never use (not "a", "to", "by", "no"
 * or "pro", which are English too). A string or a text of markup with three words or more, two of
 * them from this list, is a Czech sentence, with or without diacritics (code review Z68).
 */
const STOP_WORDS = new Set(
  (
    'je jsou jsem jsme byl byla bylo byt se na nebo kde jak ale uz kdyz ze tak take jeste ' +
    'ktery ktera ktere mezi pred pri podle bez nas vas muzete mate budete'
  )
    .split(' ')
    .concat('už když že také ještě který která které před při náš váš můžete máte být'.split(' ')),
);

/** the strings of code and the texts and attribute values of markup, as written */
function sayings(file: string, source: string): string[] {
  if (!file.endsWith('.astro')) return stringsOf(source);
  const code: string[] = [];
  const markup = source
    .replace(/^---\n([\s\S]*?)\n---/, (_all, body: string) => {
      code.push(body);
      return '';
    })
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/g, (_all, body: string) => {
      code.push(body);
      return '';
    });
  const text = withoutComments(markup)
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '')
    .replace(/\{[^{}]*\}/g, ' ')
    .split(/<[^>]*>/)
    .concat([...markup.matchAll(/="([^"{}]*)"/g)].map((m) => m[1]!));
  return [...text, ...code.flatMap(stringsOf)];
}

const normal = (word: string) => word.normalize('NFD').replace(/\p{M}/gu, '');
const PLAIN_STOP_WORDS = new Set([...STOP_WORDS].map(normal));

/** the sayings of a file that read as a Czech sentence */
export function czechSentences(file: string, source: string): string[] {
  return sayings(file, source)
    .map((text) => text.trim())
    .filter((text) => {
      const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
      const stops = words.filter((word) => PLAIN_STOP_WORDS.has(normal(word)));
      return words.length >= 3 && stops.length >= 2;
    });
}

const czechWords = (file: string, source: string) => [
  ...new Set(textOf(file, source).match(CZECH) ?? []),
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
const measured = () => [
  ...walk(join(ROOT, 'src'))
    .map((file) => relative(ROOT, file).split(sep).join('/'))
    .filter(
      (file) =>
        !file.startsWith('src/lab/') &&
        !file.endsWith('.test.ts') &&
        (file.endsWith('.astro') || /^src\/(lib|scripts|pages)\/[^/]+\.ts$/.test(file)),
    ),
];

describe('every Czech word lives in cs.json (A7)', () => {
  it('no component, page or format.ts says a Czech word of its own', () => {
    const found = measured()
      .filter((file) => !(file in EXCEPTIONS))
      .flatMap((file) => {
        const words = czechWords(file, read(file));
        return words.length > 0 ? [`${file}: ${words.join(', ')}`] : [];
      });
    expect(found).toEqual([]);
  });

  it('no sentence without diacritics either: stop words, three words, two of them Czech', () => {
    const found = measured()
      .filter((file) => !(file in EXCEPTIONS))
      .flatMap((file) => czechSentences(file, read(file)).map((text) => `${file}: ${text}`));
    expect(found).toEqual([]);
  });

  it('the sentence measure falls on Czech without diacritics and lets English through', () => {
    const czech = [
      '---',
      "const a = 'Tabor je na kopci';",
      '---',
      '<p>Kde se vzala voda</p>',
      '<img alt="Dite jak se spi">',
    ].join('\n');
    expect(czechSentences('x.astro', czech).sort()).toEqual([
      'Dite jak se spi',
      'Kde se vzala voda',
      'Tabor je na kopci',
    ]);
    expect(czechSentences('x.ts', 'const s = "Zbyva mist, kdyz je plno";')).toHaveLength(1);
    const english = [
      '---',
      '// Tabor je na kopci, a comment',
      "const a = 'to be or not to be, a list of items by name';",
      "const b = 'no match for this one';",
      '---',
      '<!-- Kde se vzala voda -->',
      '<p>Hello world</p>',
    ].join('\n');
    expect(czechSentences('x.astro', english)).toEqual([]);
  });

  it('each exception still has words to excuse', () => {
    for (const file of Object.keys(EXCEPTIONS)) {
      expect(czechWords(file, read(file)).length, file).toBeGreaterThan(0);
    }
  });

  it('the measure skips comments and finds words in markup, attributes and code', () => {
    const source = [
      '---',
      "const site = 'https://dt-maledivy.cz/'; // Čtrnáct dní",
      'const text = `zbývá ${n} míst`;',
      '---',
      '<!-- Dětský tábor -->',
      '{/* Tábor */}',
      '<p title="Léto">Ahoj</p>',
      '<h2>Tým</h2>',
      '<script>',
      "  const x = 'Šíp'; /* Řeka */",
      '</script>',
    ].join('\n');
    expect(czechWords('x.astro', source)).toEqual(['Léto', 'Tým', 'zbývá', 'míst', 'Šíp']);
  });

  it('a // inside a template string is no comment, so the words after it count', () => {
    const code = 'const a = `https://x.cz/ // zbývá ${n} // míst`; // Čtrnáct';
    expect(stringsOf(code)).toEqual(['https://x.cz/ // zbývá ', ' // míst']);
    expect(czechWords('x.ts', code)).toEqual(['zbývá', 'míst']);
  });

  it('strings in a .ts file count, comments, names and regular expressions do not', () => {
    const code = [
      '/** Řádek */',
      'const žluťoučký = 1; // Kůň',
      'const re = /[á"]+/g; const d = a / 2;',
      "const s = 'Ještě' + \"Dál\" + `Už ${f({ k: 'Tři' })} a ${g} Dost`;",
    ].join('\n');
    expect(stringsOf(code)).toEqual(['Ještě', 'Dál', 'Už ', 'Tři', ' a ', ' Dost']);
  });

  it('the site speaks one language: astro.config.ts sets up no i18n routing', () => {
    expect(read('astro.config.ts')).not.toMatch(/^\s*i18n\s*:/m);
  });
});
