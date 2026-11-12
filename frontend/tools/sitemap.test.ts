import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALBUM_MODES } from '../src/lib/photo-id';
import {
  indexable,
  indexablePage,
  isModePage,
  isPhotoPage,
  sitemapPaths,
  sitemapXml,
} from './sitemap';

const SITE = 'https://dt-maledivy.cz';

describe('indexable', () => {
  it('leaves out the lab, the 404 and each photo of a child on its own page', () => {
    expect(indexable('/lab/paper/')).toBe(false);
    expect(indexable('/404/')).toBe(false);
    expect(indexable('/404')).toBe(false);
    expect(indexable('/galerie/tabor-2026/ohen-u-vody/')).toBe(false);
    expect(indexable('/galerie/vikendovka-2025/0001/')).toBe(false);
  });

  it('takes a page nothing links to, the gallery and an album', () => {
    expect(indexable('/clanky/stary-clanek/')).toBe(true);
    expect(indexable('/galerie/')).toBe(true);
    expect(indexable('/galerie/tabor-2026/')).toBe(true);
    expect(indexable('/')).toBe(true);
  });

  it('a mode page is never listed', () => {
    // plans 5B and 5C: a way to view an album shows its photos once more, and the album is listed
    expect(indexable('/galerie/tabor-2026/prohlizec/')).toBe(false);
    expect(indexable('/galerie/tabor-2026/')).toBe(true);
    for (const mode of ALBUM_MODES) {
      expect(indexable(`/galerie/vikendovka-2025/${mode}/`), mode).toBe(false);
    }
    const xml = sitemapXml(['/galerie/tabor-2026/', '/galerie/tabor-2026/prohlizec/'], SITE);
    expect(sitemapPaths(xml)).toEqual(['/galerie/tabor-2026/']);
  });

  it('the sitemap tells a photo page from a mode page', () => {
    // each is left out for a reason of its own, not a mode page by chance through the pattern of a
    // photo page (code review Z37)
    expect(isPhotoPage('/galerie/tabor-2026/ohen-u-vody/')).toBe(true);
    expect(isModePage('/galerie/tabor-2026/ohen-u-vody/')).toBe(false);
    expect(isModePage('/galerie/tabor-2026/prohlizec/')).toBe(true);
    expect(isPhotoPage('/galerie/tabor-2026/prohlizec/')).toBe(false);
    // a photo whose name only starts like a mode is a photo
    expect(isPhotoPage('/galerie/tabor-2026/kino-v-lese/')).toBe(true);
    expect(isModePage('/galerie/tabor-2026/kino-v-lese/')).toBe(false);
    // the shelf and an album are neither
    for (const path of ['/galerie/', '/galerie/tabor-2026/']) {
      expect(isPhotoPage(path), path).toBe(false);
      expect(isModePage(path), path).toBe(false);
    }
  });
});

describe('indexablePage', () => {
  it('a page with robots noindex never goes into the sitemap', () => {
    expect(indexablePage('/tabor/', '<meta name="robots" content="noindex">')).toBe(false);
    expect(indexablePage('/o-nas/', '<title>O nás</title>')).toBe(true);
    expect(indexablePage('/lab/paper/', '<title>Lab</title>')).toBe(false);
  });
});

describe('sitemapXml', () => {
  it('lists each page once as an absolute address with a slash', () => {
    const xml = sitemapXml(['/', '/kontakt/', '/kontakt/', '/lab/paper/'], SITE);
    expect(sitemapPaths(xml)).toEqual(['/', '/kontakt/']);
    expect(xml).toContain('<loc>https://dt-maledivy.cz/kontakt/</loc>');
  });

  it('escapes XML', () => {
    expect(sitemapXml(['/a&b/'], SITE)).toContain('/a&amp;b/</loc>');
  });
});

describe('robots.txt', () => {
  it('names the sitemap', () => {
    const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
    expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  });
});
