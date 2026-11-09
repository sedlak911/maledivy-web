import { describe, expect, it } from 'vitest';
import { heroScene } from './hero-scene';

const scene = heroScene(2027);
const leaves = [...scene.palms.left, ...scene.palms.right];

describe('the hero scene', () => {
  it('is a function of the seed', () => {
    expect(heroScene(2027)).toEqual(scene);
    expect(heroScene(2028)).not.toEqual(scene);
  });

  it('has three near and four far clouds, half of them on a phone', () => {
    const near = scene.clouds.filter((c) => c.near);
    const far = scene.clouds.filter((c) => !c.near);
    expect(near).toHaveLength(3);
    expect(far).toHaveLength(4);
    expect(near.filter((c) => c.phone)).toHaveLength(2);
    expect(far.filter((c) => c.phone)).toHaveLength(2);
  });

  it('keeps the clouds in their bands', () => {
    for (const cloud of scene.clouds) {
      const [low, high] = cloud.near ? [-5, 5] : [20, 40];
      expect(cloud.topPct).toBeGreaterThanOrEqual(low);
      expect(cloud.topPct).toBeLessThanOrEqual(high);
    }
  });

  it('starts every cloud somewhere inside its loop', () => {
    for (const cloud of scene.clouds) {
      expect(cloud.delayS).toBeLessThanOrEqual(0);
      expect(cloud.delayS).toBeGreaterThan(cloud.near ? -70 : -120);
    }
  });

  it('gives a palm six leaves, three a side, five on a phone', () => {
    for (const palm of [scene.palms.left, scene.palms.right]) {
      expect(palm).toHaveLength(6);
      expect(palm.filter((leaf) => leaf.flip)).toHaveLength(3);
      expect(palm.filter((leaf) => leaf.phone)).toHaveLength(5);
    }
  });

  it('droops the leaves so the crown reads as a palm', () => {
    for (const palm of [scene.palms.left, scene.palms.right]) {
      for (const flip of [false, true]) {
        const angles = palm
          .filter((leaf) => leaf.flip === flip)
          .map((leaf) => leaf.angleDeg)
          .sort((a, b) => b - a);
        [20, -5, -35].forEach((want, i) => {
          expect(Math.abs(angles[i]! - want)).toBeLessThanOrEqual(3);
        });
      }
    }
    expect(Math.min(...leaves.map((leaf) => leaf.angleDeg))).toBeGreaterThanOrEqual(-40);
  });

  it('gives every leaf its own phase', () => {
    for (const palm of [scene.palms.left, scene.palms.right]) {
      const delays = palm.map((leaf) => leaf.delayS);
      expect(new Set(delays).size).toBe(6);
      for (const delay of delays) {
        expect(delay).toBeLessThanOrEqual(0);
        expect(delay).toBeGreaterThan(-3.5);
      }
    }
  });
});
