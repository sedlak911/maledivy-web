import { fileURLToPath } from 'node:url';
import { isFileLoadingAllowed, normalizePath, resolveConfig } from 'vite';
import { describe, expect, it } from 'vitest';
import config from '../astro.config';

/**
 * What the dev server hands out (code review S7). media/ beside frontend/ holds the originals of the
 * photos, children in full size among them, and the glob of src/lib/photos.ts makes every one of
 * them a module: Vite serves a file a module asked for even when `server.fs.allow` leaves it out.
 * So this computer may see them, and a server the network can reach refuses them by name.
 */
const FRONTEND = normalizePath(fileURLToPath(new URL('../', import.meta.url)));
const file = (path: string) => normalizePath(fileURLToPath(new URL(path, import.meta.url)));
const ORIGINAL = file('../../media/2026/IMG_0001.jpg');

/** the server `astro dev --host <host>` starts: Astro hands the host over to Vite's own config */
async function server(host?: string | boolean) {
  const { server: options, plugins } = config.vite ?? {};
  const resolved = await resolveConfig(
    { configFile: false, root: FRONTEND, plugins, server: { ...options, host } },
    'serve',
  );
  const client = Object.assign(resolved, resolved.environments.client);
  return {
    deny: resolved.server.fs.deny,
    hands: (path: string) => isFileLoadingAllowed(client, path),
    /** what importing the file does: from then on Vite serves it, unless it is denied */
    imports: (path: string) =>
      (client as unknown as { safeModulePaths: Set<string> }).safeModulePaths.add(path),
  };
}

describe('the dev server', () => {
  it.each([undefined, false, 'localhost', '127.0.0.1', '::1'])(
    'on this computer (%s) shows the photos of media/ and nothing else from outside frontend/',
    async (host) => {
      const { hands } = await server(host);
      expect(hands(ORIGINAL)).toBe(true);
      expect(hands(file('../src/pages/index.astro'))).toBe(true);
      expect(hands(file('../../DESIGN.md'))).toBe(false);
      expect(hands(file('../../.env'))).toBe(false);
    },
  );

  it.each([true, '0.0.0.0', '::', '192.168.1.20'])(
    'on the network (%s) refuses an original, even one a module asked for',
    async (host) => {
      const { hands, imports } = await server(host);
      expect(hands(ORIGINAL)).toBe(false);
      imports(ORIGINAL);
      expect(hands(ORIGINAL)).toBe(false);
      // media/ may be a link to a disk of photos, and Vite follows it to the real address
      imports('/Volumes/Fotky/2026/IMG_0001.jpg');
      expect(hands('/Volumes/Fotky/2026/IMG_0001.jpg')).toBe(false);
      expect(hands(file('../src/pages/index.astro'))).toBe(true);
      expect(hands(file('../node_modules/vite/dist/client/client.mjs'))).toBe(true);
    },
  );

  it('keeps every refusal of Vite itself, which a list of our own would replace', async () => {
    const own = await resolveConfig({ configFile: false }, 'serve');
    expect(own.server.fs.deny.length).toBeGreaterThan(3);
    for (const host of [undefined, true]) {
      expect((await server(host)).deny).toEqual(expect.arrayContaining(own.server.fs.deny));
    }
  });
});
