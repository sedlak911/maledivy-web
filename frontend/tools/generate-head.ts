/**
 * Builds the head script (docs/adr/0020): head.source.ts is minified into head.inline.js, and the
 * hash of the result goes into the script-src of ops/nginx/security-headers.conf. Run `make head`
 * after every change of the source; tools/generate-head.test.ts fails while they differ.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import { isMain } from './lib/is-main.mjs';

export const SOURCE = fileURLToPath(new URL('../src/scripts/head.source.ts', import.meta.url));
export const OUTPUT = fileURLToPath(new URL('../src/scripts/head.inline.js', import.meta.url));
export const POLICY = fileURLToPath(
  new URL('../../ops/nginx/security-headers.conf', import.meta.url),
);

/** the shipped code and its CSP hash (base64 SHA-256) */
export async function generateHead(source: string): Promise<{ code: string; hash: string }> {
  const { code } = await transform(source, {
    loader: 'ts',
    minify: true,
    format: 'iife',
    target: 'es2020',
  });
  // the file ends without a newline, because the hash covers every byte
  const trimmed = code.trimEnd();
  return { code: trimmed, hash: createHash('sha256').update(trimmed).digest('base64') };
}

/** the policy with the hash of the script put in place of the one before */
export function withHash(policy: string, hash: string): string {
  return policy.replace(/'sha256-[^']*'/, `'sha256-${hash}'`);
}

if (isMain(import.meta.url)) {
  const { code, hash } = await generateHead(readFileSync(SOURCE, 'utf8'));
  writeFileSync(OUTPUT, code);
  writeFileSync(POLICY, withHash(readFileSync(POLICY, 'utf8'), hash));
  console.log(`head.inline.js: ${Buffer.byteLength(code)} B, sha256-${hash}`);
}
