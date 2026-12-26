import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { frontMatter } from '../../tools/lib/front-matter';
import cs from '../i18n/cs.json';
import { published, publishedLanding } from './content';
import { formatAddress, formatVelikost } from './format';
import { KNOTS } from './knots';
import { LETTERS, MORSE, syllables } from './morse';
import {
  articleSchema,
  coconutsSchema,
  documentSchema,
  eventSchema,
  faqSchema,
  gallerySchema,
  landingSchema,
  packingSchema,
  privacySchema,
  referenceSchema,
  siteSchema,
  teamSchema,
  TRAININGS,
} from './schemas';

const root = new URL('../content/', import.meta.url);
const json = (name: string) => JSON.parse(readFileSync(new URL(`${name}.json`, root), 'utf8'));
const values = (name: string) => Object.values(json(name)) as Record<string, unknown>[];

describe('the real content', () => {
  it('front matter is read with its values quoted or not', () => {
    const source = "---\ntitulek: 'Fotogalerie'\nalbum: tabor-2026\ndraft: true\n---\nText.\n";
    expect(frontMatter(source)).toEqual({
      data: { titulek: 'Fotogalerie', album: 'tabor-2026', draft: true },
      body: 'Text.\n',
    });
  });

  it('every file fits its schema', () => {
    const check = (name: string, schema: { parse(v: unknown): unknown }) => {
      for (const item of values(name)) schema.parse(item);
    };
    check('team', teamSchema);
    check('references', referenceSchema);
    check('faq', faqSchema);
    check('documents', documentSchema);
    check('gallery', gallerySchema);
    check('site', siteSchema);
    check('landing', landingSchema);
    check('baleni', packingSchema);
    check('kokosy', coconutsSchema);
    for (const file of readdirSync(new URL('events/', root))) {
      eventSchema.parse(JSON.parse(readFileSync(new URL(`events/${file}`, root), 'utf8')));
    }
    privacySchema.parse(frontMatter(readFileSync(new URL('privacy.md', root), 'utf8')).data);
  });

  it('a camp not open for registration points to no form', () => {
    const camp = eventSchema.parse(json('events/tabor-2027'));
    if (camp.stav === 'pripravujeme') expect(camp.prihlaskaUrl).toBeUndefined();
  });

  it("the camp's post address is not passed off as the organiser's", () => {
    const site = siteSchema.parse(json('site').main);
    expect(JSON.stringify(site.poradatel.adresa)).not.toContain('Borač');
    // confirmed by the owner from the ARES register on 2026-11-09
    expect(formatAddress(site.poradatel.adresa!)).toBe('Nové sady 988/2, Staré Brno, 602 00 Brno');
    expect(site.poradatel.odRoku).toBe(2022);
    const landing = landingSchema.parse(json('landing').main);
    const posta = landing.proRodice.find((block) => block.id === 'posta')!;
    expect(posta.text.join(' ')).toContain('Borač, 592 61, pošta Doubravník');
    expect(posta.draft).toBeUndefined();
  });

  it('nothing published says more than the old site did', () => {
    const faq = json('faq') as Record<string, { odpoved: string[] }>;
    expect(faq.kde!.odpoved.join(' ')).not.toContain('Tábořištěm protéká');
    expect(faq.doprava!.odpoved.join(' ')).toContain('V roce 2026');
    expect(JSON.stringify(json('landing'))).not.toContain('rychle najde');
  });

  it('the organiser and the people a parent looks for', () => {
    const site = siteSchema.parse(json('site').main);
    expect(site.poradatel.ico).toBe('14185946');
    expect(site.kontakt.telefon).toBe('736 210 687');
    const team = values('team').map((person) => teamSchema.parse(person));
    const lead = team.filter((person) => person.funkce === 'hlavni-vedouci');
    expect(lead.map((person) => person.jmeno)).toEqual(['Marek Holčák']);
    expect(team.filter((person) => person.funkce === 'zdravotnice').length).toBe(1);
  });

  // A tripwire on purpose: words of a parent or a leader come from them, never from whoever edits
  // this repo. When the owner supplies them, delete this test in the same change.
  it('nobody has been made to say anything', () => {
    expect(values('references'), 'real quotes from the owner? then delete this test').toEqual([]);
    const lead = values('team').find((person) => person.funkce === 'hlavni-vedouci')!;
    expect(lead.dopis, "the leader's own letter? then delete this test").toBeUndefined();
  });

  it('a parent finds 8 to 24 questions in groups of no more than 8, storno has its numbers', () => {
    const shown = published(
      values('faq').map((item) => faqSchema.parse(item)),
      false,
    );
    expect(shown.length).toBeGreaterThanOrEqual(8);
    expect(shown.length).toBeLessThanOrEqual(24);
    const groups = Object.groupBy(shown, (item) => item.skupina);
    for (const [name, items] of Object.entries(groups)) {
      expect(items.length, name).toBeLessThanOrEqual(8);
    }
    const landing = landingSchema.parse(json('landing').main);
    const storno = landing.proRodice.find((block) => block.id === 'storno')!;
    const text = JSON.stringify(storno);
    for (const part of ['100 %', '50 %', '25 %']) expect(text).toContain(part);
    expect(storno.draft).toBeUndefined();
  });

  /**
   * What the camp's own papers say (research/oficialni-dokumenty-tabora-2026-12.md): the texts that
   * stand on them are out, and these are the figures a rewrite must not lose. When the owner gives
   * other ones for the next year, change them here in the same commit.
   */
  describe("the camp's own papers", () => {
    const landing = publishedLanding(landingSchema.parse(json('landing').main), false);
    const block = (id: string) => {
      const found = landing.proRodice.find((item) => item.id === id);
      expect(found, `${id} is out`).toBeDefined();
      return JSON.stringify(found);
    };
    const packing = packingSchema.parse(json('baleni').main);

    it('the application of 2026: when and how much, what comes back, what to hand over', () => {
      expect(block('platba')).toMatch(/2026.*celá částka.*do konce května/);
      expect(block('storno')).toMatch(/lékařskou zprávou.*30 %/);
      for (const paper of ['posudek', 'bezinfekčnosti', 'souhlas', 'léky']) {
        expect(block('do-ruky'), paper).toContain(paper);
      }
      expect(landing.prihlaska.kroky).toHaveLength(4);
      expect(landing.prihlaska.poznamky.kroky).toContain('2026');
    });

    it('the instructions of 2022: phones, visits, pocket money, the way there', () => {
      expect(block('telefony')).toContain('736 210 687');
      expect(block('navstevy')).toMatch(/nejsou možné/);
      expect(block('kapesne')).toMatch(/200 až 500 Kč/);
      expect(block('doprava')).toMatch(/45 minut.*Tišnově/);
    });

    it('the list of things: a warm sleeping bag, sixteen of the small things, a low case', () => {
      expect(packing.draft).toBeUndefined();
      const things = packing.hromadky.flatMap(({ veci }) => veci);
      expect(things.find(({ co }) => co.startsWith('spacák'))!.co).toContain('−10 °C');
      expect(things.filter(({ kolik }) => kolik === '16×')).toHaveLength(2);
      expect(packing.zavazadlo!.join(' ')).toContain('30 cm');
    });

    it('nobody finds here what only the owner may give out', () => {
      // the nurse's number and the private address the applications used to go to
      const all = readdirSync(root, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => readFileSync(`${entry.parentPath}/${entry.name}`, 'utf8'))
        .join('\n');
      const phones = new Set(all.match(/\b\d{3} \d{3} \d{3}\b/g));
      expect([...phones]).toEqual(['736 210 687']);
    });
  });

  it('a photo that is only a sample is a draft', () => {
    for (const album of values('gallery').map((g) => gallerySchema.parse(g))) {
      for (const photo of album.fotky) {
        if (photo.soubor.startsWith('sample-')) expect(photo.draft, photo.soubor).toBe(true);
      }
    }
  });

  it('an album goes by its event: <typ>-<rok>', () => {
    const gallery = json('gallery') as Record<string, unknown>;
    expect(Object.keys(gallery).length).toBeGreaterThan(0);
    for (const [key, value] of Object.entries(gallery)) {
      const album = gallerySchema.parse(value);
      expect(key).toBe(`${album.typ}-${album.rok}`);
    }
  });

  it('an article about photos names its album, and the album is there', () => {
    const albums = Object.keys(json('gallery'));
    const dir = new URL('articles/', root);
    const named = readdirSync(dir).map((file) => {
      const data = articleSchema.parse(frontMatter(readFileSync(new URL(file, dir), 'utf8')).data);
      return { file, stitek: data.stitek, album: data.album };
    });
    expect(named.filter((a) => a.album).length).toBeGreaterThan(0);
    for (const { file, stitek, album } of named) {
      if (stitek === 'fotky') expect(album, file).toBeDefined();
      if (album) expect(albums, file).toContain(album);
    }
  });

  it('a document points to the old site for now', () => {
    const docs = values('documents').map((doc) => documentSchema.parse(doc));
    const old = docs.filter((doc) => doc.rocnik === 2026);
    expect(old.length).toBeGreaterThan(0);
    for (const doc of old) expect(doc.soubor).toContain('dt-maledivy.cz');
  });

  it('a document of this site lies in public/ and says its real size', () => {
    const docs = values('documents').map((doc) => documentSchema.parse(doc));
    for (const { nazev, soubor, velikost } of docs) {
      if (!soubor.startsWith('/')) continue;
      const file = new URL(`../../public${soubor}`, import.meta.url);
      expect(existsSync(file), `${nazev}: save it as frontend/public${soubor}`).toBe(true);
      expect(velikost, nazev).toBe(formatVelikost(statSync(file).size));
    }
  });

  it('the articles came over, as text only', () => {
    const dir = new URL('articles/', root);
    const files = readdirSync(dir).filter((file) => file.endsWith('.md'));
    expect(files.length, 'all but the gallery post with no text').toBeGreaterThanOrEqual(11);
    expect(files).not.toContain('fotogalerie-2023.md');
    for (const file of files) {
      const { data, body } = frontMatter(readFileSync(new URL(file, dir), 'utf8'));
      articleSchema.parse(data);
      expect(body.trim().length, file).toBeGreaterThan(0);
      expect(body, file).not.toMatch(/<|wp-content|!\[/);
    }
  });

  it('what is missing is written down for the owner', () => {
    const list = new URL('../../../docs/obsah-chybi.md', import.meta.url);
    expect(existsSync(list)).toBe(true);
    const text = readFileSync(list, 'utf8');
    for (const word of [
      'Termín',
      'Cena',
      'Kapacita',
      'Dopis',
      'Reference',
      'Telefony',
      'Fotogalerie 2023',
    ]) {
      expect(text).toContain(word);
    }
  });

  it('no article has a space before its punctuation, as lost emoji left behind', () => {
    const dir = new URL('articles/', root);
    for (const file of readdirSync(dir)) {
      const text = readFileSync(new URL(file, dir), 'utf8');
      expect(text, file).not.toMatch(/ [,.!?](\s|$)/m);
    }
  });
});

describe('the descriptions that hang on the content', () => {
  const articles = readdirSync(new URL('articles/', root)).map((file) => file.replace(/\.md$/, ''));
  const albums = values('gallery') as { externi?: string; fotky: { draft?: boolean }[] }[];

  it('the description of the board says brigáda in the number of brigades it has', () => {
    const brigades = articles.filter((id) => id.startsWith('brigada')).length;
    expect(cs.pages.aktuality.popis).toMatch(brigades > 1 ? /\bbrigády\b/ : /\bbrigáda\b/);
  });

  it('the description of the gallery names Rajče while an album lives there, and no game it has no photo of', () => {
    if (albums.some((a) => a.externi)) expect(cs.pages.galerie.popis).toMatch(/Rajč/);
    if (!albums.some((a) => a.fotky.some((f) => !f.draft)))
      expect(cs.pages.galerie.popis).not.toMatch(/celotáborov|táborové dny/);
  });
});

describe('the coconuts (/kokosy/)', () => {
  const data = coconutsSchema.parse(json('kokosy').main);
  const plain = (text: string) => text.replaceAll('\u00a0', ' ');

  it('are the ten the camp has told of: in the article and in the answer for parents', () => {
    const { body } = frontMatter(readFileSync(new URL('articles/kokosy.md', root), 'utf8'));
    const listed = [...body.matchAll(/^- kokos (.+)$/gm)].map(([, name]) => name);
    expect(data.kokosy.map(({ nazev }) => nazev.replace('Kokos ', '')).toSorted()).toEqual(
      listed.toSorted(),
    );
    const [answer] = faqSchema.parse(json('faq').kokosy).odpoved;
    for (const name of listed) expect(plain(answer!)).toContain(name);
  });

  it('every part to train belongs to one coconut', () => {
    const trained = data.kokosy.flatMap(({ trenink }) => trenink ?? []);
    expect(trained.toSorted()).toEqual([...TRAININGS].toSorted());
  });

  it('a knot has a sentence to every step that is drawn', () => {
    for (const { id, kroky } of data.uzly) expect(kroky.length, id).toBe(KNOTS[id].length);
  });

  it('every helper word begins with its letter and spells its code: long is a dash', () => {
    for (const letter of LETTERS) {
      const word = data.sifry.slova[letter]!;
      const base = word.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
      // no Czech word begins with a Q: it is heard as kv
      expect(base.startsWith(letter === 'Q' ? 'KV' : letter), word).toBe(true);
      const code = syllables(word)
        .map(({ long }) => (long ? '-' : '.'))
        .join('');
      expect(code, word).toBe(MORSE[letter]);
    }
  });

  it('the numbers for an emergency are the real ones', () => {
    expect(Object.fromEntries(data.prvniPomoc.cisla.map(({ cislo, kdo }) => [cislo, kdo]))).toEqual(
      {
        112: 'tísňová linka',
        150: 'hasiči',
        155: 'záchranná služba',
        158: 'policie',
      },
    );
  });
});
