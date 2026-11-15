# Krok 7, část B: výkon (7B)

**Stav:** hotovo (main 91157cd)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rozpočet výkonu z `DESIGN.md` se měří na produkčním sestavení přes Playwright a `make merge` ho hlídá. Co jde ušetřit bez viditelné změny, se ušetří.

**Architecture:**
- **Testovací server komprimuje jako nginx**, jinak měření lže: posun 0,097 na pomalé síti dělalo nekomprimované HTML, nginx ho nepošle.
- **Čísla rozpočtu jsou v jednom modulu** `frontend/tools/lib/budget.ts`. Test ho porovná s tabulkou v `DESIGN.md`.
- **Měření v prohlížeči** je vlastní konfigurace Playwrightu (`make perf`). Měří přes CDP: zpomalenou síť a CPU, `PerformanceObserver` pro LCP a CLS, bajty po druzích.
- **Rozpočet HTML** je deterministický, proto ho hlídá sestavení (`site-check`), ne prohlížeč.

**Tech Stack:** Playwright 1.x (nainstalovaný Chromium), CDP (`Network.emulateNetworkConditions`, `Emulation.setCPUThrottlingRate`), Vitest, sharp (rasterizace SVG pro porovnání tvarů), node:zlib.

**Spec:**
- `DESIGN.md` § Accessibility & Performance, tabulka **Rozpočet (mobil, p75)**.
- `docs/review/2026-11-09-code-review.md`, položky Z23, Z30, Z40, Z46, Z52 (plné znění tam).
- `PRODUCT.md` § Pořadí prací bod 7.

**Mimo tento plán:**
- **Fonty.** Česká sada písmen by je stáhla ze 145–216 kB pod 120 kB. Šlo by to přes `experimental.glyphs` Google provideru (unifont, `text=`), jenže to stáhne nové soubory z Google Fonts, a to čeká na souhlas majitele. Do té doby je to zapsaná výjimka (rozhodnutí 4).
- **INP (≤ 150 ms)** se tu neměří. Potřebuje scénáře kliknutí a patří k přístupnosti ovládacích kusů v 7C. Zapíše se do oddílu 16.
- **Z3** (vrstvy hera v noci) čeká na P41.
- **7C** (axe, čeká na souhlas), **7D** (zbytek kroku 7).

## Výchozí stav (měřeno 2026-11-15)

Měřeno na produkčním sestavení, telefon 390 × 844 při DPR 2, CPU 4×, servírováno s gzipem.

| | Fast 4G | Slow 4G | Rozpočet |
|---|---|---|---|
| LCP | 0,75–1,05 s | 2,7–5,1 s | ≤ 2,0 s |
| CLS | ≤ 0,034 | ≤ 0,034 | ≤ 0,05 |

| Na stránce | Naměřeno | Rozpočet |
|---|---|---|
| Fonty | 145–216 kB (3 rodiny × latin + latin-ext) | ≤ 120 kB |
| Obrázky na první pohled | ~300–400 kB, z toho textury 334 kB | ≤ 250 kB |
| HTML hlavní stránky | 104 kB gzip, 442 kB surové, z toho 326 kB inline masky tvarů | — |
| JS na hlavní stránce | 50 kB | ≤ 60 kB |

Textury jsou grain 95, fibre 95, cardboard 87, speckle 37 a marker 19 kB.

nginx dnes komprimuje na úrovni 1, takže HTML hlavní stránky odchází jako 130 kB, ne jako 104 kB.

## Rozhodnutí, která plán dělá

Zapíše je ADR 0028 v Úkolu 7.

1. **Profil měření.**
   - **LCP se hlídá v profilu Fast 4G.** To je předvolba Chrome DevTools: latence 165 ms, stahování 1 012 500 B/s, odesílání 168 750 B/s, CPU 4× jako Lighthouse mobile. Odpovídá „střednímu Androidu přes 4G“.
   - **CLS se hlídá ve Fast 4G i ve Slow 4G.** Slow 4G má latenci 562,5 ms, stahování 180 000 B/s a odesílání 84 375 B/s.
   - LCP ve Slow 4G se jen zapisuje do zprávy.
   - Lighthouse CI z řádku Testování v `DESIGN.md` nahrazuje `make perf`.
2. **První pohled** je všechno, co stránka načte bez posunu, do 1 s klidu sítě po `load` (nejdéle 8 s). Čas je pevný, 2026-11-15 12:00 Europe/Prague; hlavní stránka se měří ještě ve 22:00.
3. **HTML.**
   - **Rozpočet:** hlavní stránka ≤ 56 000 B gzip, každá jiná ≤ 40 000 B.
   - **Úroveň komprese:** gzip úrovně 6, jak ho od Úkolu 1 posílá nginx (`gzip_comp_level 6`).
   - **Typy:** do `gzip_types` přibudou `text/javascript` (RFC 9239) a `text/xml`, který nginx dává `sitemap.xml`.
4. **Výjimky.** Co dnes rozpočet překračuje a nejde spravit bez majitele, dostane strop.
   - **Co výjimka obsahuje:** strop je naměřené maximum zaokrouhlené nahoru na 1 000 B. Výjimka říká, proč existuje a co ji zruší.
   - **Kdy test spadne:** když hodnota přeroste strop, když je strop volnější než 1,05 × naměřené maximum, a když hodnota zase vejde do rozpočtu (výjimku je pak třeba smazat).
   - **Které výjimky jsou:**
     - fonty, zruší ji souhlas se stažením české sady;
     - obrázky na první pohled, zruší ji rozhodnutí majitele, zda jemnější zrno, nebo nový rozpočet.
5. **Textury.** Laťka zrna z testů (≥ 80 % směrodatné odchylky) zůstává; kvalita jde dolů jen v jejích mezích.
   - grain, fibre a plastic: WebP q40, změřeno 72 kB a 83 % σ (dnes q50, 95 kB, 89,5 %);
   - cardboard: AVIF q45, změřeno 62,7 kB a 101 % σ (dnes q60, 87 kB).
6. **Z30 se ponechává.** Asi 2 kB CSS obrazu na `/o-nas/` zmizí, až majitel vybere fotku. Dynamický import kvůli tomu nestojí za složitost.
7. **Z52 neplatí.** Nápověda Facebooku radí PNG pro profil a úvodní fotku s logem nebo textem.

## Global Constraints

- **Nic se nestahuje ani neinstaluje.** Konfigurace fontů se nemění, protože by sestavení stáhlo nové soubory.
- **Porty:**
  - 4321 je tabu;
  - rychlý Playwright jen na 4398 (`playwright.fast.config.ts`);
  - `make perf` na 4396 a nic jiného tam neběží.
- **Git:** nikdy `git stash` ani `git clean`.
- **Vzhled webu se nemění, kromě textur v Úkolu 4.**
  - Tvary z Úkolu 3 kreslí totéž; hlídá to rasterový test.
  - Nové textury drží laťku zrna.
- **Rozpočty platí dál:**
  - CSS hlavní stránky ≤ 28 000 B gzip;
  - hlava ≤ 2 304 B;
  - JS ≤ 60 000 B na stránce s pohybem a 0 jinde;
  - `public/` ≤ 6 000 000 B.
- **Měření:**
  - jeden worker (`workers: 1`), aby si běhy nebraly CPU;
  - LCP je medián nejvýš tří běhů, další běh jen když předchozí přetekl.
- **Jazyk:**
  - próza v `.md` česky;
  - identifikátory, komentáře a commity anglicky;
  - konvenční commity s `Co-Authored-By` skutečného modelu.

## Review Focus

1. **Maska, kterou prohlížeč nepřečte, je neviditelný kus papíru**, a nikdo si toho nevšimne. Každá data URI se dekóduje zpátky na své SVG, nemá `"` (žije v `url("…")` v atributu `style`) a sharp ji vykreslí.
   - Test: Úkol 3.
2. **Hlavní stránka v noci nebo v jiné roční době** načte jiné kusy (měsíc, sníh, listí) a může přetéct.
   - Test: Úkol 2, běh hlavní stránky ve 22:00 se stejnými rozpočty.
3. **Tvar roztažený přes okno 2560 px**, třeba pláž nebo moře. Zaokrouhlení na desetinu nesmí být vidět.
   - Test: Úkol 3, rasterové porovnání při 2560 px.
4. **Klient bez gzipu, soubor pod 1 024 B, požadavek HEAD.** Server pošle nekomprimovaná data se správnou délkou, nic se nerozbije.
   - Test: Úkol 1.
5. **Výjimka, která přežije svůj důvod nebo je volnější, než musí.** Logika výjimek je čistá funkce s unit testy, ne jen Playwright.
   - Test: Úkol 2.

---

### Úkol 1: Testovací server komprimuje jako nginx

**Files:**
- Modify:
  - `frontend/tools/serve-dist.mjs`
  - `ops/nginx/nginx.conf`
  - `frontend/tools/nginx-conf.test.ts`
- Create: `frontend/tools/serve-dist.test.ts`

**Interfaces:**
- Produces: `serve-dist.mjs` čte z `ops/nginx/nginx.conf` direktivy `gzip_types`, `gzip_min_length` a `gzip_comp_level`, stejně jako už čte CSP ze `security-headers.conf`.
  - Odpověď komprimuje, když klient posílá `Accept-Encoding: gzip`, typ je v `gzip_types` nebo je `text/html` a tělo má aspoň `gzip_min_length` bajtů.
  - Vždy posílá `Vary: Accept-Encoding`.

- [ ] **Krok 1: Napiš padající testy.**
  - `serve-dist.test.ts` spustí server na volném portu nad dočasným adresářem s ukázkovými soubory (`.html`, `.css`, `.js`, `.svg`, `.json`, `.xml`, `.woff2`, `.avif`, malý `.css` pod 1 024 B):
    - `'compresses text the way nginx does'`: velké textové soubory mají `content-encoding: gzip` a po rozbalení stejné bajty;
    - `'sends fonts, pictures and small files as they are'`;
    - `'a client without gzip gets plain bytes'`;
    - `'HEAD answers with the headers and no body'`;
    - `'every response varies on Accept-Encoding'`.
  - `nginx-conf.test.ts`:
    - `'gzip at level 6'`;
    - `'gzip_types cover every text type the site is served with'`: `text/css`, `text/javascript`, `application/javascript`, `application/json`, `image/svg+xml`, `application/xml`, `text/xml`, `text/plain`.
- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/serve-dist.test.ts tools/nginx-conf.test.ts`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj.**
  - Do `nginx.conf` přidej `gzip_comp_level 6;` a typy podle rozhodnutí 3.
  - Komprese v `serve-dist.mjs` je `zlib.gzipSync` s úrovní z konfigurace.
- [ ] **Krok 4: Spusť.**
  - Run: `cd frontend && npx vitest run tools/serve-dist.test.ts tools/nginx-conf.test.ts && npx playwright test -c playwright.fast.config.ts tests/shots/site.spec.ts -g "budget|script"` (sestav lab a server na 4398 podle hlavičky `playwright.fast.config.ts`).
  - Expected: PASS. Testy, které čtou `response.body()`, dostávají rozbalená data.
- [ ] **Krok 5: Commit.** `test: the test server compresses as nginx does, nginx at level 6`

### Úkol 2: Rozpočet v jednom modulu a `make perf`

**Files:**
- Create:
  - `frontend/tools/lib/budget.ts`
  - `frontend/tools/budget.test.ts`
  - `frontend/playwright.perf.config.ts`
  - `frontend/tests/perf/budget.spec.ts`
  - `frontend/tests/perf/measure.ts`
- Modify:
  - `frontend/playwright.config.ts` (`testIgnore` i `perf/**`)
  - `frontend/tests/shots/site.spec.ts` (literály 28_000, 60_000 a 2304 z `budget.ts`)
  - `frontend/package.json` (skript `perf`)
  - `Makefile` (cíl `perf`; `merge` spustí `check`, pak `perf`)

**Interfaces:**
- Produces, `tools/lib/budget.ts`:
  - `BUDGET`, objekt `as const` s klíči:
    - `lcpMs: 2000`, `cls: 0.05`;
    - `jsMotionBytes: 60_000`, `jsOtherBytes: 0`;
    - `cssLandingBytes: 28_000`, `headScriptBytes: 2304`;
    - `fontBytes: 120_000`, `fontFamilies: 3`, `fontPreloads: 1`;
    - `imageFirstViewBytes: 250_000`.
  - `type BudgetKey = keyof typeof BUDGET`.
  - `OVER_BUDGET: Partial<Record<BudgetKey, { ceiling: number; why: string; lifts: string }>>` s výjimkami `fontBytes` a `imageFirstViewBytes` (rozhodnutí 4).
  - `PROFILES` s hodnotami podle rozhodnutí 1: `{ fast4g, slow4g }`, každý `{ latencyMs, downloadBps, uploadBps, cpuRate }`.
  - `checkExceptions(measured: Partial<Record<BudgetKey, number>>): string[]`. Vrátí hlášky podle pravidel z rozhodnutí 4, prázdné pole znamená v pořádku.
- Produces, `tests/perf/measure.ts`: `measurePage(browser, url, profile, at: Date): Promise<PageMeasure>`.
  - `PageMeasure` je `{ lcpMs, lcpElement, cls, bytes: { document, stylesheet, script, font, image, other }, fontFamilies, fontPreloads }`.
  - Bajty jsou `encodedDataLength` z `Network.loadingFinished` podle `type` z `Network.responseReceived`.
  - CLS se počítá jako v Chrome: největší okno posunů bez nedávného vstupu, mezera < 1 s, okno ≤ 5 s.
  - Rodiny fontů jsou různé `family` načtených položek v `document.fonts`. Preloady jsou `link[rel=preload][as=font]`.

- [ ] **Krok 1: Napiš padající testy** (`budget.test.ts`).
  - `'the budget is the table in DESIGN.md'`: řádky LCP (2,0 s), CLS (0,05), JS (60 kB), CSS (28 kB), Fonty (3 rodiny, 120 kB, 1 preload) a Obrázky nad ohybem (250 kB) se rovnají `BUDGET`; kB = 1 000 B.
  - `'an exception says why and what lifts it'`.
  - `checkExceptions`:
    - `'a value over its ceiling fails'`;
    - `'an exception within the budget must go'`;
    - `'a ceiling looser than 1.05 × the measured maximum must be tightened'` (hláška navrhne nový strop zaokrouhlený nahoru na 1 000);
    - `'a tight exception passes'`.
- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/budget.test.ts`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj `budget.ts`, `measure.ts` a konfiguraci.**
  - **Konfigurace** `playwright.perf.config.ts`:
    - `testDir: './tests/perf'`, `workers: 1`, `retries: 0`;
    - jeden projekt jako `mobile-390` z hlavní konfigurace;
    - `webServer` je `LAB_ENABLED= npx astro build --outDir node_modules/.cache/dist-perf && node tools/serve-dist.mjs 4396 node_modules/.cache/dist-perf`.
  - **`budget.spec.ts`** je v režimu `serial`.
    - Pro každou adresu ze `sitemap.xml` sestavení je test `` `${path} keeps the budget (DESIGN.md § Rozpočet)` `` s měkkými kontrolami:
      - LCP ve Fast 4G (medián);
      - CLS ve Fast 4G i Slow 4G;
      - fonty: bajty, rodiny, preloady;
      - obrázky na první pohled.
    - Hodnoty nad rozpočtem se porovnají se stropem výjimky.
    - Navíc `'the landing at night keeps the same budgets'` ve 22:00.
    - Poslední test `'every exception to the budget is still needed and tight'` zavolá `checkExceptions` s maximem přes všechny stránky.
    - Zpráva: tabulka (stránka, LCP a prvek, CLS v obou profilech, bajty po druzích) do `test-results/perf/report.md` a na stdout.
  - **Strop výjimek** nastav z prvního běhu.
  - **`Makefile`:**
    - `perf: ## performance budget on the production build (ADR 0028)` spustí `$(FRONTEND) perf`;
    - `merge` je `$(MAKE) check && $(MAKE) perf && …`.
- [ ] **Krok 4: Spusť.**
  - Run: `cd frontend && npx vitest run tools/budget.test.ts && cd .. && make perf`.
  - Expected: PASS.
  - Fonty a obrázky projdou jen přes výjimky. Zpráva sedí s tabulkou Výchozí stav (±10 %); do reportu ji zkopíruj.
  - Že test padá, ověř dočasně sníženým stropem.
- [ ] **Krok 5: Commit.** `test: the performance budget measured on the production build`

### Úkol 3: Úsporné tvary a rozpočet HTML

**Files:**
- Create:
  - `frontend/tools/lib/svg-path.ts`
  - `frontend/tools/svg-path.test.ts`
  - `frontend/src/components/materials/shapes.test.ts`
- Modify:
  - `frontend/tools/generate-edges.ts` (každé zapsané SVG projde `compactSvg`)
  - `frontend/src/components/materials/shapes.ts` (`svgDataUri`)
  - `frontend/src/components/materials/types.ts` (`svgUrl`)
  - `frontend/tools/site-check.ts` a `frontend/integrations/site-check.ts` (`checkPageWeight`)
  - `frontend/tools/lib/budget.ts` (`HTML_BUDGET`, strop obrázků)
  - `frontend/tools/site-check.test.ts`
- Regenerate:
  - `frontend/src/assets/shapes/generated/*.svg`
  - `frontend/public/edges/*.svg` (`make edges`)

**Interfaces:**
- Consumes: `BUDGET`, `OVER_BUDGET` (Úkol 2).
- Produces:
  - `compactPathData(d: string, decimals = 1): string`;
  - `compactSvg(svg: string): string` (projde každé `d="…"`);
  - `HTML_BUDGET = { landing: 56_000, page: 40_000 } as const` v `budget.ts`;
  - `checkPageWeight(html: string, path: string): string[]` v `tools/site-check.ts` (gzip úrovně 6).

Algoritmus `compactPathData`:
- Cesta jen z `M`, `L` a `Z` se přepíše na relativní `m`/`l`/`z`.
  - Rozdíl se zaokrouhlí proti už zaokrouhlené aktuální poloze, takže každý bod leží do 0,05 od originálu a chyba se nesčítá.
  - Po prvním `l` jsou další dvojice implicitní.
  - Čísla jsou bez úvodní nuly (`.5`, `-.5`). Mezera jen před nezáporným číslem, mínus odděluje sám.
  - `z` vrátí polohu na začátek podcesty.
- Cesta s jiným příkazem (`Q` u pásky a vlnovky) zůstane, jak je.

- [ ] **Krok 1: Napiš padající testy.**
  - `svg-path.test.ts`:
    - `'every point of a compact path lies within 0.05 of the original'`;
    - `'a long path does not drift'`: náhodná procházka o 5 000 bodech, poslední bod do 0,05;
    - `'a path with curves is left as it is'`;
    - `'a compact shape draws the same outline at 2560 px'`: pro každý tvar z `SHAPE_NAMES` a pás moře vykresli sharp původní i úspornou cestu při šířce 2560 px. Pixely, kde se alfa liší o víc než polovinu, jsou ≤ 0,2 % pixelů tvaru.
  - `shapes.test.ts`, pro `shapeDataUri` každého tvaru a `svgUrl`:
    - `'a mask data URI decodes back to its SVG'`;
    - `'it carries no double quote'`;
    - `'sharp renders it'`;
    - `'it is data:image/svg+xml, with only % # < > escaped'`.
  - `site-check.test.ts`:
    - `'a page over its HTML budget is named with its gzip size'`;
    - `'the landing has a budget of its own'`.
- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/svg-path.test.ts src/components/materials/shapes.test.ts tools/site-check.test.ts`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj.**
  - `svgDataUri` a `svgUrl` dají místo `"` uvnitř SVG `'`, smrsknou bílé znaky a procentově zakódují jen `%`, `#`, `<` a `>`.
  - `generate-edges.ts` zapisuje SVG přes `compactSvg`.
  - `checkPageWeight` běží v integraci pro každou produkční stránku vedle `checkPageHeads`.
  - Pak `make edges`.
- [ ] **Krok 4: Spusť.**
  - Run: `make test && make check && make perf`.
  - Expected: PASS. Vygenerované soubory sedí (`generated-files.test.ts`).
  - Do reportu zapiš HTML hlavní stránky (gzip 6, čekáme ≤ 50 000 B) a velikost `public/`.
  - Když `make perf` řekne, že strop obrázků je volný, zpřísni ho.
- [ ] **Krok 5: Kontrola vzhledu (do reportu).** Snímky hera na 390 a 1440 px před a po (`page.screenshot` z lab buildu na 4398) a počet lišících se pixelů. Čekáme jednotky pixelů na hranách.
- [ ] **Krok 6: Commit.** `perf: shapes and edges as compact relative paths, HTML within its budget`

### Úkol 4: Lehčí textury v laťce zrna

**Files:**
- Modify:
  - `frontend/tools/generate-textures.ts` (`TEXTURE_OUTPUT`)
  - `frontend/tools/import-texture.ts` (kvalita kartonu)
  - `frontend/tools/generate-textures.test.ts`
  - `frontend/tools/import-texture.test.ts`
  - `frontend/public/textures/SOURCES.md`
  - `frontend/tools/lib/budget.ts` (strop obrázků)
- Regenerate: `frontend/public/textures/{grain,fibre,plastic}-1024.webp`, `cardboard-1024.avif` (`make textures`).

**Interfaces:**
- Consumes: `OVER_BUDGET.imageFirstViewBytes` (Úkol 2).

- [ ] **Krok 1: Napiš padající testy.**
  - `generate-textures.test.ts`: limit velikosti podle druhu místo společných 110 kB:
    - `{ grain: 76_000, fibre: 76_000, plastic: 76_000, speckle: 40_000 }`;
    - laťka ≥ 80 % σ beze změny.
  - `import-texture.test.ts`: `'cardboard keeps ≥ 95 % of its grain under 65 kB'`.
- [ ] **Krok 2: Spusť.** Expected: FAIL (grain 95 kB, cardboard 87 kB).
- [ ] **Krok 3: Implementuj** podle rozhodnutí 5, pak `make textures`.
  - Změní se jen čtyři soubory (`git status`); reliéf a ostatní zůstanou bajt po bajtu stejné.
  - Oprav kvalitu a velikosti v `SOURCES.md`.
- [ ] **Krok 4: Spusť.**
  - Run: `make test && make perf`.
  - Expected: PASS, strop obrázků zpřísněný podle měření.
  - Do reportu zapiš novou velikost obrázků na první pohled.
- [ ] **Krok 5: Kontrola vzhledu (do reportu).** Snímky `lab/paper` a hlavní stránky na 390 px při DPR 2 před a po. Majitel je dostane jako bod vkusu.
- [ ] **Krok 6: Commit.** `perf: lighter paper and cardboard tiles within the grain bar`

### Úkol 5: Hero jednou na slabém prohlížeči (Z23), kino pozpátku (Z46)

**Files:**
- Modify:
  - `frontend/src/scripts/hero.ts`
  - `frontend/src/scripts/motion-toggle.ts`
  - `frontend/src/scripts/kino.ts`
  - `frontend/tests/shots/perf.spec.ts`
  - `frontend/tests/shots/album.spec.ts`

**Interfaces:**
- Produces:
  - `weakAtStart(): boolean` v `motion-toggle.ts`: návštěvník nic nezvolil, systém pohyb nezakazuje a `weakByNature(browserSigns())`. Používá ho `initMotion` i `initHero`, takže se nemůžou rozejít.
  - Pod `?debug` hero při každém sestavení časové osy zapíše `note('hero', 'timeline built with the parallax')` nebo `note('hero', 'timeline built without the parallax')`.

- [ ] **Krok 1: Napiš padající testy.**
  - `perf.spec.ts`: `'a weak browser builds the hero timeline once, without the parallax'`. Se `weakBrowser` a `/?debug` je právě jedna hláška začínající `[maledivy:hero] timeline built` a končí `without the parallax`.
  - `album.spec.ts`: `'stepping back fetches the photo before the one on the screen'`. Po Přehrát a jednom ← je stažená i fotka na místě `at − 1` (s přetočením). `'play loads at most two photos'` platí beze změny.
- [ ] **Krok 2: Spusť** přes rychlý Playwright na 4398 s `-g "builds the hero timeline once|stepping back"`. Expected: FAIL.
- [ ] **Krok 3: Implementuj.**
  - `initHero` začne s `lean = root.hasAttribute('data-motion-auto') || weakAtStart()`.
  - `rebuild(false)` nic nestaví, když osa už je bez parallaxu.
  - V `kino.ts` krok `prev` nastaví `loading = 'eager'` i fotce před novou polohou. Komentář rozhodnutí 6 nahoře v souboru dopiš.
- [ ] **Krok 4: Spusť.**
  - Run: `perf.spec.ts` a `album.spec.ts` celé přes rychlý Playwright.
  - Expected: PASS, včetně K9 (`'turning the animations on after an automatic pause brings the parallax back without a reload'`).
- [ ] **Krok 5: Commit.** `perf: a weak browser builds the hero once; the cinema fetches backwards too`

### Úkol 6: `sizes` v půlce šířky (Z40)

**Files:**
- Modify:
  - `frontend/src/components/album/Shelf.astro`
  - `frontend/src/components/album/QuickViewer.astro`
  - `frontend/tests/shots/album.spec.ts`
- Create:
  - modul s konstantami prohlížeče v `frontend/src/lib/` (jméno podle zvyku složky);
  - jeho vitest.

**Interfaces:**
- Produces: `STOP_REM` a největší šířka prohlížeče (48 rem) jako exporty jednoho modulu. `QuickViewer.astro` je čte místo vlastních literálů.

- [ ] **Krok 1: Napiš padající testy.**
  - `album.spec.ts`: kontrola `sizes` obálek na polici a fotek rychlého prohlížeče proběhne i na 640 × 900, se stávajícími tolerancemi (0,8–1,25 pro obálku, 0,95–1,25 pro prohlížeč). Pusť ji jen v jednom projektu.
  - Vitest `'the quick viewer's sizes read the same stop and width as its CSS'`: `STOP_REM` se rovná `--sheet-stop` a 48 rem se rovná největší šířce v CSS prohlížeče.
- [ ] **Krok 2: Spusť.** Expected: FAIL (obálka kolem 640 px přeceňuje asi 1,4×).
- [ ] **Krok 3: Implementuj.**
  - `sizes` obálky má mediální podmínku pro každé rozložení police.
  - Prohlížeč bere konstanty z modulu.
- [ ] **Krok 4: Spusť.**
  - Run: `album.spec.ts` přes rychlý Playwright a `make test`.
  - Expected: PASS.
- [ ] **Krok 5: Commit.** `perf: covers and the quick viewer ask for the right width at 640 px too`

### Úkol 7: ADR 0028 a dokumentace kroku

**Files:**
- Create: `docs/adr/0028-measuring-performance.md`
- Modify:
  - `DESIGN.md` § Accessibility & Performance (řádek HTML; LCP říká profil; Testování: `make perf` místo Lighthouse CI)
  - `frontend/tools/budget.test.ts` (řádek HTML se rovná `HTML_BUDGET`)
  - `CLAUDE.md`: `make perf`, `tools/lib/budget.ts`, port 4396, `make merge` spouští i `perf`
  - `docs/review/2026-11-09-code-review.md`:
    - odškrtnout Z23, Z40, Z46 s commity;
    - přeškrtnout Z30 a Z52 s důvody z rozhodnutí 6 a 7;
    - nový oddíl 16 „Odloženo z plánu 7B“ a řádek v tabulce Podle kroků.
  - `PRODUCT.md` § Pořadí prací bod 7 (7B hotovo)
  - tento plán (`**Stav:**`)

Oddíl 16 obsahuje:
- výjimku fontů a co ji zruší;
- výjimku obrázků a otázku pro majitele;
- Z3 čekající na P41;
- co najde závěrečná revize.

- [ ] **Krok 1: Napiš padající test.** `'the HTML budget is the table in DESIGN.md'`.
- [ ] **Krok 2: Spusť.** Expected: FAIL.
- [ ] **Krok 3: Napiš ADR a dokumentaci.**
  - ADR 0028 má rozhodnutí 1–5 a čísla z tabulky Výchozí stav i po úkolech 3 a 4.
  - Starý ADR se neupravuje.
- [ ] **Krok 4: Spusť.**
  - Run: `make check && make perf`.
  - Expected: PASS.
- [ ] **Krok 5: Commit.** `docs: how performance is measured (ADR 0028), step 7B done`
