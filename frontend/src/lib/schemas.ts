import { z } from 'astro/zod';

/**
 * What the content collections may hold (PRODUCT.md § Obsah a data). Plain Zod with no Astro
 * context, so Vitest can check the real files against it. `draft` marks text nobody has confirmed
 * yet: it shows in dev and the lab and never in a production build (lib/content.ts).
 */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'a date is YYYY-MM-DD');
const draft = z.boolean().optional();
const paragraphs = z.array(z.string().min(1)).min(1);
const link = z.object({ text: z.string().min(1), href: z.string().min(1) }).strict();

const eventStates = z.enum(['pripravujeme', 'prihlasky-otevreny', 'plno', 'probehlo']);

export const eventSchema = z
  .object({
    typ: z.enum(['tabor', 'vikendovka']),
    nazev: z.string().min(1),
    rok: z.number().int(),
    stav: eventStates,
    od: isoDate.optional(),
    do: isoDate.optional(),
    delkaDni: z.number().int().positive().optional(),
    misto: z.string().min(1),
    vek: z.object({ od: z.number().int(), do: z.number().int() }).strict(),
    kapacita: z.number().int().positive().optional(),
    volnaMista: z.number().int().nonnegative().optional(),
    /** a price or a meeting point from another year says which year it is */
    cena: z.object({ castka: z.number().positive(), rok: z.number().int() }).strict().optional(),
    zahrnuje: z.array(z.string().min(1)),
    nastup: z
      .object({ misto: z.string().min(1), rok: z.number().int() })
      .strict()
      .optional(),
    prihlaskaUrl: z.string().min(1).optional(),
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
    if (event.stav !== 'pripravujeme' && !event.od) {
      ctx.addIssue({ code: 'custom', message: 'only a plan may lack a date', path: ['od'] });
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
    telefon: z.string().optional(),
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

export const faqSchema = z
  .object({
    otazka: z.string().min(1),
    odpoved: paragraphs,
    skupina: z.string().min(1),
    poradi: z.number().int(),
    draft,
  })
  .strict();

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

export const photoSchema = z
  .object({
    soubor: z.string().min(1),
    ramecek: z.enum(['instax', 'drone', 'gopro', 'dslr', 'film']),
    alt: z.string().trim().min(1),
    popisek: z.string().optional(),
    draft,
  })
  .strict();

export const gallerySchema = z
  .object({
    rok: z.number().int(),
    /** the year's album elsewhere (Rajče) */
    externi: z.url().optional(),
    fotky: z.array(photoSchema),
  })
  .strict();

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
        adresa: z.string().optional(),
        odRoku: z.number().int().optional(),
      })
      .strict(),
    kontakt: z
      .object({
        jmeno: z.string().min(1),
        telefon: z.string().min(1),
        email: z.email(),
        doba: z.string().optional(),
      })
      .strict(),
    socialni: z.array(z.object({ nazev: z.string().min(1), url: z.url() }).strict()),
    /** what the block "Během tábora" adds once the owner gives it: a phone, and the address for
        letters to the children, line by line (the envelope, ADR 0018) */
    behemTabora: z
      .object({
        telefon: z.string().min(1).optional(),
        adresa: z.array(z.string().min(1)).min(1).optional(),
      })
      .strict()
      .optional(),
    aktualizovano: isoDate,
  })
  .strict();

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
        polozky: z.array(z.object({ cas: z.string().min(1), text: z.string().min(1) }).strict()),
        dest: paragraphs,
        draft,
      })
      .strict()
      .optional(),
    proRodice: z.array(
      z
        .object({
          id: z.string().min(1),
          nadpis: z.string().min(1),
          text: paragraphs,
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
export type LandingData = z.infer<typeof landingSchema>;
