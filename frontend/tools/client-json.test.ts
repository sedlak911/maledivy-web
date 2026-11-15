import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A client script that imports all of cs.json (`import cs from`, `import * as cs from`) ships the
 * whole file to every visitor; a named import (`import { weather } from '../i18n/cs.json'`) lets
 * the bundler keep only that key. Scripts live in src/scripts and in the <script> of .astro files.
 */
const SRC = join(import.meta.dirname, '../src');

/** an import of the whole file: a default one, a namespace one, or either beside named ones */
const WHOLE =
  /import\s+(?:\w+\s*(?:,\s*\{[^}]*\})?|\*\s+as\s+\w+|\{[^}]*\}\s*,\s*\*\s+as\s+\w+)\s+from\s+['"][^'"]*cs\.json['"]/;

/** the code of a client script: a .ts/.js file whole, an .astro file by its <script> elements */
export function clientCode(file: string, source: string): string {
  if (!file.endsWith('.astro')) return source;
  return [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
}

export const importsWholeFile = (code: string) => WHOLE.test(code);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe('client scripts and cs.json', () => {
  it('client scripts take only the strings they need from cs.json', () => {
    const found = walk(SRC)
      .filter((file) => {
        const inScripts = file.startsWith(join(SRC, 'scripts'));
        return (
          (inScripts && /\.(ts|js)$/.test(file) && !file.endsWith('.test.ts')) ||
          file.endsWith('.astro')
        );
      })
      .filter((file) => importsWholeFile(clientCode(file, readFileSync(file, 'utf8'))));
    expect(found).toEqual([]);
  });

  it('the measure falls on every way of taking the whole file', () => {
    expect(importsWholeFile("import cs from '../i18n/cs.json';")).toBe(true);
    expect(importsWholeFile("import * as cs from '../i18n/cs.json';")).toBe(true);
    expect(importsWholeFile("import cs, { weather } from '../i18n/cs.json';")).toBe(true);
    const astro = '<p>x</p>\n<script>\n  import * as cs from "../i18n/cs.json";\n</script>';
    expect(importsWholeFile(clientCode('x.astro', astro))).toBe(true);
  });

  it('and lets a named import and a frontmatter import through', () => {
    expect(importsWholeFile("import { weather } from '../i18n/cs.json';")).toBe(false);
    const astro =
      "---\nimport cs from '../i18n/cs.json';\n---\n<script>\n  const a = 1;\n</script>";
    expect(importsWholeFile(clientCode('x.astro', astro))).toBe(false);
  });
});
