import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import DeskItem from './DeskItem.astro';
import { DESK_ITEMS, type DeskKind } from './items';

/** The real things on the kids' table (ADR 0012, DESIGN.md § Stůl a předměty). */
const KINDS = Object.keys(DESK_ITEMS) as DeskKind[];
const tokens = ['../../styles/tokens.generated.css', '../../styles/tokens.css']
  .map((path) => readFileSync(new URL(path, import.meta.url), 'utf8'))
  .join('\n');

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('desk items', () => {
  it('the first set is the eight things the owner named', () => {
    expect(KINDS.sort()).toEqual(
      ['crayons', 'eraser', 'glue', 'mess-tin', 'pen', 'scissors', 'stamp', 'stamp-print'].sort(),
    );
  });

  it('every item has a body and catches the light', () => {
    for (const kind of KINDS) {
      const roles = DESK_ITEMS[kind].parts.map((part) => part.role);
      expect(roles, kind).toContain('body');
      if (kind === 'stamp-print') expect(roles, 'ink has no gloss').not.toContain('gloss');
      else expect(roles, kind).toContain('gloss');
    }
  });

  it('items carry no words', async () => {
    for (const kind of KINDS) {
      for (const part of DESK_ITEMS[kind].parts) {
        expect(part.d, `${kind}: path data only`).toMatch(/^[MmLlHhVvCcSsQqTtAaZz\d.,\s-]+$/);
      }
      const html = await container.renderToString(DeskItem, { props: { kind } });
      expect(html, kind).not.toMatch(/<text|<tspan/);
    }
  });

  it('tones are tokens', () => {
    for (const kind of KINDS) {
      for (const part of DESK_ITEMS[kind].parts) {
        expect(tokens, `${kind}: --${part.tone}`).toContain(`--${part.tone}:`);
      }
    }
  });

  it('a print has no shadow, everything else lies on the table', () => {
    for (const kind of KINDS) expect(DESK_ITEMS[kind].shadow, kind).toBe(kind !== 'stamp-print');
  });

  it('an item is inert and keeps its size and turn as custom properties', async () => {
    const html = await container.renderToString(DeskItem, {
      props: { kind: 'scissors', rotate: -12 },
    });
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('desk-item--scissors');
    expect(html).toContain('--desk-rotate: -12deg');
    expect(html).toContain(`--desk-w: ${DESK_ITEMS.scissors.width}px`);
  });
});
