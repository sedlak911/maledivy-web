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
const NOT_WEEK: Record<string, string> = {
  dokumenty: 'a form corrected under the same name must reach a parent the same day',
};
/** not there until the camp has something to put in it (docs/obsah-chybi.md § Jak přidat dokument) */
const TO_COME = ['dokumenty'];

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
    for (const key of [...Object.keys(WEEK), ...Object.keys(NOT_WEEK)]) {
      if (TO_COME.includes(key)) continue;
      expect(dirs, `${key} no longer lies in public/`).toContain(key);
    }
  });

  it('the week of nginx.conf is the list WEEK', () => {
    expect(weekFolders().sort()).toEqual(Object.keys(WEEK).sort());
  });

  it('compression survives a proxy in front', () => {
    expect(conf).toMatch(/^\s*gzip_proxied any;$/m);
  });
});

/** the body of `location = <path> { … }`, blocks inside it included, without its comments */
function exactLocation(path: string): string {
  const body = new RegExp(`^ {4}location = ${path} \\{\\n([\\s\\S]*?)\\n {4}\\}`, 'm').exec(
    conf,
  )?.[1];
  return (body ?? '').replace(/\s*#.*$/gm, '');
}

describe('POST /_chyba, the script errors the pages report (Z96)', () => {
  const location = exactLocation('/_chyba');
  const number = (re: RegExp) => Number(re.exec(conf)?.[1] ?? NaN);
  const format = /^\s*log_format js_error escape=json '([^']+)';/m.exec(conf)?.[1] ?? '';
  const [, keptDays] = /find \/var\/log\/js-errors -type f -mtime \+(\d+) -delete/.exec(
    read('Makefile'),
  ) ?? [null, NaN];

  it('takes a POST and nothing else', () => {
    expect(location).toMatch(/if \(\$request_method != POST\) \{\s*return 405;\s*\}/);
  });

  it('answers 204 only after the limit was asked', () => {
    // `return` belongs to the rewrite phase, which is over before limit_req is looked at: with
    // `return 204` there would be no limit at all, and nothing would say so
    expect(location).toMatch(/^\s*limit_req zone=js_errors burst=\d+ nodelay;$/m);
    expect(location).toMatch(/^\s*try_files \$uri =204;$/m);
    expect(location).not.toMatch(/return 20\d/);
  });

  it('the limit is one for the whole site, whatever a sender makes up', () => {
    // behind the proxy every visitor has its address, and a Host or X-Forwarded-For is the sender's
    expect(conf).toMatch(/^\s*limit_req_zone \$server_name zone=js_errors:\w+ rate=\d+r\/m;$/m);
    expect(conf).toMatch(/^\s*server_name \S+;$/m);
  });

  it('writes one line of JSON: the time, the query and the browser, never an address', () => {
    const line = format.replace(/\$\w+/g, 'x');
    expect(Object.keys(JSON.parse(line) as object)).toEqual(['time', 'args', 'agent']);
    expect([...format.matchAll(/\$\w+/g)].map(([name]) => name)).toEqual([
      '$time_iso8601',
      '$args',
      '$js_error_agent',
    ]);
  });

  it('only what was taken is written, and only there', () => {
    // the access log of the server has addresses; one access_log here takes its place
    expect([...location.matchAll(/access_log ([^;]+);/g)].map((m) => m[1])).toEqual([
      '/var/log/js-errors/$js_error_day.log js_error if=$js_error_kept',
    ]);
    expect(conf).toMatch(/map \$status \$js_error_kept \{\s*default 0;\s*204 1;\s*\}/);
    // error_log would say who was refused, with the address and the query; crit still tells when
    // the file cannot be written
    expect(location).toMatch(/^\s*error_log \/var\/log\/nginx\/error\.log crit;$/m);
  });

  it('a flood that lasts as long as the logs are kept stays under 600 MB', () => {
    const perMinute = number(/zone=js_errors:\w+ rate=(\d+)r\/m/);
    const burst = number(/limit_req zone=js_errors burst=(\d+)/);
    const args = number(/if \(\$args ~ "\^\.\{(\d+)\}"\)/) - 1;
    const agent = number(/"~\^\(\?<js_error_browser>\.\{1,(\d+)\}\)"/);
    // a quote takes two bytes in JSON; the header may hold control characters, six bytes each
    const line = format.length + 2 * args + 6 * agent;
    const days = Number(keptDays) + 1;
    expect(args, 'the page sends about 1 kB').toBeGreaterThanOrEqual(1500);
    expect((perMinute * 60 * 24 + burst) * line * days).toBeLessThan(600_000_000);
  });

  it('the docs say how long a line lives', () => {
    const docs = read('docs/ops/observability.md');
    expect(docs).toContain('/_chyba');
    expect(docs).toContain(`${keptDays} dní`);
  });
});

describe('HSTS (Z133)', () => {
  const sent = /^add_header Strict-Transport-Security "([^"]*)" always;$/m.exec(
    read('ops/nginx/security-headers.conf'),
  )?.[1];
  const section = /\n## HSTS\n([\s\S]*?)(?=\n## |$)/.exec(read('docs/ops/deploy.md'))?.[1] ?? '';
  const steps = [...section.matchAll(/^\| \d+\. .*`max-age=(\d+)`/gm)].map((m) => Number(m[1]));

  it('speaks for this domain only: a browser keeps the word for the whole max-age', () => {
    expect(sent).toMatch(/^max-age=\d+$/); // no includeSubDomains, no preload
  });

  it('is one of the steps of deploy.md, which starts with minutes and goes up', () => {
    expect(steps.length).toBeGreaterThanOrEqual(3);
    expect(steps[0]).toBeLessThanOrEqual(3600);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    // 0 is the way back the runbook gives when HTTPS breaks
    expect([0, ...steps].map((seconds) => `max-age=${seconds}`)).toContain(sent);
    expect(section).toContain('`max-age=0`');
  });

  it('security.md shows the value that is sent', () => {
    expect(read('docs/ops/security.md')).toContain(
      `| \`Strict-Transport-Security\` | \`${sent}\` |`,
    );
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
