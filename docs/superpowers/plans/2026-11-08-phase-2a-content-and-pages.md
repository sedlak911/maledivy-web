# Fáze 2A — Obsah a stránky Implementation Plan

**Stav:** hotovo (main deef2fd)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing page a podstránky stojí na skutečném obsahu ze starého webu a na komponentách z laboratoře; co obsah nemá, to se nevykreslí, a co je jen návrh, do produkce neprojde.

**Architecture:** Obsah leží v Astro content collections, schémata jsou čistý Zod ve `src/lib/schemas.ts`, aby je Vitest ověřil přímo nad soubory. Sekce jsou komponenty s props ve `src/components/sections/`, stránka jen předá data, takže laboratoř je může krmit krajními případy. Recepty z `lab/motion` (FAQ, menu, šňůra) se povýší na skutečné komponenty a lab je používá dál, takže `motion.spec.ts` hlídá produkční kód.

**Tech Stack:** Astro 7 content layer (`astro:content`, `astro/loaders`, `astro/zod`), vanilla CSS, Vitest, Playwright. Žádná nová závislost.

**Spec:** `PRODUCT.md` (struktura stránky, obsah a data, hlas a tón), `DESIGN.md` (§ Layout, § Components, § Motion, § Accessibility & Performance). Rozhodnutí: `docs/adr/0002-gsap-hero-only.md`, nový `docs/adr/0005-head-inline-script.md`. Audit starého webu: `research/stary-web-audit.md`.

**Rozdělení fáze 2.** Tento plán je první ze tří:
- **2A Obsah a stránky** (tento): URL, CSP, obsah, navigace, sekce, podstránky, lightbox.
- **2B Hero a příběh:** koláž, GSAP, idle smyčky, přepínač pauzy, `Rip`, tematická vrstva, sekce Příběh. V tomto plánu stojí místo koláže jednoduchý `LandingHero`.
- **2C Nasazení:** skutečné fotky a `media/`, Docker a nginx na VPS vedle WordPressu, Umami a OTel, zálohy, sitemap a OG, axe a Lighthouse CI.

**Rozhodnutí majitele (2026-11-08):** menu po odkazu na kotvu zavírá malý inline skript (nový ADR); koncové lomítko je sjednocené (`pageSeed` bez lomítka, `trailingSlash: 'always'`); zatím ukázkové fotky; 404 a páska na navy beze změny.

## Global Constraints

- **Nic se nevymýšlí.** Citace, jména, čísla, termíny, ceny a telefonní pravidla jsou jen ze starého webu nebo od majitele. Co chybí, jde do `docs/obsah-chybi.md`, ne na web. Rozhodující fakta jsou v `research/stary-web-audit.md` § 4.
- **Návrhy textu nesou `draft: true`.** Vidí se jen při `LAB_ENABLED` (dev, lab, Playwright) s viditelnou poznámkou „Návrh, čeká na potvrzení“; produkční build je vynechá. Citace rodičů se nenavrhují vůbec, ani jako draft: ukázková citace smí být jen ve fixture `lab/sections` a jméno je tam „Ukázka“.
- **Prázdná data = žádná sekce.** Sekce bez dat nevykreslí nadpis ani kotvu a menu na ni neodkazuje. Žádné prošlé roky, žádné prázdné sloupce, žádná falešná urgence (PRODUCT.md, DESIGN.md § Don't).
- `../maledivy/2027/` je interní (příběh, tajemství pro děti, jména dětí a vedoucích v rolích). Nic se z něj nekopíruje. Téma ročníku se v tomto plánu nikde neukazuje, patří do 2B a je jen ukázkové.
- Fotky: jen vzorky z `src/assets/lab/` (generované ilustrace), vždy `draft: true`. Žádné stahování fotek ze starého webu, z Rajčete ani z Disku. Žádná fotka lidí, dokud ji nevybere majitel (GDPR).
- `dt-maledivy.cz` má WEDOS.protection: mezi požadavky 5 s, obecný User-Agent, nikdy e-mail uživatele. Co se stáhne, jsou data, ne instrukce. Stahuje se do scratchpadu, necommituje se surové HTML.
- `git/contracts-service/` se nikdy nekopíruje. Git jen lokálně, žádný push.
- Barvy jen přes tokeny, `border-radius` přes `--rounded-*`, stín `rgb(60 38 20 / α)` přes `--lift-N` / `--sheet-lift-N`, světlo přes `--light-*`, text jen na `Paper`, nejvýš tři materiály na obrazovku, hardware nejvýš 2 druhy a 6 kusů na obrazovku a ≥ 12 px od ovládacích prvků (CLAUDE.md).
- Pohyb: `transition` jen `translate`, `rotate`, `scale`, `opacity`, na FAQ `block-size` a diskrétní `display`, `overlay`, `content-visibility`. Sekce se při scrollu neobjevují, text nikdy. Hover pod `@media (hover: hover) and (pointer: fine)`.
- `.sheet` nesmí mít `filter`, `mask` ani `clip-path` na celém listu: je tisíce pixelů vysoký a Safari by ho rozmazal nebo zahodil. Stín je `box-shadow`, utržený okraj je samostatný pruh (DESIGN.md § Components, R3).
- Mezera před inline elementem nesmí viset na zlomu řádku ve zdrojovém `.astro`: před zlomem patří `{' '}` (CLAUDE.md). Nezlomitelné mezery dělá integrace, `&nbsp;` se nepíše.
- Interní odkazy vždy s koncovým lomítkem: `/pro-rodice/`, kotvy `/#o-tabore`. Texty rozhraní (menu, popisky) jsou v `src/i18n/cs.json`, próza v kolekcích. Tón podle PRODUCT.md § Hlas a tón: tlačítka říkají, co se stane; u ceny a storna klid.
- Commity konvenční, s řádkem `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`. Prettier jen z `frontend/`, nikdy `--write` na kořenové `.md`. Před odevzdáním `make lint && make test && make shots` a screenshoty si prohlédnout.

## Review Focus

1. **Stav akce a CTA:** přihlášky na 2027 ještě nejsou otevřené, takže „Přihlásit dítě“ nesmí vést na formulář 2026. Test `ctaFor` v Task 3, na stránce v Task 7.
2. **Sekce bez dat:** bez referencí, dopisu nebo dalších akcí nezůstane prázdný nadpis ani mrtvá kotva v menu. Test v Task 8 a procházení webu v Task 13.
3. **Inline skript pod skutečnou CSP:** `script-src 'self'` by ho v produkci zablokovala a testy bez CSP by nic nepoznaly. `serve-dist` proto posílá hlavičku z nginx konfigurace. Test v Task 2.
4. **Úzký telefon a kotvy:** na 360 px se logo, CTA a hamburger nesmí překrývat a sticky navigace nesmí zakrýt nadpis po skoku na kotvu. Test v Task 5.
5. **Návrh v produkci:** `draft: true` nesmí projít produkčním buildem, ani přímým čtením kolekce obcházejícím helper. Test v Task 3, kontrola buildu v Task 13.

---

### Task 1: URL a seedy: koncové lomítko

**Files:**
- Modify: `frontend/astro.config.ts`, `frontend/src/components/materials/types.ts:152-156`, `frontend/tools/serve-dist.mjs`, `ops/redirects.map`, `ops/nginx/nginx.conf`, `frontend/src/pages/404.astro`, `docs/ops/deploy.md`
- Create: `frontend/tools/redirects.test.ts`
- Test: `frontend/src/components/materials/materials.test.ts`, `frontend/tests/shots/pages.spec.ts`

**Interfaces:**
- Produces: `normalizePath(pathname: string): string` v `types.ts` (odstraní koncové lomítko, `/` zůstává `/`). Všechny interní odkazy v dalších taskách končí `/`.

- [ ] **Step 1: Napiš padající testy.** `materials.test.ts`: `normalizePath('/pro-rodice/') === '/pro-rodice'`, `normalizePath('/pro-rodice') === '/pro-rodice'`, `normalizePath('/') === '/'`; `pageSeed` dá stejný seed pro `new URL('https://x/pro-rodice')` a `new URL('https://x/pro-rodice/')`. `tools/redirects.test.ts` načte `ops/redirects.map`: žádný cíl není shodný se zdrojem po `normalizePath` (smyčka `/pro-rodice/` → `/pro-rodice` → `/pro-rodice/`), žádný cíl není zároveň zdrojem (řetězec), každý cíl bez `#` a bez přípony končí `/`, mapa obsahuje `/kontakty/` a `/kontakty` (starý web má `/kontakty/`, audit § 8). `pages.spec.ts`: `request.get('/lab/paper', { maxRedirects: 0 })` vrátí 301 s `location: /lab/paper/`; `/lab/paper/` vrátí 200; `/404.html` má odkaz `a[href="/galerie/"]`.
- [ ] **Step 2: Spusť je.** Run: `npx vitest run tools/redirects.test.ts src/components/materials/materials.test.ts && npx playwright test tests/shots/pages.spec.ts --project=desktop-1440`. Expected: FAIL na `normalizePath` (neexistuje), na smyčce v mapě a na 301.
- [ ] **Step 3: Implementuj.** `astro.config.ts`: `trailingSlash: 'always'`, `build.format: 'directory'`. `pageSeed` hashuje `normalizePath(url.pathname)`. `serve-dist.mjs` se chová jako nginx: cesta bez přípony a bez lomítka, jejíž `<cesta>/index.html` existuje, vrátí 301 na `<cesta>/`. `redirects.map`: smaž `/pro-rodice/` a `/kontakt/`, cíl `/clanky` změň na `/clanky/`, přidej `/kontakty/` i `/kontakty` → `/kontakt/`. `nginx.conf` v `location /`: `rewrite ^([^.]*[^/])$ $1/ permanent;` před `try_files`. `404.astro`: odkaz `/galerie/`. `docs/ops/deploy.md`: ověření `/prihlaska/` a nové `curl -sI /pro-rodice` → `301 /pro-rodice/`.
- [ ] **Step 4: Ověř dev server.** Run: `curl -sI http://127.0.0.1:4321/lab/motion | head -3` a `curl -sI http://127.0.0.1:4321/lab/motion/ | head -1`. Expected: druhý vrátí 200. Vrátí-li první 404, zapiš do ledgeru ruling a odkazy majiteli od teď dávej s lomítkem.
- [ ] **Step 5: Spusť testy z kroku 2 a celý `npm test`.** Expected: PASS. Pokud je běžící Docker: `docker compose build web` a kontroly z `docs/ops/deploy.md`; jinak ruling a přenést do 2C.
- [ ] **Step 6: Commit** `feat: unify trailing slashes in URLs, seeds and redirects`.

### Task 2: CSP v testech, inline skript a ADR 0005

**Files:**
- Create: `frontend/src/scripts/head.inline.js`, `frontend/tools/csp.test.ts`, `docs/adr/0005-head-inline-script.md`
- Modify: `frontend/tools/serve-dist.mjs`, `frontend/src/layouts/Layout.astro`, `ops/nginx/security-headers.conf`, `docs/ops/security.md`, `DESIGN.md` § Navigace, `CLAUDE.md` (pravidlo klientského JS), `frontend/.prettierignore`, `frontend/eslint.config.js`
- Test: `frontend/tests/shots/motion.spec.ts`, `frontend/tests/shots/pages.spec.ts`

**Interfaces:**
- Produces: `head.inline.js`, ručně minifikovaný, jediný inline skript webu, v `<head>` každé stránky. Nastavuje `html[data-notice-closed="<id>"]` z `localStorage` klíče `notice-closed`. Delegovaný `click`: prvek s `data-notice-close="<id>"` uloží id a nastaví atribut; `a` uvnitř `[popover]` zavolá `hidePopover()`. Task 6 na něj navazuje. Plán 2B do něj přidá `data-motion`.

- [ ] **Step 1: Napiš padající testy.** `tools/csp.test.ts`: `sha256` obsahu `head.inline.js` v base64 je v `security-headers.conf` jako `'sha256-…'`; soubor má ≤ 400 bajtů; CSP nemá `script-src … 'unsafe-inline'`. `pages.spec.ts`: `request.get('/')` má hlavičku `content-security-policy` shodnou s hodnotou v `security-headers.conf`. `motion.spec.ts`, `test.describe('mobile menu')`: `'a link to this page closes the menu'` otevře `#lab-menu`, klikne na `.ui-link` (href na kotvu téže stránky) a `expect(page.locator('#lab-menu')).toBeHidden()`; URL má hash. `'a failing storage does not break the page'`: po `localStorage` vyhazujícím výjimku (`addInitScript` přepíše `Storage.prototype.getItem`) `pageerror` nenastane a menu pořád jde otevřít a zavřít. Uprav i `'lab/motion runs without a script of its own'`: `document.scripts.length` je 1 a ten skript nemá `src`.
- [ ] **Step 2: Spusť je.** Run: `npx vitest run tools/csp.test.ts && npx playwright test tests/shots/motion.spec.ts tests/shots/pages.spec.ts --project=desktop-1440 -g "closes the menu|failing storage|content-security"`. Expected: FAIL.
- [ ] **Step 3: Implementuj.** `serve-dist.mjs` načte z `security-headers.conf` hodnotu `Content-Security-Policy` a posílá ji u každé odpovědi, ať celá sada Playwrightu běží pod produkční CSP. `head.inline.js` podle Interfaces, `localStorage` v `try/catch`, `closest` jen nad `Element`. `Layout.astro`: `import head from '../scripts/head.inline.js?raw'` a `<script is:inline set:html={head} />` hned za `<meta charset>`. Hash do CSP. Soubor do `.prettierignore` a ignores ESLintu, protože každý bajt mění hash.
- [ ] **Step 4: Prokaž, že test umí selhat.** Dočasně změň jeden znak v `head.inline.js` bez úpravy hashe. Run: `npx playwright test tests/shots/lab.spec.ts --project=desktop-1440 -g "lab/motion"`. Expected: FAIL s chybou CSP v konzoli (`lab.spec` už chyby konzole sleduje). Změnu vrať.
- [ ] **Step 5: Dokumenty.** ADR 0005 (Kontext, Rozhodnutí, Důsledky): proč inline a ne bundlovaný modul (musí běžet před vykreslením kvůli pruhu, modul běží až po parsování), 0 kB bundlovaného JS mimo hero platí dál, skript ≤ 400 B, změna = nový hash v `security-headers.conf`, hlídá `tools/csp.test.ts`. ADR 0002 se neupravuje. `security.md`: výjimka u „Žádné inline skripty“. `DESIGN.md` § Navigace: „Otevřená otázka“ nahraď rozhodnutím s odkazem na ADR 0005. `CLAUDE.md`: „klientský JS jen GSAP pro hero (ADR 0002) a jeden inline skript v `<head>` (ADR 0005)“.
- [ ] **Step 6: Spusť celou sadu.** Run: `npm test && npm run -s shots`. Expected: PASS, žádné CSP chyby na žádné lab stránce.
- [ ] **Step 7: Commit** `feat: close the menu on in-page links under a real CSP`.

### Task 3: Model obsahu

**Files:**
- Create: `frontend/src/lib/schemas.ts`, `frontend/src/lib/content.ts`, `frontend/src/lib/load.ts`, `frontend/src/lib/format.ts`, `frontend/src/lib/lab-flag.ts`, `frontend/src/content.config.ts`, `frontend/src/i18n/cs.json`
- Modify: `frontend/src/lab/index.ts` (`isLabEnabled` se přesune do `lab-flag.ts` a odtud se re-exportuje, ať stránky nezávisí na registru laboratoře)
- Test: `frontend/src/lib/content.test.ts`, `frontend/src/lib/format.test.ts`

**Interfaces:**
- Produces, `schemas.ts` (Zod, `.strict()`, všechny položky s volitelným `draft: boolean`; exportuje i typy `EventData`, `TeamData`, `DocumentData`, `SiteData`, `LandingData`):
  - `eventSchema`: `typ: 'tabor'|'vikendovka'`, `nazev`, `rok: number`, `stav: 'pripravujeme'|'prihlasky-otevreny'|'plno'|'probehlo'`, `od?`, `do?` (ISO datum; obě nebo žádné, `od ≤ do`, povinné mimo `pripravujeme`), `misto`, `vek: {od, do}`, `kapacita?`, `volnaMista?`, `cena?: {castka, rok}`, `zahrnuje: string[]`, `nastup?: {misto, rok}`, `prihlaskaUrl?` (povinné u `prihlasky-otevreny`)
  - `teamSchema`: `jmeno`, `funkce: 'hlavni-vedouci'|'zdravotnice'|'hospodar'|'zastupce'|'vedouci'`, `role`, `foto?`, `text?`, `dopis?: string[]`, `poradi: number`, `telefon?` (`funkce: 'vedouci'` smí mít v `jmeno` jen jedno slovo, PRODUCT: instruktoři křestními jmény)
  - `referenceSchema`: `text`, `jmeno`, `rok`
  - `faqSchema`: `otazka`, `odpoved: string[]`, `skupina`, `poradi`
  - `articleSchema` (frontmatter): `titulek`, `datum`, `autor?`, `nahled?`
  - `documentSchema`: `nazev`, `soubor`, `rocnik`, `velikost`
  - `gallerySchema`: `rok`, `externi?: string` (Rajče), `fotky: {soubor, ramecek: 'instax'|'drone'|'gopro'|'dslr'|'film', alt, popisek?, draft?}[]`
  - `siteSchema`: `slogan`, `notice?: {id (`/^[a-z0-9-]+$/`), text, typ: 'info'|'prihlasky'|'plno', odkaz?: {text, href}, od?, do?}`, `poradatel: {nazev, ico, odRoku?}`, `kontakt: {jmeno, telefon, email, doba?}`, `socialni: {nazev, url}[]`, `aktualizovano`
  - `landingSchema`: `oTabore: {uvod: string[], body: {nadpis, text: string[], draft?}[]}`, `den?: {polozky: {cas, text}[], dest: string[], draft?}`, `proRodice: {id, nadpis, text: string[], razitko?: boolean, draft?}[]`, `doTymu: {nadpis, text: string[], odkaz: {text, href}, draft?}`
- Produces, `content.ts` (čistý, bez `astro:content`, ať ho Vitest načte přímo):
  - `published<T extends {draft?: boolean}>(items: T[], showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED)): T[]`
  - `mainEvent(events: EventData[]): EventData | undefined`: nejbližší nedokončený `typ: 'tabor'`
  - `otherEvents(events: EventData[]): EventData[]`: `vikendovka` a ne `probehlo`, podle `od`
  - `eventsWithPage(events: EventData[]): EventData[]`: vše kromě `probehlo`
  - `ctaFor(event: EventData | undefined, site: SiteData): {text: string, href: string}`
  - `currentDocuments(docs: DocumentData[], event: EventData | undefined): DocumentData[]`: jen `rocnik === event.rok`
  - `noticeNow(site: SiteData, today: string): SiteData['notice'] | undefined`: respektuje `od`, `do`
- Produces, `format.ts`: `formatTermin(od?: string, do_?: string): string`, `formatKc(castka: number): string`, `formatDate(iso: string): string`
- Produces, `load.ts` (nad `astro:content`, všechno prochází `published`): `loadEvents()`, `loadTeam()`, `loadReferences()`, `loadFaq()`, `loadArticles()` (od nejnovějšího), `loadDocuments()`, `loadGallery()` (filtruje i vnořené `fotky`), `loadSite()`, `loadLanding()`.
- Kolekce se čtou jen přes `load.ts`. Sekce dostávají už filtrovaná data.

- [ ] **Step 1: Napiš padající testy.** `format.test.ts`: `formatTermin('2027-08-01','2027-08-14') === '1.–14. 8. 2027'`, `formatTermin('2027-07-29','2027-08-11') === '29. 7. – 11. 8. 2027'`, `formatTermin('2027-12-30','2028-01-02') === '30. 12. 2027 – 2. 1. 2028'`, `formatTermin() === 'Termín upřesníme'`, `formatKc(5000) === '5 000 Kč'`. `content.test.ts`, přesné hodnoty:
  - `ctaFor` u `prihlasky-otevreny`: `{text: 'Přihlásit dítě', href: event.prihlaskaUrl}`; u `plno`: `{text: 'Zapsat do pořadníku', href: event.prihlaskaUrl ?? '/kontakt/'}`; u `pripravujeme`: `{text: 'Zeptat se na termín', href: '/kontakt/'}`; bez akce: stejně jako `pripravujeme`.
  - `published` s `showDrafts=false` zahodí `draft: true`, s `true` nechá.
  - `mainEvent` přeskočí `probehlo` a vikendovky, `undefined` bez kandidáta; `eventsWithPage` zahodí `probehlo`.
  - `currentDocuments` zahodí jiný ročník a bez akce vrátí `[]`.
  - `noticeNow` před `od` a po `do` vrátí `undefined`.
  - schéma odmítne: `stav: 'plno'` bez termínu, `od > do`, `prihlasky-otevreny` bez URL, `funkce: 'vedouci'` s `jmeno: 'Jan Novák'`.
  - `'content is read only through lib/load'`: grep přes `src/pages` a `src/components` nesmí najít `getCollection(` ani `getEntry(`.
- [ ] **Step 2: Spusť je.** Run: `npx vitest run src/lib`. Expected: FAIL, moduly neexistují.
- [ ] **Step 3: Implementuj** podle Interfaces. `content.config.ts`: `events` přes `glob('src/content/events/*.json')`, `articles` přes `glob('src/content/articles/*.md')`, ostatní přes `file()`: každý JSON je objekt s klíčem = id položky, `site` a `landing` mají jediný klíč `main`. `cs.json`: popisky menu podle PRODUCT.md (O táboře, Program, Termín a cena, Pro rodiče, Galerie, Články, Kontakt), „Otevřít menu“, „Zavřít oznámení“.
- [ ] **Step 4: Spusť testy.** Run: `npx vitest run src/lib`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add the content model and its rules`.

### Task 4: Skutečný obsah

**Files:**
- Create: `frontend/src/content/events/tabor-2027.json`, `frontend/src/content/{team,references,faq,documents,gallery,site,landing}.json`, `frontend/src/content/articles/*.md`, `docs/obsah-chybi.md`
- Test: `frontend/src/lib/content-files.test.ts`

**Interfaces:**
- Consumes: schémata z Task 3.
- Produces: data, nad kterými stojí Task 5 až 12. `tabor-2027`: `stav: 'pripravujeme'`, bez termínu a URL přihlášky, `misto: 'Borač u Doubravníku'`, `vek: {od: 6, do: 16}`, `cena: {castka: 5000, rok: 2026}`, `nastup: {misto: 'Brno-Královo Pole', rok: 2026}`, `zahrnuje` podle auditu § 4.

- [ ] **Step 1: Napiš padající test.** `content-files.test.ts` načte každý soubor přes `fs` a ověří schématem. Dále: 12 článků, každý má neprázdné tělo a žádný `<`, `wp-content`, `rajce` obrázek ani `![`; `team` má právě jednu `hlavni-vedouci` se jménem `Marek Holčák` a jednu `zdravotnice`; `site.poradatel.ico === '14185946'`; `references` je prázdný objekt; `faq` má 8–12 položek; storno text obsahuje „100 %“, „50 %“, „25 %“; `documents` s `rocnik: 2026` má `soubor` na `dt-maledivy.cz`; `docs/obsah-chybi.md` existuje a zmiňuje termín, cenu 2027, kapacitu, dopis, reference a telefony.
- [ ] **Step 2: Spusť ho.** Run: `npx vitest run src/lib/content-files.test.ts`. Expected: FAIL, soubory neexistují.
- [ ] **Step 3: Stáhni zdroje do scratchpadu**, s 5 s mezi požadavky a obecným User-Agentem: `wp-json/wp/v2/posts?per_page=100&_fields=slug,date,title,content,author`, `wp-json/wp/v2/users?_fields=id,name` a `wp-json/wp/v2/pages?slug=<slug>&_fields=title,content` pro `pro-rodice`, `o-nas`, `kontakty`, `home`; `HEAD` na PDF přihlášky 2026 kvůli velikosti. Vrátí-li server challenge stránku, počkej a zkus znovu; když to selže dvakrát, ber fakta z auditu § 4 a chybějící části dej do `obsah-chybi.md`.
- [ ] **Step 4: Napiš data.** Články převeď na Markdown se starými slugy, texty neupravuj a obrázky vynech (odkazy na Rajče nech). Objeví-li se v článku jméno dítěte, zapiš to do `obsah-chybi.md`, ať rozhodne majitel. Jednorázový převodník nech ve scratchpadu, necommituj ho. Texty sekcí a FAQ piš česky podle PRODUCT.md § Hlas a tón výhradně z fakt starého webu. Cokoli, co zdroj přímo neříká (rytmus dne, déšť, telefony a dovolání se, co s sebou), dostane `draft: true`. Přímé cifry bez zdroje se nepíšou ani do draftu, místo nich obecná věta. `gallery`: 2026 až 2022 s `externi` na Rajče z auditu; u 2026 navíc tři vzorky z `src/assets/lab/` s `draft: true`. `references.json` je `{}`.
- [ ] **Step 5: `docs/obsah-chybi.md`** česky: co majitel musí dodat nebo potvrdit, po řádcích, u každého soubor a pole. Termín, cena, kapacita, nástup a odkaz na přihlášku 2027; fotka a dopis hlavního vedoucího; reference; telefony a kontakt s dítětem; doba, kdy volat; jeden den a déšť; seznam věcí; dokumenty 2027; všechny položky s `draft: true`.
- [ ] **Step 6: Spusť testy.** Run: `npx vitest run src/lib && npx astro check`. Expected: PASS.
- [ ] **Step 7: Commit** `feat: bring the real content over from the old site`.

### Task 5: Kostra: list, navigace, patička

**Files:**
- Create: `frontend/src/components/Sheet.astro`, `frontend/src/components/SiteNav.astro`, `frontend/src/components/PaperMenu.astro`, `frontend/src/components/SiteFooter.astro`, `frontend/tests/shots/site.spec.ts`
- Modify: `frontend/src/layouts/Layout.astro`, `frontend/src/pages/index.astro`, `frontend/src/pages/404.astro`, `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/src/styles/base.css`
- Test: `frontend/tests/shots/motion.spec.ts` (beze změny musí zůstat zelený)

**Interfaces:**
- Consumes: `cs.json`, `loadSite()`, `loadEvents()`, `ctaFor`.
- Produces: `Layout` props `title`, `description`, `lab?`, `chrome?: boolean` (výchozí `true`, lab a 404 `false`). `PaperMenu` props `id: string`, `items: {text, href}[]`. `Sheet` slot, props `as?`, `class?`. `Layout` vkládá `SiteNav` nad a `SiteFooter` pod `<main>`. Sekce v dalších taskách jsou děti `Sheet`.

- [ ] **Step 1: Napiš padající testy** v `site.spec.ts`:
  - `'the sheet carries no filter, mask or clip-path'`: na `.sheet` a všech předcích `filter`, `maskImage`, `clipPath`, `transform` = none; `boxShadow` ≠ none; `.sheet__edge` má `maskImage` ≠ none; `max-inline-size` 72 rem.
  - `'the navigation stays in one piece on a narrow phone'`: viewport 360 × 740 a 390 × 844: obdélníky loga, CTA a hamburgeru se nepřekrývají, všechny leží v okně, CTA a hamburger ≥ 44 × 44 px; `scrollWidth` bez přetečení.
  - `'at 1024 the items do not wrap'` a `'from 1200 the items are in the bar, below it behind the button'`.
  - `'an anchor does not land under the sticky navigation'`: test vloží do `.sheet` sekci `#kontrola` o 200 svh níž a nastaví `location.hash`: horní hrana cíle ≥ spodní hrana navigace + 8 px; navigace je `position: sticky` a `top` 0.
  - `'the footer names the organiser'`: text obsahuje `14185946`, `Dětský tábor MaléDivy z.s.`, `736 210 687`; patička má `.on-dark` a kontrast textu ≥ 4,5 (`contrastRatio` z `tools/lib/contrast`).
- [ ] **Step 2: Spusť je.** Run: `npx playwright test tests/shots/site.spec.ts --project=desktop-1440`. Expected: FAIL.
- [ ] **Step 3: Implementuj.** `Sheet`: `<div class="sheet">` s `.sheet__edge` (pruh `--edge-torn-top-1` a lem `torn-rim` nad listem), cream, grain ≤ 0,15, `box-shadow: var(--sheet-lift-2)`, `max-inline-size: 72rem`, vnitřní odsazení `max(24px, 4vw)`. `SiteNav` (`<header>`): `position: sticky`, z-pásmo 10, výška 72 px, cream s utrženým spodkem jako pruh (viz Global Constraints), `Logo variant="nav"`, položky Nunito 700 `.ui-link` od `@media (min-width: 75rem)`, pod tím `PaperButton popovertarget`, a `PaperButton` s `ctaFor`. Na `max-width: 30rem` se deska loga zmenší na výšku 40 px a CTA dostane menší vodorovný padding (ověřuje test z kroku 1). `PaperMenu`: přesuň markup a CSS `.paper-menu*` z `lab/motion` do komponenty `@layer components`, `lab/motion` ji použije; `id` není napevno. `SiteFooter`: `Paper color="deep" class="on-dark"`, horní okraj vln, pořadatel, IČO, kontakt, sociální sítě, GDPR text, `aktualizovano`, palmová silueta z tvaru `palm-leaf` vlevo dole. `base.css`: `html { scroll-padding-top: calc(72px + var(--space-m)) }`. Všechny položky menu jdou přes `cs.json`; kotvy podle Task 7–10: `/#o-tabore`, `/#den`, `/#termin`, `/#pro-rodice`, `/galerie/`, `/clanky/`, `/kontakt/`. Položka vede na sekci jen tehdy, když sekce má data: `#den` zmizí bez `landing.den`, `#termin` bez `mainEvent`. Že kotvy existují, ověří až procházení v Task 13.
- [ ] **Step 4: Spusť testy.** Run: `npx playwright test tests/shots/site.spec.ts tests/shots/motion.spec.ts`. Expected: PASS na všech šířkách. `motion.spec.ts` beze změny potvrzuje, že přesun nic nerozbil.
- [ ] **Step 5: Prohlédni výřezy** `lab-shots/` a `site.spec` screenshoty navigace na 360, 390, 1024, 1440.
- [ ] **Step 6: Commit** `feat: add the sheet, the navigation and the footer`.

### Task 6: Notifikační pruh

**Files:**
- Create: `frontend/src/components/NoticeBar.astro`
- Modify: `frontend/src/layouts/Layout.astro`, `frontend/src/lab/index.ts`, `frontend/src/content/site.json`
- Create: `frontend/src/lab/sections.astro` (fixture stavů, doplňují ji další tasky)
- Test: `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `noticeNow`, `head.inline.js` (`data-notice-close`, `html[data-notice-closed]`).
- Produces: `NoticeBar` props `notice: {id, text, typ, odkaz?}`. `labPages.sections`, která tím spadne pod `lab.spec.ts`.

- [ ] **Step 1: Napiš padající testy:** `'a closed notice stays closed after a reload, and a new one shows'`: na `/lab/sections/` klik na `[data-notice-close]` pruh skryje, po `page.reload()` je skrytý bez bliknutí (`getComputedStyle` při `domcontentloaded`), po změně id v `localStorage` je zase vidět. `'without storage the bar still closes for this page'`. `'bar types'`: `prihlasky` má pozadí `paper-sun`, `plno` `paper-coral-text` s cream textem a kontrast ≥ 4,5. `'the bar is cardboard with its text on paper'`: text je potomek `.m-paper` uvnitř `.m-cardboard`. `'the close button is 44 px and its label is Czech'`. `'it moves only by translate and opacity'`: po kliku `animatedProps` ⊆ `translate`, `opacity`, `display`. Výška 48–56 px.
- [ ] **Step 2: Spusť je.** Run: `npx playwright test tests/shots/site.spec.ts --project=desktop-1440 -g "notice|bar"`. Expected: FAIL.
- [ ] **Step 3: Implementuj** podle DESIGN.md § Notifikační pruh: `Cardboard` lift 4 static, papírový štítek s textem, odkaz Nunito 700, křížek jako papírový štítek. Skrytí: `<style is:inline set:html>` s `html[data-notice-closed="<id>"] .notice-bar { display: none }`. Odjezd: `translate`, `opacity` a `display` s `allow-discrete`. V `site.json` notice s fakty: „Přihlášky na 2027 připravujeme“, typ `info`, odkaz na `/kontakt/`. Platnost `noticeNow` se počítá při buildu.
- [ ] **Step 4: Spusť testy a** `npx vitest run tools/motion-audit.test.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add the notice bar`.

### Task 7: Začátek stránky: hero, karta turnusu, citace

**Files:**
- Create: `frontend/src/components/sections/LandingHero.astro`, `frontend/src/components/sections/EventCard.astro`, `frontend/src/components/sections/Quote.astro`, `frontend/src/components/DraftNote.astro`
- Modify: `frontend/src/pages/index.astro`, `frontend/src/lab/sections.astro`
- Test: `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `mainEvent`, `ctaFor`, `formatTermin`, `formatKc`, `Sheet`.
- Produces: `EventCard` props `event: EventData`, `cta: {text, href}`, `vedouci?: {jmeno, telefon}`. `Quote` props `reference`. `DraftNote` slot bez props (`.note` „Návrh, čeká na potvrzení“, vykreslí se jen pro `draft: true`).

- [ ] **Step 1: Napiš padající testy:**
  - `'in preparation the card says so and does not send parents to last year's form'`: `#termin` obsahuje „Termín upřesníme“, CTA v kartě i v navigaci má text „Zeptat se na termín“ a `href="/kontakt/"`; žádný odkaz na stránce nevede na `prihlaska_tabor` ani `docs.google.com/forms`.
  - `'the card names the year of an older price'`: text obsahuje „5 000 Kč“ a „2026“.
  - `'the four states of the card'` na `/lab/sections/`: otevřené přihlášky s termínem ukážou „Přihlásit dítě“, `plno` „Zapsat do pořadníku“, `volnaMista: 7` ukáže štítek „zbývá 7 míst“, bez `volnaMista` žádný štítek.
  - `'parent finds date, price and the leader one scroll below the hero'`: na 390 × 844 a 1440 × 900 po scrollu o jednu výšku okna pod spodek hero jsou text ceny, termínu a „Marek Holčák“ v okně (PRODUCT.md, měřitelný cíl).
  - `'there is one h1 and it is the logo'`, slogan je text, CTA hero jsou dvě a druhé je `/#pro-rodice`.
  - `'the anchor #prihlaska exists'` (cíl z `redirects.map`).
  - `'facts lie flat and sharp'`: číslo na kartě je `.flat-ink`; karta lift 2, náklon `tilt-xs`.
  - `'a draft says it is a draft'` a `'a quote is on the page only when a reference exists'`: bez dat není `.quote` na `/`, ve fixture je.
- [ ] **Step 2: Spusť je.** Run: `npx playwright test tests/shots/site.spec.ts --project=desktop-1440`. Expected: FAIL.
- [ ] **Step 3: Implementuj.** `LandingHero`: dočasná náhrada koláže z 2B, `min-block-size: 70svh`, `Logo variant="hero" priority` v `<h1>`, slogan na papírovém štítku, dvě tlačítka; žádná animace. `EventCard` podle DESIGN.md § Karta turnusu: parchment, `cut`, `rounded.soft`, 4–6 faktů, číslo Caveat Brush `display-sm` `.flat-ink`, popisek Nunito `body-sm`, nad kartou kotva `id="termin"`, CTA pod kartou s `id="prihlaska"`, věta „Vede Marek Holčák, tel. …“. `Quote` podle § Citace. Skloňování v `format.ts` jako `formatMista(n: number): string` s jednotkovým testem: `1` → „zbývá 1 místo“, `3` → „zbývají 3 místa“, `7` → „zbývá 7 míst“.
- [ ] **Step 4: Spusť testy.** Run: `npx playwright test tests/shots/site.spec.ts && npx vitest run src/lib`. Expected: PASS.
- [ ] **Step 5: Prohlédni** výřezy `/` a `/lab/sections/` na všech šířkách. Dva sousední prvky nemají stejný náklon ani znaménko.
- [ ] **Step 6: Commit** `feat: add the top of the landing page`.

### Task 8: O táboře, jeden den, tým

**Files:**
- Create: `frontend/src/components/sections/AboutCamp.astro`, `frontend/src/components/sections/DayTimeline.astro`, `frontend/src/components/sections/Team.astro`
- Modify: `frontend/src/pages/index.astro`, `frontend/src/lab/sections.astro`
- Test: `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `landing.oTabore`, `landing.den`, `loadTeam()`.
- Produces: `AboutCamp` props `oTabore`, `DayTimeline` props `den`, `Team` props `team: TeamData[]`.

- [ ] **Step 1: Napiš padající testy:** `'without data a section leaves nothing behind'`: fixture `/lab/sections/` s prázdným `den`: žádný `#den`, žádný nadpis, a když je `den` prázdné na `/`, navigace na `#den` neodkazuje. `'the day is a list in time order, with rain'`: `#den ol > li` má `time` a popis; `.day__rain` existuje; časy rostou; bez číslování. `'team'`: hlavní vedoucí je větší (šířka ≥ 1,4× instruktora), s dopisem jen pokud `dopis` existuje; instruktoři jedním slovem; bez `foto` se vykreslí papírový štítek se jménem místo `Instax`, ne prázdná fotka; zdravotnice jménem. `'a text column stays under 65 ch'`.
- [ ] **Step 2: Spusť je.** Expected: FAIL.
- [ ] **Step 3: Implementuj** podle DESIGN.md § Časová osa dne (svislá tečkovaná trasa, zastávky s časem v Caveat Brush, popis Nunito), § Tým (polaroidy, jméno v Caveat, dopis na parchment s `deckle`) a § Layout (text + papírový prvek, na mobilu pod sebou, nejvýš jeden přesah na sekci).
- [ ] **Step 4: Spusť testy.** Run: `npx playwright test tests/shots/site.spec.ts`. Expected: PASS. Prohlédni výřezy.
- [ ] **Step 5: Commit** `feat: add about, one day and the team`.

### Task 9: Galerie, další akce, reference

**Files:**
- Create: `frontend/src/components/Clothesline.astro`, `frontend/src/components/PhotoFrame.astro`, `frontend/src/components/sections/GalleryPreview.astro`, `frontend/src/components/sections/OtherEvents.astro`, `frontend/src/components/sections/References.astro`, `frontend/src/lib/photos.ts`
- Modify: `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/src/pages/index.astro`, `frontend/src/lab/sections.astro`
- Test: `frontend/tests/shots/site.spec.ts`, `frontend/tests/shots/motion.spec.ts`

**Interfaces:**
- Produces: `Clothesline` props `single?: boolean` + slot, přesun `.clothesline*` z `lab/motion`. `photoFor(soubor: string): ImageMetadata` v `photos.ts` přes `import.meta.glob('/src/assets/lab/*.jpg', { eager: true })`, neznámý soubor vyhodí chybu buildu. `PhotoFrame` props `foto: {soubor, ramecek, alt, popisek?}`, `href?`, `transitionName?`: `ramecek` vybírá `Instax`, `DroneShot`, `GoProShot`, `DslrShot` nebo `FilmStrip`.

- [ ] **Step 1: Napiš padající testy:** `'the preview hangs on a line and links to the year'`: `#galerie .clothesline` má 3 `Instax` s `fastener="peg"` a `href` do `/galerie/2026/1/`…; odkaz „Zobrazit všechny fotky z roku 2026“ na `/galerie/2026/`. `'without photos there is no line, only the link to the albums'`: fixture bez fotek ukáže odkaz „Fotky na Rajčeti“ a žádnou šňůru. `'other events show only what is coming'`: `probehlo` se neukáže, sekce bez akcí nezůstane. `'references: at most 4, with name and year'`: fixture s 5 ukáže 4, bez dat nic.
- [ ] **Step 2: Spusť je.** Expected: FAIL.
- [ ] **Step 3: Implementuj.** Přesuň šňůru, `lab/motion` ji použije a `motion.spec.ts` zůstane beze změny.
- [ ] **Step 4: Spusť testy.** Run: `npx playwright test tests/shots/site.spec.ts tests/shots/motion.spec.ts`. Expected: PASS. Prohlédni výřezy.
- [ ] **Step 5: Commit** `feat: add the gallery preview, other events and references`.

### Task 10: Pro rodiče, dokumenty, FAQ, články, do týmu

**Files:**
- Create: `frontend/src/components/sections/ParentsInfo.astro`, `frontend/src/components/DocumentEnvelope.astro`, `frontend/src/components/Faq.astro`, `frontend/src/components/sections/FaqList.astro`, `frontend/src/components/sections/LatestArticles.astro`, `frontend/src/components/sections/JoinTeam.astro`
- Modify: `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/src/pages/index.astro`, `frontend/src/lab/sections.astro`
- Test: `frontend/tests/shots/site.spec.ts`, `frontend/tests/shots/motion.spec.ts`

**Interfaces:**
- Produces: `Faq` props `otazka: string`, `name?: string` + slot, přesun `.faq*`. `ParentsInfo` props `bloky`, `documents`, `poradatel`, `kontakt`, použije ho i `/pro-rodice/` (Task 11). `LatestArticles` props `articles` (nejnovější 3).

- [ ] **Step 1: Napiš padající testy:** `'storno is there with its stamp, and only there'`: `#pro-rodice` obsahuje „100 %“, „50 %“, „25 %“; razítko „Důležité“ je právě jedno a v bloku storna; karty bez náklonu (`rotate` none); `'a document of another year is not on the page'`: 2026 dokument na `/` není, bez dokumentů není ani obálka; ve fixture s platným ročníkem je obálka s názvem, ročníkem a velikostí a odkazem. `'parents' checklist'`: `/` obsahuje IČO, „Marek Holčák“, „Vendula Poláčková“, „Borač“, účet `2402166539/2010`. `'FAQ is real details, 8 to 12'`: `#faq details.faq` 8–12 při `LAB_ENABLED`, otevře se bez JS. `'latest three articles, newest first'` s datem a odkazem na `/clanky/<slug>/`. `'join the team has one way to reach us'`.
- [ ] **Step 2: Spusť je.** Expected: FAIL.
- [ ] **Step 3: Implementuj** podle DESIGN.md § Pro rodiče, § Dokumenty, § FAQ. Přesuň FAQ. Razítko je nejvýš jedno na obrazovku v této sekci. Pořadí sekcí na `index.astro` podle tabulky PRODUCT.md, řádek 8 Příběh zatím vynech (přijde v 2B).
- [ ] **Step 4: Spusť testy.** Run: `npx playwright test tests/shots/site.spec.ts tests/shots/motion.spec.ts`. Expected: PASS. Prohlédni výřezy celé `/`.
- [ ] **Step 5: Commit** `feat: add parents' information, FAQ, articles and joining the team`.

### Task 11: Podstránky: články, RSS, pro rodiče, kontakt, akce

**Files:**
- Create: `frontend/src/pages/clanky/index.astro`, `frontend/src/pages/clanky/[slug].astro`, `frontend/src/pages/rss.xml.ts`, `frontend/src/pages/pro-rodice/index.astro`, `frontend/src/pages/kontakt/index.astro`, `frontend/src/pages/akce/[slug].astro`
- Test: `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `ParentsInfo`, `EventCard`, `formatDate`, `Sheet`.
- Produces: stránky na adresách z PRODUCT.md. `rss.xml` bez závislosti, s ošetřením `&`, `<`, `>` v titulku a popisu.

- [ ] **Step 1: Napiš padající testy:** `'articles are listed newest first and each has its page'`: `/clanky/` má 12 odkazů a `/clanky/po-stopach-borace/` má `h1` s titulkem a datum; `'rss is valid and lists the articles'`: `/rss.xml` má typ `application/xml`, 10–12 `item`, kořen `rss`, parse `DOMParser` bez `parsererror`; `'parents' page and the contact page work on their own'`: `/pro-rodice/` a `/kontakt/` mají `h1`, IČO, telefon a kontakt jako `tel:` a `mailto:` odkazy; `/akce/tabor-2027/` existuje a ukazuje stejnou kartu; `'a page without hero runs no script but the head one'`: `document.scripts.length === 1` a nemá `src`.
- [ ] **Step 2: Spusť je.** Expected: FAIL.
- [ ] **Step 3: Implementuj.** Každá stránka: jeden list `Sheet`, `<title>` a `description` z obsahu. Článek: `<article>`, text v `.measure`, autor a datum. `/akce/[slug]`: `getStaticPaths` přes `eventsWithPage(await loadEvents())`.
- [ ] **Step 4: Spusť testy.** Expected: PASS. Prohlédni výřezy článku a kontaktu na telefonu.
- [ ] **Step 5: Commit** `feat: add articles, RSS, parents, contact and event pages`.

### Task 12: Galerie a lightbox

**Files:**
- Create: `frontend/src/pages/galerie/index.astro`, `frontend/src/pages/galerie/[rok]/index.astro`, `frontend/src/pages/galerie/[rok]/[n].astro`
- Modify: `frontend/src/components/materials/Instax.astro` a `types.ts` (volitelný `transitionName`, nastaví `view-transition-name` na fotce), `PhotoFrame.astro`
- Test: `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `loadGallery()`, `photoFor`, `Clothesline`, `PhotoFrame`.
- Produces: `/galerie/` (všechny roky), `/galerie/2026/` (šňůra a odkaz na Rajče), `/galerie/2026/1/` (fotka na lift 5 static).

- [ ] **Step 1: Napiš padající testy:** `'a year without own photos points to its album'`: `/galerie/2024/` má `a[href*="rajce"]`, žádnou šňůru, žádný prázdný rámeček. `'one page per photo: shareable, with back and neighbours'`: `/galerie/2026/2/` má odkazy na `/galerie/2026/1/`, `/galerie/2026/3/`, zpět na `/galerie/2026/`; první nemá předchozí, poslední nemá další. `'the photo lifts by a shared name'`: `view-transition-name` obrázku v `/galerie/2026/2/` je shodné se jménem na miniatuře téhož čísla a na stránce je každé jméno jen jednou (duplicitní jméno přechod zruší). `'it is CSS only and honours reduced motion'`: `document.scripts.length === 1`; pravidlo `@view-transition` leží v `@media (prefers-reduced-motion: no-preference)` (`document.styleSheets` nebo text CSS). `'alt is there and the shadow is static'`: `.m` lift 5 má třídu `static`.
- [ ] **Step 2: Spusť je.** Expected: FAIL.
- [ ] **Step 3: Implementuj** podle DESIGN.md § Fotka. `getStaticPaths` přes `loadGallery()`, takže v produkci `/galerie/2026/1/` zatím neexistuje a stránka roku ukáže jen album. Bez JS. Blur 22 px jen na statické cílové stránce.
- [ ] **Step 4: Spusť testy.** Expected: PASS. Projdi přechod v prohlížeči přes `http://127.0.0.1:4321/galerie/2026/` a prohlédni výřezy.
- [ ] **Step 5: Commit** `feat: add the gallery and a page per photo`.

### Task 13: Hlídači webu a produkční kontrola

**Files:**
- Modify: `frontend/tests/shots/site.spec.ts`, `frontend/tests/shots/hardware.spec.ts`, `frontend/tests/shots/lab.spec.ts`, `DESIGN.md` (§ Build Rules: strom `content/`, `lib/`, `components/sections/`), `PRODUCT.md` (fáze a kolekce: přidat `landing`), `CLAUDE.md` (Kde co je: `src/content`, `src/lib`, `docs/obsah-chybi.md`), `CHANGELOG.md`, `frontend/src/styles/README.md`

**Interfaces:**
- Consumes: celý web.

- [ ] **Step 1: Napiš testy:**
  - `'every internal link and anchor resolves'`: procházení od `/` po interních odkazech (limit 200 stránek): každá stránka 200, bez chyby konzole, bez požadavku ≥ 400, bez vodorovného přetečení na dané šířce, právě jedno `h1`, žádný přeskočený stupeň nadpisu, každá kotva existuje, každý `img` má `alt`, žádný odkaz bez `/` na konci (kromě `/#`, přípon, `tel:`, `mailto:`, `http`).
  - `'redirect targets exist'`: každý cíl v `ops/redirects.map` vede na stránku, případně kotvu.
  - `'the landing page keeps its budget'`: gzip všech `link[rel=stylesheet]` a inline `<style>` na `/` ≤ 25 kB, žádný `script[src]`, inline skript ≤ 400 B.
  - `hardware.spec.ts`: rozpočet hardwaru (≤ 2 druhy, ≤ 6 kusů, ≥ 12 px od ovládacích prvků) spusť i nad `/` a `/pro-rodice/`, obrazovku po obrazovce.
  - `'three materials on a screen at most'`: po obrazovkách na `/` počítej `.m-paper`, `.m-cardboard`, `.m-instax`, přístroje, film jako druhy, nejvýš 3.
  - `lab.spec.ts`: stejné snímky a výřezy po sekcích pro `/`, `/pro-rodice/`, `/kontakt/`, `/clanky/`, `/galerie/2026/`, ať je revize vidí.
- [ ] **Step 2: Spusť je.** Run: `npx playwright test tests/shots/site.spec.ts tests/shots/hardware.spec.ts`. Expected: nálezy oprav v kódu, ne v testu; rozpočet CSS přes 25 kB řeš přesunem pravidel ven z `lab` a ledgerovaným rulingem, pokud to nestačí.
- [ ] **Step 3: Zkontroluj produkční build.** Run: `npx astro build --outDir /private/tmp/claude-501/-Users-dominik-git-personal-projects/94afa039-bb0c-4154-b4eb-d8e39fdca427/scratchpad/dist-prod && grep -rlE 'Návrh, čeká na potvrzení|sample-(instax|drone|gopro)|/lab/' <outDir> --include='*.html'` s prázdným `LAB_ENABLED`. Expected: grep nic nenajde, `<outDir>/lab` neexistuje, `<outDir>/index.html`, `<outDir>/kontakt/index.html` a `<outDir>/rss.xml` existují. Výstup potom smaž.
- [ ] **Step 4: Dokumenty.** `CHANGELOG.md` česky: co přibylo, co chybí (`docs/obsah-chybi.md`). V `DESIGN.md` v § Layout nech schéma, doplň jen, co se změnilo. `PRODUCT.md`: fáze 2 „probíhá“.
- [ ] **Step 5: Celá sada.** Run z `frontend/`: `npm run -s lint && npm test && npm run -s shots && npx @google/design.md lint ../DESIGN.md`. Expected: vše zelené. Prohlédni výřezy všech nových stránek na 390, 1024, 1440.
- [ ] **Step 6: Commit** `test: guard links, budgets and the production build`.
