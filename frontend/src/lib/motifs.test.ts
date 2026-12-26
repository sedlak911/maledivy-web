import { describe, expect, it } from 'vitest';
import baleni from '../content/baleni.json';
import landing from '../content/landing.json';
import { parsePath, pathBox } from './cut-path';
import { CAMP_MAP, CAMP_TAGS, RIDGE_WOOD, WAY_BEYOND, WAY_FRAME, WAY_HILLS, WAY_MAP } from './maps';
import { lay, MOTIFS, type MotifName } from './motifs';
import { HEAD, PAGE_SCENES, SCENE_FROM, sceneFrom } from './page-scenes';
import { BLOCK_MOTIFS, parentStages, STAGE_LOOK } from './parents';
import { portrait, PORTRAIT } from './people';
import { landingSchema, MAP_PLACES, PARENT_STAGES } from './schemas';

const names = Object.keys(MOTIFS) as MotifName[];
const data = landingSchema.parse(landing.main);

describe('the drawn motifs', () => {
  it('each is a few pieces inside its own box', () => {
    for (const name of names) {
      const { width, height, pieces } = MOTIFS[name];
      expect(pieces.length, name).toBeGreaterThanOrEqual(1);
      expect(pieces.length, name).toBeLessThanOrEqual(8);
      for (const { d } of pieces) {
        const box = pathBox(d);
        expect(box.x, name).toBeGreaterThanOrEqual(-2);
        expect(box.y, name).toBeGreaterThanOrEqual(-2);
        expect(box.x + box.width, name).toBeLessThanOrEqual(width + 2);
        expect(box.y + box.height, name).toBeLessThanOrEqual(height + 2);
      }
    }
  });

  it('many of one motif stay as many pieces as one: a wood costs no more than a tree', () => {
    const places = Array.from({ length: 12 }, (_, i) => ({ x: i * 40, y: 100, width: 50 }));
    expect(lay('spruce', places)).toHaveLength(MOTIFS.spruce.pieces.length);
  });

  it('a scene is a handful of papers', () => {
    for (const [name, { back, front }] of Object.entries(PAGE_SCENES)) {
      expect(back.length + front.length, name).toBeLessThanOrEqual(42);
    }
    expect(Object.values(CAMP_MAP).flat().length).toBeLessThanOrEqual(80);
    expect(WAY_MAP.back.length + WAY_MAP.front.length + WAY_MAP.train.length).toBeLessThanOrEqual(
      40,
    );
  });
});

describe('the scene at the head of a page', () => {
  it('leaves the words their half: only ground and the far wood stand there', () => {
    for (const [name, scene] of Object.entries(PAGE_SCENES)) {
      expect(sceneFrom(scene), name).toBeGreaterThanOrEqual(SCENE_FROM);
      // the picture has something in its right half, so the words have an end
      expect(sceneFrom(scene), name).toBeLessThan(HEAD.width * 0.6);
    }
  });

  it('begins with the first thing that stands in it, not with its ground or its far wood', () => {
    const front = [
      { color: 'palm', d: 'M0 284H2400V352H0Z' },
      { color: 'sand', d: 'M900 300H1300V340H900Z' },
      { color: 'coral', d: 'M1300 200H1400V300H1300Z' },
    ] as const;
    const back = [{ color: 'palm', d: 'M100 100H400V290H100Z' }] as const;
    expect(sceneFrom({ focus: 1500, back: [...back], front: [...front] })).toBe(1300);
    // two trees with a line between them are one path, as wide as a hill
    const trees = [{ color: 'palm', d: 'M1200 90H1300V290H1200ZM2100 90H2200V290H2100Z' }] as const;
    expect(sceneFrom({ focus: 1500, back: [...trees], front: [...front] })).toBe(1200);
  });
});

describe('the page for parents', () => {
  it('every block has its picture, and every picture its block', () => {
    const ids = data.proRodice.map(({ id }) => id);
    for (const id of ids) expect(BLOCK_MOTIFS[id], id).toBeDefined();
    for (const id of Object.keys(BLOCK_MOTIFS)) expect(ids, id).toContain(id);
  });

  it('the parts follow the way of a parent, and an empty one is left out', () => {
    expect(parentStages(data.proRodice).map(({ stage }) => stage)).toEqual([...PARENT_STAGES]);
    const only = data.proRodice.filter(({ kdy }) => kdy === 'tabor');
    expect(parentStages(only).map(({ stage }) => stage)).toEqual(['tabor']);
    for (const stage of PARENT_STAGES) expect(STAGE_LOOK[stage]).toBeDefined();
  });
});

describe('the map of the campsite', () => {
  it('every place it names has its tag', () => {
    for (const id of MAP_PLACES) expect(CAMP_TAGS[id], id).toBeDefined();
    expect(data.mapa?.map(({ id }) => id).toSorted()).toEqual([...MAP_PLACES].toSorted());
  });
});

describe('the way to the camp', () => {
  it('goes on past the frame, so a wide window never comes to a cut edge', () => {
    const boxes = WAY_MAP.front.map(({ d }) => pathBox(d));
    expect(Math.min(...boxes.map(({ x }) => x))).toBeLessThanOrEqual(-WAY_BEYOND);
    expect(Math.max(...boxes.map(({ x, width }) => x + width))).toBeGreaterThanOrEqual(
      WAY_FRAME.width + WAY_BEYOND,
    );
  });

  /** the height of the hills at x, from their curves */
  const ridge = (x: number): number => {
    let from = [0, 0];
    for (const { code, n } of parsePath(WAY_HILLS)) {
      if (code === 'Q' && x >= from[0]! && x <= n[2]!) {
        const at = (t: number, k: 0 | 1) =>
          (1 - t) ** 2 * from[k]! + 2 * (1 - t) * t * n[k]! + t * t * n[k + 2]!;
        let [low, high] = [0, 1];
        for (let i = 0; i < 40; i++) {
          const middle = (low + high) / 2;
          if (at(middle, 0) < x) low = middle;
          else high = middle;
        }
        return at(low, 1);
      }
      from = n.slice(-2);
    }
    throw new Error(`no hill at ${x}`);
  };

  it('the wood on the ridge grows from behind the hill, no trunk in the air', () => {
    // a spruce 52 wide has 23 units of trunk; its crown must still look out over the hill
    for (const [x, foot] of RIDGE_WOOD) {
      expect(foot - ridge(x), `${x}`).toBeGreaterThanOrEqual(23);
      expect(foot - ridge(x), `${x}`).toBeLessThanOrEqual(36);
    }
    expect(WAY_MAP.back[0]!.color).toBe('palm-dark');
    expect(WAY_MAP.back[1]!.d).toBe(WAY_HILLS);
  });
});

describe('the figures of the team', () => {
  it('stay in the print and differ from one another', () => {
    const drawn = Array.from({ length: 12 }, (_, i) => portrait('vedouci', i));
    for (const pieces of drawn) {
      for (const { d } of pieces) {
        const box = pathBox(d);
        // pathBox leaves a unit of air round the path
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(PORTRAIT.width + 1);
        expect(box.y + box.height).toBeLessThanOrEqual(PORTRAIT.height + 1);
      }
    }
    const looks = drawn.map((pieces) => JSON.stringify(pieces));
    for (let i = 1; i < looks.length; i++) expect(looks[i]).not.toBe(looks[i - 1]);
  });
});

describe('the packing list', () => {
  it('has each thing once in its pile, so a tick belongs to one thing', () => {
    const lists = Object.values(baleni) as { skupiny?: { id: string }[] }[];
    for (const { skupiny = [] } of lists) {
      const ids = skupiny.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
