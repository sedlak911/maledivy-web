/**
 * Minimal static server for dist/ used by Playwright (tests/shots). Astro's own dev/preview
 * servers auto-background themselves when they detect an AI agent, which Playwright's webServer
 * reports as "exited early"; this one just serves files in the foreground.
 *
 * Usage: node tools/serve-dist.mjs [port] [dir]
 */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const port = Number(process.argv[2] ?? 4321);
const root = resolve(process.argv[3] ?? 'dist');

// the policy production sends: a script or style it would block must fail the tests too
const csp = readFileSync(new URL('../../ops/nginx/security-headers.conf', import.meta.url))
  .toString()
  .match(/add_header Content-Security-Policy "([^"]+)"/)[1];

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
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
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
  if (!existsSync(join(root, normalize(decodeURIComponent(path)), 'index.html'))) return null;
  return `${path}/${query ? `?${query}` : ''}`;
}

createServer((req, res) => {
  res.setHeader('content-security-policy', csp);
  // as nginx: no weather yet is no error, the page goes on without it (ADR 0007)
  if (
    (req.url ?? '').split('?')[0] === '/weather.json' &&
    !existsSync(join(root, 'weather.json'))
  ) {
    res.writeHead(204);
    res.end();
    return;
  }
  const location = withSlash(req.url ?? '/');
  if (location) {
    res.writeHead(301, { location });
    res.end();
    return;
  }
  const file = resolveFile(req.url ?? '/');
  if (!file) {
    const notFound = join(root, '404.html');
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    if (existsSync(notFound)) createReadStream(notFound).pipe(res);
    else res.end('404');
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(port, () => {
  console.log(`serving ${root} at http://localhost:${port}`);
});
