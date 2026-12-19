import { describe, expect, it } from 'vitest';

import landing from '../content/landing.json';
import { PICTOGRAMS } from './pictograms';

describe('the small pictures on the parents page', () => {
  it('every block a parent reads has one', () => {
    for (const { id } of landing.main.proRodice) expect(PICTOGRAMS[id], id).toBeDefined();
  });

  it('each is a few pieces drawn inside its box', () => {
    for (const [id, kind] of Object.entries(PICTOGRAMS)) {
      expect(kind.pieces.length, id).toBeGreaterThanOrEqual(2);
      expect(kind.pieces.length, id).toBeLessThanOrEqual(3);
      for (const piece of kind.pieces) {
        const numbers = piece.d.match(/-?\d+(\.\d+)?/g)!.map(Number);
        expect(Math.max(...numbers), id).toBeLessThanOrEqual(kind.width);
      }
    }
  });
});
