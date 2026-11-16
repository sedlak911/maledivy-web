import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Reads a photographic source that lives next to a tool. A missing file is the usual way a
 * fresh checkout fails, so the error says where to get it instead of a bare ENOENT.
 */
export function readSource(
  file: string,
  from: URL,
  origin: { license: string; url?: string },
): Buffer {
  const url = new URL(file, from);
  try {
    return readFileSync(url);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(
        `missing source ${fileURLToPath(url)}: get it from ${origin.url ?? 'the address in public/textures/SOURCES.md'} (${origin.license})`,
        { cause: e },
      );
    }
    throw e;
  }
}
