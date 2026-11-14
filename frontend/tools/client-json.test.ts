import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A client script that default-imports cs.json ships the whole file to every visitor; a named
 * import (`import { weather } from '../i18n/cs.json'`) lets the bundler keep only that key.
 */
const DIR = join(import.meta.dirname, '../src/scripts');

describe('client scripts and cs.json', () => {
  it('client scripts take only the strings they need from cs.json', () => {
    const found = readdirSync(DIR)
      .filter((name) => /\.(ts|js)$/.test(name) && !name.endsWith('.test.ts'))
      .filter((name) =>
        /import\s+\w+\s*(,\s*\{[^}]*\})?\s+from\s+['"][^'"]*cs\.json['"]/.test(
          readFileSync(join(DIR, name), 'utf8'),
        ),
      );
    expect(found).toEqual([]);
  });
});
