import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { photoFor } from '../../lib/photos';
import { documentSchema, teamSchema } from '../../lib/schemas';
import DocumentEnvelope from '../DocumentEnvelope.astro';
import DraftNote from '../DraftNote.astro';
import Hero from '../Hero.astro';
import Organizer from '../Organizer.astro';
import FramedPhoto from './FramedPhoto.astro';
import TeamCard from './TeamCard.astro';

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

const hero = (props: Record<string, unknown>) =>
  container.renderToString(Hero, {
    props: { slogan: 'Slogan', cta: { text: 'Přihlásit dítě', href: '/x/' }, seed: 2027, ...props },
  });

describe('Hero', () => {
  it('gives the date when there is one', async () => {
    expect(await hero({ termin: '1.–14. 8. 2027' })).toContain('1.–14. 8. 2027');
  });

  it('says nothing about a date it does not know', async () => {
    expect(await hero({})).not.toContain('hero__date');
  });
});

describe('a draft says so wherever it can show (code review S4)', () => {
  const mark = /<[a-z][^>]*\sdata-draft[\s>=]/;
  const person = (draft: boolean) =>
    teamSchema.parse({ jmeno: 'Ema', funkce: 'vedouci', role: 'vedoucí', poradi: 9, draft });
  const document = (draft: boolean) =>
    documentSchema.parse({
      nazev: 'Přihláška',
      soubor: '/x.pdf',
      rocnik: 2027,
      velikost: '1 MB',
      draft,
    });

  it('the note carries the mark the production build looks for', async () => {
    expect(await container.renderToString(DraftNote)).toMatch(mark);
  });

  it('a person in draft', async () => {
    const card = (draft: boolean) =>
      container.renderToString(TeamCard, { props: { person: person(draft), tiltSign: 1 } });
    expect(await card(true)).toMatch(mark);
    expect(await card(false)).not.toMatch(mark);
  });

  it('a document in draft', async () => {
    const envelope = (draft: boolean) =>
      container.renderToString(DocumentEnvelope, { props: { documents: [document(draft)] } });
    expect(await envelope(true)).toMatch(mark);
    expect(await envelope(false)).not.toMatch(mark);
  });
});

describe('who runs the camp, written the same in the footer and on the contacts page (A2)', () => {
  const poradatel = { nazev: 'DDM Praha 3', ico: '14185946' };

  it('name, IČO and the address when there is one', async () => {
    const html = await container.renderToString(Organizer, {
      props: { poradatel: { ...poradatel, adresa: 'Na Balkáně 2866/17a' } },
    });
    expect(html).toContain('DDM Praha 3');
    expect(html).toContain('IČO 14185946');
    expect(html).toContain('Na Balkáně 2866/17a');
  });

  it('no empty line where the address would be', async () => {
    const html = await container.renderToString(Organizer, { props: { poradatel } });
    expect(html).not.toMatch(/<br\s*\/?>\s*<\/p>/);
  });
});

describe('the picture on the page about us (P27)', () => {
  const picture = (seed: number) =>
    container.renderToString(FramedPhoto, {
      props: { src: photoFor('sample-drone.jpg'), alt: 'Ukázková fotka: tábořiště z výšky', seed },
    });
  const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;
  /** the class and the style of the element with this class, whichever attribute comes first */
  const piece = (html: string, name: string) => {
    const tag = (html.match(/<div\b[^>]*>/g) ?? []).find((t) =>
      new RegExp(`class="[^"]*\\b${name}\\b`).test(t),
    )!;
    return { cls: tag.match(/class="([^"]*)"/)![1]!, style: tag.match(/style="([^"]*)"/)![1]! };
  };
  /** the shape of its window and the colour of its frame */
  const look = (html: string) => ({
    window: html.match(/framed-photo--(rect|arch|oval)\b/)?.[1],
    frame: piece(html, 'framed-photo__frame').style.match(
      /--paper-color: var\(--paper-([a-z-]+)\)/,
    )?.[1],
  });

  it('a picture hangs on one pin and a string', async () => {
    const html = await picture(1);
    expect(count(html, /class="hw hw-pin\b/g), 'the pin is the only hardware').toBe(1);
    const strings = (html.match(/<svg\b[^>]*>/g) ?? []).filter((tag) =>
      tag.includes('framed-photo__string'),
    );
    expect(strings).toHaveLength(1);
    expect(strings[0], 'the string belongs to the picture, it is no hardware').not.toMatch(
      /class="[^"]*\bhw\b/,
    );
    expect(strings[0]).toContain('aria-hidden="true"');
    const svg = html.match(/<svg\b[^>]*framed-photo__string[\s\S]*?<\/svg>/)![0];
    expect(count(svg, /<line\b/g), 'from the pin to the two top corners').toBe(2);
    expect(count(html, /<img\b/g)).toBe(1);
    expect(html).toContain('alt="Ukázková fotka: tábořiště z výšky"');
  });

  it('a backing, a print on it and a frame on top, each a lift higher', async () => {
    const html = await picture(1);
    const backing = piece(html, 'framed-photo__backing');
    const print = piece(html, 'framed-photo__print');
    const frame = piece(html, 'framed-photo__frame');
    expect(backing.cls).toMatch(/\bm-cardboard\b.*\blift-3 cast-3\b.*\bstatic\b/);
    expect(backing.style).toContain('--paper-color: var(--paper-kraft)');
    expect(print.cls).toMatch(/\bm-paper\b.*\blift-4 cast-1\b.*\bstatic\b/);
    expect(print.style).toContain('--paper-color: var(--paper-gloss)');
    expect(frame.cls).toMatch(/\bm-cardboard\b.*\blift-5 cast-1\b.*\bstatic\b/);
  });

  it('frames differ by seed', async () => {
    const looks = await Promise.all(
      Array.from({ length: 12 }, async (_, i) => look(await picture(i + 1))),
    );
    for (const { window, frame } of looks) {
      expect(window).toBeDefined();
      expect(frame, 'the frame is never the colour of its backing').not.toBe('kraft');
    }
    expect(new Set(looks.map((l) => l.window)), 'every shape of window').toEqual(
      new Set(['rect', 'arch', 'oval']),
    );
    expect(new Set(looks.map((l) => l.frame)).size, 'more than one colour').toBeGreaterThan(2);
    expect(look(await picture(5)), 'a seed always hangs the same picture').toEqual(looks[4]);
    expect(looks.some((l) => l.window !== looks[0]!.window || l.frame !== looks[0]!.frame)).toBe(
      true,
    );
  });
});
