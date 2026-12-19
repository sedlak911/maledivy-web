import { describe, expect, it } from 'vitest';
import { SCENE, sceneCut, SCENES } from './scenes';

describe('the paper scenes of the pages', () => {
  it('every piece stands on the ruler, or reaches over its sides only as a wave does', () => {
    for (const [name, build] of Object.entries(SCENES)) {
      for (let seed = 0; seed < 12; seed++) {
        for (const piece of build(seed)) {
          const wide = piece.width > SCENE.width;
          if (!wide) {
            expect(piece.x, `${name} ${seed}`).toBeGreaterThanOrEqual(0);
            expect(piece.x + piece.width, `${name} ${seed}`).toBeLessThanOrEqual(SCENE.width);
          }
          expect(piece.y, `${name} ${seed}`).toBeLessThan(SCENE.height);
          expect(sceneCut(piece)).toMatch(/^data:image\/svg\+xml,/);
        }
      }
    }
  });

  it('the same seed draws the same scene, another seed moves something', () => {
    expect(SCENES.sea(3)).toEqual(SCENES.sea(3));
    expect(SCENES.sea(3)).not.toEqual(SCENES.sea(4));
    expect(SCENES.beach(2)).not.toEqual(SCENES.beach(3));
  });
});
