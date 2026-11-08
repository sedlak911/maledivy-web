import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';

describe('contrastRatio (WCAG 2.x)', () => {
  it('ink on cream is about 14.7:1', () => {
    expect(contrastRatio('#2B1D14', '#FBF3E0')).toBeCloseTo(14.7, 1);
  });

  it('white on coral is about 4.3:1', () => {
    expect(contrastRatio('#FFFFFF', '#D8453A')).toBeCloseTo(4.3, 1);
  });

  it('is symmetric', () => {
    expect(contrastRatio('#12304A', '#FBF3E0')).toBe(contrastRatio('#FBF3E0', '#12304A'));
  });

  it('accepts 3-digit hex', () => {
    expect(contrastRatio('#000', '#fff')).toBe(21);
  });
});
