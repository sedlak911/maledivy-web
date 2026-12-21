import { describe, expect, it } from 'vitest';
import { navCurrent } from './content';

describe('navCurrent (ADR 0041)', () => {
  it('marks the open page, and the section above it', () => {
    expect(navCurrent('/galerie/', '/galerie/')).toBe('page');
    expect(navCurrent('/galerie/', '/galerie/tabor-2026/')).toBe('true');
    expect(navCurrent('/galerie/', '/kontakty/')).toBeUndefined();
    expect(navCurrent('/', '/')).toBe('page');
    expect(navCurrent('/', '/kontakty/')).toBeUndefined();
  });
});
