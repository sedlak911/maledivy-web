import { describe, expect, it } from 'vitest';
import { markerStyle } from './marker';

describe('markerStyle', () => {
  it('offsets the tile by 0–8 em on both axes', () => {
    expect(markerStyle(1)).toMatch(/^--marker-offset: [0-7]\.\d{2}em [0-7]\.\d{2}em$/);
  });

  it('is deterministic and differs per seed', () => {
    expect(markerStyle(1)).toBe(markerStyle(1));
    expect(markerStyle(1)).not.toBe(markerStyle(2));
  });
});
