import { describe, expect, it } from 'vitest';
import { handful, PROP_NAMES, PROPS, type PropKind } from './props';

describe('the things lying about on the sheet', () => {
  it('every kind is drawn inside its box, and a toned piece has tones to take', () => {
    for (const name of PROP_NAMES) {
      const kind: PropKind = PROPS[name];
      expect(kind.pieces.length, name).toBeGreaterThan(0);
      expect(kind.size, name).toBeGreaterThan(1);
      const toned = kind.pieces.some((piece) => piece.color === 'tone');
      expect(Boolean(kind.tones?.length), name).toBe(toned);
      for (const piece of kind.pieces) {
        const numbers = [...piece.d.matchAll(/-?\d+(\.\d+)?/g)].map((m) => Number(m[0]));
        expect(Math.max(...numbers), name).toBeLessThanOrEqual(Math.max(kind.width, kind.height));
      }
    }
  });

  it('a handful is the same for the same seed and differs for another', () => {
    expect(handful(7, 4)).toEqual(handful(7, 4));
    expect(handful(7, 4)).not.toEqual(handful(8, 4));
  });

  it('no kind twice but crayons, never two crayons of one colour, never more than asked', () => {
    for (let seed = 1; seed < 200; seed++) {
      const laid = handful(seed, 6);
      expect(laid.length).toBe(6);
      const kinds = laid.map((p) => p.kind).filter((kind) => kind !== 'crayon');
      expect(new Set(kinds).size, `seed ${seed}`).toBe(kinds.length);
      const crayons = laid.filter((p) => p.kind === 'crayon').map((p) => p.tone);
      expect(new Set(crayons).size, `seed ${seed}`).toBe(crayons.length);
      expect(crayons.length).toBeLessThanOrEqual(3);
      for (const prop of laid) expect(Math.abs(prop.turn)).toBeLessThanOrEqual(35);
    }
  });

  it('takes only from the kinds it is given', () => {
    expect(
      handful(3, 5, ['boat', 'shell'])
        .map((p) => p.kind)
        .sort(),
    ).toEqual(['boat', 'shell']);
  });
});
