import { statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const file = fileURLToPath(new URL('../public/brand/og.jpg', import.meta.url));

describe('the picture of a shared link', () => {
  it('is 1200×630 and at most 300 kB', async () => {
    const { width, height } = await sharp(file).metadata();
    expect([width, height]).toEqual([1200, 630]);
    expect(statSync(file).size).toBeLessThanOrEqual(300 * 1024);
  });
});
