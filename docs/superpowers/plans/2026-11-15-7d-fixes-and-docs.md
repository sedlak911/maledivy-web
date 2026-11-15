# Krok 7, část D: opravy a dokumentace (7D)

**Stav:** hotovo (main e8eb955)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Zbylé položky kroku 7 z code review jsou opravené, nebo mají zapsaný důvod, proč čekají.

**Architecture:**
- Každá položka se opraví u svého zdroje a dostane test, který bez opravy padá.
- Dokumentace, která se rozešla s kódem, se srovná podle kódu.
- Doplnění ke starým ADR jde do nového ADR 0029, staré se neupravují.

**Tech Stack:** TypeScript, Vitest, Playwright (rychlý běh na 4398, `make perf` na 4396), Astro 7, postcss přes `tools/lib/css-walk.ts`.

**Spec:**
- `docs/review/2026-11-09-code-review.md`, plné znění položek:
  - S10, K1 (zbytek);
  - Z24, Z26–Z29, Z31, Z35, Z38, Z39, Z41, Z50, Z51, Z55–Z58, Z64;
  - Z68–Z74, Z76–Z79, Z84, Z85, Z87–Z94;
  - oddíl Návrh ladicího režimu.
- `PRODUCT.md` § Pořadí prací bod 7, `CLAUDE.md` § Pravidla.

**Mimo tento plán:**
- **7C (přístupnost, čeká na souhlas se stažením axe):** K8, Z4, Z45, Z53, Z83.
- **Čeká na majitele:**
  - Z44, kino na skutečném iPhonu;
  - Z80 (fonty), Z81 (obrázky), Z86 (prvek LCP);
  - Z3 a Z82 přes P41.
- **Krok 8:** G3, C1, C5–C7.
- **Před 1.0 (VPS):**
  - vyzkoušet obnovu ze zálohy (zbytek S10);
  - hlášení chyb na server přes `/_chyba` (zbytek K1, potřebuje nginx na VPS).

## Rozhodnutí, která plán dělá

1. **Umami zmizí z konfigurace** (compose, `.env.dist`, `docs/ops/security.md`). ADR 0011 ho opustil, takže nový ADR netřeba.
2. **Ladicí režim (K1).**
   - **Kde běží:** na stránkách, které už mají modul, tedy na hlavní stránce a v kině. Ostatní stránky nesmí mít skript (ADR 0009) a hlava má volných 31 B, takže nakladač tam nejde.
   - **Jak se načte:** `?debug` načte modul dynamickým `import()`, běžná návštěva nezaplatí nic.
   - **Co ukáže:** panel se stavem stránky a tlačítko Kopírovat.
   - **Přepínače:** čte je přes `sceneFromQuery` a `applyScene` (K10).
   - **`cas=HH:MM` není:** potřebuje sdílené hodiny z K4, ty patří ke kroku 8.
3. **Popis hlavní stránky (Z55, Z56)** se skládá z dat tábora: délka, věk, místo.
   - Vypadne z něj „Neziskový“ i „nedaleko Tišnova“, protože hlavní stránka ani jedno neukazuje (pravidlo 6B).
   - Tišnov zůstává na `/pro-rodice/`, kde ho ukazují otázky. Její popis ho smí nést, když tam ještě není.
4. **Adresa spolku (Z57).**
   - `poradatel.adresa` je v datech objekt: `{ ulice: "Nové sady 988/2", cast: "Staré Brno", psc: "602 00", obec: "Brno" }`.
   - Patička ji vypíše stejně jako dnes: „Nové sady 988/2, Staré Brno, 602 00 Brno“.
   - Datový blok z ní udělá `PostalAddress` (streetAddress, addressLocality, postalCode, addressCountry `CZ`).
5. **Z58 se odkládá.** Zrušený nebo přeložený tábor dnes obsah neumí ukázat ani na stránce. Stav jen v datovém bloku by popíral pravidlo 6B. Vrátí se, až to obsah bude potřebovat.
6. **Z28 se nemění.** Náklon nástěnky se střídá podle plného výpisu, protože ten lidé vidí nejčastěji. Cenu, že ve filtru můžou sousedé mířit stejně, zapíše ADR 0029.
7. **Z35:** páska na stránce alba je právě jedna. ADR 0022 říká „nejvýš jeden“, s tím to souhlasí. Srovná se kód a název testu.
8. **Z51:** generátor značky zapíše oříznutou kopii SVG pro stažení.
   - Okraj spočítá z `inkBox`, stejně jako u PNG.
   - Kit ke stažení nabídne ji.
   - `logo-flat.svg` zůstává beze změny, je maskou loga v hero.
9. **ADR 0029** zapíše:
   - doplnění ADR 0020, jak se pozná „přišel zevnitř“ (Z24);
   - cenu rozhodnutí 3 z ADR 0021 (Z28).

   Co dělat, když `make merge` spadne jen na LCP (Z91), jde do `CLAUDE.md`: jednou pustit znovu, při druhém pádu hledat příčinu.

## Global Constraints

- **Nic se nestahuje ani neinstaluje.** Konfigurace fontů se nemění.
- **Porty:**
  - 4321 je tabu;
  - rychlý Playwright jen na 4398 (`playwright.fast.config.ts`);
  - `make perf` na 4396.
- **Git:** nikdy `git stash` ani `git clean`.
- **Vzhled produkčních stránek se nemění**, kromě:
  - patičky, kde adresa zůstane stejný text;
  - kitu ke stažení, kde je jiné SVG.

  Ověř to porovnáním textu `dist-prod` před a po.
- **Obsah se nevymýšlí.** Adresa, telefon i fráze jsou jen to, co už je v datech.
- **Rozpočty platí** (`frontend/tools/lib/budget.ts`, `make perf` v `make merge`).
- **Jazyk:**
  - próza v `.md` česky;
  - identifikátory, komentáře a commity anglicky;
  - konvenční commity s `Co-Authored-By` skutečného modelu.

## Review Focus

1. **`?debug` na produkci.**
   - Bez parametru stránka nestáhne ani bajt navíc.
   - S ním panel funguje pod produkční CSP, tedy bez inline stylů a skriptů.
   - Test: Úkol 2.
2. **Hlídač, který nic nehlídá.** Každý zpřísněný hlídač z úkolů 5 a 6 spadne na úmyslně rozbité ukázce.
   - Test: v každé položce.
3. **Adresa v patičce a v datech se rozejde.** Patička i `PostalAddress` se skládají z jednoho objektu.
   - Test: Úkol 3 (text patičky beze změny, blok má všechna pole).
4. **Dva tábory s termínem.** Hlavní stránka nese `Event` toho, který ukazuje (`mainEvent`), a jen ten.
   - Test: Úkol 3 (Z74).
5. **Nová kopie SVG loga** má stejné poměry jako PNG ke stažení a maska hera se nezmění.
   - Test: Úkol 4.

---

### Úkol 1: Provoz a jeho dokumentace (S10, Z6, Z94)

**Files:**
- Modify:
  - `docs/ops/deploy.md`
  - `docs/ops/security.md`
  - `docker-compose.yaml.dist`
  - `.env.dist`
  - `.dockerignore`
  - `ops/nginx/security-headers.conf` (komentář)
  - `ops/nginx/nginx.conf` (`image/x-icon` do `gzip_types`)
  - `frontend/tools/fetch-weather.mjs`
  - `Makefile` (`up` odmítne `change-me`)
- Create: `ops/rclone/rclone.conf.dist` (šablona bez tajemství)
- Test:
  - `frontend/tools/nginx-conf.test.ts`
  - `frontend/tools/fetch-weather.test.ts`
  - nový `frontend/tools/ops-docs.test.ts`

- [ ] **Krok 1: Napiš padající testy.**
  - `ops-docs.test.ts`:
    - `'deploy.md has each section once'`;
    - `'Umami is gone from compose, .env.dist and docs/ops'`;
    - `'the weather file has a volume the host timer writes to'`;
    - `'compose limits the size of Docker logs'`;
    - `'the image never carries a local weather.json'` (`.dockerignore`);
    - `'every rclone setting the backup runbook names has a line in rclone.conf.dist'`.
  - `nginx-conf.test.ts`: `image/x-icon` v seznamu typů.
  - `fetch-weather.test.ts`: `'a request that hangs is given up after its timeout'`.
- [ ] **Krok 2: Spusť.** Expected: FAIL.
- [ ] **Krok 3: Oprav.** Každá odrážka S10 kromě vyzkoušení obnovy.
  - **`make up`** spadne s hláškou, když `.env` obsahuje `change-me`.
  - **`security.md`:**
    - cookie poznámka je `CookieNote.astro` (ADR 0026);
    - CI není, `npm audit` se pouští ručně;
    - odchozí spojení při sestavení jsou npm, Google Fonts a Docker Hub.
  - **Z6:** komentář v `security-headers.conf` řekne, že hash generuje `make head`.
- [ ] **Krok 4: Spusť.**
  - Run: `make test && make check`.
  - Expected: PASS.
- [ ] **Krok 5: Commit.** `fix: the ops docs and templates match the configuration (S10)`

### Úkol 2: Ladicí režim (K1, zbytek)

**Files:**
- Create:
  - `frontend/src/scripts/debug.ts`
  - jeho styl jako soubor CSS importovaný modulem (Vite ho dá jako `<link>`, ne inline)
  - `frontend/tests/shots/debug.spec.ts`
- Modify:
  - `frontend/src/scripts/diag.ts` (export `debugging(): boolean`)
  - `frontend/src/components/Hero.astro` (běh `run`)
  - `frontend/src/scripts/kino.ts`
  - `frontend/src/i18n/cs.json` (popisky panelu)

**Interfaces:**
- Produces: `initDebug(doc: Document = document): void`.
  - Ukáže panel (`<aside aria-label>` z `cs.json`) s:
    - atributy `<html>` (`data-lighting`, `data-phase`, `data-season`, `data-motion`, `data-motion-auto`, `data-frame-ms`);
    - `data-weather-state` hera a stářím počasí;
    - signály prohlížeče (`deviceMemory`, `hardwareConcurrency`, `saveData`);
    - omezeným pohybem, viewportem, DPR, obnovou z bfcache;
    - posledními pěti chybami (`error`, `unhandledrejection`) od načtení modulu.
  - Tlačítka Kopírovat (JSON přes `navigator.clipboard`) a Zavřít.
  - Přepínače z adresy použije přes `applyScene(sceneFromQuery(...))`.
  - Načte se jen `if (debugging()) import('./debug')`.

- [ ] **Krok 1: Napiš padající testy** (`debug.spec.ts`, rychlý Playwright):
  - `'a visit without ?debug fetches no debug script'`: na `/` a v kině se načtou jen dnešní moduly;
  - `'?debug shows the state of the page'`: panel ukazuje `data-weather-state` a `data-frame-ms`;
  - `'Kopírovat puts the state as JSON on the clipboard'` (oprávnění `clipboard-read`/`clipboard-write` v Chromiu);
  - `'?debug&faze=night&pocasi=snih&slaby=1 plays that scene'`;
  - `'?debug=0 ends the debugging for the tab'`;
  - `'the panel works under the production CSP'`: žádná chyba CSP v konzoli.
- [ ] **Krok 2: Spusť.** Expected: FAIL.
- [ ] **Krok 3: Implementuj.**
  - Panel je funkční, ne ozdobný: papír a inkoust z tokenů, bez pohybu.
  - Text panelu je česky z `cs.json`, klíče a hodnoty JSON anglicky, jak je má stránka.
  - JS na hlavní stránce bez `?debug` zůstává stejný; hlídá to `site.spec.ts` a `make perf`.
- [ ] **Krok 4: Spusť.**
  - Run: `debug.spec.ts`, `perf.spec.ts` a `site.spec.ts -g "budget|script"` přes rychlý Playwright, pak `make test`.
  - Expected: PASS.
- [ ] **Krok 5: Commit.** `feat: ?debug shows the page's state and copies it (code review K1)`

### Úkol 3: Data spolku a tábora (Z55, Z56, Z57, Z64, Z74)

**Files:**
- Modify:
  - `frontend/src/content/site.json` (adresa jako objekt)
  - schéma webu v `frontend/src/lib/schemas.ts`
  - patička (komponenta, která adresu vypisuje)
  - `frontend/src/lib/structured-data.ts`
  - `frontend/src/lib/descriptions.ts`
  - `frontend/src/i18n/cs.json` (`pages.landing.popis` jako šablona)
  - `frontend/tools/site-check.ts` (`checkEvents`)
- Test:
  - `frontend/src/lib/structured-data.test.ts`
  - `frontend/src/lib/descriptions.test.ts`
  - `frontend/tools/site-check.test.ts`

**Interfaces:**
- Produces:
  - `landingDescription(event: EventData): string` v `descriptions.ts`;
  - `formatAddress(adresa: SiteAddress): string` (jeden zdroj pro patičku i `PostalAddress`).

- [ ] **Krok 1: Napiš padající testy.**
  - `'the landing description takes the length, age and place from the camp'`: změna dat změní text a text nemá „Neziskový“ ani „Tišnov“.
  - `'Organization.address is a PostalAddress'` s ulicí, obcí, PSČ a zemí `CZ`.
  - `'the footer prints the address as before'` (`formatAddress` dá dnešní řetězec).
  - `'telephone in the data block is +420 736 210 687'`.
  - `checkEvents`:
    - `'with two dated camps the landing carries the Event of the camp it shows, and only it'`;
    - `'a landing with two Events is refused'`.
- [ ] **Krok 2: Spusť.** Expected: FAIL.
- [ ] **Krok 3: Oprav** podle rozhodnutí 3 a 4.
  - Patička ukazuje telefon beze změny.
  - Popis `/pro-rodice/` smí jmenovat Tišnov jen tehdy, když ho stránka ukazuje.
- [ ] **Krok 4: Spusť.**
  - Run: `make test && make check`. Pak porovnej text produkčních stránek před a po.
  - Expected: PASS; změnil se jen popis hlavní stránky (a případně `/pro-rodice/`).
- [ ] **Krok 5: Commit.** `fix: the landing description and the society's data come from the content`

### Úkol 4: Galerie, nástěnka a značka (Z29, Z31, Z35, Z38, Z50, Z51)

**Files:**
- Modify:
  - `frontend/src/lib/album.ts` a `album.test.ts` (Z35)
  - komponenta hromádky fotek v labu (Z29, `DraftNote`)
  - `frontend/src/pages/o-nas/index.astro` (komentář k `--paper-pad: 0`, Z31)
  - `frontend/src/components/BrandKit.astro` a `frontend/src/lib/brand-kit.ts` (Z50, Z51)
  - `frontend/tools/generate-brand.ts` (oříznuté SVG)
  - `docs/obsah-chybi.md` (Z38, jedna věta o `ramecek: 'classic'` u fotky na výšku v rozložení `ctyri`)
- Create:
  - lab stránka O nás s obrazem (fixture, Z31) a její test v `tests/shots/`;
  - `frontend/tools/no-cwd.test.ts`.

- [ ] **Krok 1: Napiš padající testy.**
  - `album.test.ts`: `'a page of the album carries exactly one strip of tape'` (místo „at most two“).
  - Lab: `'a draft pile says it is a draft'`.
  - `'the picture on O nás lies where the page puts it'` na lab fixture.
  - `no-cwd.test.ts`: `'no page reads files through process.cwd()'` (projde `src/`).
  - `generate-brand.test.ts`:
    - `'the SVG to download is cropped to the ink like the PNG'`: poměr stran do 1 %;
    - `'logo-flat.svg, the hero's mask, is unchanged'`.
- [ ] **Krok 2: Spusť.** Expected: FAIL.
- [ ] **Krok 3: Oprav.**
  - `BrandKit.astro` čte data přes importy Vite (`?raw`, JSON zapsaný generátorem), ne přes `process.cwd()`. Sestavení spuštěné odjinud než z `frontend/` musí projít.
  - `make brand` zapíše novou kopii; kit nabídne ji pod stejným jménem ke stažení.
- [ ] **Krok 4: Spusť.**
  - Run: `make test`, `make check` a rychlý Playwright pro dotčené testy.
  - Expected: PASS.
- [ ] **Krok 5: Commit.** `fix: album tape, draft pile, about picture and the brand kit (Z29–Z51)`

### Úkol 5: Hlídače CSS (Z70, Z71, Z72, Z73, Z78)

**Files:**
- Modify:
  - `frontend/tools/motion-audit.test.ts` (Z70)
  - `frontend/tools/marker-css.test.ts` (Z71, Z72)
  - `frontend/tools/dead-tokens.test.ts` (Z73)
  - `frontend/tools/layers.test.ts` (Z78)
  - případně `frontend/tools/lib/css-walk.ts`

Každý hlídač dostane rozbitou ukázku, na které spadne.
- **Z70:** `transition` s `var(--x)` se rozbalí podle tokenů z `tokens*.css`. Neznámé `var()` je nález.
- **Z71:** kontrolují se všechny definice tokenu značky, ne jen první.
- **Z72:** `transparent` se chytí v každé vlastnosti, která nese barvu textu nadpisu s fixou.
- **Z73:**
  - složené jméno `var(--paper-${…})` drží při životě jen barvy, které typ papíru v komponentách skutečně dovolí;
  - komentáře `//` a `/* */` ve frontmatter se jako čtení nepočítají.
- **Z78:** hledání `!important` přeskočí komentáře ve frontmatter.

- [ ] **Krok 1: Napiš padající testy** (ukázky pro každou položku).
- [ ] **Krok 2: Spusť.** Expected: FAIL na ukázkách.
- [ ] **Krok 3: Oprav hlídače.** Skutečný kód webu musí projít. Když neprojde, je to nález a oprav ho u zdroje.
- [ ] **Krok 4: Spusť.**
  - Run: `make test`.
  - Expected: PASS.
- [ ] **Krok 5: Commit.** `test: the CSS guards read variables, every definition and no comments`

### Úkol 6: Hlídače generátorů a skriptů (Z68, Z76, Z77, Z79, Z84, Z87–Z90, Z92, Z93)

**Files:**
- Modify:
  - `frontend/tools/i18n.test.ts` (Z68)
  - `frontend/tools/site-check.ts` a test (Z76)
  - `frontend/tools/client-json.test.ts` (Z77)
  - `frontend/tools/integrations-order.test.ts` (Z79)
  - `frontend/tools/lib/svg-path.ts` a test (Z84, Z89)
  - `frontend/src/components/materials/svg-uri.ts` a `shapes.test.ts` (Z90)
  - `frontend/tools/budget.test.ts` (Z87)
  - `frontend/tools/generate-edges.ts` (Z88, Z93)
  - `frontend/tools/generated-files.test.ts` (Z88)
  - `frontend/tools/svg-path.test.ts` (Z92)

Co se mění:
- **Z68:** řetězec v `.astro` nebo ve skriptu se třemi a více slovy, z nichž aspoň dvě jsou česká slova ze seznamu v testu (`je`, `se`, `na`, `pro`, `jsou`, `nebo`, `kde`, `jak`, `ale`, `už`, `když`…), je česká věta mimo `cs.json`. Ukázky musí projít oběma směry: česká věta bez diakritiky spadne, anglický komentář projde.
- **Z76:** kontrola zbytků (`undefined`, `NaN`, `{`, dvojitá mezera) běží i na titulku stránky 404 a stránek s `noindex`.
- **Z77:** chytí i `import * as cs` a vložené `<script>` v `.astro`. Test má rozbitou ukázku.
- **Z79:** cesta z `import.meta.dirname`; test projde i spuštěný z kořene repa.
- **Z84:**
  - `compactSvg` zpracuje i `d='…'`;
  - hvězdná dlaždice hera je úsporná;
  - HTML hlavní stránky se zmenší (zapiš o kolik).
- **Z87:** čísla výjimek v `DESIGN.md` se rovnají stropům v `OVER_BUDGET` (219 kB = 219 000 B).
- **Z88, Z93:**
  - generátor okrajů má jednu funkci, která vrátí všechny výstupy jako mapu cesta → obsah, a jeden způsob, jak je zapsat;
  - `generated-files.test.ts` porovná každé vygenerované SVG s commitnutým souborem.
- **Z89:** parametr `decimals` zmizí (vždy desetina) a lichý počet souřadnic vyhodí chybu s úryvkem cesty.
- **Z90:** `svgDataUri` vyhodí chybu, když vstup obsahuje `'` (záměna `"` → `'` by ho rozbila).
- **Z92:** rasterový test při 2560 px pokryje i pruhy okrajů z `public/edges/`.

- [ ] **Krok 1: Napiš padající testy** s rozbitými ukázkami pro každou položku.
- [ ] **Krok 2: Spusť.** Expected: FAIL.
- [ ] **Krok 3: Oprav.** `make edges` musí dát stejné soubory, kromě hvězdné dlaždice (Z84).
- [ ] **Krok 4: Spusť.**
  - Run: `make test && make check && make perf`.
  - Expected: PASS; když `make perf` navrhne zpřísnit strop, zpřísni ho.
- [ ] **Krok 5: Commit.** `test: guards for generators, scripts and budget docs (Z68–Z93)`

### Úkol 7: Testy v prohlížeči a měření (Z41, Z85)

**Files:**
- Modify:
  - `frontend/tests/shots/album.spec.ts` (Z41)
  - `frontend/tests/perf/budget.spec.ts` a `frontend/tests/perf/measure.ts` (Z85)

Co se mění:
- **Z41:** test kotvy rychlého prohlížeče změří spodní hranu lišty včetně trhlé hrany a projde i se zavřeným oznámením. `sizes` počítá s `vh`, CSS se `svh`; to jen přeceňuje a zapíše se jako komentář u testu.
- **Z85:** `make perf` změří hlavní stránku i v dešti a ve sněhu.
  - Podstrčí `weather.json` z ukázek (`weather-samples.ts`) se stářím podle pevného času.
  - Rozpočty jsou stejné.
  - Zpráva má řádky `/ v dešti` a `/ ve sněhu`.

- [ ] **Krok 1: Napiš padající testy.**
  - `album.spec.ts`: `'a jump to a photo stops under the torn edge of the bar, with the notice open and closed'`.
  - `budget.spec.ts`: `'the landing in rain and in snow keeps the same budgets'`. Že scéna opravdu hraje, ověř přes `data-weather-state="ok"` a `data-weather`.
- [ ] **Krok 2: Spusť.** Expected: FAIL (scéna se nepřehraje, hrana není změřená).
- [ ] **Krok 3: Implementuj.**
- [ ] **Krok 4: Spusť.**
  - Run: rychlý Playwright pro `album.spec.ts`, pak `make perf`.
  - Expected: PASS. Zprávu s novými řádky dej do reportu.
- [ ] **Krok 5: Commit.** `test: the anchor under the torn bar, the landing measured in rain and snow`

### Úkol 8: Komentáře, ADR 0029 a dokumentace kroku (Z24, Z26, Z27, Z28, Z39, Z69, Z91)

**Files:**
- Create: `docs/adr/0029-what-older-decisions-left-unsaid.md`
- Modify:
  - `frontend/src/scripts/motion-toggle.ts`, `weather.ts`, `head.source.ts`: komentáře Z26 a Z27. `head.inline.js` zůstane bajt po bajtu stejný, jinak `make head` a ruling.
  - `PRODUCT.md` (odrážka 3C o úvodu podle lišty jako přehrávače, Z27)
  - `DESIGN.md` § Navigace (`data-bar-shown="fade"` podle skutečnosti, Z27)
  - `frontend/tests/shots/album.spec.ts:11` (Z39)
  - `frontend/tools/public-budget.test.ts` (Z69)
  - `CLAUDE.md` (Z91; `?debug` a jeho přepínače)
  - `docs/review/2026-11-09-code-review.md`:
    - odškrtnout hotové s commity;
    - přeškrtnout Z28 a Z58 s důvody z rozhodnutí 5 a 6;
    - oddíl 17 „Odloženo z plánu 7D“ a řádek v tabulce.
  - `PRODUCT.md` § Pořadí prací bod 7: 7D hotovo, krok 7 čeká jen na 7C a rozhodnutí majitele.
  - tento plán (`**Stav:**`)

- [ ] **Krok 1:** Komentáře a dokumentace. Že se `head.inline.js` nezměnil, ověř přes `make head` a `git status`.
- [ ] **Krok 2:** ADR 0029 podle rozhodnutí 6 a 9.
- [ ] **Krok 3: Spusť.**
  - Run: `make check`.
  - Expected: PASS, včetně `docs-paths.test.ts`.
- [ ] **Krok 4: Commit.** `docs: comments match the code, ADR 0029, step 7D done`
