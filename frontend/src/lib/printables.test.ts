import { describe, expect, it } from 'vitest';
import { pdf } from './pdf';
import { PRINTABLES } from './printables';

const text = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);

describe('the printables for children (ADR 0043)', () => {
  it.each(Object.entries(PRINTABLES))('%s is a whole PDF of one page', (_, page) => {
    const bytes = pdf(page);
    const file = text(bytes);
    expect(file.startsWith('%PDF-1.4\n')).toBe(true);
    expect(file.endsWith('%%EOF\n')).toBe(true);
    // the table of contents points at the objects it names, byte for byte
    const start = Number(/startxref\n(\d+)/.exec(file)![1]);
    expect(file.slice(start, start + 4)).toBe('xref');
    [...file.matchAll(/^(\d{10}) 00000 n $/gm)].forEach(([, offset], i) => {
      expect(file.slice(Number(offset)).startsWith(`${i + 1} 0 obj`)).toBe(true);
    });
    const length = Number(/\/Length (\d+)/.exec(file)![1]);
    const from = file.indexOf('stream\n') + 'stream\n'.length;
    expect(file.slice(from + length, from + length + 10)).toBe('\nendstream');
    expect(file).not.toContain('NaN');
  });

  it('what is cut out fits an A4 at its real size', () => {
    const { box, scale, landscape } = PRINTABLES.stan;
    const [width, height] = landscape ? [841.89, 595.28] : [595.28, 841.89];
    expect(box.width * scale!).toBeLessThan(width);
    expect(box.height * scale!).toBeLessThan(height);
  });
});
