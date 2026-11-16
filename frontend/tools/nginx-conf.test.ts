import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const conf = read('ops/nginx/nginx.conf');

/** nginx matches a rewrite against the decoded path, so the cases below are decoded too */
function slashRewrite(): RegExp {
  const m = /^\s*rewrite\s+(\S+)\s+\$1\/\s+permanent;/m.exec(conf);
  if (!m) throw new Error('ops/nginx/nginx.conf has no `rewrite <pattern> $1/ permanent;`');
  return new RegExp(m[1]);
}

/** the body of `location ^~ <path> { … }`, or undefined */
function prefixLocation(path: string): string | undefined {
  const escaped = path.replace(/[/.]/g, '\\$&');
  return new RegExp(`location \\^~ ${escaped} \\{([^}]*)\\}`).exec(conf)?.[1];
}

/** folders of public/ with fixed file names: a week of cache is the trade-off */
const WEEK: Record<string, string> = {
  brand: 'the nav logo and the share image keep fixed names and change rarely',
  edges: 'the generated edges keep fixed names and change rarely',
  textures: 'the generated textures keep fixed names and change rarely',
};
/** folders of public/ that must not get the week, each with its reason */
const NOT_WEEK: Record<string, string> = {};

/** the folders the week-cache location of nginx.conf names */
function weekFolders(): string[] {
  const m =
    /location ~ \^\/\(([a-z|]+)\)\/ \{\s*add_header Cache-Control "public, max-age=604800"/.exec(
      conf,
    );
  expect(m, 'the week-cache location').not.toBeNull();
  return m![1].split('|');
}

describe('ops/nginx/nginx.conf', () => {
  it('a page address without its slash gets one', () => {
    const rewrite = slashRewrite();
    for (const path of [
      '/tabor',
      '/tabor/2027',
      '/o-nas',
      '/galerie/tabor-2026/ohen',
      '/pro_rodice',
    ]) {
      expect(rewrite.test(path), path).toBe(true);
    }
  });

  it('a slash is never added to something a browser reads as another server', () => {
    const rewrite = slashRewrite();
    // a browser reads /\ as //, and 。 as a dot: /\evil。com/ leaves the camp's domain
    for (const path of [
      '/\\3232235777',
      '/\\evil。com',
      '//evil',
      '/ěvil',
      '/a b',
      '/rss.xml',
      '/tabor/',
    ]) {
      expect(rewrite.test(path), path).toBe(false);
    }
  });

  it('photos on the media path are not served until 0.2', () => {
    // originals never reach the server (ADR 0010); 0.2 decides what the volume may hold
    expect(prefixLocation('/media/')).toMatch(/^\s*return 404;\s*$/);
    expect(conf).not.toMatch(/alias \/var\/www\/media/);
  });

  it('gzip at level 6', () => {
    expect(conf).toMatch(/^\s*gzip on;/m);
    expect(conf).toMatch(/^\s*gzip_comp_level 6;/m);
  });

  it('gzip_types cover every text type the site is served with', () => {
    const types = /^\s*gzip_types ([^;]+);/m.exec(conf)?.[1].split(/\s+/) ?? [];
    for (const type of [
      'text/css',
      'text/javascript',
      'application/javascript',
      'application/json',
      'image/svg+xml',
      'application/xml',
      'text/xml',
      'text/plain',
      'image/x-icon',
    ]) {
      expect(types, type).toContain(type);
    }
  });

  it('the lab is never served, even from a build that carries it', () => {
    expect(prefixLocation('/lab/')).toMatch(/^\s*return 404;\s*$/);
  });

  it('every folder of public/ is cached for a week or says why not', () => {
    const dirs = readdirSync(new URL('../public/', import.meta.url), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
    expect(dirs.length).toBeGreaterThan(0);
    for (const dir of dirs) {
      const where = [dir in WEEK, dir in NOT_WEEK].filter(Boolean).length;
      expect(where, `public/${dir}: write it in WEEK or NOT_WEEK`).toBe(1);
    }
    for (const key of [...Object.keys(WEEK), ...Object.keys(NOT_WEEK)])
      expect(dirs, `${key} no longer lies in public/`).toContain(key);
  });

  it('the week of nginx.conf is the list WEEK', () => {
    expect(weekFolders().sort()).toEqual(Object.keys(WEEK).sort());
  });

  it('compression survives a proxy in front', () => {
    expect(conf).toMatch(/^\s*gzip_proxied any;$/m);
  });
});

describe('docker-compose.yaml.dist', () => {
  it('the web container mounts no photo volume', () => {
    const web = /^ {2}web:\n((?: {4}.*\n|\n)+)/m.exec(read('docker-compose.yaml.dist'))?.[1] ?? '';
    expect(web, 'the web service').toContain('image: maledivy-web:local');
    expect(web).not.toMatch(/media/);
  });
});

describe('Makefile', () => {
  it('the production build never carries the lab, whatever the shell exported', () => {
    const recipe = /^build:.*\n((?:\t.*\n)+)/m.exec(read('Makefile'))?.[1] ?? '';
    expect(recipe).toMatch(/^\tLAB_ENABLED= /m);
  });
});
