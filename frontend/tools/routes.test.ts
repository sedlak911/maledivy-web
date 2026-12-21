import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { routes, siteOrigin } from '../src/lib/routes';

/**
 * Code review A1: every address of the site is written once, in lib/routes.ts, so moving a page is
 * one line and not a hunt through components. Content files and the lab are left out: content
 * links are the owner's text, and the production build's link check catches a dead one.
 */
const SRC = new URL('../src/', import.meta.url).pathname;
const PAGES = join(SRC, 'pages');
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
  );

const sections = readdirSync(PAGES, { withFileTypes: true })
  .map((entry) => entry.name.replace(/\.(astro|ts)$/, ''))
  .filter((name) => !['index', '404', 'lab'].includes(name));
const handWritten = new RegExp(`['"\`]/(${sections.join('|').replace('.', '\\.')})(?=[/#'"\`$])`);

/**
 * the page file that answers an address, with [param] for a dynamic segment; a rest parameter left
 * empty, [...param].astro, answers the address of its folder (the privacy page builds so only once
 * it is out, pages/ochrana-osobnich-udaju/)
 */
function pageFor(path: string): boolean {
  const segments = path.replace(/#.*$/, '').split('/').filter(Boolean);
  const walk = (dir: string, rest: string[]): boolean => {
    if (rest.length === 0) {
      return (
        existsSync(join(dir, 'index.astro')) ||
        readdirSync(dir).some((name) => /^\[\.\.\.[a-z]+\]\.astro$/.test(name))
      );
    }
    const [head, ...tail] = rest as [string, ...string[]];
    if (tail.length === 0 && existsSync(join(dir, `${head}.ts`))) return true;
    if (existsSync(join(dir, head))) return walk(join(dir, head), tail);
    // a drawn file under a dynamic name: ke-stazeni/[list].pdf.ts
    const suffix = tail.length === 0 && /\.[a-z]+$/.exec(head)?.[0];
    if (suffix && readdirSync(dir).some((name) => name.endsWith(`]${suffix}.ts`))) return true;
    const dynamic = readdirSync(dir).find((name) => /^\[[a-z]+\](\.astro)?$/.test(name));
    if (!dynamic) return false;
    return dynamic.endsWith('.astro') ? tail.length === 0 : walk(join(dir, dynamic), tail);
  };
  return walk(PAGES, segments);
}

describe('the addresses of the site', () => {
  it('nothing but lib/routes.ts writes an address by hand', () => {
    const writers = files(SRC)
      .filter((file) => /\.(ts|astro)$/.test(file) && !file.endsWith('.test.ts'))
      .map((file) => relative(SRC, file))
      .filter(
        (file) =>
          file !== 'lib/routes.ts' && !file.startsWith('lab/') && !file.startsWith('pages/lab/'),
      )
      .filter((file) => handWritten.test(readFileSync(join(SRC, file), 'utf8')))
      .sort();
    expect(writers).toEqual([]);
  });

  it('nothing but lib/routes.ts writes the home address by hand', () => {
    const writers = files(SRC)
      .filter((file) => /\.(ts|astro)$/.test(file) && !file.endsWith('.test.ts'))
      .map((file) => relative(SRC, file))
      .filter(
        (file) =>
          file !== 'lib/routes.ts' && !file.startsWith('lab/') && !file.startsWith('pages/lab/'),
      )
      .filter((file) => /\bhref=(["'])\/\1/.test(readFileSync(join(SRC, file), 'utf8')))
      .sort();
    expect(writers).toEqual([]);
  });

  it('every address in it has its page', () => {
    const addresses = Object.values(routes).map((route) =>
      typeof route === 'function'
        ? (route as (...a: (string | number)[]) => string)('x', 1)
        : route,
    );
    expect(addresses.length).toBeGreaterThan(10);
    for (const address of addresses) expect(pageFor(address), address).toBe(true);
  });

  it('a page address ends in a slash, like trailingSlash: always', () => {
    for (const route of Object.values(routes)) {
      const address =
        typeof route === 'function' ? (route as (...a: unknown[]) => string)('x', 1) : route;
      // a feed, an archive and a printable are files, not pages
      if (/\.(xml|zip|pdf)$/.test(address)) continue;
      expect(address.replace(/#.*$/, ''), address).toMatch(/\/$/);
    }
  });
});

describe('routes.mode', () => {
  it('a way to view an album lies next to its photos, and has its page', () => {
    expect(routes.mode('tabor-2026', 'kino')).toBe('/galerie/tabor-2026/kino/');
    // the tab Kino leads into the show itself
    expect(routes.show('tabor-2026')).toBe('/galerie/tabor-2026/kino/#promitani');
    expect(existsSync(join(PAGES, 'galerie', '[album]', 'kino.astro'))).toBe(true);
  });
});

describe('routes.parentsBlock', () => {
  it('routes.parentsBlock points into Pro rodiče', () => {
    expect(routes.parentsBlock('platba')).toBe('/pro-rodice/#pro-rodice-platba');
    expect(routes.parentsBlock('storno')).toBe('/pro-rodice/#pro-rodice-storno');
  });
});

describe('siteOrigin', () => {
  it('the origin of the site comes from astro.config.ts, or the build stops', () => {
    expect(siteOrigin(new URL('https://dt-maledivy.cz'))).toBe('https://dt-maledivy.cz/');
    expect(() => siteOrigin(undefined)).toThrow(/astro.config.ts sets no site/);
  });
});
