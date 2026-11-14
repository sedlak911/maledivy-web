# Plán 3C: nastavení, úvodní obrazovka a detaily hero

**Stav:** hotovo (main dbc311c)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Vedle Přihlášení je ozubené kolečko s nastavením vzhledu a animací, zapamatovaným před vykreslením. Úvodní obrazovka hlavní stránky po 4 s sama ukáže lištu. Hero je odolnější (K2, K3, K6, K7, K9) a nesahá do `Paper` (A5). Hlavový skript má čitelný zdroj (G5). Na telefonu je stan s ohněm, pokud se vejde do rozpočtu vrstev (P41).

**Architecture:** Hlavový skript se generuje z čitelného zdroje `src/scripts/head.source.ts` (esbuild, deterministicky) do dnešního `head.inline.js` a hash do `ops/nginx/security-headers.conf` zapisuje generátor. Hlavový skript drží všechno, co musí platit před vykreslením nebo na stránkách bez JS: režim vzhledu, dočasnou volbu slunce, pauzu animací, zavřená oznámení, příchod zevnitř webu a obsluhu formuláře nastavení. Pravidlo, kdy je den a kdy noc, má jedno místo v `src/scripts/lighting.ts`, se kterým hlavový skript musí souhlasit (test). Moduly hero se spouštějí výslovně a jeden pád nezastaví ostatní.

**Tech Stack:** Astro 7 (statika), CSS `@layer`, nativní `popover`, esbuild (už v `node_modules` přes Vite), GSAP, Vitest, Playwright.

**Spec:** `PRODUCT.md` § Pořadí prací krok 3C; připomínky P9, P10, P13, P19, P20, P30 a P41 v `docs/review/2026-11-09-uzivatelske-review.md`; code review A5, G5, K2, K3, K6, K7 a K9 v `docs/review/2026-11-09-code-review.md`; ADR 0005, 0006, 0008, 0009 a 0011. Rozhodnutí majitele jsou v části Rozhodnutí.

## Global Constraints

- Próza v `.md` česky; identifikátory, komentáře a commit messages anglicky. Commity konvenční, s `Co-Authored-By` skutečného modelu. `make lint`, `make test`, Playwright z `frontend/`.
- Barvy jen přes `var(--…)`, `border-radius` jen přes `var(--rounded-*)`, nové barvy s nočními hodnotami. Text jen na `Paper`, nejvýš tři materiály na obrazovku. Hardware nejvýš 2 druhy a 6 kusů na obrazovku, ≥ 12 px od ovládacích prvků, nikdy `sun`.
- `transition` jen na `translate`, `rotate`, `scale`, `opacity` (a diskrétní `display`, `overlay`); přechodný pohyb nejvýš 2° a 3 px (výjimka obálka, ADR 0018). Hover jen pod `@media (hover: hover) and (pointer: fine)`. Nikdy animace `filter`, `mask*`, `clip-path`, `box-shadow`.
- JS: na stránkách mimo hlavní stránku žádný externí skript (`DESIGN.md` § Rozpočet: 0 kB); vše, co nastavení potřebuje mimo hlavní stránku, je v hlavovém skriptu. Žádný nový `<script>` mimo `Hero.astro`. Produkční CSP bez `unsafe-inline`.
- Rozpočty: CSS hlavní stránky ≤ 28 000 B gzip (od úkolu 3, ADR 0019); JS hlavní stránky ≤ 60 000 B gzip; hlavový skript ≤ 2 048 B (od úkolu 1, ADR 0020); na telefonu ≤ 25 pohyblivých vrstev v každé roční době a každém počasí (ADR 0006); nejvýš tři záblesky za vteřinu (WCAG 2.3.1).
- Bez cookies (ADR 0011). Úložiště se čte a píše jen v `try/catch`; bez úložiště stránka funguje a volba platí do konce stránky.
- Nic se nevymýšlí; texty ovládání jsou v `src/i18n/cs.json`. Mezera před zlomem řádku ve zdrojovém `.astro` je `{' '}`.
- Do `../maledivy/2027/` se nesahá. Téma ročníku se nikde neobjeví (loď v hero zůstává, ADR 0015).
- Další volná čísla ADR: 0019 (rozpočet CSS), 0020 (nastavení a hlavový skript).
- Po každém sestavení zkontroluj dev server na 4321 (`curl` na `/`), při 500 ho restartuj.

## Rozhodnutí

Majitel 2026-11-12 (všechna doporučení přijata):

1. **Nastavení (P10):** místo sluníčka vedle Přihlášení ozubené kolečko, vyjede papírový lístek se dvěma volbami: **Vzhled** (podle slunce, den, noc) a **Animace** (zapnuté, vypnuté; „Zastavit animace“ z hero se přesune sem). Volba se pamatuje i pro další návštěvu a použije se před vykreslením, bez probliknutí. Slunce ve scéně jde dál proklikat (ADR 0008). Cookies a zvuk přibudou, až budou existovat; prázdné položky se nedělají.
2. **Úvodní obrazovka (P30):** při prvním otevření a po reloadu jen scéna s logem, lišta s oznámením vyjede s prvním scrollem (dnes hotovo). Nově se po **4 s** samy prolnou; dřív je vyvolá scroll, dotyk, kliknutí nebo jakákoli klávesa včetně Tab; pohyb myši ne. S omezeným pohybem nebo bez JS je lišta vidět hned.
3. **Stan s ohněm na telefonu (P41):** přidat, pokud se vejde do 25 pohyblivých vrstev i v bouřce; nejdřív změřit. Když se nevejde, majitel dostane čísla a možnosti; nic jiného se ze scény potichu neubírá.
4. **Kratší hero:** choreografie o 13 % kratší na 1440 (z 3B) zůstává; výška, do které list vyjede nad pláž (druhá půlka P21), zůstává.
5. **Rozpočet CSS:** z 25 000 B na 28 000 B gzip novým ADR 0019. Rychlost na mobilu ověří krok 7.
6. **Úklid:** P13 zavřít jako „ne“; P19 zavřít (počasí zůstává v hero); P20 ověřit a odškrtnout; P9 dál čeká na časovač na VPS; zvuky prostředí nejsou ve 3C.

Rozhodnutí tohoto plánu, ke schválení spolu s ním:

- **Vzhled je základ, slunce dočasná volba nad ním.** Režim `den` nebo `noc` platí, dokud ho návštěvník nezmění. Klik na slunce překlopí den a noc dočasně jako dnes (do příští změny základu, nejdéle 16,7 h; v pevném režimu tedy 16,7 h). Volba v nastavení dočasnou volbu slunce smaže. Mění pravidlo ADR 0008 o tom, jak dlouho volba platí; zapíše ADR 0020.
- **Animace vypnuté = dnešní pauza** (`html[data-motion="paused"]`): zastaví smyčky hero. Pohyb se scrollem a krátké odpovědi na akci návštěvníka zůstávají; úplné ztišení dává systémové „omezit pohyb“. Hlavový skript pauzu nastaví před vykreslením, takže smyčky vůbec nezačnou.
- **Nastavení obsluhuje hlavový skript,** ne nový modul: je v liště na každé stránce a ostatní stránky nemají žádný externí JS. Limit hlavového skriptu proto roste na 2 048 B (ADR 0020). Hlavový skript dostane čitelný zdroj a generátor (G5).
- **Příchod zevnitř webu:** když návštěvník přijde na hlavní stránku odkazem z jiné stránky webu (nebo Zpět bez bfcache), lišta je tam od začátku; úvod hraje jen při prvním otevření a reloadu (P30 „ne po prokliku“). Pozná to hlavový skript (typ navigace a původ `referrer`).
- **Zavřená oznámení jsou seznam,** ne jedno id (G5): `notice-closed` drží id oddělená mezerou, CSS porovnává `[data-notice-closed~="id"]`. Staré uložené jedno id zůstane zavřené.

## Review Focus

1. **Prohlížeč, který nic neukládá** (soukromé okno, zablokované úložiště): nastavení i slunce fungují do konce stránky a hlavový skript nespadne. Test v úkolu 3: `the settings work where the browser keeps nothing`.
2. **Staré nebo poškozené uložené hodnoty** (`lighting` ve starém formátu, `lighting-mode` = `x`, `notice-closed` s jedním id z dneška): vzhled spadne na „podle slunce“, dřív zavřené oznámení zůstane zavřené. Test v úkolu 2: `old and broken stored values fall back safely`.
3. **Dvě kopie nastavení** (lišta na širokém okně, menu na telefonu) a změna šířky okna mezi nimi: obě ukazují stejný stav a skupiny přepínačů se nespojí. Test v úkolu 3: `the bar and the phone menu show the same settings`.
4. **Klávesnice a čtečka:** kolečko je tlačítko s názvem „Nastavení“, Escape zavře a vrátí fokus, přepínače jdou šipkami, úvod nikdy neschová lištu před Tab. Testy v úkolech 3 a 4.
5. **Zpět a dlouho otevřená karta:** po návratu z jiné stránky (bfcache) i po západu slunce v otevřené kartě odpovídá vzhled, fáze a lišta tomu, co návštěvník čeká. Testy v úkolech 4 a 5.

---

### Úkol 1: Čitelný zdroj hlavového skriptu (G5, ADR 0020)

**Files:**
- Create: `frontend/src/scripts/head.source.ts`, `frontend/tools/generate-head.ts`, `frontend/tools/generate-head.test.ts`, `docs/adr/0020-settings-live-in-the-head.md`
- Modify: `frontend/src/scripts/head.inline.js` (generovaný), `ops/nginx/security-headers.conf` (hash), `frontend/tools/csp.test.ts` (limit 2 048), `frontend/tests/shots/site.spec.ts` (`the one inline script`, limit 2 048), `frontend/package.json` (`"head": "tsx tools/generate-head.ts"`), `Makefile` (`head` v `assets`), `CLAUDE.md` (řádek o `make head`)

**Interfaces:**
- Produces: `make head` / `npm run head` přegeneruje `head.inline.js` a hash v `security-headers.conf` ze `head.source.ts`; `generateHead(source: string): Promise<{ code: string; hash: string }>` v `tools/generate-head.ts` (esbuild `transform`, `loader: 'ts'`, `minify: true`, `format: 'iife'`, `target: 'es2020'`; `hash` = base64 SHA-256 kódu). `head.source.ts` lintují eslint a prettier jako ostatní zdroje; `head.inline.js` zůstává vyjmutý.

- [ ] **Step 1: Failing tests** v `tools/generate-head.test.ts`:
  - `the inline script is the build of its source`: `generateHead(read(head.source.ts)).code` je bajt po bajtu `head.inline.js`.
  - `the policy carries the hash of the build`: `security-headers.conf` obsahuje `'sha256-<hash>'` z `generateHead` a žádný jiný hash skriptu.
  - `the build is deterministic`: dvě volání dají stejný kód.
- [ ] **Step 2: Run** `npx vitest run tools/generate-head.test.ts`. Expected: FAIL (zdroj ani generátor neexistují).
- [ ] **Step 3: Implement.** `head.source.ts` přepíše dnešní chování `head.inline.js` čitelně (stejné klíče, atributy a větve, komentáře anglicky); nic nového. Esbuild se importuje z `esbuild` (je v `node_modules` přes Vite, do `package.json` se nepřidává, nic se nestahuje; když import selže, stop a NEEDS_CONTEXT). ADR 0020 (Kontext / Rozhodnutí / Důsledky): čitelný zdroj a generovaný hash (G5), limit 2 048 B místo 1 000 B (ADR 0008), proč nastavení žije v hlavě (žádný JS mimo hlavní stránku, bez probliknutí), vzhled jako základ a slunce jako dočasná volba (mění ADR 0008), seznam zavřených oznámení (ADR 0011 banner). V Důsledcích: esbuild přichází s Vite, takže povýšení Astra může změnit výstup; test z kroku 1 to pozná a stačí `make head`.
- [ ] **Step 4: Run** `npx vitest run tools/`, `npx playwright test tests/shots/lighting.spec.ts tests/shots/site.spec.ts -g "notice|inline script|CSP|clock|switch"`. Expected: PASS; `tools/head-script.test.ts` beze změny zelený.
- [ ] **Step 5: Commit** `refactor: the head script is built from a readable source (G5, ADR 0020)`.

### Úkol 2: Jedno pravidlo pro den a noc, režim vzhledu a seznam oznámení (K2)

**Files:**
- Create: `frontend/src/scripts/lighting.ts`, `frontend/src/scripts/lighting.test.ts`
- Modify: `frontend/src/scripts/head.source.ts` (+ `make head`), `frontend/src/scripts/weather.ts`, `frontend/src/scripts/scene-dom.ts`, `frontend/src/components/NoticeBar.astro`, `frontend/tools/head-script.test.ts`, `frontend/tests/shots/lighting.spec.ts`, `frontend/tests/shots/weather.spec.ts`

**Interfaces:**
- Consumes: generátor z úkolu 1.
- Produces:
  - Úložiště: `lighting-mode` = `'den' | 'noc'` (chybí = podle slunce); `lighting` = dočasná volba slunce ve dnešním formátu `<chosen><base><time>`, kde `<base>` je teď písmeno základu (režim nebo hodiny); `motion-paused` = `'1' | '0'` (dnešní); `notice-closed` = id oddělená mezerou.
  - Atributy `<html>`: `data-lighting`, `data-phase`, `data-season` (dnes), nově `data-lighting-mode` = `auto | den | noc`, `data-motion="paused"` nastavený už hlavovým skriptem z `motion-paused` = `'1'`, `data-notice-closed` jako seznam.
  - `lighting.ts`: `export type LightingMode = 'auto' | 'den' | 'noc'`; `export function resolveLighting(input: { mode: LightingMode; clockNight: boolean; override: string | null; now: number }): 'day' | 'night'`; `export function readMode(storage: Pick<Storage, 'getItem'> | null): LightingMode`; `export function setLighting(root: HTMLElement, value: 'day' | 'night', soft: boolean): void` (jediný zapisovatel `data-lighting` mimo hlavový skript; `soft` jde přes `document.startViewTransition`, je-li).
  - CSS oznámení: `html[data-notice-closed~="<id>"] .notice-bar[data-notice="<id>"]`.

- [ ] **Step 1: Failing tests:**
  - Vitest `lighting.test.ts`: `resolveLighting` pro matici režim × hodiny × dočasná volba (čerstvá, stejný základ / jiný základ / starší než 6e7 ms / poškozená): pevný režim drží svůj vzhled proti hodinám, čerstvá volba slunce ho překlopí, volba starší než 16,7 h nebo s jiným základem neplatí; `readMode` vrací `auto` pro chybějící, neznámou hodnotu i výjimku úložiště.
  - Vitest `tools/head-script.test.ts`: `the head and lighting.ts agree` (stejná matice přes harness `new Function`, porovnat `data-lighting` s `resolveLighting`); `old and broken stored values fall back safely` (`lighting-mode` = `x` → auto; starý `notice-closed` = `"oznameni-2027"` → `data-notice-closed~="oznameni-2027"`; `lighting` = `"zz"` → smazáno); `a stored pause is on before the first paint` (`motion-paused` = `'1'` → `data-motion="paused"`).
  - Playwright `weather.spec.ts`: `a fixed look wins over the sun times` (režim `noc`, poledne, počasí dorazí → `data-lighting` zůstane `night`); `the weather changes the look softly` (čas, kdy tabulka hlavy a skutečný západ nesouhlasí, jako v K2: po příchodu počasí se `data-lighting` změní uvnitř `startViewTransition`, ověřeno spyem na `document.startViewTransition` přidaným `addInitScript`).
  - Playwright `site.spec.ts` (`the notice bar`): `two closed notices both stay closed`.
- [ ] **Step 2: Run** `npx vitest run src/scripts/lighting.test.ts tools/head-script.test.ts` a uvedené Playwright testy. Expected: FAIL.
- [ ] **Step 3: Implement.** Hlavový skript: základ = režim, jinak hodiny; dočasná volba porovnává písmeno základu; klik na slunce ukládá s písmenem základu; pauza z `motion-paused`; `notice-closed` přidává id do seznamu. `weather.ts` a `scene-dom.ts` zapisují vzhled jen přes `setLighting` a `resolveLighting` (žádné `localStorage.getItem('lighting')` jako holý řetězec, K4). `make head`.
- [ ] **Step 4: Run** testy z kroku 2, celé `lighting.spec.ts`, `weather.spec.ts`, `site.spec.ts -g "notice"`, `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: one rule for day and night, a look that is remembered, a list of closed notices (K2)`.

### Úkol 3: Nastavení za ozubeným kolečkem (P10, ADR 0019)

**Files:**
- Create: `frontend/src/components/SiteSettings.astro`, `docs/adr/0019-the-landing-may-carry-28-kb-of-css.md`
- Modify: `frontend/src/components/SiteNav.astro`, `frontend/src/components/PaperMenu.astro` (slot), `frontend/src/components/Hero.astro` (odstranit `.hero__motion`), `frontend/src/scripts/motion-toggle.ts`, `frontend/src/scripts/head.source.ts` (+ `make head`), `frontend/src/i18n/cs.json`, `DESIGN.md` (§ Rozpočet CSS 28 kB; § Components: Nastavení), `frontend/tests/shots/site.spec.ts` (limit 28 000), `lighting.spec.ts`, `hero.spec.ts`, `perf.spec.ts`, `motion.spec.ts`
- Delete: `frontend/src/components/LightingToggle.astro`

**Interfaces:**
- Consumes: úložiště, atributy a `resolveLighting` z úkolu 2.
- Produces:
  - `SiteSettings.astro` props `variant: 'bar' | 'menu'`. `bar`: `PaperButton` s ikonou kolečka, `aria-label` „Nastavení“, `popovertarget="site-settings"`, a `popover` `id="site-settings"` ukotvený pod kolečkem podle vzoru `InfoMenu` (anchor positioning, `display`/`overlay` allow-discrete, stejná náhrada bez podpory). `menu`: totéž obsahem přímo v `PaperMenu`.
  - Obsah: každá kopie je vlastní `<form data-settings>` (skupiny přepínačů se tak nespojí) se dvěma `fieldset`: legenda „Vzhled“, přepínače `name="vzhled"` s hodnotami `auto`, `den`, `noc` a popisky „Podle slunce“, „Den“, „Noc“; legenda „Animace“, přepínače `name="animace"` s hodnotami `on`, `off` a popisky „Zapnuté“, „Vypnuté“. Texty v `cs.json`.
  - Hlavový skript: `change` na `form[data-settings]` uloží volbu, smaže dočasnou volbu slunce, nastaví atributy (vzhled měkce přes view transition), srovná druhou kopii a vyšle `document` událost `settings:motion` s `detail: { paused: boolean }`; `beforetoggle` (capture) na popoveru s `form[data-settings]` zaškrtne přepínače podle stavu.
  - `motion-toggle.ts`: bez vlastního tlačítka; poslouchá `settings:motion`, ruší `data-motion-auto`; automatickou pauzu slabého prohlížeče dál rozhoduje sám.

- [ ] **Step 1: Failing tests** (Playwright; `lighting.spec.ts` describe `the settings`, `hero.spec.ts`, `perf.spec.ts`):
  - `every page has the gear next to Přihlášení and no sun button in the bar` (1440 na `/`, `/o-nas/`, `/kontakty/`; `[data-lighting-toggle]` jen ve scéně).
  - `a phone has the settings in the menu` (390).
  - `the gear opens the settings and Escape closes them, focus back on the gear`; `the radios move with the arrow keys`.
  - `choosing Noc darkens every page and survives a reload` a `choosing Den holds the day at midnight`.
  - `Podle slunce brings the clock back and forgets the sun's choice`.
  - `the sun in the scene still switches, for now` (klik na slunce v režimu `den` dá noc; nastavení dál ukazuje „Den“).
  - `Vypnuté stops the loops before they start, on the next page too` (smyčky hero nemají běžící animace po načtení s `motion-paused` = `'1'`); `Zapnuté starts them again`.
  - `the hero has no pause tag any more` (`.hero__motion` neexistuje).
  - `the bar and the phone menu show the same settings` (změna v menu na 390, zvětšení na 1440, otevřít kolečko: stejné zaškrtnutí).
  - `the settings work where the browser keeps nothing` (úložiště hází výjimky přes `addInitScript`).
  - `no script, no gear` (bez JS je kolečko skryté jako dnes přepínač).
  - Přepsat: `the switch everywhere else` na kolečko; `perf.spec.ts` testy, které klikají na pauzu v hero, na nastavení; `the landing page keeps its budget` na 28 000.
- [ ] **Step 2: Run** `npx playwright test tests/shots/lighting.spec.ts tests/shots/hero.spec.ts tests/shots/perf.spec.ts -g "settings|gear|pause|Vypnuté|Zapnuté|Noc|Den|slunce|keeps nothing"`. Expected: FAIL.
- [ ] **Step 3: Implement** podle Interfaces. ADR 0019: rozpočet CSS hlavní stránky 28 000 B gzip (proč: nastavení v liště na každé stránce, obálka na hlavní stránce; ověření rychlosti v kroku 7). `make head`; hlavový skript ≤ 2 048 B.
- [ ] **Step 4: Run** celé `lighting.spec.ts`, `hero.spec.ts`, `perf.spec.ts`, `motion.spec.ts`, `site.spec.ts`, `hardware.spec.ts`, `make lint`, `npx vitest run`. Expected: PASS; CSS hlavní stránky ≤ 28 000 B (zapiš číslo). Prohlédni kolečko a otevřené nastavení na 390, 1024 a 1440 ve dne i v noci.
- [ ] **Step 5: Commit** `feat: the settings live behind a gear next to Přihlášení (P10, ADR 0019)`.

### Úkol 4: Úvodní obrazovka (P30)

**Files:**
- Modify: `frontend/src/scripts/bar-arrived.ts`, `frontend/src/scripts/head.source.ts` (+ `make head`), `frontend/src/components/SiteNav.astro`, `frontend/src/components/Hero.astro` (CSS oznámení), `DESIGN.md` (§ Motion: úvod), `frontend/tests/shots/hero.spec.ts`

**Interfaces:**
- Consumes: hlavový skript z úkolů 1–3.
- Produces: hlavový skript nastaví `html[data-arrived-inside]`, když je typ navigace `navigate` nebo `back_forward` a `document.referrer` má stejný původ jako stránka; `bar-arrived.ts` exportuje `startIntro(doc: Document, delayMs = 4000): void`, která po `delayMs` nebo při `pointerdown`, `touchstart` či `keydown` nastaví `html[data-bar-arrived]` a `html[data-bar-came]` (lišta a oznámení přijedou stejnou cestou jako při scrollu, s prolnutím `opacity`, za jeden token `--dur-*` kolem 0,5 s). Pohyb myši úvod neukončí.

- [ ] **Step 1: Failing tests** v `hero.spec.ts` (describe `the menu waits for the scroll on the landing page`, `page.clock`):
  - `after 4 seconds the menu and the notice come by themselves` (3,9 s: lišta mimo okno; 4,1 s a doběh: lišta i oznámení v okně).
  - `a tap, a click or a key brings them at once` (tři případy).
  - `moving the mouse does not` (pohyb myši ve 2 s, ve 3,9 s lišta mimo okno).
  - `coming from another page of the site, the menu is there from the start` (z `/o-nas/` klik na logo).
  - `a reload plays the intro again`.
  - `without a script the menu is there from the start` (dnes ho skrývá CSS i bez JS).
  - Zůstávají: `a key into the menu brings it in`, `without motion the menu is simply there`, `other pages have the menu from the start`.
- [ ] **Step 2: Run** `npx playwright test tests/shots/hero.spec.ts -g "menu|notice|intro"`. Expected: FAIL.
- [ ] **Step 3: Implement.** Skrytí lišty v CSS jen pod `@media (scripting: enabled)` a bez `html[data-arrived-inside]`. `Hero.astro` zavolá `startIntro(document)`.
- [ ] **Step 4: Run** celé `hero.spec.ts`, `site.spec.ts -g "notice"`, `motion.spec.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: the intro shows the menu by itself after four seconds (P30)`.

### Úkol 5: Hero, které se nezastaví a nezapomene (K3, K6, K7, K9)

**Files:**
- Create: `frontend/src/scripts/run.ts`, `frontend/src/scripts/run.test.ts`
- Modify: `frontend/src/components/Hero.astro` (`<script>`), `frontend/src/scripts/hero.ts`, `frontend/src/scripts/motion-toggle.ts`, `frontend/src/scripts/bar-arrived.ts`, `frontend/src/scripts/weather.ts`, `frontend/tests/shots/hero.spec.ts`, `perf.spec.ts`, `weather.spec.ts`

**Interfaces:**
- Consumes: `settings:motion` (úkol 3), `startIntro` (úkol 4), `resolveLighting`/`setLighting` (úkol 2).
- Produces:
  - `run(steps: ReadonlyArray<readonly [name: string, step: () => void | Promise<void>]>): void` v `run.ts`: každý krok v `try/catch` (i odmítnutý `Promise`), chyba do `console.error` se jménem kroku, další kroky běží.
  - Moduly hero nedělají nic při importu: `initMotion()`, `initBarArrived()`, `initHero()` (dnešní kód `hero.ts` za funkcí). `Hero.astro` je spustí přes `run` v pořadí `initHero`, `initMotion`, `initBarArrived`, `startIntro`, `revealDuringCamp`, `initLetters`, `loadWeather`, takže `hero.ts` poslouchá `WEAK_EVENT` dřív, než ho detekce vyšle.
  - `hero.ts` přestaví časovou osu při `settings:motion` s `paused: false` po automatické pauze (K9).
  - `weather.ts` si pamatuje rychlost větru a dává ji každé nové animaci mraků a listí přes delegovaný `animationstart` na `.hero` (K6).
  - `pageshow` s `persisted` a `visibilitychange` na `visible` znovu spočítají vzhled, fázi a roční dobu přes `resolveLighting` a počasí načtou znovu, je-li starší než 30 minut (K7).

- [ ] **Step 1: Failing tests:**
  - Vitest `run.test.ts`: `a step that throws does not stop the next`, `a step that rejects does not stop the next`.
  - Playwright `hero.spec.ts`: `the weather still comes when the hero script fails` (požadavek na GSAP zablokovaný přes `page.route`, štítek počasí se ukáže).
  - `perf.spec.ts`: `turning the animations on after an automatic pause brings the parallax back without a reload`.
  - `weather.spec.ts`: `the wind keeps its speed when the loops are rebuilt` (vítr 20 km/h, přestavba po `WEAK_EVENT` a přechod šířky 48rem: `playbackRate` mraků zůstane 1,6).
  - `hero.spec.ts`: `back from another page the landing shows the look chosen there` (na `/o-nas/` zvolit Noc, Zpět: `/` je v noci); `an open tab follows the sunset` (`page.clock` přes západ, `visibilitychange`: `data-phase` a `data-lighting` noc).
- [ ] **Step 2: Run** `npx vitest run src/scripts/run.test.ts` a uvedené Playwright testy. Expected: FAIL.
- [ ] **Step 3: Implement** podle Interfaces.
- [ ] **Step 4: Run** celé `hero.spec.ts`, `hero-scene.spec.ts`, `perf.spec.ts`, `weather.spec.ts`, `motion.spec.ts`, `npx vitest run`, `make lint`. Expected: PASS; JS hlavní stránky ≤ 60 000 B.
- [ ] **Step 5: Commit** `fix: the hero's modules start one by one and keep what they knew (K3, K6, K7, K9)`.

### Úkol 6: Hero nesahá do Paper (A5)

**Files:**
- Modify: `frontend/src/components/Hero.astro` (zbylé zásahy `.hero-beach`, `.hero__weather`, `.hero__slogan`), komponenty, které potřebují vlastní knoflík místo zásahu, `frontend/tools/paper-reach.test.ts` (`Hero.astro` z povoleného seznamu pryč)

**Interfaces:**
- Consumes: `--paper-pad` z plánu 3B; v úkolu 3 už `.hero__motion` zmizel.

- [ ] **Step 1: Failing test:** v `paper-reach.test.ts` odstranit `'src/components/Hero.astro': 4`. Před úpravou udělej snímky hero (390, 1024, 1440, den a noc, štítek počasí viditelný přes `lab/hero?pocasi=…`).
- [ ] **Step 2: Run** `npx vitest run tools/paper-reach.test.ts`. Expected: FAIL na `Hero.astro` (3 zásahy).
- [ ] **Step 3: Implement.** Každý zásah nahradit veřejným knoflíkem (`--paper-pad` nebo nová vlastní vlastnost materiálu zapsaná v `DESIGN.md`) nebo vlastním obalem ve slotu. Vzhled se nesmí změnit.
- [ ] **Step 4: Run** `npx vitest run tools/`, `npx playwright test tests/shots/hero.spec.ts tests/shots/hero-scene.spec.ts`; snímky po úpravě porovnat s kroky 1 (bajtově, nebo s odchylkou zapsanou v reportu). Expected: PASS.
- [ ] **Step 5: Commit** `refactor: the hero stops reaching into Paper (A5)`.

### Úkol 7: Stan s ohněm na telefonu (P41)

**Files:**
- Modify: `frontend/tests/shots/weather.spec.ts` (rozpočet vrstev), `frontend/src/components/hero/HeroCamp.astro`, `frontend/tests/shots/hero-scene.spec.ts` (`has fewer pieces…`), `docs/review/2026-11-09-uzivatelske-review.md` (P41 jen při nevejití)

- [ ] **Step 1: Měření.** Test `at most 25 moving layers in ${what} on a phone in ${season}` rozšířit o zimu se sněhem (12 případů) a do anotace každého případu zapsat počet vrstev. Spustit na dnešní scéně. Expected: PASS; čísla do reportu.
- [ ] **Step 2: Failing test** v `hero-scene.spec.ts`: `on a phone the camp lies on the beach with its fire` (390 × 844: `.hero-camp` viditelný v okně, nepřekrývá logo ani slogan, plamen má běžící animaci); `has fewer pieces…` přepsat na „three clouds, one palm, the camp and no boat“.
- [ ] **Step 3: Implement.** Stan s ohněm na telefonu (umístění a velikost podle snímků na 390; oheň bliká stejně jako na větších oknech).
- [ ] **Step 4: Run** rozšířený rozpočet vrstev a `hero-scene.spec.ts`. Expected: PASS, všech 12 případů ≤ 25. **Když se kterýkoli případ nevejde:** změnu scény vrátit, rozšířený test rozpočtu a čísla ponechat, do P41 zapsat počty vrstev na případ a dvě až tři možnosti (třeba oheň bez blikání v bouřce, stan bez ohně, stan jen mimo počasí s vlastní vrstvou) a skončit se stavem DONE_WITH_CONCERNS; majitel vybere.
- [ ] **Step 5: Commit** `feat: the camp with its fire on phones (P41)` nebo `test: the phone's layer budget covers winter, the camp does not fit yet (P41)`.

### Úkol 8: Úklid a dokumentace

**Files:**
- Modify: `docs/review/2026-11-09-uzivatelske-review.md` (P9, P10, P13, P19, P20, P30, P41), `docs/review/2026-11-09-code-review.md` (A5, G5, K2, K3, K6, K7, K9), `PRODUCT.md` (§ Pořadí prací: 3C hotovo, poznámky „Pro 3C“ vyřízené), `CLAUDE.md` (§ Kde co je: `SiteSettings`, `lighting.ts`, `run.ts`, `head.source.ts` a `make head`), `DESIGN.md` (kde ještě mluví o přepínači slunce v liště)

- [ ] **Step 1: Run** celou sadu: `make lint`, `make test`, `LAB_ENABLED=1 npm run shots`, `npm run shots:dev`; přečti celé shrnutí. Expected: zelené.
- [ ] **Step 2:** Odškrtni P10, P30, A5, G5, K2, K3, K6, K7, K9 s commity; P41 podle výsledku úkolu 7; P13 „ne“, P19 zavřené (počasí zůstává v hero), P20 s důkazem (testy `nothing moves`, `loading shifts nothing`, `with the script blocked the page still works`); P9 dál čeká na VPS.
- [ ] **Step 3: Commit** `docs: 3C done, review ticked`. Sloučení do main až po závěrečné kontrole celé větve (`make merge`).
