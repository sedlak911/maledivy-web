import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAX_REM, STOP_REM } from './quick-viewer';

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
