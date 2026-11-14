# Verze 0.1, kroky 1–2: testovací panel, menu a nové stránky

**Stav:** hotovo (main bafbde3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Vývojový panel, který na každé stránce přepne světlo, fázi dne, roční dobu, počasí a slabý prohlížeč, a web přestavěný na nové menu a stránky z `PRODUCT.md` § Struktura webu.

**Architecture:** Panel je integrace, která jen při `astro dev` přidá aplikaci do vývojové lišty Astra a skript stránky, který volbu drží v `sessionStorage`; produkční kód o něm neví. Navigace, ročník a pořadí aktualit jsou čisté funkce v `lib/content.ts`, stránky je jen vykreslí. Existující sekce se stěhují beze změny vzhledu; nový vzhled hlavní stránky a stránky ročníku přijde v krocích 3 a 4.

**Tech Stack:** Astro 7.4 (`addDevToolbarApp`, `injectScript`, `astro/toolbar`), TypeScript, Vitest, Playwright, nativní `popover` a CSS anchor positioning.

**Spec:** `PRODUCT.md` (§ Stav a verze, § Struktura webu), `docs/adr/0009-javascript-where-a-page-needs-it.md`, `docs/adr/0010-versions-and-where-content-lives.md`, `docs/adr/0011-measuring-without-cookies.md`, `DESIGN.md` § Navigace.

## Global Constraints

- Větev `feat/foundation`; po ověřeném úkolu fast-forward do `main` (`git fetch -q . feat/foundation:main`), nikdy push.
- Commity konvenční, končí `Co-Authored-By:` se skutečným modelem, který commit udělal.
- Próza v `.md` česky, kód, komentáře a commity anglicky. Prettier jen z `frontend/`, nikdy `--write` na `.md` v kořeni.
- Barvy jen přes tokeny, `border-radius` přes `var(--rounded-*)`, stín přes `--lift-N`, světlo přes `--light-*`. `transition` jen `translate`, `rotate`, `scale`, `opacity` (a diskrétní `display`, `overlay`). Hover jen pod `@media (hover: hover) and (pointer: fine)`.
- Text jen na `Paper`; na karton se pokládá papírový štítek. Nejvýš tři materiály na obrazovku. Interaktivní kus na liftu ≤ 2, na hover ≤ 3.
- `&nbsp;` se nepíše ručně; mezera před inline elementem na konci řádku `.astro` je `{' '}`.
- Obsah se nevymýšlí. Co chybí, jde do `docs/obsah-chybi.md` a nezobrazí se. UI texty (popisky, stavové věty) jsou v `frontend/src/i18n/cs.json`.
- Klientský JS jen podle ADR 0009. Panel a jeho skript se do sestavení nedostanou.
- Obsah čtou stránky jen přes `lib/load.ts` a fotky přes `lib/photos.ts` (ADR 0010).
- Nové Playwright testy importují z `./base`.
- `curl` na dev server přes `127.0.0.1`, ne `localhost`; po každém `astro build` ověřit, že běžící dev server na 4321 vrací na `/` 200, jinak ho restartovat.

## Review Focus

1. Klávesnice v Info: Tab se dostane na tlačítko Info i na všechny tři odkazy v pořadí, Esc menu zavře a fokus vrátí na Info, klepnutí na odkaz menu zavře. Test v úkolu 4: `Info works from the keyboard and closes after a link`.
2. Obrys fokusu odkazu na kartonu nesmí uříznout maska ani okraj kartonu. Test v úkolu 4: `the focus ring of a carton link is whole`.
3. Dokumenty na rok 2027 dnes nejsou, takže `/dokumenty/` nesmí být prázdná obálka. Test v úkolu 3: `without documents of the year the page says so`.
4. `/prihlaska/` ve stavu `pripravujeme` nesmí nabídnout přihlášku z minulého roku. Test v úkolu 3: `in preparation the application page offers no form of last year`.
5. Menu na šířce přesně 1200 px, kde se položky stěhují do lišty, i s novou položkou Info. Test v úkolu 4: šířka 1200 v `it stays in one piece at ${width} px`.

---

### Task 1: Testovací panel

**Files:**
- Create: `frontend/integrations/dev-panel.ts`, `frontend/src/dev/scene.ts`, `frontend/src/dev/scene.test.ts`, `frontend/src/dev/scene-dom.ts`, `frontend/src/dev/apply-scene.ts`, `frontend/src/dev/panel.ts`, `frontend/src/scripts/weather-samples.ts`, `frontend/playwright.dev.config.ts`, `frontend/tests/dev/panel.spec.ts`
- Modify: `frontend/astro.config.ts`, `frontend/src/lab/hero-preview.ts`, `frontend/src/scripts/motion-toggle.ts`, `frontend/tools/site-check.ts`, `frontend/tools/site-check.test.ts`, `frontend/integrations/site-check.ts`, `frontend/package.json`, `Makefile`, `CLAUDE.md`

**Interfaces:**
- Produces: `SCENE_KEY = 'dev-scene'`; `type DevScene = { lighting?: 'day' | 'night'; phase?: Phase; season?: Season; weather?: WeatherSample; weak?: boolean }`; `parseScene(raw: string | null): DevScene`; `sceneAttributes(scene: DevScene): { lighting?: 'day' | 'night'; phase?: Phase; season?: Season }` (čisté, v `src/dev/scene.ts`, importuje jen typy); `applyScene(scene: DevScene, doc?: Document): void` v `src/dev/scene-dom.ts`, bez vedlejších účinků při importu. Vitest běží v prostředí `node` a `motion-toggle.ts` při importu sahá na `document`, proto je DOM část zvlášť.
- Produces: `WEATHER_SAMPLES: Record<WeatherSample, Partial<Weather>>` a `type WeatherSample = 'jasno' | 'polojasno' | 'zatazeno' | 'dest' | 'snih' | 'bourka' | 'mlha'` v `src/scripts/weather-samples.ts` (přesun `SAMPLES` z `lab/hero-preview.ts`).
- Produces: `pauseAsWeak(): void` exportovaný z `src/scripts/motion-toggle.ts`, dnešní `pauseByItself` pod novým jménem, chování beze změny.
- Produces: `devTraces(files: { path: string; text: string }[]): string[]` v `tools/site-check.ts`.

- [ ] **Step 1: Failing unit tests** v `src/dev/scene.test.ts`:

```ts
it('an empty or broken store means no override', () => {
  expect(parseScene(null)).toEqual({});
  expect(parseScene('{')).toEqual({});
  expect(parseScene('{"phase":"dusk","weather":"hurikan"}')).toEqual({});
});
it('keeps what it knows', () => {
  expect(parseScene('{"phase":"evening","weather":"snih","weak":true}'))
    .toEqual({ phase: 'evening', weather: 'snih', weak: true });
});
it('a night phase brings night light unless the light was chosen', () => {
  expect(sceneAttributes({ phase: 'night' })).toEqual({ phase: 'night', lighting: 'night' });
  expect(sceneAttributes({ phase: 'night', lighting: 'day' }).lighting).toBe('day');
  expect(sceneAttributes({ phase: 'morning' }).lighting).toBe('day');
});
```

V `tools/site-check.test.ts`: `a build that carries the dev panel fails` (`devTraces([{ path: '_astro/a.js', text: '…"dev-scene"…' }])` vrátí jednu zprávu s cestou; text bez `dev-scene` a `maledivy-scene` vrátí `[]`).

- [ ] **Step 2: Run.** `npx vitest run src/dev tools/site-check.test.ts`. Expected: FAIL, moduly a funkce neexistují.

- [ ] **Step 3: Implement.** `scene.ts` a `scene-dom.ts` podle Interfaces. `applyScene` nastaví `html[data-lighting|data-phase|data-season]` ze `sceneAttributes`. Počasí nastaví přes `applyWeather` z `scripts/weather.ts` se vzorkem z `WEATHER_SAMPLES`, jen když stránka má `.hero`, a fázi pak přepíše volbou, protože `applyWeather` fázi počítá sám. `weak` zavolá `pauseAsWeak()`. `devTraces` hledá řetězce `dev-scene` a `maledivy-scene`; integrace `site-check` ji pustí na všechny `.js` a `.html` v `dist` obou sestavení a sestavení při nálezu selže.

- [ ] **Step 4: Run.** Stejný příkaz. Expected: PASS.

- [ ] **Step 5: Failing Playwright test** `tests/dev/panel.spec.ts` (importuje z `../shots/base`, `fixedClock: false`). Konfigurace `playwright.dev.config.ts`: jeden projekt `desktop-1440`, `webServer` je `env -u CLAUDECODE npx astro dev --host 127.0.0.1 --port 4398` s `LAB_ENABLED=1` v popředí. Astro 7 bez `-u CLAUDECODE` pozná agenta, odejde do pozadí a Playwright hlásí „exited early“. Testy:
  - `the toolbar carries the scene panel`: v liště Astra je aplikace se jménem „Scéna“ a po otevření má volby Režim, Fáze, Roční doba, Počasí, Slabý prohlížeč a Vše zpět.
  - `night chosen in the panel survives a reload`: po volbě Fáze „noc“ a reloadu je `html[data-phase=night][data-lighting=night]`.
  - `chosen snow stays when the real weather arrives`: na `/` po volbě „sníh“ a 3 s čekání je `.hero[data-weather=snih]`.
  - `a weak browser from the panel pauses like a slow one`: po zaškrtnutí je `html[data-motion=paused][data-motion-auto]`.
  - `back to normal forgets everything`: po Vše zpět a reloadu `sessionStorage` nemá `dev-scene` a `data-phase` odpovídá hodinám (porovnat s hodnotou bez panelu na čisté stránce).

- [ ] **Step 6: Run.** `npx playwright test -c playwright.dev.config.ts`. Expected: FAIL, panel neexistuje.

- [ ] **Step 7: Implement.**
  - `integrations/dev-panel.ts`: v `astro:config:setup` jen při `command === 'dev'` volá `addDevToolbarApp({ id: 'maledivy-scene', name: 'Scéna', icon: <vlastní SVG slunce a měsíce>, entrypoint })` a `injectScript('page', "import '/src/dev/apply-scene.ts';")`. Do `astro.config.ts` jako první integrace.
  - `src/dev/apply-scene.ts` (skript stránky, jediný soubor s vedlejšími účinky): po `load` přečte `sessionStorage[SCENE_KEY]` a zavolá `applyScene`. Pak drží `MutationObserver` na `html` (`data-lighting`, `data-phase`, `data-season`, `data-motion`) a na `.hero` (`data-weather`) a volbu znovu prosadí, když ji cokoli jiného změní, třeba skutečné počasí nebo `motion-toggle` (hlídat smyčku: neprosazovat, když hodnota už sedí). Hlídá se jen to, co volba obsahuje.
  - `src/dev/panel.ts`: `defineToolbarApp` z `astro/toolbar`, UI česky v `canvas` (`astro-dev-toolbar-window` a obyčejné `select` a `input`). Volby: Režim (auto, den, noc), Fáze (auto, ráno, den, večer, noc), Roční doba (auto, léto, podzim, zima), Počasí (skutečné, jasno, polojasno, zataženo, déšť, sníh, bouřka, mlha), Slabý prohlížeč, Vše zpět. Každá změna zapíše `sessionStorage` a zavolá `applyScene`; „auto“ a „skutečné“ hodnotu z volby odeberou a stránku znovu načtou. Vše zpět smaže klíč a znovu načte.
  - `lab/hero-preview.ts` bere vzorky z `weather-samples.ts`.
  - `package.json`: `"shots:dev": "playwright test -c playwright.dev.config.ts"`; `Makefile` `shots` spustí po `npm run shots` i `npm run shots:dev` (dev server startuje až po sestaveních, takže ho nerozbijí).
  - `CLAUDE.md`: řádek tabulky `frontend/src/dev/` (panel ve vývojové liště, jen `astro dev`) a u `make shots` zmínka o panelu.

- [ ] **Step 8: Run.** `npx playwright test -c playwright.dev.config.ts && npx vitest run && npm run -s lint`. Expected: PASS, lint exit 0. Pak `LAB_ENABLED= npx astro build --outDir node_modules/.cache/dist-prod`: Expected exit 0 (`devTraces` nic nenašla). Ověřit dev server na 4321.

- [ ] **Step 9: Commit** `feat: switch light, season, weather and a weak browser from the dev toolbar`.

### Task 2: Pravidla menu, ročníku a aktualit

**Files:**
- Modify: `frontend/src/lib/content.ts`, `frontend/src/lib/content.test.ts`, `frontend/src/lib/content-files.test.ts`, `frontend/src/lib/schemas.ts`, `frontend/src/i18n/cs.json`, `frontend/src/content/articles/*.md` (11 souborů), `frontend/src/content/landing.json`, `docs/obsah-chybi.md`

**Interfaces:**
- Produces (vše v `lib/content.ts`):
  - `type NavLink = { text: string; href: string }`, `type NavGroup = { text: string; items: NavLink[] }`, `type NavEntry = NavLink | NavGroup`, `isNavGroup(entry: NavEntry): entry is NavGroup`.
  - `navEntries(year: number): NavEntry[]` místo `navItems`.
  - `NAV_CTA: NavLink` = `{ text: 'Přihlášení', href: '/prihlaska/' }` (text z `cs.nav.prihlaseni`).
  - `FIRST_YEAR_PAGE = 2027`.
  - `campYear<T extends EventData>(events: T[], today?: string): number`.
  - `yearPages<T extends EventData>(events: T[], today?: string): { rok: number; event?: T }[]`.
  - `newsOrder<T extends { stitek: Stitek; datum: string; konani?: string }>(items: T[], today?: string): T[]`.
  - `ctaFor` beze změny podpisu; `contentConflicts` se odstraní.
- Produces (v `lib/schemas.ts`): u článků povinné `stitek: z.enum(['fotky', 'akce', 'clanek'])` (`type Stitek`) a volitelné `konani: isoDate`.

- [ ] **Step 1: Failing tests** v `content.test.ts` (nahradí testy `navItems` a `contentConflicts`):

```ts
it('the menu: four pages, Info with three, the year in the first item', () => {
  expect(navEntries(2027)).toEqual([
    { text: 'Tábor 2027', href: '/tabor/2027/' },
    { text: 'Aktuality', href: '/aktuality/' },
    { text: 'Fotogalerie', href: '/galerie/' },
    { text: 'O nás', href: '/o-nas/' },
    { text: 'Info', items: [
      { text: 'Kontakty', href: '/kontakty/' },
      { text: 'Dokumenty', href: '/dokumenty/' },
      { text: 'Info pro rodiče', href: '/pro-rodice/' },
    ] },
  ]);
});
it('the year is the coming camp, and the next one once it is over', () => {
  const t27 = ev({ typ: 'tabor', rok: 2027, od: '2027-07-04', do: '2027-07-17' });
  expect(campYear([t27], '2026-11-09')).toBe(2027);
  expect(campYear([t27], '2027-07-17')).toBe(2027);
  expect(campYear([t27], '2027-07-18')).toBe(2028);
  expect(campYear([], '2026-11-09')).toBe(2026);
});
it('a page for every camp since 2027 and for the coming year', () => {
  const t26 = ev({ typ: 'tabor', rok: 2026, stav: 'probehlo' });
  const t27 = ev({ typ: 'tabor', rok: 2027, od: '2027-07-04', do: '2027-07-17' });
  expect(yearPages([t26, t27], '2026-11-09').map((p) => p.rok)).toEqual([2027]);
  expect(yearPages([t26, t27], '2027-08-01').map((p) => [p.rok, p.event?.rok])).toEqual([[2027, 2027], [2028, undefined]]);
});
it('news: a coming event on top until its day, the rest newest first', () => {
  const a = { stitek: 'clanek', datum: '2026-10-01' } as const;
  const b = { stitek: 'akce', datum: '2026-09-01', konani: '2026-11-20' } as const;
  const c = { stitek: 'fotky', datum: '2026-10-05' } as const;
  expect(newsOrder([a, b, c], '2026-11-20')).toEqual([b, c, a]);
  expect(newsOrder([a, b, c], '2026-11-21')).toEqual([c, a, b]);
});
it('the card sends parents to the application page, not to a form', () => {
  expect(ctaFor(ev({ stav: 'prihlasky-otevreny', prihlaskaUrl: 'https://x' })).href).toBe('/prihlaska/');
  expect(ctaFor(ev({ stav: 'pripravujeme' })).href).toBe('/kontakty/');
});
```

`ev()` je pomocník, který test už má nebo si ho založí. Stávající testy `ctaFor` s `/kontakt/` přejdou na `/kontakty/`.

- [ ] **Step 2: Run.** `npx vitest run src/lib/content.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implement.**
  - Funkce podle Interfaces. `campYear` je rok z `mainEvent`, jinak nejvyšší rok tábora + 1, jinak rok z `today`. `yearPages` vrací roky táborů od `FIRST_YEAR_PAGE` výš a `campYear`, vzestupně, bez duplicit. `newsOrder` připne `akce` s `konani >= today` (nejbližší první), zbytek seřadí podle `datum` sestupně.
  - `ctaFor`: otevřené přihlášky vedou na `/prihlaska/`, ostatní `'/kontakt/'` je `'/kontakty/'`.
  - `cs.json` → `nav`: `tabor: "Tábor"`, `aktuality: "Aktuality"`, `fotogalerie: "Fotogalerie"`, `oNas: "O nás"`, `info: "Info"`, `kontakty: "Kontakty"`, `dokumenty: "Dokumenty"`, `proRodice: "Info pro rodiče"`, `prihlaseni: "Přihlášení"` a stávající `openMenu` a `ariaMain`. Staré klíče `oTabore`, `program`, `termin`, `galerie`, `clanky`, `kontakt` zmizí. Nový blok `news: { fotky: "Fotky", akce: "Akce", clanek: "Článek" }`.
  - Štítky článků: `fotky` pro `fotogalerie-2024`, `fotogalerie-2025`, `fotogalerie-2026-2`; `akce` pro `vikendovka-2023`, `jarni-vikendovka-2024`, `vikendovka-2025`, `brigada-v-boraci`, `po-stopach-borace`; `clanek` pro `prvni-navsteva-borace`, `kokosy`, `zmena-ceny`. `konani` nemá žádný, všechny už proběhly.
  - `landing.json`, blok `cena` v `proRodice`: id `platba`, nadpis „Platba“, z textu vypadnou dvě věty o ceně („V roce 2026 stál tábor 5 000 Kč. Cenu na rok 2027 zveřejníme spolu s termínem.“). Cena je na kartě tábora a podle PRODUCT.md jen tam. Bez slibu ceny nemá `contentConflicts` co hlídat, takže se odstraní i se svými testy v `content.test.ts` a `content-files.test.ts`. `docs/obsah-chybi.md` § Když se otevřou přihlášky, bod 3 se přepíše: blok `platba`, žádný slib ceny.

- [ ] **Step 4: Run.** `npx vitest run && npx astro check`. Expected: PASS a 0 chyb. Komponenty, které ještě volají `navItems`, Astro check nahlásí; úkol 4 je přepíše, do té doby `SiteNav` dočasně volá `navEntries(campYear(events))` a vykreslí jen `NavLink`. Zapsat to jako `Ruling:` do ledgeru.

- [ ] **Step 5: Commit** `feat: menu, year and news rules for the new pages`.

### Task 3: Nové stránky a přesun obsahu

**Files:**
- Create: `frontend/src/pages/tabor/[rok].astro`, `frontend/src/pages/tabor/index.astro`, `frontend/src/components/RedirectPage.astro`, `frontend/src/pages/o-nas/index.astro`, `frontend/src/pages/dokumenty/index.astro`, `frontend/src/pages/prihlaska/index.astro`, `frontend/tools/content-seam.test.ts`
- Move (`git mv`): `pages/clanky/` → `pages/aktuality/`, `pages/kontakt/` → `pages/kontakty/`
- Delete: `frontend/src/pages/akce/`, `frontend/src/components/sections/OtherEvents.astro`, `frontend/src/components/sections/LandingLinks.astro`
- Modify: `frontend/src/pages/index.astro`, `frontend/src/pages/pro-rodice/index.astro`, `frontend/src/pages/rss.xml.ts`, `frontend/src/lab/sections.astro`, `frontend/tests/shots/lab.spec.ts`, `frontend/src/components/sections/ParentsInfo.astro`, `frontend/src/components/sections/Team.astro`, `frontend/src/lib/load.ts`, `frontend/tools/sitemap.ts`, `frontend/tools/sitemap.test.ts`, `frontend/integrations/sitemap.ts`, `frontend/tools/site-check.ts`, `frontend/tools/site-check.test.ts`, `ops/redirects.map`, `frontend/tools/redirects.test.ts`, `frontend/tests/shots/site.spec.ts`, `frontend/tests/shots/hero.spec.ts`, `docs/obsah-chybi.md`, `CLAUDE.md`

**Interfaces:**
- Consumes: z úkolu 2 `campYear`, `yearPages`, `newsOrder`, `ctaFor`, `currentDocuments`, `cs.news`.
- Produces: `renderArticle(id: string)` v `lib/load.ts` (vrací data i `Content`); jinde se `astro:content` neimportuje. `indexablePage(path: string, html: string): boolean` v `tools/sitemap.ts`. `RedirectPage.astro` s props `{ to: string; title: string }`.

Kam se sekce stěhují:

| Sekce | Dnes | Nově |
|---|---|---|
| `EventCard` | `/`, `/akce/tabor-2027/` | `/`, `/tabor/2027/` |
| `AboutCamp` | `/` | `/` (pod ní odkaz „Více o nás“ na `/o-nas/`) a `/o-nas/` |
| `DayTimeline` | `/` | `/o-nas/` |
| `Team` | `/` (jen vedoucí), `/pro-rodice/` | `/o-nas/` (`#tym`) |
| `References` | `/pro-rodice/` | `/o-nas/` (první citace zůstává jako `Quote` na `/`) |
| `JoinTeam` | `/kontakt/` | `/o-nas/` (`#do-tymu`) |
| `ParentsInfo` | `/pro-rodice/` s dokumenty a pořadatelem | `/pro-rodice/` bez dokumentů a bez bloku Pořadatel a kontakt |
| `DocumentEnvelope` | v `ParentsInfo` | `/dokumenty/` |
| kontaktní karta, pořadatel, sítě | `/kontakt/` | `/kontakty/` |
| `FaqList` | `/pro-rodice/` | beze změny |
| příběh (`Pribeh`, jen lab) | `/` | beze změny, na stránku ročníku ho přesune krok 4 |
| `GalleryPreview` | `/` | beze změny |
| `OtherEvents`, `LandingLinks` | `/` | smazat |

- [ ] **Step 1: Failing unit tests.**
  - `tools/content-seam.test.ts`: `only lib/load.ts reads astro:content`. Projde soubory pod `src/` a import `astro:content` smí mít jen `src/lib/load.ts` a `src/content.config.ts`.
  - `tools/sitemap.test.ts`: `a page with robots noindex never goes into the sitemap`: `indexablePage('/tabor/', '<meta name="robots" content="noindex">')` je `false`, `indexablePage('/o-nas/', '<title>')` je `true`.
  - `tools/site-check.test.ts`: `a redirect page asks for noindex and a canonical address of its target`. Stránka s `<meta http-equiv="refresh" content="0; url=/tabor/2027/">`, noindex a canonical `…/tabor/2027/` projde bez popisu i og. Táž stránka s canonical na sebe nebo bez noindex dostane zprávu.
  - `tools/redirects.test.ts`: test o `/kontakty/` se nahradí testem `the main addresses of the old site are pages now, not redirects`. Mezi zdroji nesmí být `/prihlaska/`, `/o-nas/`, `/kontakty/`, `/aktuality/`, `/pro-rodice/` (ani bez lomítka). `reads the map` chce aspoň 2 položky.

- [ ] **Step 2: Run.** `npx vitest run tools`. Expected: FAIL (`clanky/[slug].astro` čte `astro:content`, chybí `indexablePage`, redirect stránku kontrola nezná, mapa má staré položky).

- [ ] **Step 3: Implement the tools.** `renderArticle` v `load.ts` a `aktuality/[slug].astro` přes něj. `indexablePage` = `indexable(path)` a zároveň bez robots noindex v HTML; integrace sitemap čte HTML stránek z `dir`. `checkPageHeads` pozná stránku s `http-equiv="refresh"`: chce noindex, canonical rovný cíli přesměrování a nepřítomnost v sitemap, nic dalšího. `ops/redirects.map` nechá jen `/feed/` a `/feed` na `/rss.xml`.

- [ ] **Step 4: Run.** `npx vitest run tools`. Expected: PASS.

- [ ] **Step 5: Failing page tests** v `site.spec.ts`. Testy, jejichž sekce se stěhuje, jdou za ní podle tabulky: stejné aserce, nová cesta. Kotvy na `/` v `hero.spec.ts` (`#tym`) přejdou na `#o-tabore`. Smažou se testy odstraněných věcí a každý smazaný test jde do ledgeru jako `Ruling:`. Jde o `other events show only what is coming`, `the way on: parents, articles and the team are one tap away`, `every link in the menu to this page has its section` a `the anchor #prihlaska exists`, pokud na `#prihlaska` už nic neodkazuje. Nové testy:
  - `every page of the menu stands on its own`: `/tabor/2027/`, `/aktuality/`, `/galerie/`, `/o-nas/`, `/kontakty/`, `/dokumenty/`, `/pro-rodice/`, `/prihlaska/` vrací 200, mají právě jeden `h1` a vlastní `<title>`.
  - `/tabor/ leads to the coming year`: `page.goto('/tabor/')` skončí na `/tabor/2027/`.
  - `news: newest first, each with its label and its own page`: na `/aktuality/` je 11 položek v pořadí `newsOrder`, každá se štítkem z `cs.news`, první vede na svou stránku. Nahrazuje test článků.
  - `the landing keeps hero, card, about and gallery and lost the day, the team and the way on`: na `/` je `#termin`, `#o-tabore` a odkaz na `/o-nas/`; `#den`, `#tym` a rozcestník tam nejsou.
  - `each fact has one place`: v `main` na `/pro-rodice/` není „5 000 Kč“, IČO ani obálka dokumentů; na `/kontakty/` je IČO a telefon; na `/o-nas/` je `#den`, `#tym` a `#do-tymu`.
  - `without documents of the year the page says so`: `/dokumenty/` dnes nemá dokument roku 2027, takže ukáže větu z `cs.json` (nový klíč `documents.zadne`: „Dokumenty na tábor {rok} zveřejníme spolu s přihláškou.“) a žádnou prázdnou obálku.
  - `in preparation the application page offers no form of last year`: `/prihlaska/` ve stavu `pripravujeme` ukáže `cs.event.stav.pripravujeme`, nemá odkaz na `prihlaskaUrl` ani na dokument s ročníkem 2026.
  - `parents' checklist` platí dál, ale každá položka se hledá na své stránce podle tabulky.
  - Seznam cest v `every page has its own title and description`, `a page without hero runs no script but the head one`, `tapping on a phone` a `how the page reads` přejde na nové adresy.

- [ ] **Step 6: Run.** `npx playwright test tests/shots/site.spec.ts tests/shots/hero.spec.ts > $SP/pages.log`. Expected: nové testy FAIL, protože stránky neexistují.

- [ ] **Step 7: Implement the pages** podle tabulky.
  - `tabor/[rok].astro`: `getStaticPaths` z `yearPages`. S akcí ukáže `EventCard` s `heading="h1"`, bez akce `h1` „Tábor {rok}“ a větu `cs.event.stav.pripravujeme`. Titulek `Tábor {rok} — DT Maledivy`.
  - `tabor/index.astro` přes `RedirectPage` na `/tabor/${campYear(events)}/`. `RedirectPage` je samostatné HTML bez `Layout`, s `meta refresh`, noindex, canonical na cíl a viditelným odkazem.
  - `aktuality/index.astro` řadí přes `newsOrder` a ukáže štítek. RSS vede na `/aktuality/…`.
  - `o-nas/index.astro`: `AboutCamp`, `DayTimeline`, `Team`, `References` (bez první), `JoinTeam`.
  - `kontakty/index.astro`: dnešní kontaktní karta, pořadatel a sítě, k tomu každý člen týmu s `telefon`, kromě toho, jehož číslo už je v `site.kontakt`. Bez `JoinTeam`.
  - `dokumenty/index.astro`: `DocumentEnvelope` s `currentDocuments`, bez nich věta `documents.zadne`.
  - `prihlaska/index.astro`: `h1` „Přihláška na tábor {rok}“, věta stavu z `cs.event.stav`. Při otevřených přihláškách dokument přihlášky roku a odkaz `prihlaskaUrl`. Co si připravit a co bude dál chybí, jde do `docs/obsah-chybi.md`.
  - Odkazy `Team.astro` na `/o-nas/#tym`; `index.astro` bez `DayTimeline`, `Team`, `OtherEvents`, `LandingLinks`. Z `lab/sections.astro` zmizí ukázky `OtherEvents` a s nimi testy v `lab.spec.ts`, které je kontrolují (do ledgeru jako `Ruling:`).
  - `CLAUDE.md` tabulka a `docs/obsah-chybi.md` (nová § Přihláška: co si připravit, co bude dál) podle nových adres.

- [ ] **Step 8: Run.** `npm run -s shots > $SP/shots.log` (timeout 600 s) a `npx vitest run && npm run -s lint`. Expected: vše PASS, lint exit 0. Prohlédnout snímky `/o-nas/`, `/kontakty/`, `/dokumenty/`, `/prihlaska/`, `/tabor/2027/` ve třech šířkách. Ověřit dev server na 4321.

- [ ] **Step 9: Commit** po částech: `refactor: read articles only through lib/load`, `feat: split the site into the pages of the new menu`, `chore: keep only the feed among old redirects`.

### Task 4: Menu s Info na kartonech

**Files:**
- Create: `frontend/src/components/InfoMenu.astro`
- Modify: `frontend/src/components/SiteNav.astro`, `frontend/src/components/PaperMenu.astro`, `frontend/tests/shots/site.spec.ts`, `DESIGN.md` (§ Navigace a § Layout, odstavec Navigace)

**Interfaces:**
- Consumes: `navEntries`, `isNavGroup`, `NAV_CTA`, `campYear` z úkolu 2.
- Produces: `PaperMenu` bere `items: NavEntry[]`. `InfoMenu.astro` s props `{ id: string; group: NavGroup }`.

- [ ] **Step 1: Failing tests** v `site.spec.ts`, popis `the navigation`:
  - `the bar: five items and Přihlášení, the logo leads home` (≥ 1200 px): v liště jsou v pořadí „Tábor 2027“, „Aktuality“, „Fotogalerie“, „O nás“, „Info“. „Info“ je `button` s `popovertarget` a `aria-expanded` se mění. Žluté tlačítko má text „Přihlášení“ a `href="/prihlaska/"`. Logo vede na `/`.
  - `Info drops three cartons on strings under it`: po kliknutí jsou vidět tři odkazy „Kontakty“, „Dokumenty“ a „Info pro rodiče“. Levý okraj panelu leží do 48 px od levého okraje tlačítka Info, horní okraj je pod lištou (≥ 72 px). Každý odkaz leží na `Paper` uvnitř `Cardboard`.
  - `Info works from the keyboard and closes after a link` (Review Focus 1): Tab na Info, Enter otevře, Tab projde tři odkazy v pořadí, Esc zavře a fokus je na Info. Klik na „Kontakty“ přejde na `/kontakty/` a panel je zavřený.
  - `the focus ring of a carton link is whole` (Review Focus 2): obdélník `outline` odkazu s fokusem leží celý uvnitř viditelné plochy, stejný postup jako u testu zavíracího tlačítka pruhu.
  - `the cartons move only by translate, rotate and opacity`: `transition-property` kartonu a panelu obsahuje jen tyto vlastnosti a diskrétní `display` a `overlay`.
  - `on a phone the menu holds four pages, then Info with its three links` (mobile-390): v listu jsou čtyři odkazy, pak nadpis „Info“ (ne odkaz) a tři odkazy. Celkem sedm odkazů, „Přihlášení“ je vidět vedle tlačítka menu.
  - `the menu has every item the bar has` se rozšíří o položky skupiny.
  - `it stays in one piece at ${width} px`: do šířek přidat 1200 (Review Focus 5).
  - Pod popisem `a browser without popover`: `on a desktop the Info links are still in reach`. Bez `popover` leží tři odkazy viditelně ve stránce pod lištou, stejně jako dnes list menu na telefonu.

- [ ] **Step 2: Run.** `npx playwright test tests/shots/site.spec.ts -g "navigation|without popover"`. Expected: FAIL.

- [ ] **Step 3: Implement.**
  - `SiteNav`: položky z `navEntries(campYear(events))`, skupina se vykreslí přes `InfoMenu`, CTA je `NAV_CTA` (mizí `ctaFor` z lišty). Mezi 1024 a 1200 px a na telefonu dál tlačítko menu.
  - `InfoMenu`: `<button popovertarget>` s textem „Info“ a malou papírovou šipkou dolů; `<div popover>` umístěný přes CSS anchor positioning pod tlačítko. Bez podpory anchor positioning `@supports` umístí panel pod pravý konec lišty. Tři kartony (`Cardboard`, lift 2, statický stín), každý na vlastním svislém provázku jiné délky (SVG jako v `PaperMenu`, bez kolíčku), na každém papírový štítek (`Paper`, `paper-sand`) s odkazem Nunito 700. Při otevření se každý karton jednou zhoupne kolem bodu, kde visí na provázku (`transition` na `rotate` s `--ease-swing`, `--stagger-index`, `--swing-sign`). Hover a fokus kartonu ke světlu podle § Motion. Odkaz uvnitř panel zavře přes hlavní skript (ADR 0005). Bez `popover` je panel statická řada pod lištou.
  - `PaperMenu`: `NavGroup` vykreslí jako nadpis `note` na listu a pod ním své odkazy jako běžné řady; řady se číslují pro `--stagger-index` průběžně.
  - `DESIGN.md` § Navigace: položky menu, CTA „Přihlášení“, odstavec o Info (kartony na provázku, kotvení, chování bez popover a bez anchor positioning). Odstavec Navigace v § Layout podle toho.

- [ ] **Step 4: Run.** Stejný příkaz, pak `npm run -s shots > $SP/shots.log`, `npm run -s shots:dev`, `npx vitest run`, `npm run -s lint` a `npx @google/design.md lint ../DESIGN.md`. Expected: vše PASS a exit 0. Prohlédnout snímky lišty s otevřeným Info ve dne i v noci (panel: Režim noc) na 1200 a 1440 a menu na 390. Ověřit dev server na 4321.

- [ ] **Step 5: Commit** `feat: menu of the new site with Info on cartons`.

- [ ] **Step 6: Závěr** podle superpowers:executing-plans: review celé větve od `412af01`, opravy, výpis rozhodnutí (`Ruling:`) a odložených drobností, fast-forward `main`, bez push. V `PRODUCT.md` § Pořadí prací označit kroky 1 a 2 jako hotové.
