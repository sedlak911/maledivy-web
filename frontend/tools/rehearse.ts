/**
 * A rehearsal of the camp's year: the production build, with all its checks, in every state the
 * site will go through. A date, an open registration, a confirmed text or the theme are in no
 * production build until the owner writes them down, and what breaks only then breaks on the day
 * parents come (2026-12-26: with a date the landing page outgrew its budget by 86 B and the build
 * stopped). READINGS says what a visitor must read in each state, and what must be gone.
 *
 * The repository stays as it is: each build runs in a copy of frontend/ outside it, on made-up
 * values. The pages are left in node_modules/.cache/rehearsal/<state>, to look at with
 * `node tools/serve-dist.mjs 4471 node_modules/.cache/rehearsal/<state>`; they never go anywhere
 * else, the last one gives the theme of the year away.
 *
 * Usage: tsx tools/rehearse.ts [state…]
 */
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import cs from '../src/i18n/cs.json';
import { fill, formatKc, formatMonth, formatTermin, formatVelikost } from '../src/lib/format';
import { routes } from '../src/lib/routes';
import { isMain } from './lib/is-main.mjs';
import { pageFile } from './lib/page-file';
import { textOf } from './site-check';

type Json = Record<string, unknown>;

/** the files a state changes; the theme is TypeScript, so it is only told whether it is out */
export interface Content {
  camp: Json;
  site: { main: Json };
  documents: Json;
  landing: Json;
  faq: Json;
  privacy: string;
  themeShown: boolean;
}

/** what lies in public/dokumenty/ of a rehearsal */
const PDF = '%PDF-1.4\n% zkouška\n%%EOF\n';
const PAPERS = {
  prihlaska: 'Přihláška na tábor',
  posudek: 'Posudek o zdravotní způsobilosti',
  bezinfekcnost: 'Potvrzení o bezinfekčnosti',
  souhlas: 'Souhlas s podáváním léků',
  propozice: 'Propozice tábora',
};
type PaperId = keyof typeof PAPERS;

/** made-up days and sums: those of `ukazka` when the camp has them */
function dated(content: Content, over: Json): Content {
  const rok = content.camp.rok as number;
  const sample = (content.camp.ukazka ?? {}) as Json;
  const camp: Json = {
    ...content.camp,
    od: sample.od ?? `${rok}-07-03`,
    do: sample.do ?? `${rok}-07-16`,
    kapacita: sample.kapacita ?? 60,
    cena: { castka: sample.cena ?? 5400, rok },
    nastup: { misto: 'nádraží Brno-Královo Pole', rok },
    ...over,
  };
  return { ...content, camp };
}

const paperPath = (id: PaperId, rok: number) => `/dokumenty/${id}-${rok}.pdf`;

function withPapers(content: Content, ids: PaperId[]): Content {
  const rok = content.camp.rok as number;
  const papers = ids.map((id) => [
    `${id}-${rok}`,
    {
      nazev: `${PAPERS[id]} ${rok}`,
      soubor: paperPath(id, rok),
      rocnik: rok,
      velikost: formatVelikost(Buffer.byteLength(PDF)),
    },
  ]);
  return { ...content, documents: { ...content.documents, ...Object.fromEntries(papers) } };
}

const ALL = Object.keys(PAPERS) as PaperId[];

/** every `draft: true` of a file taken out, but for the made-up photos: those never go out */
function confirmed(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(confirmed);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, v]) => !(key === 'draft' && v === true))
      .map(([key, v]) => [key, key === 'momentky' ? v : confirmed(v)]),
  );
}

export const REHEARSALS = {
  /** the date and the price are out, registration is not */
  dated: (content): Content => dated(content, { stav: 'pripravujeme' }),
  /** the application is a PDF of this site */
  'open-file': (content): Content =>
    withPapers(
      dated(content, {
        stav: 'prihlasky-otevreny',
        prihlaskaUrl: paperPath('prihlaska', content.camp.rok as number),
        volnaMista: 12,
      }),
      ALL,
    ),
  /** the application is a form elsewhere, with one paper to download */
  'open-form': (content): Content =>
    withPapers(
      dated(content, {
        stav: 'prihlasky-otevreny',
        prihlaskaUrl: 'https://example.com/prihlaska',
        volnaMista: 1,
      }),
      ['prihlaska'],
    ),
  /** nobody else fits in, the PDF stays where it was; the camp has its number and address for letters */
  full: (content): Content => ({
    ...withPapers(
      dated(content, {
        stav: 'plno',
        prihlaskaUrl: paperPath('prihlaska', content.camp.rok as number),
        volnaMista: 0,
      }),
      ALL,
    ),
    site: {
      main: {
        ...content.site.main,
        behemTabora: { telefon: '123 456 789', adresa: ['Jméno dítěte', 'Tábor', '123 45 Obec'] },
      },
    },
  }),
  over: (content): Content => dated(content, { stav: 'probehlo' }),
  /** the same, and the theme of the year was out */
  'over-theme': (content): Content => ({ ...REHEARSALS.over(content), themeShown: true }),
  /** every text that waits for the owner is confirmed and filled in, the page about privacy too */
  confirmed: (content): Content => ({
    ...REHEARSALS.dated(content),
    landing: confirmed(content.landing) as Json,
    faq: confirmed(content.faq) as Json,
    privacy: content.privacy
      .replace(/^draft: true\n/m, '')
      .replace(/\[(?!\/\/\])[^\]\n]+\](?!\()/g, 'údaj na zkoušku'),
  }),
  /** the theme of the year is out */
  theme: (content): Content => ({ ...REHEARSALS['open-form'](content), themeShown: true }),
} satisfies Record<string, (content: Content) => Content>;

export type State = keyof typeof REHEARSALS;

interface Reading {
  /** the address of the page */
  on: string;
  says?: string[];
  silent?: string[];
}

/** the button of a file, whatever its size: "Stáhnout přihlášku (PDF" */
const stahnout = fill(cs.cta.stahnout, { velikost: 'PDF' }).slice(0, -1);

/**
 * What a visitor reads in a state. The build knows nothing of it: a card that is not there, or a
 * button to an application that is over, builds as well as a right one.
 */
export const READINGS: Record<State, (camp: Json) => Reading[]> = {
  dated: ({ od, do: konec, cena, rok }) => [
    {
      on: routes.home,
      says: [
        formatTermin(od as string, konec as string),
        formatKc((cena as Json).castka as number),
      ],
      silent: [cs.cta.prihlasit, fill(cs.landing.rocnik.nadpisFilm, { rok: rok as number })],
    },
    { on: routes.registration, silent: [cs.cta.prihlasit] },
  ],
  'open-file': () => [
    { on: routes.home, says: [cs.event.stav['prihlasky-otevreny'], cs.cta.prihlasit] },
    { on: routes.registration, says: [stahnout] },
    { on: routes.downloads, says: Object.values(PAPERS) },
  ],
  'open-form': () => [
    { on: routes.home, says: [cs.cta.prihlasit] },
    { on: routes.downloads, says: [PAPERS.prihlaska] },
  ],
  full: () => [
    {
      on: routes.home,
      says: [cs.event.stav.plno, cs.cta.poradnik],
      silent: [cs.cta.prihlasit],
    },
    // the file is offered as a file, a place on the waiting list is asked for
    { on: routes.registration, says: [cs.cta.poradnik, stahnout], silent: [cs.cta.prihlasit] },
  ],
  over: (camp) => afterCamp(camp),
  'over-theme': ({ rok, ...camp }) => [
    ...afterCamp({ rok, ...camp }).filter(({ on }) => on !== routes.year(rok as number)),
    { on: routes.year(rok as number), says: [cs.cta.fotky], silent: [cs.film.prihlasit] },
  ],
  confirmed: () => [{ on: routes.privacy, says: ['údaj na zkoušku'] }],
  theme: ({ rok }) => [
    { on: routes.home, says: [fill(cs.landing.rocnik.nadpisFilm, { rok: rok as number })] },
    { on: routes.year(rok as number), says: [cs.film.prihlasit], silent: [cs.workshop.tema] },
  ],
};

/** the camp is over and nobody has entered the next one: the pages speak of the one to come */
function afterCamp(camp: Json): Reading[] {
  const rok = camp.rok as number;
  const { nadpis, dalsi } = cs.landing.poTabore;
  const { nadpis: teaser, nadpisFilm } = cs.landing.rocnik;
  return [
    {
      on: routes.home,
      says: [fill(nadpis, { rok }), fill(dalsi, { rok: rok + 1 })],
      silent: [cs.cta.prihlasit, fill(teaser, { rok }), fill(nadpisFilm, { rok })],
    },
    {
      on: routes.year(rok),
      says: [cs.event.stav.probehlo, cs.cta.fotky],
      silent: [cs.cta.prihlasit, cs.cta.zeptat],
    },
    { on: routes.year(rok + 1), says: [cs.workshop.tema, cs.cta.zeptat] },
    // the year month by month keeps the month of the camp that was, and sends to no card of this year
    {
      on: routes.registration,
      says: [formatMonth(camp.od as string)],
      silent: [cs.cta.prihlasit, 'je na kartě tábora'],
    },
  ];
}

/** the words of a page as a reader has them: one space between two, no invisible joiners */
export const wordsOf = (html: string): string =>
  textOf(html)
    .replace(/<\/?[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/\u2060/g, '')
    .replace(/\s+/g, ' ');

/** what the built pages do not say and should, and the other way round */
export function misread(readings: Reading[], read: (path: string) => string): string[] {
  return readings.flatMap(({ on, says = [], silent = [] }) => {
    const words = wordsOf(read(on));
    const plain = (text: string) => wordsOf(text).trim();
    return [
      ...says
        .filter((text) => !words.includes(plain(text)))
        .map((t) => `${on} does not say "${t}"`),
      ...silent.filter((text) => words.includes(plain(text))).map((t) => `${on} still says "${t}"`),
    ];
  });
}

/** the camp to come: the newest tabor-<rok>.json */
function campFile(root: string): string {
  const files = readdirSync(join(root, 'src/content/events')).filter((f) =>
    /^tabor-\d+\.json$/.test(f),
  );
  return `src/content/events/${files.sort().at(-1)!}`;
}

const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as Json;

export function readContent(root: string): Content {
  const json = (name: string) => readJson(join(root, `src/content/${name}.json`));
  return {
    camp: readJson(join(root, campFile(root))),
    site: json('site') as Content['site'],
    documents: json('documents'),
    landing: json('landing'),
    faq: json('faq'),
    privacy: readFileSync(join(root, 'src/content/privacy.md'), 'utf8'),
    themeShown: false,
  };
}

function writeContent(root: string, content: Content): void {
  const json = (path: string, value: Json) =>
    writeFileSync(join(root, path), `${JSON.stringify(value, null, 2)}\n`);
  json(campFile(root), content.camp);
  for (const name of ['site', 'documents', 'landing', 'faq'] as const) {
    json(`src/content/${name}.json`, content[name]);
  }
  writeFileSync(join(root, 'src/content/privacy.md'), content.privacy);
  const theme = join(root, `src/theme/${content.camp.rok as number}/index.ts`);
  if (existsSync(theme)) {
    const text = readFileSync(theme, 'utf8');
    writeFileSync(theme, text.replace(/draft: (?:true|false)/, `draft: ${!content.themeShown}`));
  }
  for (const id of ALL) {
    const file = join(root, `public${paperPath(id, content.camp.rok as number)}`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, PDF);
  }
}

/** what the build does not read, or keeps for itself */
const LEFT_OUT = /^(?:node_modules|dist|lab-shots|test-results.*|\.astro|\.DS_Store)$/;

/** frontend/ and what it reads beside it, in a folder of its own; nothing in it leads back */
function copyOf(frontend: string): string {
  const root = join(realpathSync(mkdtempSync(join(tmpdir(), 'maledivy-rehearsal-'))), 'frontend');
  cpSync(frontend, root, {
    recursive: true,
    filter: (from) => dirname(from) !== frontend || !LEFT_OUT.test(basename(from)),
  });
  for (const beside of ['ops', 'DESIGN.md']) {
    cpSync(join(frontend, '..', beside), join(root, '..', beside), { recursive: true });
  }
  // the originals are only read; without them (a fresh clone) an album waits for its photos
  const media = join(frontend, '../media');
  if (existsSync(media)) symlinkSync(media, join(root, '../media'));
  symlinkSync(join(frontend, 'node_modules'), join(root, 'node_modules'));
  // a cache of its own, or the next build of the site would find made-up content in it; the fonts
  // and the pictures in it are named by what they hold, so those are shared
  mkdirSync(join(root, 'cache'));
  for (const shared of ['fonts', 'assets']) {
    const from = join(frontend, 'node_modules/.astro', shared);
    mkdirSync(from, { recursive: true });
    symlinkSync(from, join(root, 'cache', shared));
  }
  writeFileSync(
    join(root, 'rehearsal.config.ts'),
    "import config from './astro.config';\n\nexport default { ...config, cacheDir: './cache' };\n",
  );
  return root;
}

function rehearse(states: State[]): boolean {
  const frontend = realpathSync(resolve(fileURLToPath(import.meta.url), '../..'));
  const out = join(frontend, 'node_modules/.cache/rehearsal');
  const root = copyOf(frontend);
  const content = readContent(root);
  let passed = true;
  try {
    for (const state of states) {
      const played = REHEARSALS[state](content);
      writeContent(root, played);
      const dir = join(out, state);
      rmSync(dir, { recursive: true, force: true });
      const { status, stdout, stderr } = spawnSync(
        'npx',
        ['astro', 'build', '--config', 'rehearsal.config.ts', '--outDir', dir],
        // no lab and no preview, whatever the shell exported: this is the production build
        { cwd: root, encoding: 'utf8', env: { ...process.env, LAB_ENABLED: '', PREVIEW_SITE: '' } },
      );
      const wrong =
        status === 0
          ? misread(READINGS[state](played.camp), (path) =>
              readFileSync(pageFile(dir, path), 'utf8'),
            )
          : [];
      if (wrong.length > 0) {
        passed = false;
        console.error(`${state.padEnd(10)} FAILS\n  ${wrong.join('\n  ')}`);
      } else if (status === 0) {
        const landing = gzipSync(readFileSync(join(dir, 'index.html')), { level: 6 }).length;
        console.log(`${state.padEnd(10)} builds, the landing page has ${landing} B`);
      } else {
        passed = false;
        console.error(
          `${state.padEnd(10)} FAILS\n${`${stdout}\n${stderr}`.trim().split('\n').slice(-25).join('\n')}`,
        );
      }
    }
  } finally {
    rmSync(dirname(root), { recursive: true, force: true });
  }
  return passed;
}

if (isMain(import.meta.url)) {
  const known = Object.keys(REHEARSALS) as State[];
  const asked = process.argv.slice(2);
  const unknown = asked.filter((state) => !known.includes(state as State));
  if (unknown.length > 0) {
    console.error(`no such state: ${unknown.join(', ')}; there are ${known.join(', ')}`);
    process.exit(1);
  }
  const states = asked.length > 0 ? (asked as State[]) : known;
  const passed = rehearse(states);
  // the one parents will see last is the one nobody has seen yet
  const shown = states.includes('over') ? 'over' : states.at(-1);
  console.log(
    `\nto look at one, here ${shown}: cd frontend && node tools/serve-dist.mjs 4471 node_modules/.cache/rehearsal/${shown}\nthen open http://127.0.0.1:4471/`,
  );
  process.exit(passed ? 0 : 1);
}
