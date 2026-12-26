import { type ChildProcess, spawn } from 'node:child_process';
import { request } from 'node:http';
import type { IncomingHttpHeaders } from 'node:http';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { networkInterfaces, tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const big = Buffer.from('<p>Malí dobrodruzi na moři</p>\n'.repeat(200));
const small = Buffer.from('a{b:c}');
const binary = Buffer.alloc(4000, 7);
const files: Record<string, Buffer> = {
  'index.html': big,
  'a.css': big,
  'a.js': big,
  'a.svg': big,
  'a.json': big,
  'a.xml': big,
  'a.woff2': binary,
  'a.avif': binary,
  'small.css': small,
  'a.pdf': binary,
  'a.zip': binary,
};

let dir: string;
let child: ChildProcess;
let base: string;

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = createServer();
    s.listen(0, () => {
      const { port } = s.address() as { port: number };
      s.close(() => resolve(port));
    });
    s.on('error', reject);
  });
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'serve-dist-'));
  mkdirSync(dir, { recursive: true });
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  child = spawn(
    'node',
    [new URL('./serve-dist.mjs', import.meta.url).pathname, String(port), dir],
    {
      stdio: ['ignore', 'pipe', 'inherit'],
    },
  );
  await new Promise<void>((resolve, reject) => {
    child.stdout!.once('data', () => resolve());
    child.once('exit', () => reject(new Error('serve-dist exited early')));
  });
});

afterAll(() => {
  child.kill();
  rmSync(dir, { recursive: true, force: true });
});

/** raw request, so the body arrives exactly as sent on the wire */
async function raw(path: string, method = 'GET', acceptEncoding: string | null = 'gzip') {
  return new Promise<{ headers: IncomingHttpHeaders; body: Buffer; status: number }>(
    (resolve, reject) => {
      const headers: Record<string, string> = acceptEncoding
        ? { 'accept-encoding': acceptEncoding }
        : {};
      const req = request(`${base}${path}`, { method, headers }, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () =>
          resolve({
            headers: res.headers,
            body: Buffer.concat(chunks),
            status: res.statusCode ?? 0,
          }),
        );
      });
      req.on('error', reject);
      req.end();
    },
  );
}

describe('tools/serve-dist.mjs', () => {
  it('compresses text the way nginx does', async () => {
    for (const name of ['index.html', 'a.css', 'a.js', 'a.svg', 'a.json', 'a.xml']) {
      const r = await raw(`/${name}`);
      expect(r.headers['content-encoding'], name).toBe('gzip');
      expect(r.headers['content-length'], name).toBe(String(r.body.length));
      expect(r.body.length, name).toBeLessThan(big.length);
      expect(gunzipSync(r.body).equals(big), name).toBe(true);
    }
  });

  it('sends fonts, pictures and small files as they are', async () => {
    for (const [name, body] of [
      ['a.woff2', binary],
      ['a.avif', binary],
      ['small.css', small],
    ] as const) {
      const r = await raw(`/${name}`);
      expect(r.headers['content-encoding'], name).toBeUndefined();
      expect(r.body.equals(body), name).toBe(true);
    }
  });

  it('a client without gzip gets plain bytes', async () => {
    for (const ae of [null, 'identity', 'br']) {
      const r = await raw('/a.css', 'GET', ae);
      expect(r.headers['content-encoding'], String(ae)).toBeUndefined();
      expect(r.body.equals(big), String(ae)).toBe(true);
      expect(r.headers['content-length'], String(ae)).toBe(String(big.length));
    }
  });

  it('HEAD answers with the headers and no body', async () => {
    const r = await raw('/a.css', 'HEAD');
    expect(r.status).toBe(200);
    expect(r.body.length).toBe(0);
    expect(r.headers['content-type']).toContain('text/css');
    expect(r.headers['content-encoding']).toBe('gzip');
    const g = await raw('/a.css');
    expect(r.headers['content-length']).toBe(String(g.body.length));
  });

  it('every response varies on Accept-Encoding', async () => {
    for (const [path, ae] of [
      ['/a.css', 'gzip'],
      ['/a.css', null],
      ['/a.woff2', 'gzip'],
      ['/small.css', 'gzip'],
      ['/missing', 'gzip'],
    ] as const) {
      const r = await raw(path, 'GET', ae);
      expect(r.headers.vary, `${path} ${ae}`).toMatch(/Accept-Encoding/i);
    }
  });

  it('a malformed escape is a 404 and the server keeps serving', async () => {
    expect((await raw('/%')).status).toBe(404);
    expect((await raw('/%E0%A4%A')).status).toBe(404);
    expect((await raw('/a.css')).status).toBe(200);
  });

  it('names the papers and the album for what they are, so the browser opens the first', async () => {
    expect((await raw('/a.pdf')).headers['content-type']).toBe('application/pdf');
    expect((await raw('/a.zip')).headers['content-type']).toBe('application/zip');
  });

  it('answers this computer alone: the lab build has drafts and the theme of the year', async () => {
    const outside = Object.values(networkInterfaces())
      .flatMap((nets) => nets ?? [])
      .find(({ family, internal }) => family === 'IPv4' && !internal);
    if (!outside) return; // offline there is nobody to keep out
    const { port } = new URL(base);
    const asked = new Promise((resolve, reject) => {
      request(`http://${outside.address}:${port}/`, resolve).on('error', reject).end();
    });
    await expect(asked).rejects.toThrow(/ECONNREFUSED/);
  });

  it('without a port it would serve on 4396, never on the dev server', async () => {
    expect((await import('./serve-dist.mjs')).DEFAULT_PORT).toBe(4396);
  });
});
