import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BUDGET } from './lib/budget';

const read = (path: string) => readFileSync(new URL(path, import.meta.url));
const script = read('../src/scripts/head.inline.js');
const conf = read('../../ops/nginx/security-headers.conf').toString();
const csp = conf.match(/add_header Content-Security-Policy "([^"]+)"/)![1];
const scriptSrc = csp.split(';').find((part) => part.trim().startsWith('script-src'))!;

/** The one inline script of the site (docs/adr/0005-head-inline-script.md). */
describe('the head script and the CSP', () => {
  it('the policy lists the hash of exactly this script', () => {
    const hash = createHash('sha256').update(script).digest('base64');
    expect(scriptSrc).toContain(`'sha256-${hash}'`);
  });

  it('stays within its budget (2 304 B, ADR 0025)', () => {
    expect(script.byteLength).toBeLessThanOrEqual(BUDGET.headScriptBytes);
  });

  it('inline scripts stay forbidden otherwise', () => {
    expect(scriptSrc).not.toContain('unsafe-inline');
    expect(scriptSrc).not.toContain('unsafe-eval');
  });
});
