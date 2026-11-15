import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAX_REM, STOP_REM, viewerSizes } from './quick-viewer';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('quick viewer constants', () => {
  it("the quick viewer's sizes read the same stop and width as its CSS", () => {
    const stop = read('../styles/base.css').match(
      /--sheet-stop:\s*calc\((\d+)px \+ var\(--space-m\)\)/,
    );
    expect(stop, '--sheet-stop in base.css').not.toBeNull();
    // --space-m is 1.5 rem: the stop is 72 px and one --space-m
    const spaceM = read('../styles/tokens.generated.css').match(/--space-m:\s*(\d+)px/);
    expect(STOP_REM).toBe(Number(stop![1]) / 16 + 1.5);
    expect(Number(spaceM![1]) / 16).toBe(1.5);
    const widths = [...read('../components/album/quick-viewer.css').matchAll(/(\d+(?:\.\d+)?)rem/g)]
      .map((m) => Number(m[1]))
      .filter((n) => n >= 40);
    expect(Math.max(...widths)).toBe(MAX_REM);
  });
});

describe('viewerSizes', () => {
  /** the entries of a sizes attribute, split on the commas outside parentheses */
  const entries = (sizes: string) => {
    const out: string[] = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < sizes.length; i++) {
      if (sizes[i] === '(') depth++;
      else if (sizes[i] === ')') depth--;
      else if (sizes[i] === ',' && depth === 0) {
        out.push(sizes.slice(from, i).trim());
        from = i + 1;
      }
    }
    return [...out, sizes.slice(from).trim()];
  };
  /** the media condition of an entry: its leading parenthesised group, if any */
  const condition = (entry: string) =>
    entry.startsWith('(') ? entry.slice(0, entry.indexOf(')') + 1) : '';

  // a browser whose sizes parser does not take min() skips that entry (HTML § parse a sizes
  // attribute) and must find the same condition again with a width it can read (final review 7B)
  it('a browser that cannot read min() finds the same condition with a plain width next', () => {
    for (const ratio of [0.75, 1, 1.5]) {
      const list = entries(viewerSizes(ratio, STOP_REM + 1.5));
      const withMin = list.filter((entry) => entry.includes('min('));
      expect(withMin.length, 'entries with min()').toBeGreaterThan(0);
      for (const entry of withMin) {
        const next = list[list.indexOf(entry) + 1] ?? '';
        expect(condition(next), `after ${entry}`).toBe(condition(entry));
        expect(next, `after ${entry}`).not.toMatch(/\b(min|max|clamp)\(/);
      }
    }
  });
});
