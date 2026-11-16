import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { liftRamp } from './lift-table';

const DESIGN_MD = new URL('../../../DESIGN.md', import.meta.url);

describe('liftRamp', () => {
  it('reads the five lifts of the table in DESIGN.md', () => {
    expect(liftRamp(readFileSync(DESIGN_MD, 'utf8'))).toEqual([
      { n: 1, D: 2, blur: 2, alpha: 0.24 },
      { n: 2, D: 4, blur: 4, alpha: 0.26 },
      { n: 3, D: 7, blur: 7, alpha: 0.28 },
      { n: 4, D: 10, blur: 12, alpha: 0.24 },
      { n: 5, D: 18, blur: 22, alpha: 0.26 },
    ]);
  });

  it('a table without a lift stops the test, it does not pass on nothing', () => {
    const one =
      '## Elevation & Depth\n\n| lift | a | b | c | d |\n|---|---|---|---|---|\n' +
      '| 1 | x | `0 0 .5px α.30` + D 2 px, blur 2 px, α.24 | 0,15 | ano |\n';
    expect(() => liftRamp(one)).toThrow('no lift 2 in the table');
  });

  it('takes a decimal comma as well as a point', () => {
    const rows = [1, 2, 3, 4, 5]
      .map(
        (n) => `| ${n} | x | \`0 0 .5px α.30\` + D ${n},5 px, blur ${n}.5 px, α.2${n} | 0 | ano |`,
      )
      .join('\n');
    const text = `## Elevation & Depth\n\n| lift | a | b | c | d |\n|---|---|---|---|---|\n${rows}\n`;
    expect(liftRamp(text)[0]).toEqual({ n: 1, D: 1.5, blur: 1.5, alpha: 0.21 });
  });
});
