import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AstroIntegration } from 'astro';
import { describe, expect, it } from 'vitest';
import config from '../astro.config';
import { pageFile } from './lib/page-file';

/**
 * The build's integrations lean on each other (code review A8): Astro runs their astro:build:done
 * one after another, in the order of `integrations` in astro.config.ts, and nothing else says so.
 */
describe('the build integrations', () => {
  const names = (config.integrations ?? [])
    .flat()
    .filter((integration): integration is AstroIntegration => Boolean(integration))
    .map(({ name }) => name);

  it('the build integrations run in the order the checks need', () => {
    // what site-check reads, and the integration that has to be done with it first
    const needs = {
      'prune-images': 'removes the images nobody shows, which must not fail the build',
      sitemap: 'writes the sitemap.xml site-check reads',
      'czech-typography': 'rewrites the pages, and site-check reads what goes out',
    };
    const check = names.indexOf('site-check');
    expect(check, 'site-check is in the build').toBeGreaterThan(-1);
    const late = Object.entries(needs)
      .filter(([name]) => !names.includes(name) || names.indexOf(name) > check)
      .map(([name, does]) => `${name} runs after site-check, yet it ${does}`);
    expect(late, names.join(', ')).toEqual([]);
  });

  it('the preview moves the addresses last, after site-check has read the site as it is', () => {
    // integrations/preview.ts: whatever ran after it would read the preview, not the site
    expect(names.at(-1), names.join(', ')).toBe('preview');
  });

  it('one way from an address to its file', () => {
    // as astro:build:done hands the pages over ('', 'o-nas/', '404/') and as they are linked
    const dir = '/dist';
    expect(pageFile(dir, '')).toBe(join(dir, 'index.html'));
    expect(pageFile(dir, '/')).toBe(join(dir, 'index.html'));
    expect(pageFile(dir, 'o-nas/')).toBe(join(dir, 'o-nas/index.html'));
    expect(pageFile(dir, '/o-nas/')).toBe(join(dir, 'o-nas/index.html'));
    expect(pageFile(dir, 'galerie/tabor-2026/kino/')).toBe(
      join(dir, 'galerie/tabor-2026/kino/index.html'),
    );
    // a status page is a file of its own (Astro's getOutFile)
    expect(pageFile(dir, '404/')).toBe(join(dir, '404.html'));
    expect(pageFile(dir, '/404')).toBe(join(dir, '404.html'));
    expect(pageFile(dir, '/404.html')).toBe(join(dir, '404.html'));
    // the layout pageFile knows
    expect(config.build?.format).toBe('directory');
  });

  it('every integration that reads a built page finds it through pageFile', () => {
    const own = ['czech-typography', 'site-check', 'sitemap'].flatMap((name) => {
      const source = readFileSync(
        join(import.meta.dirname, '../integrations', `${name}.ts`),
        'utf8',
      );
      return [
        ...(source.includes("from '../tools/lib/page-file'") ? [] : [`${name}: no pageFile`]),
        ...(source.includes('index.html') ? [`${name}: a way of its own to index.html`] : []),
      ];
    });
    expect(own).toEqual([]);
  });
});
