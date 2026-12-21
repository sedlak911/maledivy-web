import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cssDeclarations } from './lib/css-walk';

/**
 * A style asks for a font by the variable Astro registers it under (review 2026-12-21, R2, R3).
 * The faces are self-hosted under hashed names, so `--font-face-body` finds Nunito and the token
 * `--font-ui` ("Nunito") finds nothing: the words fall back to the system's font, unnoticed on a
 * page that has both. A token may stand only as the second choice inside `var(--font-face-…, …)`.
 */
const config = readFileSync(resolve(import.meta.dirname, '../astro.config.ts'), 'utf8');
const registered = new Set(
  [...config.matchAll(/cssVariable: '(--font-face-[\w-]+)'/g)].map((m) => m[1]!),
);

const FONT = /^font(-family)?$/;

/** what is wrong with the fonts a value asks for */
export function fontProblems(value: string, faces: ReadonlySet<string> = registered): string[] {
  const found: string[] = [];
  for (const [, name] of value.matchAll(/var\((--font-face-[\w-]+)/g)) {
    if (!faces.has(name!)) found.push(`${name} is registered nowhere (astro.config.ts)`);
  }
  // a token that is the second choice of a face is read only when the face is missing
  const alone = value.replace(/var\(--font-face-[\w-]+, ?var\(--font-[\w-]+\)\)/g, '');
  for (const [, name] of alone.matchAll(/var\((--font-(?!face-|weight-)[\w-]+)/g)) {
    found.push(`${name} names no loaded font, read its --font-face-* first`);
  }
  return found;
}

describe('every style reads a font that is loaded', () => {
  it('finds the registered faces', () => {
    expect([...registered].sort()).toEqual([
      '--font-face-body',
      '--font-face-display',
      '--font-face-note',
      '--font-face-theme',
    ]);
  });

  it('refuses a face nobody registers and a token on its own', () => {
    expect(fontProblems('var(--font-face-ui, var(--font-ui)), sans-serif')).toHaveLength(1);
    expect(fontProblems('var(--font-display)')).toHaveLength(1);
    expect(fontProblems('var(--font-face-body, var(--font-body)), sans-serif')).toEqual([]);
    expect(
      fontProblems('700 var(--text-ui) var(--font-face-body, var(--font-body)), serif'),
    ).toEqual([]);
  });

  it('no declaration of the site does', () => {
    const wrong = cssDeclarations()
      .filter(({ prop }) => FONT.test(prop))
      .flatMap(({ file, line, value }) =>
        fontProblems(value).map((why) => `${file}:${line}: ${why}`),
      );
    expect(wrong).toEqual([]);
  });
});
