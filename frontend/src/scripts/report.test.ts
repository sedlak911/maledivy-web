import { describe, expect, it, vi } from 'vitest';
import { failure, reporter } from './report';

const ORIGIN = 'https://dt-maledivy.cz';
const ours = `${ORIGIN}/_astro/hero.Ab12_x.js:3:140`;

describe('what is worth telling about an error', () => {
  it('the message and the file with its line, out of any browser’s trace', () => {
    for (const trace of [
      `TypeError: x is undefined\n    at initHero (${ours})\n    at run (${ORIGIN}/_astro/run.js:1:9)`, // Chrome
      `initHero@${ours}\nrun@${ORIGIN}/_astro/run.js:1:9`, // Safari and Firefox
      `${ORIGIN}/_astro/hero.Ab12_x.js:3`, // the file and the line of an error event
    ]) {
      expect(failure('TypeError: x is undefined', trace, ORIGIN)).toEqual({
        m: 'TypeError: x is undefined',
        s: 'hero.Ab12_x.js:3',
      });
    }
  });

  it('a port is a part of the address, not a line', () => {
    const local = 'http://localhost:4396';
    expect(failure('Error: x', `f@${local}/_astro/run.js:7:9`, local)?.s).toBe('run.js:7');
  });

  it('the script in the page itself has no file', () => {
    expect(failure('Error: x', `${ORIGIN}/pro-rodice/:12`, ORIGIN)?.s).toBe('inline:12');
  });

  it('without a trace the message alone', () => {
    expect(failure('NotAllowedError: no', '', ORIGIN)).toEqual({ m: 'NotAllowedError: no', s: '' });
  });

  it('nothing about what an extension or an app put into the page', () => {
    for (const trace of [
      'chrome-extension://abcdef/content.js:1',
      'x@safari-web-extension://abcdef/content.js:1:2',
      'https://example.org/a.js:4',
      // a site whose address only begins like this one
      `${ORIGIN}.example.org/a.js:4`,
    ]) {
      expect(failure('TypeError: x', trace, ORIGIN), trace).toBeUndefined();
    }
  });

  it('nothing about a wait the browser called off, nor about what it does not say', () => {
    for (const text of [
      'AbortError: The user aborted a request.',
      'InvalidStateError: Transition was aborted because of invalid state',
      'Uncaught (in promise) AbortError: Transition was skipped',
      'Script error.',
      'ResizeObserver loop completed with undelivered notifications.',
    ]) {
      expect(failure(text, '', ORIGIN), text).toBeUndefined();
    }
  });

  it('no address in the message keeps its query, and a long message ends', () => {
    const told = failure(`Error: ${ORIGIN}/a.js?kdo=jana#x failed`, '', ORIGIN)!;
    expect(told.m).toBe(`Error: ${ORIGIN}/a.js failed`);
    expect(failure('x'.repeat(5000), '', ORIGIN)!.m.length).toBeLessThanOrEqual(240);
  });
});

describe('telling the server', () => {
  it('the first error of a page and no other, with the path and not the query', () => {
    const send = vi.fn();
    const report = reporter(ORIGIN, '/galerie/', send);
    report('Script error.');
    report('TypeError: první chyba', `f@${ours}`);
    report('TypeError: druhá', `f@${ours}`);
    expect(send).toHaveBeenCalledOnce();
    const [path, query] = send.mock.calls[0]![0].split('?');
    expect(path).toBe('/_chyba');
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      m: 'TypeError: první chyba',
      s: 'hero.Ab12_x.js:3',
      p: '/galerie/',
    });
  });

  it('the longest there can be fits what nginx takes (2 048 characters)', () => {
    const send = vi.fn();
    const long = `/${'ž'.repeat(400)}/`;
    const file = `${ORIGIN}/_astro/${'a'.repeat(300)}.js:12345`;
    reporter(ORIGIN, encodeURI(long), send)('ž'.repeat(5000), file);
    expect(send.mock.calls[0]![0].split('?')[1].length).toBeLessThanOrEqual(2048);
  });
});
