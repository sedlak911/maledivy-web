import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const compose = read('docker-compose.yaml.dist');

/** the body of a top-level compose service */
function service(name: string): string {
  return new RegExp(`^ {2}${name}:\\n((?: {4}.*\\n|\\n)+)`, 'm').exec(compose)?.[1] ?? '';
}

describe('docs/ops/deploy.md', () => {
  it('deploy.md has each section once', () => {
    const headings = read('docs/ops/deploy.md')
      .split('\n')
      .filter((line) => /^#{1,3} /.test(line));
    const twice = headings.filter((h, i) => headings.indexOf(h) !== i);
    expect(twice).toEqual([]);
  });

  it('the weather section says which Node the host needs', () => {
    const pkg = JSON.parse(read('frontend/package.json')) as { engines: { node: string } };
    const major = /\d+/.exec(pkg.engines.node)![0];
    const section =
      /## Počasí z Borače\n([\s\S]*?)(?=\n## |$)/.exec(read('docs/ops/deploy.md'))?.[1] ?? '';
    expect(section).toContain(`Node ${major}`);
    expect(section).toContain('node --version');
  });
});

describe('Umami', () => {
  it('Umami is gone from compose, .env.dist and docs/ops', () => {
    // ADR 0011 left it; the docs may say so only in the ADR
    for (const path of [
      'docker-compose.yaml.dist',
      '.env.dist',
      'docs/ops/deploy.md',
      'docs/ops/security.md',
      'docs/ops/backup.md',
      'docs/ops/observability.md',
    ]) {
      expect(read(path), path).not.toMatch(/umami/i);
    }
  });
});

describe('the weather file', () => {
  it('the weather file has a volume the host timer writes to', () => {
    const nginx = read('ops/nginx/nginx.conf');
    const location = /location = \/weather\.json \{([^}]*)\}/.exec(nginx)?.[1] ?? '';
    const root = /^\s*root\s+(\S+);/m.exec(location)?.[1];
    expect(root, 'the weather location sets its own root').toBeTruthy();
    const mounts = [
      ...service('web').matchAll(/^\s+- ("?)([^:\n"]+):([^:\n"]+)(?::(\w+))?\1\s*(?:#.*)?$/gm),
    ];
    const mount = mounts.find((m) => m[3] === root);
    expect(mount, `a volume mounted at ${root}`).toBeTruthy();
    // the timer writes there, so the web container may only read it
    expect(mount?.[4]).toBe('ro');
    expect(read('docs/ops/deploy.md')).toContain(mount?.[2].replace(/^\.\//, ''));
  });

  it('the image never carries a local weather.json', () => {
    expect(read('.dockerignore')).toMatch(/^\*\*\/weather\.json$/m);
  });
});

describe('Docker logs', () => {
  it('compose limits the size of Docker logs', () => {
    expect(compose).toMatch(/x-logging:\s*&logging[\s\S]*?max-size:/);
    for (const name of ['web', 'otel-collector']) {
      expect(service(name), name).toMatch(/logging: \*logging/);
    }
  });
});

describe('rclone', () => {
  it('every rclone setting the backup runbook names has a line in rclone.conf.dist', () => {
    const runbook = read('docs/ops/backup.md');
    const section = /## Nastavení rclone\n([\s\S]*?)(?=\n## |$)/.exec(runbook)?.[1] ?? '';
    const names = [...section.matchAll(/^- `(\w+)`/gm)].map((m) => m[1]);
    expect(names.length, 'the runbook lists the settings').toBeGreaterThan(3);
    const dist = read('ops/rclone/rclone.conf.dist');
    for (const name of names) expect(dist, name).toMatch(new RegExp(`^${name} = `, 'm'));
    expect(dist).not.toMatch(/[A-Za-z0-9/+]{30,}/); // a template carries no secret
  });
});

describe('make up', () => {
  it('refuses a .env that still holds change-me', () => {
    const recipe = /^up:.*\n((?:\t.*\n)+)/m.exec(read('Makefile'))?.[1] ?? '';
    expect(recipe).toMatch(/change-me/);
    expect(recipe).toMatch(/exit 1/);
  });

  it('starts from the templates as they are: a value only an optional profile needs stops nothing', () => {
    // compose fills in the whole file whatever profile is on, so `:?` stopped the web for the want
    // of a key of the collector, and make refused the placeholder that stood for it
    const template = read('.env.dist');
    const set = new Map(
      [...template.matchAll(/^([A-Z_]+)=(.*)$/gm)].map(([, name, value]) => [name!, value!]),
    );
    expect([...set.values()].filter((value) => value.includes('change-me'))).toEqual([]);
    const needed = [...compose.matchAll(/\$\{([A-Z_]+):?\?[^}]*\}/g)].map(([, name]) => name!);
    expect(needed.filter((name) => !set.get(name))).toEqual([]);
    // the profile that does need the key says so before it starts
    const recipe = /^up:.*\n((?:\t.*\n)+)/m.exec(read('Makefile'))?.[1] ?? '';
    expect(recipe).toMatch(/observability/);
    expect(recipe).toMatch(/CLICKSTACK_API_KEY/);
  });

  it('creates the weather directory before compose does', () => {
    // compose would create a missing bind-mount source as root, and the host timer could not
    // write into it: the hero would lose its weather without a word (final review of plan 7D)
    const recipe = /^up:.*\n((?:\t.*\n)+)/m.exec(read('Makefile'))?.[1] ?? '';
    const source = /^\s+- \.\/([^:\n]+):\/srv\/weather/m.exec(service('web'))?.[1];
    expect(source, 'the weather volume of the web service').toBeTruthy();
    const mkdir = recipe.indexOf(`mkdir -p ${source}`);
    expect(mkdir, `make up runs mkdir -p ${source}`).toBeGreaterThan(-1);
    expect(mkdir).toBeLessThan(recipe.indexOf('up -d'));
  });
});

describe('where production is built (ADR 0049)', () => {
  it('the three documents follow the ADR, and say it waits for the owner for as long as it does', () => {
    // they used to say three things: on the server, in GitHub Actions, and photos in git (Z132)
    const adr = read('docs/adr/0049-where-production-is-built.md');
    const waits = /^Datum: .* Stav: návrh, čeká na majitele\./m.test(adr);
    for (const path of [
      'docs/ops/deploy.md',
      'docs/ops/kapacita-serveru.md',
      'docs/ops/backup.md',
    ]) {
      const about = read(path)
        .split('\n')
        .filter((line) => line.includes('ADR 0049'));
      expect(about.length, path).toBeGreaterThan(0);
      expect(
        about.some((line) => /potvrdí majitel|čeká na majitele/.test(line)),
        `${path} says that the ADR waits for the owner`,
      ).toBe(waits);
    }
    expect(read('docs/ops/backup.md')).toContain('V gitu fotky nejsou');
  });
});
