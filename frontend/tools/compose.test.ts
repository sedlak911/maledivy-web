import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isMap, isScalar, isSeq, LineCounter, parseDocument, type YAMLMap } from 'yaml';

/**
 * What runs on the server as a container (code review S6, S7, Z134): every image names its whole
 * version, no port is open to more than this machine, and the web container can write only where
 * nginx has to. Read from the templates, since the live docker-compose.yaml is the owner's. Every
 * finding is `file:line value`, and every rule is shown a file that breaks it.
 */
const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const COMPOSE = 'docker-compose.yaml.dist';
const DOCKERFILE = 'frontend/Dockerfile';
const compose = read(COMPOSE);
const dockerfile = read(DOCKERFILE);
const nginx = read('ops/nginx/nginx.conf');

interface Found {
  value: string;
  line: number;
}
const at = (file: string) => (found: Found) => `${file}:${found.line} ${found.value}`;

/** the services of a compose file, with a way to the line of any node in it */
function services(text: string) {
  const lines = new LineCounter();
  const doc = parseDocument(text, { lineCounter: lines });
  const all = doc.get('services');
  if (!isMap(all)) throw new Error('no services in the compose file');
  const lineOf = (node: unknown) =>
    lines.linePos((node as { range?: [number, number, number] }).range?.[0] ?? 0).line;
  /** the entries of a list under a key of the service, each as its value and its line */
  const list = (service: YAMLMap, key: string): (Found & { node: unknown })[] => {
    const seq = service.get(key);
    if (!isSeq(seq)) return [];
    return seq.items.map((node) => ({
      node,
      value: isScalar(node) ? String(node.value) : JSON.stringify(node),
      line: lineOf(node),
    }));
  };
  return {
    lineOf,
    list,
    entries: all.items.map(({ key, value }) => ({
      name: String(isScalar(key) ? key.value : key),
      line: lineOf(key),
      service: value as YAMLMap,
    })),
  };
}

/** the images a compose file takes from a registry; one it builds itself has a name of our own */
function composeImages(text: string): Found[] {
  const { entries, lineOf } = services(text);
  return entries.flatMap(({ service }) => {
    const image = service.get('image', true);
    return image && !service.has('build')
      ? [{ value: String(image.value), line: lineOf(image) }]
      : [];
  });
}

/** the images a Dockerfile takes from a registry: every FROM but a stage, and a syntax line */
function dockerfileImages(text: string): Found[] {
  const stages = new Set<string>();
  return text.split('\n').flatMap((source, i) => {
    const syntax = /^#\s*syntax=(\S+)/.exec(source)?.[1];
    if (syntax) return [{ value: syntax, line: i + 1 }];
    const from = /^FROM\s+(?:--\S+\s+)*(\S+)(?:\s+AS\s+(\S+))?/i.exec(source);
    if (!from) return [];
    const own = stages.has(from[1]);
    if (from[2]) stages.add(from[2]);
    return own ? [] : [{ value: from[1], line: i + 1 }];
  });
}

/** `nginx:1.30.9-alpine`, `axllent/mailpit:v1.35.1`: a major or a word moves under one's feet */
const WHOLE_VERSION = /:v?\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/;

/**
 * nginx fixes two branches at a time: mainline (an odd middle number) and stable (an even one, a
 * new one every April, https://nginx.org/en/download.html). 1.30.9 of 2026-12-09 is the first
 * without the known holes in what our configuration uses: `map` with a regex, `rewrite` and a
 * request body thrown away (https://nginx.org/en/security_advisories.html). Only ever raise it.
 */
const OLDEST_NGINX = [1, 30, 9];
function nginxProblem(image: string): string | null {
  const version = /^nginx:(\d+)\.(\d+)\.(\d+)/.exec(image)?.slice(1).map(Number);
  if (!version) return image.startsWith('nginx:') ? 'no whole version' : null;
  if (version[1] % 2 === 1) return 'a mainline branch, not a stable one';
  const older = version.findIndex((n, i) => n !== OLDEST_NGINX[i]);
  return older > -1 && version[older] < OLDEST_NGINX[older]
    ? `older than ${OLDEST_NGINX.join('.')}, the first without the known holes`
    : null;
}

describe('images (S6)', () => {
  const images = [
    ...dockerfileImages(dockerfile).map((found) => ({ ...found, file: DOCKERFILE })),
    ...composeImages(compose).map((found) => ({ ...found, file: COMPOSE })),
  ];

  it('every image names its whole version, none is :latest or a moving branch', () => {
    expect(images.length).toBeGreaterThanOrEqual(5);
    const moving = images.filter(({ value }) => !WHOLE_VERSION.test(value));
    expect(moving.map((found) => at(found.file)(found))).toEqual([]);
  });

  it('nginx is of a stable branch that still gets its fixes', () => {
    const served = images.filter(({ value }) => /^nginx:/.test(value));
    expect(served.length, 'the web stage stands on nginx').toBe(1);
    const bad = served.filter(({ value }) => nginxProblem(value));
    expect(bad.map((found) => `${at(found.file)(found)}: ${nginxProblem(found.value)}`)).toEqual(
      [],
    );
  });

  it('the dev container runs the Node the site is built with, the major of .nvmrc', () => {
    const node = images.filter(({ value }) => value.startsWith('node:'));
    expect(node.length, 'the build stage and the dev service').toBe(2);
    expect(new Set(node.map(({ value }) => value)).size, 'one version in both').toBe(1);
    expect(node[0].value).toMatch(new RegExp(`^node:${read('.nvmrc').trim()}\\.`));
  });

  it('the docs name no other version than the files', () => {
    const known = new Set(images.map(({ value }) => value));
    const stale = readdirSync(new URL('../../docs/ops/', import.meta.url))
      .filter((name) => name.endsWith('.md'))
      .flatMap((name) =>
        read(`docs/ops/${name}`)
          .split('\n')
          .flatMap((line, i) =>
            [...line.matchAll(/\b(?:nginx|node|mailpit|collector-contrib):v?\d[\w.-]*/g)]
              .filter(([value]) => ![...known].some((image) => image.endsWith(value)))
              .map(([value]) => `docs/ops/${name}:${i + 1} ${value}`),
          ),
      );
    expect(stale).toEqual([]);
  });

  it('sees a :latest, a moving branch, a mainline nginx and one nobody fixes', () => {
    const moving = (found: Found[]) =>
      found.filter(({ value }) => !WHOLE_VERSION.test(value)).map(at('x'));
    expect(
      moving(
        dockerfileImages(
          '# syntax=docker/dockerfile:1.7\nFROM node:24-alpine AS build\nFROM build AS more\nFROM --platform=linux/amd64 nginx:1.30.9-alpine AS web\n',
        ),
      ),
    ).toEqual(['x:1 docker/dockerfile:1.7', 'x:2 node:24-alpine']);
    expect(
      moving(
        composeImages(
          'services:\n  a:\n    image: axllent/mailpit:latest\n  b:\n    build: .\n    image: ours:local\n  c:\n    image: axllent/mailpit\n',
        ),
      ),
    ).toEqual(['x:3 axllent/mailpit:latest', 'x:8 axllent/mailpit']);
    expect(nginxProblem('nginx:1.27.5-alpine')).toContain('mainline');
    expect(nginxProblem('nginx:1.28.3-alpine')).toContain('older than');
    expect(nginxProblem('nginx:1.30.8-alpine')).toContain('older than');
    expect(nginxProblem('nginx:stable-alpine')).toBe('no whole version');
    expect(nginxProblem('nginx:1.30.9-alpine')).toBeNull();
    expect(nginxProblem('nginx:1.32.0-alpine3.25')).toBeNull();
  });
});

/** the ports a compose file opens to more than this machine: Docker's own rules pass by ufw */
function openPorts(text: string): Found[] {
  const { entries, list } = services(text);
  return entries.flatMap(({ service }) =>
    list(service, 'ports').filter(({ node, value }) =>
      isMap(node) ? node.get('host_ip') !== '127.0.0.1' : !value.startsWith('127.0.0.1:'),
    ),
  );
}

describe('ports (S7)', () => {
  it('no container is reached from outside this machine, the proxy stands in front', () => {
    expect(openPorts(compose).map(at(COMPOSE))).toEqual([]);
  });

  it('sees a port open to everyone, in either way of writing it', () => {
    const file =
      'services:\n  dev:\n    ports:\n      - "${DEV_PORT:-4321}:4321"\n      - "127.0.0.1:1:1"\n      - "0.0.0.0:2:2"\n      - target: 80\n        published: "8080"\n      - target: 81\n        host_ip: 127.0.0.1\n';
    expect(openPorts(file).map(({ line }) => line)).toEqual([4, 6, 7]);
  });
});

/** the recipe of a Makefile target */
const recipe = (target: string, makefile = read('Makefile')) =>
  new RegExp(`^${target}:.*\\n((?:\\t.*\\n)+)`, 'm').exec(makefile)?.[1] ?? '';

describe('make dev, make preview and make dev-lan (S7)', () => {
  it('dev and preview listen on this computer only', () => {
    for (const target of ['dev', 'preview']) {
      expect(recipe(target), target).toMatch(/--host 127\.0\.0\.1\s*$/m);
    }
  });

  it('one target listens on the network, and says so before it does', () => {
    const makefile = read('Makefile').split('\n');
    const open = makefile.filter((line) => /--host (?:0\.0\.0\.0|\s|$)/.test(line));
    expect(open).toHaveLength(1);
    const lan = recipe('dev-lan');
    expect(lan).toContain(open[0]);
    expect(lan.indexOf('Wi-Fi'), 'the warning comes first').toBeGreaterThan(-1);
    expect(lan.indexOf('Wi-Fi')).toBeLessThan(lan.indexOf('--host'));
  });
});

/** what the web container still may do that nginx does not need (Z134), nothing when it is tight */
function loose(text: string): string[] {
  const { entries, list } = services(text);
  const web = entries.find(({ name }) => name === 'web');
  if (!web) return ['no web service'];
  const values = (key: string) => list(web.service, key).map(({ value }) => value);
  return [
    ...(web.service.get('read_only') === true ? [] : ['its file system is writable']),
    ...(values('cap_drop').includes('ALL') ? [] : ['it keeps the capabilities Docker gives']),
    // none is needed: nginx starts as its own user (Dockerfile), and Docker lets any user of a
    // container bind port 80 (net.ipv4.ip_unprivileged_port_start, since 20.10)
    ...values('cap_add').map((cap) => `it is given ${cap}`),
    ...(values('security_opt').includes('no-new-privileges:true')
      ? []
      : ['a setuid program in it may gain rights']),
    ...(web.service.get('privileged') === true ? ['it is privileged'] : []),
  ].map((problem) => `${COMPOSE}:${web.line} web: ${problem}`);
}

/**
 * Every place nginx.conf makes nginx write to. Its logs in /var/log/nginx/ are links to the
 * container's output in the official image, so they are no files.
 */
function written(conf: string): Found[] {
  return conf.split('\n').flatMap((source, i) => {
    const path = /^\s*(?:pid|\w+_temp_path|access_log|error_log)\s+(\/[^\s;]+)/.exec(source)?.[1];
    return path && !path.startsWith('/var/log/nginx/') ? [{ value: path, line: i + 1 }] : [];
  });
}

describe('the web container (Z134)', () => {
  const { entries, list } = services(compose);
  const web = entries.find(({ name }) => name === 'web')!.service;

  it('is read-only, without capabilities and cannot gain any', () => {
    expect(loose(compose)).toEqual([]);
  });

  it('sees every way to loosen it', () => {
    expect(
      loose('services:\n  web:\n    image: x\n').map((p) => p.replace(/^.* web: /, '')),
    ).toEqual([
      'its file system is writable',
      'it keeps the capabilities Docker gives',
      'a setuid program in it may gain rights',
    ]);
    expect(
      loose(
        'services:\n  web:\n    read_only: true\n    cap_drop: [ALL]\n    cap_add: [SETUID]\n    privileged: true\n    security_opt: ["no-new-privileges:true"]\n',
      ),
    ).toEqual([`${COMPOSE}:2 web: it is given SETUID`, `${COMPOSE}:2 web: it is privileged`]);
  });

  it('nginx does not run as root', () => {
    const last = dockerfile.slice(dockerfile.lastIndexOf('\nFROM '));
    expect(/^USER\s+(\S+)/m.exec(last)?.[1]).toBe('nginx');
  });

  it('the image is not made of a configuration nginx refuses', () => {
    // it would restart for ever in place of the web that worked; only nginx itself can tell
    const last = dockerfile.slice(dockerfile.lastIndexOf('\nFROM '));
    const check = last.search(/^RUN nginx -t\b/m);
    expect(check, 'RUN nginx -t').toBeGreaterThan(-1);
    expect(check).toBeGreaterThan(last.lastIndexOf('\nCOPY '));
    // a build, unlike a container, lets only root bind port 80
    expect(check).toBeLessThan(last.search(/^USER /m));
  });

  it('every place nginx writes to is a tmpfs or a volume it may write to', () => {
    const tmpfs = list(web, 'tmpfs').map(({ value }) => value.split(':')[0]);
    const volumes = list(web, 'volumes')
      .map(({ value }) => value.split(':'))
      .filter(([, , mode]) => mode !== 'ro')
      .map(([, target]) => target);
    const places = written(nginx);
    expect(places.length).toBeGreaterThanOrEqual(6);
    const outside = places.filter(
      ({ value }) => ![...tmpfs, ...volumes].some((dir) => value.startsWith(`${dir}/`)),
    );
    expect(outside.map(at('ops/nginx/nginx.conf'))).toEqual([]);
  });

  it('nginx is told a place for each of its five temporary folders', () => {
    // it makes all five as it starts, needed or not; the default ones are in the read-only image
    for (const name of ['client_body', 'proxy', 'fastcgi', 'uwsgi', 'scgi']) {
      expect(nginx, name).toMatch(new RegExp(`^\\s*${name}_temp_path /tmp/\\w+;`, 'm'));
    }
  });

  it('a volume it writes to is a folder of the image that belongs to nginx', () => {
    // Docker gives a new volume the owner of the folder it covers; root's would refuse every line
    const own = list(web, 'volumes')
      .map(({ value }) => value.split(':'))
      .filter(([, , mode]) => mode !== 'ro');
    expect(own.length).toBeGreaterThan(0);
    for (const [name, target] of own) {
      expect(dockerfile, target).toMatch(
        new RegExp(`^RUN install -d -o nginx -g nginx ${target}$`, 'm'),
      );
      expect(compose, `the volume ${name}`).toMatch(
        new RegExp(`^volumes:\\n(?: .*\\n)*  ${name}:`, 'm'),
      );
    }
  });
});

describe('the pages of a new day', () => {
  // the pages depend on the date (docs/ops/deploy.md), and Docker runs `npm run build` again only
  // when something before it changed: without the day in it the nightly build would do nothing
  it('the day is an input of the build', () => {
    const build = dockerfile.slice(0, dockerfile.lastIndexOf('\nFROM '));
    const arg = build.search(/^ARG BUILD_DAY/m);
    expect(arg, 'ARG BUILD_DAY in the build stage').toBeGreaterThan(-1);
    expect(arg).toBeLessThan(build.search(/^RUN npm run build/m));
    expect(build.search(/^RUN npm ci/m), 'npm ci stays cached').toBeLessThan(arg);
    const { entries: all } = services(compose);
    const web = all.find(({ name }) => name === 'web')!.service;
    expect(web.getIn(['build', 'args', 'BUILD_DAY'])).toBe('${BUILD_DAY:-}');
  });

  it('make up and make nightly pass it', () => {
    for (const target of ['up', 'nightly']) {
      const line = recipe(target)
        .split('\n')
        .find((source) => /--build|\bbuild\b/.test(source));
      expect(line, target).toMatch(/BUILD_DAY=\$\$\(TZ=Europe\/Prague date \+%F\) \$\(COMPOSE\)/);
    }
    // the day the pages take for today: on a server on UTC it would still be yesterday after
    // midnight, and a site built that afternoon would not be built again
    expect(read('frontend/src/lib/format.ts')).toContain("timeZone: 'Europe/Prague'");
  });

  it('make nightly asks for fresh base images, and only a build that passed replaces the web', () => {
    const lines = recipe('nightly').split('\n').filter(Boolean);
    const build = lines.findIndex((line) => /\$\(COMPOSE\) build --pull web/.test(line));
    const start = lines.findIndex((line) => /\$\(COMPOSE\) up -d --no-build web/.test(line));
    expect(build).toBeGreaterThan(-1);
    expect(start).toBeGreaterThan(build);
    // a line that starts with `-` or ends in `|| true` would go on after a failed build
    expect(lines.slice(build, start + 1).filter((line) => /^\t-|\|\|/.test(line))).toEqual([]);
    expect(read('docs/ops/deploy.md')).toContain('make nightly');
  });

  it('the records of errors go after 30 days even when the build fails every night', () => {
    // src/content/privacy.md promises it: the first line, and one that stops nothing
    const lines = recipe('nightly').split('\n').filter(Boolean);
    expect(lines[0]).toMatch(/^\t-\$\(COMPOSE\) exec -T web find \S+ -type f -mtime \+30 -delete$/);
    expect(read('frontend/src/content/privacy.md')).toContain('30 dn');
  });

  it('the build tells nobody about the server it runs on', () => {
    const build = dockerfile.slice(0, dockerfile.lastIndexOf('\nFROM '));
    const off = build.search(/^ENV ASTRO_TELEMETRY_DISABLED=1$/m);
    expect(off, 'Astro sends its version, the processor and the memory otherwise').toBeGreaterThan(
      -1,
    );
    expect(off).toBeLessThan(build.search(/^RUN npm run build/m));
  });
});
