import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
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

/** the source without its comments: HTML, block and line ones (never the // of an address) */
export function withoutComments(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\w'"`])\/\/.*$/gm, '$1');
}

const czechWords = (source: string) => [...new Set(withoutComments(source).match(CZECH) ?? [])];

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
    .filter((file) => file.endsWith('.astro') && !file.startsWith('src/lab/')),
  'src/lib/format.ts',
];

describe('every Czech word lives in cs.json (A7)', () => {
  it('no component, page or format.ts says a Czech word of its own', () => {
    const found = measured()
      .filter((file) => !(file in EXCEPTIONS))
      .flatMap((file) => {
        const words = czechWords(read(file));
        return words.length > 0 ? [`${file}: ${words.join(', ')}`] : [];
      });
    expect(found).toEqual([]);
  });

  it('each exception still has words to excuse', () => {
    for (const file of Object.keys(EXCEPTIONS)) {
      expect(czechWords(read(file)).length, file).toBeGreaterThan(0);
    }
  });

  it('the measure skips comments and finds words in markup, attributes and code', () => {
    const source = [
      '<!-- Dětský tábor -->',
      '{/* Tábor */}',
      "const site = 'https://dt-maledivy.cz/'; // Čtrnáct dní",
      '<p title="Léto">Ahoj</p>',
      '<h2>Tým</h2>',
      'return `zbývá ${n} míst`;',
    ].join('\n');
    expect(czechWords(source)).toEqual(['Léto', 'Tým', 'zbývá', 'míst']);
  });

  it('the site speaks one language: astro.config.ts sets up no i18n routing', () => {
    expect(read('astro.config.ts')).not.toMatch(/^\s*i18n\s*:/m);
  });
});
