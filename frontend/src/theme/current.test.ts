import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { propShown, theme, themeShown } from './current';

describe('the theme of the year', () => {
  it('a draft shows only with the lab on', () => {
    expect(themeShown({ rok: 2027, draft: true }, false)).toBe(false);
    expect(themeShown({ rok: 2027, draft: true }, true)).toBe(true);
  });

  it('a confirmed theme shows everywhere', () => {
    expect(themeShown({ rok: 2027, draft: false }, false)).toBe(true);
  });

  // review P14: the landing always carries a small hint of the year's theme, a piece with no word
  it("a teaser's hero prop shows while the rest of the theme is a draft", () => {
    expect(propShown({ rok: 2027, draft: true, teaser: true }, false)).toBe(true);
    expect(themeShown({ rok: 2027, draft: true, teaser: true }, false)).toBe(false);
  });

  it('a draft without a teaser keeps its prop to the lab', () => {
    expect(propShown({ rok: 2027, draft: true }, false)).toBe(false);
    expect(propShown({ rok: 2027, draft: true }, true)).toBe(true);
    expect(propShown({ rok: 2027, draft: false }, false)).toBe(true);
  });

  it("this year's ship is the teaser (review P14)", () => {
    expect(theme.teaser).toBe(true);
  });

  // a tripwire on purpose: the sample must not reach the public by accident. It changes the day the
  // owner brings the real theme (docs/obsah-chybi.md)
  it('the sample theme stays a draft until the owner brings a real one', () => {
    expect(theme.draft).toBe(true);
  });
});

describe('swapping the theme', () => {
  const source = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');
  const folders = (text: string) => new Set([...text.matchAll(/'\.\/(\d{4})\//g)].map((m) => m[1]));

  it("the theme's data is named once, in year.ts, and its pieces come from the same folder", () => {
    const current = source('./current.ts');
    expect(current).toContain("from './year'");
    expect(current).not.toMatch(/'\.\/\d{4}\/index'/);
    expect([...folders(current)]).toEqual([...folders(source('./year.ts'))]);
    // the film lives in a module of its own, so its styles stay off the landing page
    expect(current).not.toContain('Film');
    expect([...folders(source('./current-film.ts'))]).toEqual([...folders(source('./year.ts'))]);
  });

  // Vite sends the styles of whatever a page imports: what every page takes must not bring pieces
  it('what is on every page takes the data of the theme, never its pieces', () => {
    const layout = source('../layouts/Layout.astro');
    expect(layout).toContain("from '../theme/year'");
    expect(layout).not.toContain('theme/current');
    // the story in its rip is a prototype of the lab
    expect(source('./current.ts')).not.toMatch(/Pribeh/);
    expect([...folders(source('../lab/pribeh.astro').replaceAll('../theme/', './'))]).toEqual([
      ...folders(source('./year.ts')),
    ]);
  });
});
