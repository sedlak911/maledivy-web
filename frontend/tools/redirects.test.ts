import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { normalizePath } from '../src/components/materials/types';

const entries = [
  ...readFileSync(new URL('../../ops/redirects.map', import.meta.url), 'utf8').matchAll(
    /^"([^"]+)"\s+"([^"]+)";/gm,
  ),
].map((m) => ({ from: m[1], to: m[2] }));

describe('ops/redirects.map', () => {
  it('reads the map', () => {
    expect(entries.length).toBeGreaterThan(5);
  });

  it('no target sends a page back to itself, which would be a redirect loop', () => {
    for (const { from, to } of entries) {
      expect(normalizePath(to), from).not.toBe(normalizePath(from));
    }
  });

  it('no target is itself redirected: one hop only', () => {
    const sources = new Set(entries.map((e) => e.from));
    for (const { from, to } of entries) expect(sources.has(to), `${from} → ${to}`).toBe(false);
  });

  it('a page target ends in a slash, like every address on the site', () => {
    for (const { from, to } of entries) {
      if (to.includes('#') || /\.[a-z]+$/.test(to)) continue;
      expect(to.endsWith('/'), `${from} → ${to}`).toBe(true);
    }
  });

  it('the old contact page has its own address, /kontakty/, not /kontakt/', () => {
    const sources = entries.map((e) => e.from);
    expect(sources).toContain('/kontakty/');
    expect(sources).toContain('/kontakty');
  });
});
