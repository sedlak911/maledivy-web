import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { generateHead, OUTPUT, POLICY, SOURCE } from './generate-head';

const source = readFileSync(SOURCE, 'utf8');

describe('the head script build', () => {
  it('the inline script is the build of its source', async () => {
    const { code } = await generateHead(source);
    expect(readFileSync(OUTPUT, 'utf8')).toBe(code);
  });

  it('the policy carries the hash of the build', async () => {
    const { hash } = await generateHead(source);
    const hashes = readFileSync(POLICY, 'utf8').match(/'sha256-[^']+'/g);
    expect(hashes).toEqual([`'sha256-${hash}'`]);
  });

  it('the build is deterministic', async () => {
    expect(await generateHead(source)).toEqual(await generateHead(source));
  });
});
