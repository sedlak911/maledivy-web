import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { routes } from '../src/lib/routes';

/**
 * Where the addresses of the old WordPress lead (ops/redirects.map). What nginx does with the map is
 * repeated here: it takes the last slash off the asked address, looks for it as it is written,
 * whatever the case of its letters, and only then tries the patterns (`~`, `~*`), the first that
 * fits wins (https://nginx.org/en/docs/http/ngx_http_map_module.html).
 */
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const MAP = 'ops/redirects.map';
const lines = read(MAP).split('\n');
const ENTRY = /^"([^"]+)"\s+"([^"]+)";$/;

interface Entry {
  from: string;
  to: string;
  line: number;
}
const entries: Entry[] = lines.flatMap((source, i) => {
  const [, from, to] = ENTRY.exec(source) ?? [];
  return from && to ? [{ from, to, line: i + 1 }] : [];
});
const at = ({ from, to, line }: Entry) => `${MAP}:${line} ${from} → ${to}`;

function redirect(address: string, map = entries): Entry | undefined {
  const asked = /^(\/.+?)\/?$/.exec(address)?.[1];
  if (!asked) return undefined;
  return (
    map.find(({ from }) => from.toLowerCase() === asked.toLowerCase()) ??
    map.find(({ from }) => {
      const [, any, pattern] = /^~(\*?)(.+)$/.exec(from) ?? [];
      return pattern !== undefined && new RegExp(pattern, any ? 'i' : '').test(asked);
    })
  );
}

const articles = readdirSync(new URL('../src/content/articles/', import.meta.url))
  .filter((name) => name.endsWith('.md'))
  .map((name) => routes.article(name.replace(/\.md$/, '')));

/**
 * Every address of the old site (its sitemap, the links of its pages, its feeds and documents, read
 * on 2026-12-26) and where it leads now; `null` is an address the new site has a page for.
 */
const OLD: Record<string, string | null> = {
  '/': null,
  '/aktuality/': null,
  '/kontakty/': null,
  '/o-nas/': null,
  '/prihlaska/': null,
  '/pro-rodice/': null,
  '/kokosy/': null,
  '/home/': '/',
  '/home/o-nas/': '/o-nas/',
  '/tabor-2022/': '/tabor/',
  '/fotogalerie-2022/': '/galerie/',
  '/fotogalerie-2023/': '/galerie/',
  '/fotogalerie-2024/': '/aktuality/fotogalerie-2024/',
  '/fotogalerie-2025/': '/aktuality/fotogalerie-2025/',
  '/fotogalerie-2026/': '/aktuality/fotogalerie-2026-2/',
  '/fotogalerie-2026-2/': '/aktuality/fotogalerie-2026-2/',
  '/prvni-navsteva-borace/': '/aktuality/prvni-navsteva-borace/',
  '/zmena-ceny/': '/aktuality/zmena-ceny/',
  '/brigada-v-boraci/': '/aktuality/brigada-v-boraci/',
  '/po-stopach-borace/': '/aktuality/po-stopach-borace/',
  '/vikendovka-2023/': '/aktuality/vikendovka-2023/',
  '/jarni-vikendovka-2024/': '/aktuality/jarni-vikendovka-2024/',
  '/vikendovka-2025/': '/aktuality/vikendovka-2025/',
  '/category/nezarazene/': '/aktuality/',
  '/category/nezarazene/feed/': '/rss.xml',
  '/author/kdokoli/': '/aktuality/',
  '/feed/': '/rss.xml',
  '/comments/feed/': '/rss.xml',
  '/kokosy/feed/': '/rss.xml',
  '/po-stopach-borace/feed/': '/rss.xml',
  '/wp-sitemap.xml': '/sitemap.xml',
  '/sitemap.rss': '/rss.xml',
  '/sitemap.xml': null,
  '/robots.txt': null,
  '/wp-content/uploads/2022/05/propozice_-MaleDivy_2022.docx.pdf': '/ke-stazeni/',
  '/wp-content/uploads/2022/06/Bezinfekcnost.pdf': '/ke-stazeni/',
  '/wp-content/uploads/2022/06/posudek-zza_2022.pdf': '/ke-stazeni/',
  '/wp-content/uploads/2022/06/souhlas_leky_transport_kliste_2022.pdf': '/ke-stazeni/',
  '/wp-content/uploads/2022/10/Prihlaska_Po_Stopach_Borace.docx': '/aktuality/po-stopach-borace/',
  '/wp-content/uploads/2023/03/Prihlaska_vikendovka_4_2023.pdf': '/aktuality/vikendovka-2023/',
  '/wp-content/uploads/2023/03/Vikendovka-propozice.pdf': '/aktuality/vikendovka-2023/',
  '/wp-content/uploads/2024/04/Prihlaska_vikendovka_2024-1.pdf':
    '/aktuality/jarni-vikendovka-2024/',
  '/wp-content/uploads/2025/03/prihlaska_vikendovka_2025.pdf': '/aktuality/vikendovka-2025/',
  '/wp-content/uploads/2026/01/prihlaska_tabor_dtMD_2026.pdf': '/prihlaska/',
};

describe('ops/redirects.map', () => {
  it('every line is a comment or an address with its target: nginx stops at any other', () => {
    const other = lines.flatMap((source, i) =>
      source === '' || source.startsWith('#') || ENTRY.test(source)
        ? []
        : [`${MAP}:${i + 1} ${source}`],
    );
    expect(other).toEqual([]);
    expect(entries.length).toBeGreaterThanOrEqual(20);
  });

  it('an address is there once, without its last slash, which nginx.conf takes off', () => {
    const seen = new Set<string>();
    const wrong = entries.filter(({ from }) => {
      const key = from.toLowerCase();
      const again = seen.has(key);
      seen.add(key);
      return again || !/^(?:\/|~\*?\^\/)/.test(from) || (from.startsWith('/') && /.\/$/.test(from));
    });
    expect(wrong.map(at)).toEqual([]);
    const conf = read('ops/nginx/nginx.conf');
    expect(conf).toMatch(
      /map \$uri \$old_address \{\s*default "";\s*"~\^\(\?<old_address_bare>\/\.\+\?\)\/\?\$" \$old_address_bare;\s*\}/,
    );
    expect(conf).toMatch(/map \$old_address \$redirect_to \{\s*include \S+redirects\.map;/);
  });

  it('the longest address fits the hash of nginx, which would not start with a longer one', () => {
    // a bucket holds a pointer, the length (2 B) and the name, and one pointer more ends it
    const conf = read('ops/nginx/nginx.conf');
    const bucket = Number(/map_hash_bucket_size (\d+);/.exec(conf)?.[1]);
    expect(conf.search(/^\s*map_hash_bucket_size/m), 'before the first map').toBeLessThan(
      conf.search(/^\s*map \$/m),
    );
    const longest = Math.max(
      ...entries.filter(({ from }) => from.startsWith('/')).map(({ from }) => from.length),
    );
    expect(8 + Math.ceil((longest + 2) / 8) * 8 + 8).toBeLessThanOrEqual(bucket);
  });

  it('every address of the old site leads where it should, with its last slash and without', () => {
    const got = (address: string) => redirect(address)?.to ?? null;
    for (const [address, target] of Object.entries(OLD)) {
      expect(got(address), address).toBe(target);
      if (address === '/') continue;
      const other = address.endsWith('/') ? address.slice(0, -1) : `${address}/`;
      expect(got(other), other).toBe(target);
    }
  });

  it('a picture of the old site is no page: it stays a 404', () => {
    expect(redirect('/wp-content/uploads/2023/08/IMG_1.jpg')).toBeUndefined();
    expect(redirect('/wp-login.php')).toBeUndefined();
  });

  it('no address of the new site is redirected', () => {
    const own = [
      ...Object.values(routes).filter((route) => typeof route === 'string'),
      ...articles,
      routes.year(2027),
      routes.year(2028),
      routes.album('tabor-2026'),
      routes.photo('tabor-2026', 'les-rano'),
      routes.mode('tabor-2026', 'kino'),
      routes.albumZip('tabor-2026'),
      routes.printable('stan'),
      '/404.html',
      '/robots.txt',
      '/sitemap.xml',
      '/weather.json',
      '/_chyba',
      '/_astro/Hero.CYS4.js',
      '/brand/og.png',
      '/favicon.ico',
    ].map((address) => address.replace(/#.*$/, ''));
    expect(own.length).toBeGreaterThan(30);
    const caught = own.flatMap((address) => {
      const by = redirect(address);
      return by ? [`${at(by)} catches ${address}`] : [];
    });
    expect(caught).toEqual([]);
  });

  it('one hop only: no target is redirected again, to itself or elsewhere', () => {
    const again = entries.filter(({ to }) => redirect(to.replace(/#.*$/, '')));
    expect(again.map(at)).toEqual([]);
  });

  it('a page target ends in a slash, like every address on the site', () => {
    const wrong = entries.filter(
      ({ to }) => !to.includes('#') && !/\.[a-z]+$/.test(to) && !to.endsWith('/'),
    );
    expect(wrong.map(at)).toEqual([]);
  });

  it('an article it leads to is there; the build looks at every other target (site-check)', () => {
    const gone = entries.filter(
      ({ to }) =>
        to.startsWith(routes.news) &&
        to !== routes.news &&
        !existsSync(new URL(`../src/content/articles/${to.split('/').at(-2)}.md`, import.meta.url)),
    );
    expect(gone.map(at)).toEqual([]);
  });

  it('the main addresses of the old site are pages now, not redirects', () => {
    for (const page of [
      '/prihlaska/',
      '/o-nas/',
      '/kontakty/',
      '/aktuality/',
      '/pro-rodice/',
      '/kokosy/',
    ]) {
      expect(redirect(page), page).toBeUndefined();
    }
  });

  it('sees a pattern that takes a page of the new site and a chain', () => {
    const map = [
      { from: '~^/ko', to: '/aktuality/', line: 1 },
      { from: '/a', to: '/kokosy/', line: 2 },
    ];
    expect(redirect('/kokosy/', map)?.line).toBe(1);
    expect(redirect('/A/', map)?.line).toBe(2);
    expect(redirect(map[1]!.to, map)?.line).toBe(1);
    expect(redirect('/', map)).toBeUndefined();
  });
});
