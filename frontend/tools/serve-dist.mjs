/**
 * Minimal static server for dist/. It serves Playwright (tests/shots), `make perf` (ADR 0028,
 * port 4396) and tools/generate-og.mjs. Astro's own dev/preview
 * servers auto-background themselves when they detect an AI agent, which Playwright's webServer
 * reports as "exited early"; this one just serves files in the foreground.
 *
 * Only this computer can ask: the lab build shows drafts and the theme of the year, and on a shared
 * Wi-Fi anybody could read them. For a phone there is `make dev-lan`.
 *
 * Usage: node tools/serve-dist.mjs [port] [dir]; the port defaults to the perf one, never to 4321,
 * which is the owner's dev server.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { extname, join, normalize, resolve } from 'node:path';
import { isMain } from './lib/is-main.mjs';

export const DEFAULT_PORT = 4396;
const port = Number(process.argv[2] ?? DEFAULT_PORT);
const root = resolve(process.argv[3] ?? 'dist');

// the policy production sends: a script or style it would block must fail the tests too
const csp = readFileSync(new URL('../../ops/nginx/security-headers.conf', import.meta.url))
  .toString()
  .match(/add_header Content-Security-Policy "([^"]+)"/)[1];

// compress as production does: the directives come from the same nginx.conf
const nginx = readFileSync(new URL('../../ops/nginx/nginx.conf', import.meta.url)).toString();
const directive = (name) => nginx.match(new RegExp(`^\\s*${name} ([^;]+);`, 'm'))?.[1].trim();
const gzipTypes = new Set(['text/html', ...directive('gzip_types').split(/\s+/)]);
const gzipMinLength = Number(directive('gzip_min_length'));
const gzipLevel = Number(directive('gzip_comp_level'));

/** `gzip` listed and not refused with q=0 */
function acceptsGzip(header) {
  return String(header ?? '')
    .split(',')
    .some((part) => {
      const [coding, ...params] = part.trim().toLowerCase().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return coding === 'gzip' && (!q || Number(q.slice(2)) > 0);
    });
}

/** the one place a body leaves: gzip when nginx would, plain otherwise, no body for HEAD */
function send(req, res, status, type, body) {
  const headers = { 'content-type': type, vary: 'Accept-Encoding' };
  let out = body;
  if (
    gzipTypes.has(type.split(';')[0]) &&
    body.length >= gzipMinLength &&
    acceptsGzip(req.headers['accept-encoding'])
  ) {
    out = gzipSync(body, { level: gzipLevel });
    headers['content-encoding'] = 'gzip';
  }
  headers['content-length'] = out.length;
  res.writeHead(status, headers);
  res.end(req.method === 'HEAD' ? undefined : out);
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

/** a malformed escape (`/%`) is a missing page, as for nginx, not an exception that ends the server */
export function safeDecode(path) {
  try {
    return decodeURIComponent(path);
  } catch {
    return null;
  }
}

function resolveFile(urlPath) {
  const decoded = safeDecode(urlPath.split('?')[0]);
  if (decoded === null) return null;
  const clean = normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const candidates = [
    join(root, clean),
    join(root, clean, 'index.html'),
    join(root, `${clean}.html`),
  ];
  for (const c of candidates) {
    if (c.startsWith(root) && existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

/** like nginx (ops/nginx/nginx.conf): a page's address always ends in a slash */
function withSlash(url) {
  const [path, query] = url.split('?');
  if (path.endsWith('/') || extname(path)) return null;
  const decoded = safeDecode(path);
  if (decoded === null) return null;
  if (!existsSync(join(root, normalize(decoded), 'index.html'))) return null;
  return `${path}/${query ? `?${query}` : ''}`;
}

if (isMain(import.meta.url)) {
  createServer((req, res) => {
    res.setHeader('content-security-policy', csp);
    // as nginx: no weather yet is no error, the page goes on without it (ADR 0007)
    if (
      (req.url ?? '').split('?')[0] === '/weather.json' &&
      !existsSync(join(root, 'weather.json'))
    ) {
      res.writeHead(204, { vary: 'Accept-Encoding' });
      res.end();
      return;
    }
    const location = withSlash(req.url ?? '/');
    if (location) {
      res.writeHead(301, { location, vary: 'Accept-Encoding' });
      res.end();
      return;
    }
    const file = resolveFile(req.url ?? '/');
    if (!file) {
      const notFound = join(root, '404.html');
      send(
        req,
        res,
        404,
        'text/html; charset=utf-8',
        existsSync(notFound) ? readFileSync(notFound) : Buffer.from('404'),
      );
      return;
    }
    send(req, res, 200, types[extname(file)] ?? 'application/octet-stream', readFileSync(file));
  }).listen(port, '127.0.0.1', () => {
    console.log(`serving ${root} at http://localhost:${port}`);
  });
}
