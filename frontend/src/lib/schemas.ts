import { z } from 'astro/zod';
import { LETTERS } from './morse';
import { ALBUM_MODES, photoId } from './photo-id';

/**
 * What the content collections may hold (PRODUCT.md § Obsah a data). Plain Zod with no Astro
 * context, so Vitest can check the real files against it. `draft` marks text nobody has confirmed
 * yet: it shows in dev and the lab and never in a production build (lib/content.ts).
 */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'a date is YYYY-MM-DD');
const draft = z.boolean().optional();
const phone = z
  .string()
  .regex(/^(\+\d{1,3} )?\d{3} \d{3} \d{3}$/, 'a phone is written 736 210 687, or +421 900 111 222');
const paragraphs = z.array(z.string().min(1)).min(1);
const link = z.object({ text: z.string().min(1), href: z.string().min(1) }).strict();

/**
 * What goes into an address, a key of gallery.json or the id of a photo: words of a-z and 0-9 joined
 * by single dashes, the shape lib/photo-id.ts gives a file name.
 */
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_RULE = 'a-z and 0-9, words joined by single dashes';
/** the ways to view an album lie next to its photos, /galerie/<album>/<mode>/ (lib/photo-id.ts) */
const albumModes = new Set<string>(ALBUM_MODES);

export const eventStates = z.enum(['pripravujeme', 'prihlasky-otevreny', 'plno', 'probehlo']);
/** a camp or a weekend: an event, and the album of its photos */
const eventKinds = z.enum(['tabor', 'vikendovka']);

/** a YYYY-MM-DD day as the arguments of Date.UTC */
const ymd = (day: string): [number, number, number] => {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return [y, m - 1, d];
};

export const eventSchema = z
  .object({
    typ: eventKinds,
    nazev: z.string().min(1),
    rok: z.number().int(),
    stav: eventStates,
    od: isoDate.optional(),
    do: isoDate.optional(),
    delkaDni: z.number().int().positive().optional(),
    misto: z.string().min(1),
    /** the postal address of the place, as Pošta pro děti in landing.json gives it (structured data) */
    adresa: z
      .object({ obec: z.string().min(1), psc: z.string().regex(/^\d{3} \d{2}$/) })
      .strict()
      .optional(),
    vek: z.object({ od: z.number().int(), do: z.number().int() }).strict(),
    kapacita: z.number().int().positive().optional(),
    volnaMista: z.number().int().nonnegative().optional(),
    /** a price or a meeting point from another year says which year it is */
    cena: z
      .object({ castka: z.number().int().positive(), rok: z.number().int() })
      .strict()
      .optional(),
    zahrnuje: z.array(z.string().min(1)),
    nastup: z
      .object({ misto: z.string().min(1), rok: z.number().int() })
      .strict()
      .optional(),
    prihlaskaUrl: z.string().min(1).optional(),
    /** what the date and the price will look like once the owner sets them: made up, seen only in
        the lab and the preview, each with the tag "ukázka" (lib/content.ts, withSample) */
    ukazka: z
      .object({
        od: isoDate.optional(),
        do: isoDate.optional(),
        cena: z.number().int().positive().optional(),
        kapacita: z.number().int().positive().optional(),
      })
      .strict()
      .optional(),
    draft,
  })
  .strict()
  .superRefine((event, ctx) => {
    if (Boolean(event.od) !== Boolean(event.do)) {
      ctx.addIssue({ code: 'custom', message: 'a start needs its end', path: ['do'] });
    }
    if (event.od && event.do && event.od > event.do) {
      ctx.addIssue({ code: 'custom', message: 'the start comes first', path: ['od'] });
    }
    const { ukazka } = event;
    if (
      ukazka &&
      (Boolean(ukazka.od) !== Boolean(ukazka.do) || (ukazka.od ?? '') > (ukazka.do ?? ''))
    ) {
      ctx.addIssue({ code: 'custom', message: 'a start and its end, in order', path: ['ukazka'] });
    }
    if (event.stav !== 'pripravujeme' && !event.od) {
      ctx.addIssue({ code: 'custom', message: 'only a plan may lack a date', path: ['od'] });
    }
    if (event.typ === 'tabor' && event.od && !event.adresa) {
      ctx.addIssue({ code: 'custom', message: 'a dated camp needs its address', path: ['adresa'] });
    }
    if (event.od && event.do && event.delkaDni) {
      const nights = (Date.UTC(...ymd(event.do)) - Date.UTC(...ymd(event.od))) / 86_400_000;
      if (event.delkaDni !== nights && event.delkaDni !== nights + 1) {
        ctx.addIssue({
          code: 'custom',
          message: `${event.delkaDni} days do not fit ${event.od}–${event.do}: ${nights + 1} days, ${nights} nights`,
          path: ['delkaDni'],
        });
      }
    }
    if (
      event.volnaMista !== undefined &&
      event.kapacita !== undefined &&
      event.volnaMista > event.kapacita
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'free places are more than the places',
        path: ['volnaMista'],
      });
    }
    if (event.stav === 'prihlasky-otevreny' && !event.prihlaskaUrl) {
      ctx.addIssue({ code: 'custom', message: 'needs where to apply', path: ['prihlaskaUrl'] });
    }
  });

export const teamSchema = z
  .object({
    jmeno: z.string().min(1),
    funkce: z.enum(['hlavni-vedouci', 'zdravotnice', 'hospodar', 'zastupce', 'vedouci']),
    role: z.string().min(1),
    foto: z.string().optional(),
    text: z.string().optional(),
    dopis: paragraphs.optional(),
    poradi: z.number().int(),
    telefon: phone.optional(),
    draft,
  })
  .strict()
  .superRefine((person, ctx) => {
    if (person.funkce === 'vedouci' && /\s/.test(person.jmeno.trim())) {
      ctx.addIssue({ code: 'custom', message: 'instructors go by first name', path: ['jmeno'] });
    }
  });

export const referenceSchema = z
  .object({ text: z.string().min(1), jmeno: z.string().min(1), rok: z.number().int() })
  .strict();

/** the groups of the questions on /pro-rodice/, in their order; their names are in cs.json */
export const FAQ_GROUPS = ['tabor', 'platba', 'priprava', 'zivot'] as const;

export const faqSchema = z
  .object({
    otazka: z.string().min(1),
    odpoved: paragraphs,
    skupina: z.enum(FAQ_GROUPS),
    poradi: z.number().int(),
    /** the block of /pro-rodice/ that answers it in full: that page then does not say it twice */
    blok: z.string().min(1).optional(),
    /** a way on from the answer, to a page of this site */
    odkaz: link.optional(),
    draft,
  })
  .strict();

/** when a parent needs to know it: the parts of /pro-rodice/, in their order (cs.json names them) */
export const PARENT_STAGES = ['prihlaseni', 'priprava', 'odjezd', 'tabor', 'navrat'] as const;
export type ParentStage = (typeof PARENT_STAGES)[number];

/** what to pack: /pro-rodice/co-sbalit/, out once the owner has confirmed it (no draft) */
export const packingSchema = z
  .object({
    uvod: paragraphs,
    hromadky: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-z-]+$/),
            nadpis: z.string().min(1),
            veci: z
              .array(
                z.object({ co: z.string().min(1), kolik: z.string().min(1).optional() }).strict(),
              )
              .min(1),
          })
          .strict(),
      )
      .min(1),
    doma: z.array(z.string().min(1)).min(1),
    /** the case itself: how big, and what goes into it first */
    zavazadlo: paragraphs.optional(),
    znaceni: paragraphs,
    draft,
  })
  .strict();
export type PackingData = z.infer<typeof packingSchema>;

/** the parts of /kokosy/ where a child can train at home; the anchor of each */
export const TRAININGS = ['uzly', 'orientace', 'zalesactvi', 'sifry', 'prvni-pomoc'] as const;
export type Training = (typeof TRAININGS)[number];

const named = { nazev: z.string().min(1), text: z.string().min(1) };
/** one of a few drawn things, each with the picture its id names */
const drawn = <const T extends readonly [string, ...string[]]>(...ids: T) =>
  z
    .array(z.object({ id: z.enum(ids), ...named }).strict())
    .length(ids.length)
    .refine((list) => new Set(list.map(({ id }) => id)).size === ids.length, 'each of them once');
const steps = z.array(z.string().min(1)).min(1);

/**
 * The camp's ten tests and what of them can be trained at home (/kokosy/, ADR 0050), after the
 * training cards of the old site: the camp's own words, so there is no draft here. What is drawn
 * has its picture by its id: a knot in lib/knots.ts, the rest in lib/motifs.ts.
 */
export const coconutsSchema = z
  .object({
    uvod: paragraphs,
    kokosy: z
      .array(
        z
          .object({
            id: z.string().regex(slug, `an id is ${SLUG_RULE}`),
            nazev: z.string().min(1),
            trenink: z.enum(TRAININGS).optional(),
          })
          .strict(),
      )
      .length(10),
    uzly: z
      .array(
        z.object({ id: z.enum(['ambulak', 'dracak', 'lodak']), ...named, kroky: steps }).strict(),
      )
      .length(3),
    orientace: z
      .object({
        mapa: z
          .array(
            z
              .object({
                id: z.enum(['zorientovani', 'azimut']),
                nazev: z.string().min(1),
                kroky: steps,
              })
              .strict(),
          )
          .length(2),
        sever: z
          .object({
            ...named,
            znaky: z
              .array(
                z
                  .object({ id: z.enum(['parez', 'kostel', 'snih']), text: z.string().min(1) })
                  .strict(),
              )
              .length(3),
          })
          .strict(),
      })
      .strict(),
    zalesactvi: z
      .object({
        ohne: drawn('pagoda', 'strazni', 'hranice'),
        ohneRada: z.string().min(1),
        rostliny: drawn('borovice', 'sedmikraska'),
        stopy: drawn('kanec', 'zajic'),
      })
      .strict(),
    sifry: z
      .object({
        morseText: z.string().min(1),
        /** the helper word of each letter in syllables: a long one is a dash, a short one a dot */
        slova: z.record(z.enum(LETTERS), z.string().min(1)),
        krizText: z.string().min(1),
      })
      .strict(),
    prvniPomoc: z
      .object({
        cisla: z
          .array(z.object({ cislo: z.string().regex(/^1\d\d$/), kdo: z.string().min(1) }).strict())
          .min(1),
        zasahy: z
          .array(
            z
              .object({ id: z.enum(['krvaceni', 'nos']), nazev: z.string().min(1), kroky: steps })
              .strict(),
          )
          .length(2),
        lekarnicka: z.array(z.string().min(1)).min(1),
      })
      .strict(),
  })
  .strict();
export type CoconutsData = z.infer<typeof coconutsSchema>;

/** what a piece of news is about, shown as its label (PRODUCT.md § Stránky, Aktuality) */
export const stitekSchema = z.enum(['fotky', 'akce', 'clanek']);
export type Stitek = z.infer<typeof stitekSchema>;

export const articleSchema = z
  .object({
    titulek: z.string().min(1),
    datum: isoDate,
    stitek: stitekSchema,
    /** the day of an event to come: until then the news stays on top */
    konani: isoDate.optional(),
    autor: z.string().optional(),
    nahled: z.string().optional(),
    /** the album of its photos, a key of gallery.json; without it, the camp of its year */
    album: z.string().regex(slug, `an album is a key of gallery.json: ${SLUG_RULE}`).optional(),
    draft,
  })
  .strict();

export const documentSchema = z
  .object({
    nazev: z.string().min(1),
    soubor: z.string().min(1),
    rocnik: z.number().int(),
    velikost: z.string().min(1),
    draft,
  })
  .strict();

/**
 * A photo of an album: a print, never a device or film (plan 5A, ruling 4). Its frame and filter
 * are the album's to choose; one written here wins.
 */
export const photoSchema = z
  .object({
    soubor: z.string().min(1),
    alt: z.string().trim().min(1),
    /** its address when the file name will not do (lib/photo-id.ts) */
    id: z.string().regex(slug, `an id is ${SLUG_RULE}`).optional(),
    ramecek: z.enum(['instax', 'classic']).optional(),
    /** only a classic print takes a filter */
    filtr: z.enum(['zadny', 'teply', 'vybledly', 'cb']).optional(),
    popisek: z.string().optional(),
    draft,
  })
  .strict();

const ALBUM_MAX_PHOTOS = 60;

/** One album is one event: its key in gallery.json is `<typ>-<rok>` (tabor-2026). */
export const gallerySchema = z
  .object({
    nazev: z.string().min(1),
    typ: eventKinds,
    rok: z.number().int(),
    /** the whole album elsewhere (Rajče) */
    externi: z.url().optional(),
    fotky: z.array(photoSchema).max(ALBUM_MAX_PHOTOS),
  })
  .strict()
  .superRefine((album, ctx) => {
    // the id is the address of the photo: two of one id would be one page for two photos
    const seen = new Map<string, number>();
    album.fotky.forEach((foto, i) => {
      const id = photoId(foto);
      const first = seen.get(id);
      // a hand-written id answers to its own pattern above, whatever the file is called
      if (!foto.id && !slug.test(id)) {
        ctx.addIssue({
          code: 'custom',
          message: `${foto.soubor} has no letter or digit in its name: give it an id`,
          path: ['fotky', i, 'id'],
        });
      } else if (albumModes.has(id)) {
        ctx.addIssue({
          code: 'custom',
          message: `${foto.soubor} would be "${id}", the name of a way to view the album (ALBUM_MODES in lib/photo-id.ts): give it another id`,
          path: ['fotky', i, 'id'],
        });
      } else if (first !== undefined) {
        ctx.addIssue({
          code: 'custom',
          message: `${album.fotky[first]!.soubor} and ${foto.soubor} are both "${id}": give one an id of its own`,
          path: ['fotky', i, 'id'],
        });
      } else {
        seen.set(id, i);
      }
    });
  });

export const siteSchema = z
  .object({
    slogan: z.string().min(1),
    notice: z
      .object({
        /** ends up in a CSS attribute selector */
        id: z.string().regex(/^[a-z0-9-]+$/),
        text: z.string().min(1),
        typ: z.enum(['info', 'prihlasky', 'plno']),
        odkaz: link.optional(),
        od: isoDate.optional(),
        do: isoDate.optional(),
        /** shown only while the main camp is in this state */
        kdyzStav: eventStates.optional(),
      })
      .strict()
      .optional(),
    poradatel: z
      .object({
        nazev: z.string().min(1),
        ico: z.string().min(1),
        adresa: z
          .object({
            ulice: z.string().min(1),
            /** the city district, when the address names one */
            cast: z.string().min(1).optional(),
            psc: z.string().regex(/^\d{3} \d{2}$/),
            obec: z.string().min(1),
          })
          .strict()
          .optional(),
        odRoku: z.number().int().optional(),
      })
      .strict(),
    kontakt: z
      .object({
        jmeno: z.string().min(1),
        telefon: phone,
        email: z.email(),
        doba: z.string().optional(),
      })
      .strict(),
    socialni: z.array(z.object({ nazev: z.string().min(1), url: z.url() }).strict()),
    /** what the block "Během tábora" adds once the owner gives it: a phone, and the address for
        letters to the children, line by line (the envelope, ADR 0018) */
    behemTabora: z
      .object({
        telefon: phone.optional(),
        adresa: z.array(z.string().min(1)).min(1).optional(),
      })
      .strict()
      .optional(),
    aktualizovano: isoDate,
  })
  .strict();

/** a stop of the day at camp: a part of it, or an hour */
const dayStop = z.object({ cas: z.string().min(1), text: z.string().min(1) }).strict();

const applicationLine = z.object({ text: z.string().trim().min(1), draft }).strict();
const applicationStep = z
  .object({ nadpis: z.string().trim().min(1), text: z.string().trim().min(1), draft })
  .strict();
/** a year of the application, month by month */
const applicationMonth = z
  .object({
    kdy: z.string().trim().min(1),
    co: z.string().trim().min(1),
    /** the month of the camp: `kdy` is the usual one, the date of the camp decides once it is set */
    tabor: z.literal(true).optional(),
    draft,
  })
  .strict();

/** the frames a moment may lie in (components/sections/Moments.astro) */
export const MOMENT_FRAMES = [
  'instax',
  'classic',
  'film',
  'phone',
  'gopro',
  'dslr',
  'drone',
] as const;

/** the places of the campsite's map, and of its legend, in the order it lists them */
export const MAP_PLACES = [
  'stany',
  'louka',
  'jidelna',
  'kuchyne',
  'ohniste',
  'typi',
  'zdravotnice',
  'reka',
] as const;
export type MapPlace = (typeof MAP_PLACES)[number];

export const landingSchema = z
  .object({
    oTabore: z
      .object({
        uvod: paragraphs,
        body: z.array(z.object({ nadpis: z.string().min(1), text: paragraphs, draft }).strict()),
      })
      .strict(),
    den: z
      .object({
        polozky: z.array(dayStop),
        /** the same day hour by hour, for the page about us: confirmed apart from its parts */
        hodiny: z
          .object({ polozky: z.array(dayStop).min(1), draft })
          .strict()
          .optional(),
        /** what happens when it rains, confirmed apart too */
        dest: z.object({ text: paragraphs, draft }).strict().optional(),
        draft,
      })
      .strict()
      .optional(),
    /** what the drawn map of the campsite names (lib/maps.ts has where each is) */
    mapa: z
      .array(
        z
          .object({
            id: z.enum(MAP_PLACES),
            nazev: z.string().min(1),
            text: z.string().min(1),
            draft,
          })
          .strict(),
      )
      .optional(),
    /** the camps so far, on a string: a year, and its story when we know it */
    rocniky: z
      .array(
        z.object({ rok: z.number().int(), tema: z.string().min(1).optional(), draft }).strict(),
      )
      .optional(),
    proRodice: z.array(
      z
        .object({
          id: z.string().min(1),
          kdy: z.enum(PARENT_STAGES),
          nadpis: z.string().min(1),
          text: paragraphs,
          /** things to hand over or to have: a list under the text */
          seznam: z.array(z.string().min(1)).optional(),
          /** a way on from the block, to a page of this site */
          odkaz: link.optional(),
          /** figures a parent looks for: rows under the text instead of a long sentence */
          radky: z
            .array(z.object({ kdy: z.string().min(1), vracime: z.string().min(1) }).strict())
            .optional(),
          poznamka: z.string().min(1).optional(),
          razitko: z.boolean().optional(),
          draft,
        })
        .strict(),
    ),
    /**
     * The picture on the page about us (P27): a group photo from the camp, upright, framed as on
     * the tents. Until the owner chooses one it stays out, and no picture hangs on the page.
     */
    obraz: z
      .object({ soubor: z.string().min(1), alt: z.string().trim().min(1) })
      .strict()
      .optional(),
    /**
     * Moments on the page about us (owner, 2026-12-18): a handful of photos lying about as on a
     * table, each in the frame its origin asks for: a print, a strip of film, a phone, a camera or
     * a drone's controller. Six at most, so the page stays a page about the camp.
     */
    momentky: z
      .array(
        z
          .object({
            soubor: z.string().min(1),
            alt: z.string().trim().min(1),
            popisek: z.string().trim().min(1).optional(),
            ramecek: z.enum(MOMENT_FRAMES),
            draft,
          })
          .strict(),
      )
      .max(6)
      .optional(),
    /**
     * The application page (PRODUCT.md § Stránky): what a parent has at hand before filling the
     * application in, and what comes after it is sent. Each list shows only with a confirmed line.
     */
    prihlaska: z
      .object({
        pripravit: z.array(applicationLine).max(8),
        /** the way to a place at the camp, shown whole or not at all */
        kroky: z.array(applicationStep).max(4),
        rok: z.array(applicationMonth).max(8),
        /** which year the steps and the months are from, said under each */
        poznamky: z
          .object({ kroky: z.string().min(1).optional(), rok: z.string().min(1).optional() })
          .strict()
          .optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

/**
 * The privacy page (src/content/privacy.md, plan 6A decision 3): its front matter, the text is the
 * Markdown under it. A draft until the owner confirms it (privacyPublished in lib/content.ts).
 */
export const privacySchema = z
  .object({
    nazev: z.string().min(1),
    /** the description search engines and shared links show */
    popis: z.string().min(1),
    aktualizovano: isoDate,
    draft,
  })
  .strict();

export type EventData = z.infer<typeof eventSchema>;
export type TeamData = z.infer<typeof teamSchema>;
export type ReferenceData = z.infer<typeof referenceSchema>;
export type FaqData = z.infer<typeof faqSchema>;
export type ArticleData = z.infer<typeof articleSchema>;
export type DocumentData = z.infer<typeof documentSchema>;
export type PhotoData = z.infer<typeof photoSchema>;
export type GalleryData = z.infer<typeof gallerySchema>;
export type SiteData = z.infer<typeof siteSchema>;
/** the postal address of the society (site.json → poradatel.adresa) */
export type SiteAddress = NonNullable<SiteData['poradatel']['adresa']>;
export type LandingData = z.infer<typeof landingSchema>;
export type PrivacyData = z.infer<typeof privacySchema>;
