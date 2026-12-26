import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { albumInput, albumPrints } from '../../lib/album';
import { albumOrder } from '../../lib/content';
import { photoFor, photoId, photoTransitionName } from '../../lib/photos';
import { routes } from '../../lib/routes';
import {
  documentSchema,
  gallerySchema,
  eventSchema,
  siteSchema,
  teamSchema,
  type GalleryData,
  type SiteData,
} from '../../lib/schemas';
import { shelfLayout } from '../../lib/shelf';
import { PROMISES } from '../../../tools/site-check';
import campJson from '../../content/events/tabor-2027.json';
import cs from '../../i18n/cs.json';
import CookieNote from '../CookieNote.astro';
import DocumentEnvelope from '../DocumentEnvelope.astro';
import DraftNote from '../DraftNote.astro';
import Hero from '../Hero.astro';
import Organizer from '../Organizer.astro';
import AfterCamp from './AfterCamp.astro';
import DuringCamp from './DuringCamp.astro';
import EventCard from './EventCard.astro';
import FramedPhoto from './FramedPhoto.astro';
import GalleryPreview from './GalleryPreview.astro';
import Letter from './Letter.astro';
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

/*
 * The documents and the letter are not on the site until the camp has them, so no production build
 * meets them before that day: a class renamed here would stop the build only then.
 */
describe('what the site check looks for on a page is what the component draws', () => {
  const promised = (path: string) => PROMISES.find((promise) => promise.path === path)!.shows;

  it('the documents of the year, few and many', async () => {
    const paper = (n: number) =>
      documentSchema.parse({
        nazev: `Dokument ${n}`,
        soubor: `/dokumenty/${n}.pdf`,
        rocnik: 2027,
        velikost: '1 MB',
      });
    for (const documents of [[1], [1, 2, 3, 4, 5]].map((ns) => ns.map(paper))) {
      const html = await container.renderToString(DocumentEnvelope, { props: { documents } });
      expect(html).toMatch(promised(routes.downloads));
      expect(html).toContain('ročník 2027, PDF, 1 MB');
    }
  });

  it('the letter for a child', async () => {
    const adresa = ['Jméno dítěte', 'Dětský tábor'];
    const html = await container.renderToString(Letter, { props: { adresa, seed: 1 } });
    expect(html).toMatch(promised(routes.contacts));
  });
});

describe('the card between two camps', () => {
  const card = (album: boolean) =>
    container.renderToString(AfterCamp, {
      props: {
        rok: 2027,
        dalsi: 2028,
        album,
        fotky: ['Fotky z tábora přibudou ve fotogalerii.'],
        cta: { text: cs.cta.zeptat, href: routes.contacts },
        seed: 7,
      },
    });

  it('says which camp has been, that the next has no date yet and where to ask', async () => {
    const html = await card(false);
    expect(html).toContain('Tábor 2027 je za námi');
    expect(html).toContain('Termín tábora 2028 zatím neznáme.');
    expect(html).toMatch(new RegExp(`href="${routes.contacts}"`));
    // the notice and the old addresses lead to #termin, whichever card lies there
    expect(html).toMatch(/<section[^>]*\sid="termin"/);
  });

  it('promises the photos until the album is there, then leads to them', async () => {
    expect(await card(false)).toContain('Fotky z tábora přibudou ve fotogalerii.');
    const with_ = await card(true);
    expect(with_).toContain(cs.landing.poTabore.fotky);
    expect(with_).not.toContain('přibudou');
    for (const html of [with_, await card(false)])
      expect(html).toContain(`href="${routes.gallery}"`);
  });
});

describe('the cookie note (plan 6A, decision 1)', () => {
  const note = () => container.renderToString(CookieNote);

  /** the note itself: the aside, up to the room that follows it */
  const aside = (html: string) => html.slice(html.indexOf('<aside'), html.indexOf('</aside>'));

  it('says the sentence of cs.json once, with a button that reads Rozumím', async () => {
    const html = aside(await note());
    expect(cs.cookies.text).toBe('Bez cookies. Prohlížeč si pamatuje jen vaše volby.');
    expect(html.split(cs.cookies.text)).toHaveLength(2);
    expect(cs.cookies.rozumim).toBe('Rozumím');
    expect(html).toMatch(/<button[^>]*\bdata-notice-close="cookies"[^>]*>[\s\S]*?Rozumím/);
  });

  it('has one way to close, the notice with the id cookies, which the head script remembers', async () => {
    const html = await note();
    expect(html.match(/data-notice-close="/g)).toHaveLength(1);
    expect(html).toMatch(/<aside[^>]*\bclass="[^"]*\bcookie-note\b/);
  });

  // the room the open note keeps at the end of the page: its twin, so exactly as tall, and nothing
  // a reader, a hand or the keyboard can find
  it('keeps a room at the end of the page that nobody can read, press or reach', async () => {
    const html = await note();
    const room = html.slice(html.indexOf('</aside>'));
    expect(room).toMatch(/^<\/aside>\s*<div[^>]*\bclass="[^"]*\bcookie-note-room\b/);
    const open = room.match(/^<\/aside>\s*(<div[^>]*>)/)![1]!;
    expect(open).toContain('aria-hidden="true"');
    expect(room).not.toContain('data-notice-close');
    expect(room).toContain('m-cardboard');
  });

  it('links nowhere until the privacy page is out (Task 3)', async () => {
    expect(await note()).not.toMatch(/<a\s/);
  });

  it('is a straight cardboard strip with a paper label on it, words on the paper only', async () => {
    const html = await note();
    expect(html).toMatch(/class="[^"]*\bm-cardboard\b[^"]*\bedge-straight\b/);
    expect(html).toMatch(/class="[^"]*\bm-cardboard\b[^"]*\blift-3\b[^"]*\bstatic\b/);
    // the label is glued on the board: it lies on lift 3 and casts only the edge of lift 0
    expect(html).toMatch(/class="[^"]*\bm-paper\b[^"]*\blift-3\b[^"]*\bcast-0\b/);
    const paper = html.slice(html.indexOf('m-paper'));
    expect(paper).toContain(cs.cookies.text);
  });

  it('the lamp is a paper drawing that paints only with tokens, and its light is no filter', async () => {
    const html = await note();
    const lamp = html.match(/<svg[^>]*class="[^"]*\bcookie-note__lamp\b[\s\S]*?<\/svg>/)?.[0];
    expect(lamp).toBeDefined();
    expect(lamp).toContain('aria-hidden="true"');
    const values = [...lamp!.matchAll(/\b(?:fill|stroke)\s*[:=]\s*"?([^;"]+)/g)].map((m) =>
      m[1]!.trim(),
    );
    expect(values.length).toBeGreaterThan(3);
    for (const v of values) expect(v).toMatch(/^(var\(--(paper-|ink)[a-z-]*\)|none)$/);
    expect(lamp).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|<filter/i);
    expect(html).toMatch(/class="[^"]*\bcookie-note__light\b/);
  });
});

describe('who runs the camp, written the same in the footer and on the contacts page (A2)', () => {
  const poradatel = { nazev: 'DDM Praha 3', ico: '14185946' };

  it('name, IČO and the address when there is one', async () => {
    const html = await container.renderToString(Organizer, {
      props: {
        poradatel: {
          ...poradatel,
          adresa: { ulice: 'Na Balkáně 2866/17a', psc: '130 00', obec: 'Praha' },
        },
      },
    });
    expect(html).toContain('DDM Praha 3');
    expect(html).toContain('IČO 14185946');
    expect(html).toContain('Na Balkáně 2866/17a, 130 00 Praha');
  });

  it('the footer prints the address as before', async () => {
    const { poradatel: real } = siteSchema.parse(
      JSON.parse(readFileSync(new URL('../../content/site.json', import.meta.url), 'utf8')).main,
    );
    const html = await container.renderToString(Organizer, { props: { poradatel: real } });
    expect(html).toContain('Nové sady 988/2, Staré Brno, 602 00 Brno');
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

describe('the landing preview follows the album, whatever frame a photo has (review of 5A)', () => {
  const RAJCE = 'https://www.rajce.idnes.cz/ukazka';
  /** photos as the owner may write them: a file and an alt, the frame left to the album */
  const plain = [
    { soubor: 'sample-instax.jpg', alt: 'Ukázka: čtverec' },
    { soubor: 'sample-drone.jpg', alt: 'Ukázka: na šířku', popisek: 'Ukázka' },
    { soubor: 'sample-portrait.jpg', alt: 'Ukázka: na výšku' },
    { soubor: 'sample-classic.jpg', alt: 'Ukázka: čtvrtá' },
  ];
  const album = (
    typ: GalleryData['typ'],
    rok: number,
    fotky: GalleryData['fotky'],
    externi?: string,
  ): GalleryData & { id: string } => ({
    id: `${typ}-${rok}`,
    ...gallerySchema.parse({ nazev: `Ukázka ${rok}`, typ, rok, externi, fotky }),
  });
  /** in the order loadGallery gives them: the newest first */
  const preview = (albums: (GalleryData & { id: string })[]) =>
    container.renderToString(GalleryPreview, { props: { albums: albumOrder(albums) } });
  /** each print in the order it lies: its shape, the filter on its picture, where it leads */
  const prints = (html: string) =>
    (html.match(/<figure\b[\s\S]*?<\/figure>/g) ?? [])
      .filter((figure) => /^<figure\b[^>]*class="[^"]*\bm-instax\b/.test(figure))
      .map((figure) => ({
        frame: /^<figure\b[^>]*class="[^"]*\bm-instax--classic\b/.test(figure)
          ? 'classic'
          : 'instax',
        filtr: figure.match(/class="m__photo m__photo--([a-z]+)"/)?.[1] ?? 'zadny',
        href: figure.match(/class="m__link" href="([^"]+)"/)?.[1],
        name: figure.match(/view-transition-name: ([^;"]+)/)?.[1],
      }));
  /** the way to the whole album on the note */
  const albumLink = (html: string) => html.match(/href="(\/galerie\/[^/"]+\/)"/)?.[1];

  it('an album whose photos name no frame still lies on the landing', async () => {
    const tabor = album('tabor', 2096, plain);
    const html = await preview([tabor]);
    expect(albumLink(html)).toBe(routes.album(tabor.id));
    // the first three prints as the album lays them out, so the landing print, the album print
    // and the photo page print are one print and the view transition morphs equal shapes
    const laid = albumPrints(
      tabor.id,
      tabor.fotky.map((foto) => albumInput(foto, photoFor(foto.soubor))),
    );
    const expected = [...laid.values()].slice(0, 3).map((slot) => ({
      frame: slot.frame,
      filtr: slot.filtr,
      href: routes.photo(tabor.id, slot.photo.id),
      name: photoTransitionName(tabor.id, slot.photo.id),
    }));
    expect(prints(html)).toEqual(expected);
    expect(
      expected.map((print) => print.frame),
      'the fixture shows both prints',
    ).toEqual(expect.arrayContaining(['instax', 'classic']));
  });

  it('the newest album with photos of its own, the one the shelf leads into first', async () => {
    const albums = [
      album('tabor', 2094, plain.slice(0, 1)),
      album('tabor', 2096, [], RAJCE),
      album('vikendovka', 2095, plain.slice(1, 3)),
      album('tabor', 2095, [], RAJCE),
    ];
    const html = await preview(albums);
    const shelf = shelfLayout(albums).albums.find(({ link }) => !link.outside)!;
    expect(shelf.album.id).toBe('vikendovka-2095');
    expect(albumLink(html)).toBe(shelf.link.href);
    expect(prints(html).map((print) => print.href)).toEqual(
      shelf.album.fotky.map((foto) => routes.photo(shelf.album.id, photoId(foto))),
    );
  });

  it('without photos the first three albums of the shelf as drawings, each to Rajče (ADR 0048)', async () => {
    const albums = [2096, 2095, 2094, 2093].map((year) =>
      album('tabor', year, [], `${RAJCE}/${year}`),
    );
    const html = await preview(albums);
    // the note leads to the shelf, since there is no album of ours to lead to
    expect(albumLink(html)).toBeUndefined();
    expect(html).toContain(`href="${routes.gallery}"`);
    expect(prints(html).map(({ frame, href, name }) => ({ frame, href, name }))).toEqual(
      [2096, 2095, 2094].map((year) => ({
        frame: 'instax',
        href: `${RAJCE}/${year}`,
        name: undefined,
      })),
    );
    expect(html, 'a drawing never passes for a photo of the camp').not.toContain('<img');
  });

  it('without an album nothing', async () => {
    expect((await preview([])).trim()).toBe('');
  });
});

describe('the camp days and the card of a camp (Z106, Z114)', () => {
  it('the phone of the camp days dials from abroad too', async () => {
    const site = {
      socialni: [],
      behemTabora: { telefon: '123 456 789' },
    } as unknown as SiteData;
    const html = await container.renderToString(DuringCamp, {
      props: { od: '2027-07-12', konec: '2027-07-26', site },
    });
    expect(html).toContain('href="tel:+420123456789"');
  });

  it('the ages of a camp read as before', async () => {
    const event = eventSchema.parse({ ...campJson, vek: { od: 6, do: 16 } });
    const html = await container.renderToString(EventCard, {
      props: { event, cta: { text: 'x', href: '/x/' } },
    });
    expect(html).toContain('6–16 let');
  });
});
