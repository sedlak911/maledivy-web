import { describe, expect, it } from 'vitest';
import baleni from '../content/baleni.json';
import landing from '../content/landing.json';
import { pathBox } from './cut-path';
import { CAMP_MAP, CAMP_TAGS, WAY_MAP } from './maps';
import { lay, MOTIFS, type MotifName } from './motifs';
import { PAGE_SCENES } from './page-scenes';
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
    expect(CAMP_MAP.land.length + CAMP_MAP.things.length).toBeLessThanOrEqual(50);
    expect(WAY_MAP.back.length + WAY_MAP.front.length + WAY_MAP.train.length).toBeLessThanOrEqual(
      40,
    );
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
