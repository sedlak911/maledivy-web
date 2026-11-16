# Krok 8, část C: zbytek kroku 8 (8C)

**Stav:** hotovo (main 5fcf045)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Starší položky kroku 8 a Z136–Z145 z code review jsou opravené, nebo zapsané s důvodem, proč se nedělají. Každá oprava má test, který bez ní padá.

**Architecture:**
- Každá položka se opraví u svého zdroje. Test přijde první a na dnešním kódu spadne.
- Hlídač, který dnes projde, dostane rozbitou ukázku, na které spadne.
- Úkoly jdou po oblastech, aby jeden implementátor sahal na příbuzné soubory: pomocníci testů, lišta, hlava a světlo, `?debug`, počasí, kino, CSS, mezery v testech, hlavičky stránek, hlídače sestavení, dokumentace.
- Jediný nový ADR je 0030 (Úkol 11).

**Tech Stack:** TypeScript, Vitest, Playwright (rychlý běh na 4398, `make perf` na 4396), Astro 7, GSAP, postcss přes `frontend/tools/lib/css-walk.ts`, nginx, GNU make, git.

**Spec:**
- `docs/review/2026-11-09-code-review.md`, položky G3, G6, A9, A10, C5, C6, C7, K4, Z8–Z20, Z32–Z36, Z42, Z43, Z47, Z48, Z54, Z59–Z62, Z67, Z75, Z97 a Z136–Z145 (hledej `**<id> `).
- `PRODUCT.md` § Pořadí prací, bod 8C.
- `CLAUDE.md` § Pravidla a § Co hlídá nástroj.

## Proč dva plány

- Rozsah je asi 45 položek. Jako jeden plán by měl přes 14 úkolů a jeden velký přesun souboru.
- **8C (tento plán, 11 úkolů):** vše, co se dá otestovat, co návštěvník uvidí, a hlídače. Úkoly jsou malé a nezávislé.
- **8D (`docs/superpowers/plans/2026-11-15-8d-textures-tokens-and-site-spec.md`):** rozdělení `site.spec.ts` (4 440 řádků) po oblastech, což je velký přesun sám o sobě. K tomu hlídače nástrojů, které se žádné stránky netýkají (C5, C6, C7). 8D začne až po sloučení 8C.

## Mimo tento plán

- **Plán 8D:** C5, C6 (zbytek), C7, G3 (rozdělení `site.spec.ts`).
- **Už hotové, nebo neplatí** (kontrolor je v code review odškrtne s tímto důvodem):
  - Z35 je v code review odškrtnutá už od plánu 7D (`5ac1200`), nic se nedělá.
  - ~~Z43, bod 3 (kresby nad sebou)~~: ADR 0023 nad sebou shodné kresby dovoluje („kresby nad sebou se shodovat mohou“).
  - ~~Z48, bod 1 (závěsy jen na počítači)~~: testy závěsů dnes běží ve všech třech projektech, žádný `test.skip` je neomezuje.
  - ~~Z54, bod 3 (stránka ochrany údajů po zveřejnění)~~: po zveřejnění na ni odkazuje patička a mrtvý odkaz shodí `checkBuiltSite`; pravidlo drží `privacyPublished` v `content.test.ts`.
  - ~~Z54, bod 4 (místo pro lištu je odhad)~~: měří ho test `with the cookie note open the end of the page scrolls clear above it` v `site.spec.ts`.
  - ~~Z54, bod 5 (test titulků potřebuje `dist`)~~: titulky hlídá `checkPageHeads` při sestavení (Z65). Zbylé čtení `dist-prod` v Playwrightu dostane kontrolu čerstvosti (Úkol 1).
  - ~~Z62~~: `checkPageHeads` při každém sestavení porovná poslední krok drobečkové navigace s H1 (`frontend/tools/site-check.ts:303`). Rozchod shodí `make check`.
  - ~~A9, `contentConflicts`~~: funkce už neexistuje.
  - ~~A10, `telHref` bez `+420`~~: opravil Z106 v plánu 8B. ~~A10, `as LabPage`~~: jen lab, do produkce nejde.
  - ~~K4, fáze, roční doba a holý klíč `'lighting'`~~: `head-script.test.ts` porovnává fázi s `clockPhaseOf` po 15 minutách přes 12 měsíců a roční dobu se `seasonOf`; `weather.ts` čte `OVERRIDE_KEY`. Zbytek K4 je v Úkolu 3.
  - ~~C6, vlastní `isMain` v každém nástroji~~: opravil Z109 v plánu 8B.
- **Nedělá se, cena převyšuje užitek** (zapíše se do code review s tímto důvodem):
  - **A9, přejmenování.**
    - `lib/content.ts` → `visibility.ts`: 22 importérů a dokumentace kvůli jménu. `CLAUDE.md` říká, co soubor drží.
    - Stejná jména v `tools/` a `integrations/` jsou záměr: integrace je tenký obal nad funkcí nástroje (code review § Co zachovat).
    - `src/` importuje `tools/lib/{noise,cut}`: determinismus má jednu kopii pro generátory i komponenty. Obojí leží ve `frontend/`, takže Docker ho má.
    - České props (`vedouci`, `bloky`, `slovo`) nesou pole obsahu, která schémata jmenují česky a majitel je píše v JSON.
  - **G3, vizuální baseline** (`toHaveScreenshot`): binární PNG v gitu, které se přepíší s každou změnou vzhledu. Snímky posuzuje člověk a každý plán jmenuje snímky před a po.
  - **G3, `retries`:** zůstává 0. Nespolehlivý test se má opravit, ne opakovat. Úkol 1 zapne `trace: 'retain-on-failure'`, ať je z čeho.
  - **G3, ostatní pevná čekání:** Úkol 1 nahradí 15 čekání po posunu dráhy hera, na která už je signál. Zbylá čekání vzorkují okamžik schválně (prostřed zhoupnutí, prolnutí CSS pod zastavenými hodinami). Každé by potřebovalo vlastní rozbor.
  - **G6, `noUncheckedIndexedAccess`:** změřeno 2026-11-15 (`astro check` s příznakem): 614 chyb. 407 je v testech a 190 v generátorech, kde by přibyl jen `!`. 17 je v kódu, který jde do prohlížeče, a indexuje pevné tabulky (`SUNRISE[month]`, výběr ze seedu), jejichž rozsah testy drží. Pravidlo `no-floating-promises` pro testy se dělá (Úkol 1).
  - **C6, rozdělení `generate-edges.ts`:** generátor už vrací mapu souborů (`rawEdgeFiles`, `generateEdgeFiles`) a zápis je krátký `writeAll`. Výstup hlídá `generated-files.test.ts` bajt po bajtu. `tools/lib/cli.ts` s `--check` nahradil G2.
  - **C5, přesné připnutí `sharp`:** lockfile už drží `sharp` i libvips pro `npm ci`. Změna rozsahu v `package.json` by potřebovala nový lockfile, tedy stahování.
- **Čeká na majitele:** nic z rozsahu. Místa pro vkus jsou v rozhodnutích 8, 12 a 16.

## Rozhodnutí, která plán dělá

1. **Z9, Z18: poškozené písmeno volby slunce je den, jako v hlavě.** Mění se `chosenOver` v `lighting.ts`, hlava nepřibere bajt. ADR 0030, bod 2.
2. **Z14: ze Zpět zmizí údaj počasí starší než 3 h dřív, než se stránka vykreslí.** Stránka se pak ukáže podle tabulky hlavy jako čerstvě načtená. Karta otevřená celou dobu si starý údaj nechá, dokud se ptá, jako dnes.
3. **Z20: údaj, který by zmizel, si stránka nejdřív vyžádá znovu.** Zapomene ho, až když nový nepřijde.
4. **Z145, tik počasí: jeden časovač, který natáhne každý dotaz na `ASK_AGAIN_MS` dopředu.** Tik skryté karty nedělá nic, návrat na kartu se zeptá sám.
5. **Z15: `::view-transition { pointer-events: none; }`.** Klik během prolnutí dne a noci (i galerie → fotka) dopadne na stránku. Projde-li test na dnešním kódu, Z15 neplatí a oprava se nedělá.
6. **Z138: změřeno 2026-11-15 na produkčním sestavení při 844 × 390.** Logo a tlačítka se nepohnou. Velký list pod první obrazovkou poskočí o 28,8 px, když přijde štítek počasí. Pod 30 rem výšky proto štítek drží své místo i skrytý (`visibility: hidden`). První obrazovka telefonu na šířku je o ten řádek vyšší i bez počasí.
7. **Z47: papír velkého listu je token `--sheet-paper`, ne třída.** Třída by dala papír i sálu v klidu, s vlastním počátkem textury, a ten by se od listu pod ním lišil.
8. **Z136, Z137: páska z papíru dostane `var(--lift-1)`, hrana kartonového tvaru `brightness(var(--face-bottom-light))`.**
   - Revize psala, že tvar je jen v labu. Hlavní stránka má ale tři `.m__edge` (karton v hero), takže se mění i produkce.
   - Obojí je **místo pro vkus majitele**. Úkol 7 jmenuje snímky před a po.
9. **Z42: zdvojené `id` hledá kontrola sestavení,** ne seznam zakázaných id ve schématu. Chytí každé zdvojení, nejen fotku.
10. **Z97: `cas=HH:MM` dá fázi a světlo podle tabulky hlavy v ten čas dnes; `pohyb=0|1` dělá to, co Animace v nastavení, ale nic neukládá.** Výslovná `faze` vyhrává nad `cas`.
11. **Z33, Z61: čtení produkčního sestavení v Playwrightu jde přes jednoho pomocníka.** Ten zastaví test, když sestavení chybí nebo je starší než některý soubor v `frontend/src/`. Postup rychlého běhu proto staví i `dist-prod`.
12. **Z145, kino: další fotka se čeká nejvýš 10 s** (`PHOTO_WAIT_MS`), pak promítání jde dál, jako po fotce, která selhala. **Místo pro vkus majitele.**
13. **Z145: `playwright.fast.config.ts` se commituje.** Postup ho používá v každém plánu, v čerstvém klonu by ho `make merge` odmítl jako nepřidaný.
14. **Z13: Animace z úložiště převezme návrat na kartu, jen když se od posledního čtení změnila.** Volba, kterou úložiště odmítlo zapsat, tak vydrží.
15. **Z19: `onShownAgain` drží „už proběhlo“ do příštího skrytí stránky,** ne do konce úlohy.
16. **Z59–Z61: nové texty jsou místa pro vkus majitele:**
    - popis Aktualit: „Nástěnka dětského tábora Maledivy: víkendové akce, brigáda v Borači a fotky z minulých let.“ (91 znaků);
    - popis Galerie: „Fotky z dětského tábora Maledivy v Borači u Doubravníku, rok po roku, a celá alba na Rajčeti.“ (93 znaků);
    - titulek Ke stažení bez dokumentů roku: „Ke stažení: logo a obrázky pro média“ (s příponou 50 znaků).
17. **A10: `siteOrigin` místo `Astro.site!`, `PhotoFrame` bez přetypování, formát telefonu ve schématu.**
18. **Dokumentace:** každý úkol upraví dokumentaci své změny. Úkol 11 sjedná `CLAUDE.md` § Co hlídá nástroj, napíše ADR 0030 a odškrtne položky. `**Stav:**` plánu přepíše kontrolor po `make merge`.

## Global Constraints

- **Nic se nestahuje ani neinstaluje.** Zakázané jsou:
  - `npm install`, `npx <nový balíček>`, `npx playwright install`;
  - `docker pull` i `docker build`.

  Balíček `yaml` a prohlížeče Playwrightu už ve `frontend/node_modules` jsou, čte je dnešní kód.
- **Porty:**
  - 4321 je tabu, ani ho neotvírej;
  - rychlý Playwright jen na 4398;
  - `make perf` jen na 4396;
  - `serve-dist.mjs` vždy dostane port výslovně.
- **Rychlý Playwright:**
  1. Čte-li test produkční sestavení (pomocník `productionPage` z Úkolu 1, dnes každé čtení `node_modules/.cache/dist-prod`): `cd frontend && LAB_ENABLED= npx astro build --outDir node_modules/.cache/dist-prod`.
  2. `cd frontend && LAB_ENABLED=1 npx astro build && (nohup node tools/serve-dist.mjs 4398 dist > /dev/null 2>&1 &)`.
  3. `npx playwright test -c playwright.fast.config.ts <spec> -g "<název>"`.
  4. Na konci `pkill -f "serve-dist.mjs 4398"`.

  Po každé změně zdroje sestav znovu. Od Úkolu 1 je `playwright.fast.config.ts` commitnutý.
- **Vývojový server majitele:** sestavení do `frontend/dist/` může rozbít běžící `astro dev` (stránky odpovídají 500). Port 4321 neotvírej. V reportu napiš, že jsi sestavoval, ať to kontrolor ověří.
- **Git:**
  - nikdy `git stash` ani `git clean`;
  - `git add` jen s cestami úkolu;
  - soubor plánu needituj, stav vede kontrolor;
  - commity konvenční (`feat:`, `fix:`, `docs:`, `chore:`, `test:`), anglicky, s řádkem `Co-Authored-By` skutečného modelu, který commit udělal.
- **Dočasné soubory** patří do scratchpadu session (dál `$SCRATCH`), nikdy do repa ani přímo do `/tmp`. Vitest smí používat `tmpdir()`, po sobě uklízí.
- **Nejdřív test.**
  - Nový test nejdřív spadne na dnešním kódu.
  - Hlídač, který dnes projde, dostane dočasnou rozbitou změnu, na které spadne. Změnu vrať a `git diff` ověř, že je pryč.
  - Na konci každého úkolu projde `make check`.
- **ADR:** jediný nový ADR je 0030 (Úkol 11). Kdyby oprava měnila jiné rozhodnutí z ADR, zastav a zeptej se kontrolora.
- **Vzhled produkčních stránek se nemění**, kromě:
  - první obrazovky telefonu na šířku, kde štítek počasí drží místo (Úkol 5);
  - stínu papírové pásky na lístečcích a hrany kartonu v hero (Úkol 7);
  - titulku `/ke-stazeni/` a popisů `/aktuality/` a `/galerie/` (Úkol 9).

  Ověř to porovnáním produkčního sestavení před a po:
  1. před první úpravou `LAB_ENABLED= npx astro build --outDir $SCRATCH/8c/u<N>-before`;
  2. na konci totéž do `…-after`;
  3. `diff -rq` obou složek.

  Rozdíl smí být jen ten, který úkol jmenuje. Změna jména souboru v `_astro/` a odkazů na něj v HTML se počítá jako změna JS nebo CSS, ne textu.
- **Obsah se nevymýšlí.** Nové věty jsou jen tři v Úkolu 9, návrhy pro majitele.
- **Rozpočty platí** (`frontend/tools/lib/budget.ts`). Úkoly 3, 4, 5 a 6 mění klientský JS, proto pustí `make perf`.
- **Jazyk:**
  - próza v `.md` česky, bez rodových tvarů u majitele;
  - `docs/obsah-chybi.md` oslovuje „ty“ jako dnes;
  - identifikátory, komentáře, názvy testů a commity anglicky.

## Review Focus

1. **`cas` v zimě.**
   - `?debug&cas=17:00` je v listopadu noc a v červenci den. Tabulka hlavy platí pro měsíc, ve kterém se scéna hraje.
   - Test: Úkol 4, `'a time of day follows the month it is played in'`.
2. **Animace z jiné karty po vlastní volbě stránky.**
   - Stránka zvolí Vypnuté, jiná karta pak Zapnuté. Návrat na kartu volbu druhé karty převezme.
   - Test: Úkol 3, `'Animace chosen in another tab after the page chose still comes through'`.
3. **Karta skrytá v době tiku počasí.**
   - Tik skryté karty se neptá. Návrat na kartu se zeptá jednou, ne dvakrát.
   - Test: Úkol 5, `'a tab asks again half an hour after its last question, not after its load'` (`asked` přesně 2).
4. **Fotka v kině, která dorazí těsně po stropu čekání.**
   - Pozdní `load` promítání neposune podruhé.
   - Test: Úkol 6, `'a photo that comes after the ceiling does not move the show again'`.
5. **Sál kina v noci.**
   - Stěny sálu mají noční papír velkého listu, ne denní. Token `--sheet-paper` se počítá na kořeni, kde platí noc.
   - Test: Úkol 6, `'at night the hall has the night paper of the big sheet'`.

---

### Úkol 1: Pomocníci Playwrightu: dráha hera, produkční sestavení, opakovaný start (G3, G6, Z12, Z33, Z141)

**Files:**
- Create:
  - `frontend/tools/lib/retry.ts`, `frontend/tools/lib/retry.test.ts`
  - `frontend/tools/lib/front-matter.ts`, `frontend/tools/lib/front-matter.test.ts`
  - `frontend/tools/lib/production-build.ts`, `frontend/tools/lib/production-build.test.ts`
  - `frontend/tests/shots/helpers.spec.ts`
- Modify:
  - `frontend/tests/shots/helpers.ts`
  - `frontend/tests/shots/hero.spec.ts`:
    - `trackEnd` a `scrollTrack` (`:222-236`) se stěhují do `helpers.ts`;
    - čekání po posunu dráhy na řádcích `304, 342, 376, 384, 439, 491, 633, 643, 899, 901`;
    - `cacheChromium` (`:1795-1816`) a `browser.newContext` v `cachedPage` (`:1832`);
    - `:992` (čtení `dist-prod`)
  - `frontend/tests/shots/hero-scene.spec.ts`: vlastní `trackEnd` a `scrollTrack` zmizí; čekání `:53, 1017, 1044, 1071, 1081`
  - `frontend/tests/shots/board.spec.ts:305-317, 419`
  - `frontend/tests/shots/site.spec.ts`:
    - každé čtení `node_modules/.cache/dist-prod` (`:697, 754, 1817, 2350, 2380, 2843, 2882, 2915, 2946, 3061, 3276`);
    - `privacyFront` (`:1819`);
    - prázdný přeskočený test `:3784-3787` zmizí
  - `frontend/tests/shots/album.spec.ts:763, 944`
  - `frontend/src/lib/content-files.test.ts:22-26`: `frontMatter` se stěhuje do `tools/lib/front-matter.ts`
  - `frontend/playwright.config.ts`, `frontend/playwright.perf.config.ts`, `frontend/playwright.fast.config.ts` (hlavička; poprvé do gitu)
  - `frontend/eslint.config.js`
  - `docs/obsah-chybi.md:20`

**Interfaces:**
- Consumes: `pageFile(dir, pathname)` z `frontend/tools/lib/page-file.ts`; `stopClock` z `helpers.ts` beze změny.
- Produces:
  - `retryHung<T>(attempt: () => Promise<T>, options: { label: string; tries?: number; ms?: number; onLate?: (late: T) => unknown }): Promise<T>` v `tools/lib/retry.ts`, výchozí `tries = 3`, `ms = 15_000`:
    - pokus, který do `ms` neodpoví, nebo spadne s chybou, jejíž `name === 'TimeoutError'`, se zkusí znovu a napíše `` console.warn(`[${label}] attempt ${n} hung, trying again`) ``;
    - jiná chyba se vyhodí hned;
    - po `tries` zaseknutích vyhodí `` Error(`${label}: hung ${tries} times`) ``;
    - pokus, který odpoví až po svém čase, předá hodnotu `onLate`.
  - `frontMatter(source: string): { data: Record<string, unknown>; body: string }` v `tools/lib/front-matter.ts`. Parser `yaml` jako dnes v `content-files.test.ts`. Bez front matter vyhodí `Error('no front matter')`.
  - `tools/lib/production-build.ts`:
    - `PRODUCTION_DIR = 'node_modules/.cache/dist-prod'`;
    - `productionDir(dir = PRODUCTION_DIR, sources = 'src'): string`:
      - chybí `dir/index.html` → `` Error(`no production build in ${dir}: playwright.config.ts builds it first; for the fast run build it with LAB_ENABLED= npx astro build --outDir ${dir}`) ``;
      - je-li některý soubor pod `sources` novější než `dir/index.html` → `` Error(`the production build in ${dir} is older than ${file}: build it again with LAB_ENABLED= npx astro build --outDir ${dir}`) ``;
      - výsledek si pamatuje pro dvojici argumentů.
    - `productionPage(path: string, dir = PRODUCTION_DIR, sources = 'src'): string`: text souboru `pageFile(productionDir(dir, sources), path)`; chybí-li → `` Error(`${path} is not in the production build`) ``.
  - `tests/shots/helpers.ts`:
    - `trackEnd(page: Page): Promise<number>`, přesun z `hero.spec.ts` beze změny;
    - `trackSettled(page: Page): Promise<void>`: počká, až `transform` a `opacity` každého `.hero-sky, .hero-sun, .hero-clouds, .hero-sea, .hero-beach, .hero-palm, .hero-group--front` zůstanou pět snímků po sobě stejné, nejdéle 3 000 ms. Nepoužívá se pod `stopClock`, tam snímky běží jen na `page.clock.runFor`; komentář to řekne;
    - `scrollTrack(page: Page, fraction: number): Promise<void>`: okamžitý posun na `Math.round(trackEnd × fraction)`; u `fraction === 1` počká na `data-hero-done` na `.first-screen`; pak `trackSettled`;
    - re-export `productionDir`, `productionPage`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// retry.test.ts (vi.useFakeTimers)
it('an attempt that hangs is tried again, and its late answer goes to onLate', async () => {
  // attempt 1 resolves 'late' after 20 s, attempt 2 resolves 'ok' at once; ms 15 000
  expect(await result).toBe('ok');
  await vi.advanceTimersByTimeAsync(5_000);
  expect(late).toEqual(['late']);
});
it("Playwright's own timeout is tried again, any other error is thrown at once", async () => {
  // rejects { name: 'TimeoutError' } once, then 'ok' → 'ok', 2 attempts
  // rejects new Error('boom') → rejects /boom/, 1 attempt
});
it('three hangs give up with the label', async () => {
  await expect(promise).rejects.toThrow('launch: hung 3 times');
});
// front-matter.test.ts
it('reads quoted values with a colon and an apostrophe, and the body', () => {
  expect(frontMatter("---\ntitulek: 'Tábor: den ''D'''\ndatum: '2026-04-01'\n---\nText.\n"))
    .toEqual({ data: { titulek: "Tábor: den 'D'", datum: '2026-04-01' }, body: 'Text.\n' });
  expect(() => frontMatter('Text.')).toThrow('no front matter');
});
// production-build.test.ts — in tmpdir(): src/a.ts, dist/index.html, dist/o-nas/index.html; a dir per case
it('a missing build says how to make it', () => {
  expect(() => productionDir(join(tmp, 'none'), src)).toThrow(/LAB_ENABLED= npx astro build --outDir/);
});
it('a build older than a source names the source', () => {
  // utimesSync(src/a.ts) a minute after dist/index.html
  expect(() => productionDir(dist, src)).toThrow(/older than .*a\.ts/);
});
it('reads a page by its address and names one that is not there', () => {
  expect(productionPage('/o-nas/', dist, src)).toBe('<p>o nás</p>');
  expect(() => productionPage('/nic/', dist, src)).toThrow('/nic/ is not in the production build');
});
// helpers.spec.ts (Playwright), test.use({ fixedClock: false })
test('stopClock keeps the record of how the page was reached', async ({ page }) => {
  await stopClock(page);
  await page.goto('/kontakty/');
  expect(await page.evaluate(() => performance.getEntriesByType('navigation').length)).toBe(1);
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run:
    - `cd frontend && npx vitest run tools/lib/retry.test.ts tools/lib/front-matter.test.ts tools/lib/production-build.test.ts`;
    - `helpers.spec.ts` v rychlém Playwrightu;
    - `LAB_ENABLED= npx astro build --outDir $SCRATCH/8c/u1-before`.
  - Expected:
    - Vitest FAIL, moduly neexistují.
    - `helpers.spec.ts` projde už dnes, je to hlídač pomocníka `stopClock` (Z33). Že kouše, ukaž dočasným smazáním `Object.defineProperty(window, 'performance', …)` ve `stopClock`: test spadne. Změnu vrať.
- [ ] **Krok 3: Implementuj podle Interfaces a přepoj volající.**
  - `hero.spec.ts` a `hero-scene.spec.ts` berou `trackEnd` a `scrollTrack` z `helpers.ts`.
    - Každé `waitForTimeout` po `scrollTrack` z Files zmizí.
    - Po ručním `window.scrollTo` nebo `setViewportSize` (`hero.spec.ts:342, 491, 643`, `hero-scene.spec.ts:53`) přijde `await trackSettled(page)`.
  - `cacheChromium`: `retryHung(() => playwright.chromium.launch({ …, timeout: 15_000 }), { label: 'cacheChromium launch' })`.
  - `cachedPage`: `retryHung(() => browser.newContext({ … }), { label: 'cacheChromium context', onLate: (late) => late.close() })`.
  - `board.spec.ts`:
    - `articles` čte `frontMatter(…).data` (typ `ArticleData` jen jako `import type`), regulární výraz zmizí;
    - `:419` je `productionPage(routes.news)`.
  - `site.spec.ts`:
    - každé čtení `dist-prod` jde přes `productionDir()` nebo `productionPage()`;
    - `privacyFront`/`privacyDraft` čte `frontMatter(…).data.draft === true`;
    - prázdný test `"the leader's photo is a draft"` i jeho komentář zmizí.
  - `album.spec.ts:763, 944`: `test.skip(testInfo.project.name !== 'mobile-390', 'one project is enough: sizes reads the viewport')`.
  - `docs/obsah-chybi.md`, řádek o fotkách vedoucích: „Fotku hlavního vedoucího zapiš poprvé s `fotoDraft: true`. Produkce ji neukáže, lab ano, s poznámkou Návrh, čeká na potvrzení.“
  - `playwright.config.ts`: `use.trace = 'retain-on-failure'`. `playwright.perf.config.ts`: `use: { ...base.use, trace: 'off', baseURL }`, komentář: záznam by vážil na tom, co se měří.
  - `playwright.fast.config.ts`: hlavička řekne „Committed (plan 8C)“ místo „Local only … never committed“, postup v ní zůstává.
  - `eslint.config.js`: blok pro `tests/**/*.ts` s `parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }` a `'@typescript-eslint/no-floating-promises': 'error'` (G6).
- [ ] **Krok 4: Spusť.**
  - Run:
    - stejný Vitest jako v kroku 2, pak `npx vitest run src/lib/content-files.test.ts`;
    - `make lint`.
  - Expected:
    - PASS.
    - `make lint` projde: 2026-11-15 neměl žádný test nečekaný slib.
    - Že pravidlo kouše, ukaž dočasným `expect(page).toHaveURL('/');` bez `await` v `helpers.spec.ts`: `make lint` spadne na `no-floating-promises`. Změnu vrať.
- [ ] **Krok 5: Spusť dotčené testy v rychlém Playwrightu** (s `dist-prod`, krok 1 postupu).
  - Run: `hero.spec.ts -g "the scroll|catches up|loops stop"`, celé `hero-scene.spec.ts`, `board.spec.ts`, `site.spec.ts -g "privacy|production|gallery|landing"`, `album.spec.ts -g "640|projection"` a `helpers.spec.ts`; pak `hero.spec.ts -g "the scroll" --repeat-each 3`.
  - Expected:
    - PASS, i třikrát po sobě.
    - Dočasná úprava souboru v `src/` po sestavení `dist-prod` shodí první test, který ho čte, s „older than“. Úpravu vrať a sestav znovu.
- [ ] **Krok 6: Spusť `make check` a porovnej produkci.**
  - Run: `make check` a `diff -rq` produkce před a po.
  - Expected: PASS, žádný rozdíl.
- [ ] **Krok 7: Commit.**

```bash
git add frontend/tools/lib/retry.ts frontend/tools/lib/retry.test.ts frontend/tools/lib/front-matter.ts \
  frontend/tools/lib/front-matter.test.ts frontend/tools/lib/production-build.ts \
  frontend/tools/lib/production-build.test.ts frontend/tests/shots/helpers.ts frontend/tests/shots/helpers.spec.ts \
  frontend/tests/shots/hero.spec.ts frontend/tests/shots/hero-scene.spec.ts frontend/tests/shots/board.spec.ts \
  frontend/tests/shots/site.spec.ts frontend/tests/shots/album.spec.ts frontend/src/lib/content-files.test.ts \
  frontend/playwright.config.ts frontend/playwright.perf.config.ts frontend/eslint.config.js docs/obsah-chybi.md
git add -f frontend/playwright.fast.config.ts   # .git/info/exclude lists it
git commit -m "test: the shots wait for the hero, read a fresh production build and retry only hangs (G3, G6, Z12, Z33, Z141)"
```

### Úkol 2: Lišta jako přehrávač ve Vitestu (Z140, Z11, Z34)

**Files:**
- Create: `frontend/src/scripts/bar-arrived.test.ts`
- Modify: `frontend/src/scripts/bar-arrived.ts:71-74` (komentář u `held`)

**Interfaces:**
- Consumes: `initBar(doc: Document = document, calmMs = CALM_MS): void` beze změny.
- Produces: jen test a jeho falešnou stránku:
  - `barPage(options?: { scrollY?: number; arrivedInside?: boolean })` vrátí `{ data, move(x, y, pointerType = 'mouse'), down(target, init?), click(target): { prevented: boolean; stopped: boolean }, key(), blur(target), toggle(target), scroll(y), hover(on), ring(on), popover(on), seen(on), back(fromCache: boolean) }` a zavolá `initBar`.
  - Prvky `BAR` a `OUTSIDE` jsou `class FakeElement extends EventTarget` s `closest(selector)` (lišta, nebo nic). Test je dá jako globální `Element` (`vi.stubGlobal`), protože `initBar` ptá `instanceof Element`.
  - Události jdou na falešný dokument s `target` nastaveným na objektu události (`Object.defineProperty`): `EventTarget` v Node nebublá.
  - `doc.defaultView` je falešné okno: `EventTarget` se `scrollY`, `getComputedStyle` a s `setTimeout`/`clearTimeout` z globálu, aby platily falešné hodiny. `doc.visibilityState` je `'visible'` (čte ho `onShownAgain`). `arrivedInside` zapíše `data.arrivedInside` před `initBar`.
  - `hover`, `ring` a `popover` řídí, co vrátí `doc.querySelector` pro `:hover`, `:focus-visible` a `:popover-open`. `seen(false)` dá liště `opacity` 0.

- [ ] **Krok 1: Napiš testy.**

```ts
// vi.useFakeTimers() in beforeEach, vi.useRealTimers() and vi.unstubAllGlobals() in afterEach
it('a move of the mouse brings the bar, three calm seconds take it away', () => {
  p.move(10, 10); p.move(20, 10);
  expect(p.data.barShown).toBe('fade');
  expect('barArrived' in p.data).toBe(true);
  vi.advanceTimersByTime(2999); expect('barShown' in p.data).toBe(true);
  vi.advanceTimersByTime(1); expect('barShown' in p.data).toBe(false);
  expect('barCame' in p.data).toBe(false);
});
it('a mouse that only trembles brings nothing', () => {
  p.move(10, 10); p.move(13, 10);
  expect('barShown' in p.data).toBe(false);
});
it('a key brings it at once', () => { p.key(); expect(p.data.barShown).toBe(''); });
it('focus with a ring holds it, and its end starts the three seconds again', () => {
  p.key(); p.ring(true); vi.advanceTimersByTime(10_000);
  expect('barShown' in p.data).toBe(true);
  p.ring(false); p.blur(BAR); vi.advanceTimersByTime(3000);
  expect('barShown' in p.data).toBe(false);
});
it('an open popover of the bar holds it until it closes', () => {
  p.key(); p.popover(true); vi.advanceTimersByTime(10_000); expect('barShown' in p.data).toBe(true);
  p.popover(false); p.toggle(BAR); vi.advanceTimersByTime(3000); expect('barShown' in p.data).toBe(false);
});
it('a tap where the bar cannot be seen brings it and presses nothing, once', () => {
  p.seen(false); p.down(OUTSIDE, { pointerType: 'touch', isPrimary: true, button: 0 });
  expect(p.data.barShown).toBe('fade');
  expect(p.click(BAR)).toEqual({ prevented: true, stopped: true });
  expect(p.click(BAR)).toEqual({ prevented: false, stopped: false });
});
it('a right button arms nothing', () => {
  p.seen(false); p.down(OUTSIDE, { button: 2, isPrimary: true });
  expect(p.click(BAR).prevented).toBe(false);
});
it('below the top the bar stays and leaves no timer behind', () => {   // Z11
  p.move(10, 10); p.move(20, 10); p.scroll(120);
  vi.advanceTimersByTime(10_000);
  expect('barShown' in p.data).toBe(true);
  expect(vi.getTimerCount()).toBe(0);
  p.scroll(0); vi.advanceTimersByTime(3000);
  expect('barShown' in p.data).toBe(false);
});
it('a page from another page of the site has it at once, a reload below the top as a scroll', () => {
  expect(barPage({ arrivedInside: true }).data.barShown).toBe('');
  expect(barPage({ scrollY: 200 }).data.barShown).toBe('fade');
});
it('Back out of the cache brings it at once, a tab shown again does not', () => {
  p.back(false); expect('barShown' in p.data).toBe(false);
  vi.runAllTimers(); p.back(true); expect(p.data.barShown).toBe('');
});
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run src/scripts/bar-arrived.test.ts`
  - Expected: PASS. Test popisuje dnešní chování (Z140 je mezera v pokrytí, ne chyba).
  - Že kouše, ukaž dočasnou změnou `TREMOR_PX` na 2: test chvění spadne. Změnu vrať.
  - Spadne-li jiný test, je to nalezená chyba lišty. Zastav a napiš kontrolorovi, co spadlo.
- [ ] **Krok 3: Komentář u `held` (Z34).** Každé držení má své uvolnění, které zavolá `calm()`:
  - myš odejde dalším pohybem (`pointermove` lištu ukáže a uklidní);
  - fokus odejde přes `focusout`;
  - popover se zavře přes `toggle`.

  Nový druh držení (dialog) potřebuje vlastní uvolnění s `calm()`, jinak lišta nikdy neodejde.
- [ ] **Krok 4: Spusť `make check`.** Expected: PASS. Kód se nemění, produkce bez rozdílu.
- [ ] **Krok 5: Commit.** `test: the bar of the landing in Vitest, with no timer left below the top (Z140, Z11, Z34)`

### Úkol 3: Hlava, `lighting.ts` a návrat na kartu (K4, Z8, Z9, Z10, Z13, Z18, Z19)

**Files:**
- Modify:
  - `frontend/src/scripts/lighting.ts:44-55` (`chosenOver`)
  - `frontend/src/scripts/motion-toggle.ts`: `KEY` → exportované `MOTION_KEY`; `initMotion` (`:50-108`)
  - `frontend/src/scripts/shown-again.ts:14-39` (`onShownAgain`)
  - `frontend/src/scripts/weather.ts:71`: `export const NOTICE_KEY`
  - `frontend/src/scripts/head.source.ts`: jen komentář u `data.season`
  - `frontend/src/scripts/camp-days.ts:22`: import na začátek souboru (Z145)
- Test:
  - `frontend/tools/head-script.test.ts`
  - `frontend/src/scripts/lighting.test.ts`
  - `frontend/src/scripts/shown-again.test.ts`
  - `frontend/tests/shots/hero.spec.ts`

**Interfaces:**
- Consumes: `run(time, stored)` z `head-script.test.ts`; `open`, `openSettings`, `choose` v `hero.spec.ts`.
- Produces:
  - `chosenOver(override, base, now)`: stejná signatura. Písmeno jiné než `n` se počítá jako `d`, jak ho čte hlava. Ostatní pravidla zůstávají (délka ≥ 3, `override[1] === base`, stáří < `LIGHTING_LIFETIME`).
  - `MOTION_KEY = 'motion-paused'` z `motion-toggle.ts`, `NOTICE_KEY = 'notice-closed'` z `weather.ts`.
  - `initMotion`: drží `seen`, hodnotu `remembered()`:
    - nastaví ji při startu, po každé `SETTINGS_MOTION_EVENT` a po každém převzetí;
    - návrat na kartu (ne z mezipaměti) s `stored === null || stored === seen` nedělá nic, jinak `seen = stored` a dál jako dnes.
  - `onShownAgain`: `ran` se nuluje při `visibilitychange` na `hidden` a při `pagehide`, ne `setTimeout`.
  - `head.source.ts`: komentář řekne, že `data-season` je zároveň znamení „hlavový skript proběhl“. Pod `html:not([data-season])` ho čtou `SiteSettings.astro`, `NoticeBar.astro` a `hero/HeroSun.astro`. `make head` nechá `head.inline.js` i hash v CSP beze změny.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// head-script.test.ts, 'and lighting.ts agree': three more overrides
'n' + base + (now - 6e7 + 1),   // just inside 16.7 h (Z8)
'x' + base + (now - 3.6e6),     // a broken letter over this very base (Z9, Z18)
'n' + base + 'abc',
// and for every override, besides the look:
expect('lightingChosen' in dataset, label).toBe(chosenOver(override, base, now) !== null);

it('the head and the page keep the same storage keys', () => {
  for (const key of [MODE_KEY, OVERRIDE_KEY, MOTION_KEY, NOTICE_KEY])
    expect(source, key).toMatch(new RegExp(`["']${key}["']`));
});
// lighting.test.ts, describe('chosenOver')
expect(chosenOver(`xd${NOW - HOUR}`, 'd', NOW)).toBe('d');
expect(chosenOver(`xn${NOW - HOUR}`, 'n', NOW)).toBe('d'); // the head shows day for any letter but n
// shown-again.test.ts
it('pageshow and visibilitychange in two tasks still run it once', () => {
  transition('pagehide', true); visible('hidden'); transition('pageshow', true);
  vi.runAllTimers(); visible('visible');
  expect(runs).toEqual([true]);
});
// hero.spec.ts, a new test.describe('Animace and a return to the tab')
test('Animace chosen on the page holds a return to the tab when the storage refuses to write it', async ({ page }) => {
  await open(page);
  // Storage.prototype.setItem throws a QuotaExceededError for 'motion-paused' from now on
  await choose(await openSettings(page), 'Vypnuté');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
});
test('Animace chosen in another tab after the page chose still comes through', async ({ page }) => {
  await open(page);
  await choose(await openSettings(page), 'Vypnuté');
  await page.evaluate(() => {
    localStorage.setItem('motion-paused', '0');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'paused');
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run:
    - `cd frontend && npx vitest run tools/head-script.test.ts src/scripts/lighting.test.ts src/scripts/shown-again.test.ts`;
    - oba testy `hero.spec.ts -g "Animace and a return"` v rychlém Playwrightu;
    - produkce „před“ do `$SCRATCH/8c/u3-before`.
  - Expected:
    - FAIL: hlava ukáže den a `lightingChosen` pro `x` nad nočním základem, `lighting.ts` noc a nic;
    - chybí exporty `MOTION_KEY` a `NOTICE_KEY`;
    - `runs` je `[true, false]`;
    - po návratu na kartu zmizí `data-motion`.
    - Test „another tab“ projde už dnes. Hlídá, že oprava Z13 nepřeruší volbu z jiné karty.
- [ ] **Krok 3: Implementuj podle Interfaces.** Komentář u `chosenOver` řekne pravidlo písmene a odkáže na ADR 0030.
- [ ] **Krok 4: Ověř, že testy světla kousnou (Z10).**
  - Dočasně změň `<` na `<=` v `chosenOver`.
  - Expected: `lighting.test.ts` (`nd${NOW - 6e7}` má být `null`) i `head-script.test.ts` spadnou. Změnu vrať a `git diff` ověř, že je pryč.
- [ ] **Krok 5: Spusť.**
  - Run: stejné jako v kroku 2, pak `hero.spec.ts -g "catches up|Animace"` a `site.spec.ts -g "privacy page lists every key"` v rychlém Playwrightu, `make head` a `git status`.
  - Expected:
    - PASS.
    - `make head` nezmění `head.inline.js` ani `ops/nginx/security-headers.conf`.
- [ ] **Krok 6: Spusť `make check`, `make perf` a porovnej produkci.**
  - Expected: PASS. Liší se jen JS hlavní stránky (a kina, sdílí-li `shown-again.ts`) a odkazy na něj v HTML.
- [ ] **Krok 7: Commit.** `fix: the head and the page read a stored choice alike, Animace holds a refused write (K4, Z8–Z10, Z13, Z18, Z19)`

### Úkol 4: Přepínače `cas` a `pohyb` v `?debug` (Z97)

**Files:**
- Modify:
  - `frontend/src/scripts/scene.ts`
  - `frontend/src/scripts/scene-dom.ts:24-41` (`applyScene`)
  - `frontend/src/scripts/motion-toggle.ts`: nové `chooseMotion`
  - `frontend/src/scripts/debug.ts:1-10` (komentář s přepínači)
  - `CLAUDE.md` § Ladění na telefonu
- Test:
  - `frontend/src/scripts/scene.test.ts`
  - `frontend/tests/shots/debug.spec.ts`

**Interfaces:**
- Consumes:
  - `clockPhaseOf(now: Date): Phase` z `weather.ts`;
  - `SETTINGS_MOTION_EVENT` z `motion-toggle.ts`; `initMotion` po něm obnoví `seen` (Úkol 3).
- Produces:
  - `Scene` dostane `time?: string` (`HH:MM`) a `motion?: boolean` (`true` běží, `false` stojí).
  - `parseScene`: `time` zůstane, když odpovídá `/^([01]\d|2[0-3]):[0-5]\d$/`; `motion` zůstane, když je `boolean`.
  - `sceneFromQuery`: `cas` → `time`; `pohyb` `'1'` → `true`, `'0'` → `false`, cokoli jiného nic.
  - `sceneAttributes(scene: Scene, today: Date = new Date())`:
    - fáze je `scene.phase`, jinak `clockPhaseOf` dnešního dne v čase `scene.time` (místní čas);
    - světlo z fáze jako dnes;
    - roční doba se nemění.
  - `chooseMotion(paused: boolean): void` v `motion-toggle.ts`: jako Animace v nastavení, ale nic neukládá. Nastaví nebo smaže `data-motion`, smaže `data-motion-auto` a pošle `SETTINGS_MOTION_EVENT`.
  - `applyScene`: po atributech `if (scene.motion !== undefined) chooseMotion(!scene.motion)`. `slaby=1` zůstává.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// scene.test.ts
it('reads the time of day and the motion from the address', () => {
  expect(sceneFromQuery(new URLSearchParams('cas=21:45&pohyb=0'))).toEqual({ time: '21:45', motion: false });
  expect(sceneFromQuery(new URLSearchParams('pohyb=1'))).toEqual({ motion: true });
  for (const bad of ['cas=25:00', 'cas=9:05', 'cas=21:45:00', 'pohyb=2', 'pohyb='])
    expect(sceneFromQuery(new URLSearchParams(bad)), bad).toEqual({});
});
it('a time of day follows the month it is played in', () => {
  const july = new Date(2026, 6, 15, 12);
  const november = new Date(2026, 10, 15, 12);
  expect(sceneAttributes({ time: '17:00' }, july)).toEqual({ lighting: 'day', phase: 'day' });
  expect(sceneAttributes({ time: '17:00' }, november)).toEqual({ lighting: 'night', phase: 'night' });
  expect(sceneAttributes({ time: '20:30' }, july)).toEqual({ lighting: 'day', phase: 'evening' });
});
it('a phase written out wins over the time', () => {
  expect(sceneAttributes({ phase: 'morning', time: '23:30' }, new Date(2026, 6, 15)).phase).toBe('morning');
});
// debug.spec.ts (the suite's clock: noon in July)
test('?debug&cas=23:30 plays the night by the clock of the head', async ({ page }) => {
  await page.goto('/?debug&cas=23:30');
  await expect.poll(() => page.evaluate(() => [document.documentElement.dataset.phase,
    document.documentElement.dataset.lighting])).toEqual(['night', 'night']);
});
test('?debug&pohyb=0 stops the loops and pohyb=1 starts them, and nothing is stored', async ({ page }) => {
  await page.goto('/?debug&pohyb=0');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'paused');
  expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBe('0');
  await page.evaluate(() => localStorage.setItem('motion-paused', '1'));
  await page.goto('/?debug&pohyb=1');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', /.*/);
  expect(await page.evaluate(() => localStorage.getItem('motion-paused'))).toBe('1');
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run: `cd frontend && npx vitest run src/scripts/scene.test.ts`; oba testy `debug.spec.ts -g "cas=|pohyb="` v rychlém Playwrightu; produkce „před“ do `$SCRATCH/8c/u4-before`.
  - Expected: FAIL. `cas` a `pohyb` se zahodí, fáze zůstane `day`, `data-motion` se nezmění.
- [ ] **Krok 3: Implementuj podle Interfaces.**
  - Komentář v `debug.ts` a `scene.ts` vyjmenuje všechny přepínače.
  - `CLAUDE.md` § Ladění na telefonu:
    - do výčtu přepínačů přidej `cas` (`HH:MM`: fáze a světlo podle tabulky hlavy v ten čas dnes, `faze` má přednost) a `pohyb` (`0` zastaví smyčky, `1` je pustí, nic se neukládá);
    - věta „Nejsou tu `pohyb=0|1` a `cas=HH:MM` …“ zmizí, zůstane „hlášení chyb na server (před 1.0). Chyby hlavového skriptu panel nevidí.“
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2, pak celé `debug.spec.ts` v rychlém Playwrightu.
  - Expected: PASS. `tools/i18n.test.ts` přijme `cas` a `pohyb`, jsou to jednotlivá slova bez diakritiky jako `faze`.
- [ ] **Krok 5: Spusť `make check`, `make perf` a porovnej produkci.**
  - Expected: PASS. Liší se jen JS hlavní stránky a kina (kousek ladění) a odkazy na něj. Rozpočet JS platí.
- [ ] **Krok 6: Commit.** `feat: ?debug plays a time of day and the motion (Z97)`

### Úkol 5: Počasí na hlavní stránce (Z14, Z15, Z20, Z138, Z139, Z145)

**Files:**
- Modify:
  - `frontend/src/scripts/weather.ts:283-430`: `Asked`, `followTime`, `fetchWeather`
  - `frontend/src/styles/base.css:209-213`
  - `frontend/src/components/Hero.astro:562-564` (styl `.hero__weather[hidden]`)
- Test:
  - `frontend/tests/shots/hero.spec.ts`, `test.describe('the landing catches up with what happened meanwhile')`
  - `frontend/tests/shots/lighting.spec.ts`

**Interfaces:**
- Consumes: v `hero.spec.ts` `html`, `READING`, `awayAndBack`, `cached`, `cachedPage`, `stopClock`, `open`; v `lighting.spec.ts` `openAt`, `NOON`.
- Produces:
  - `Asked` dostane `tick?: ReturnType<typeof setTimeout>`.
    - `fetchWeather` zruší starý tik a natáhne nový `ASK_AGAIN_MS` po svém dotazu.
    - Tik zavolá `look(false)` jen při `document.visibilityState === 'visible'`.
    - `followTime` už nevolá `everyWhileVisible`. `camp-days.ts` ho používá dál.
  - `look(fromCache)`:
    - `tooOld` = poslední údaj je starší než `MAX_AGE_S`;
    - `ask` = od posledního dotazu uplynulo `ASK_AGAIN_MS − TICK_SLACK_MS`, nebo `tooOld`;
    - `if (fromCache || !ask) forgetOldWeather(hero, now)` před `catchUp`.
  - `base.css`, u prolnutí `::view-transition-old(root)`: `::view-transition { pointer-events: none; }` s komentářem: klik během prolnutí patří stránce pod ním (Z15).
  - `Hero.astro`: `@media (height < 30rem) { .hero__weather[hidden] { display: block; visibility: hidden; } }` s komentářem o měření (rozhodnutí 6).

- [ ] **Krok 1: Napiš padající testy.**

```ts
// hero.spec.ts, in test.describe('in front the whole time') (fixedClock: false)
test('a tab asks again half an hour after its last question, not after its load', async ({ page }) => {
  // stopClock(page, 12:00); weather.json answers READING and counts `asked`; an init script puts
  // document.visibilityState under the test's hand: hide(page) / show(page) set it and send visibilitychange
  await open(page); expect(asked).toBe(1);
  await page.clock.runFor(10 * 60_000); await hide(page);             // 12:10
  await page.clock.runFor(30 * 60_000); expect(asked).toBe(1);         // 12:40: a hidden tab's tick asks nothing
  await show(page); await expect.poll(() => asked).toBe(2);            // one question, not two
  await page.clock.runFor(29 * 60_000); expect(asked).toBe(2);
  await page.clock.runFor(2 * 60_000); await expect.poll(() => asked).toBe(3); // 13:11, half an hour after 12:40
});
// in the describe itself (the suite's fixed noon)
test('a reading about to grow too old is asked for anew before it goes', async ({ page }) => {
  // weather.json: { ...READING, cas: 09:10 } first, then { ...READING, cas: 12:10 }
  await open(page); await expect(page.locator('.hero__weather')).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-07-15T12:15:00+02:00'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect.poll(() => asked).toBe(2);
  await expect(page.locator('.hero')).toHaveAttribute('data-weather-state', 'ok');
  await expect(page.locator('.hero__weather')).toBeVisible();
});
cached('back after three hours with the weather gone shows the look of the table from the first frame',
  async ({ cacheChromium, baseURL }, testInfo) => {
  // cachedPage at 18:10; weather.json: { ...READING, cas: 18:05, zapad: 20:00 } once, then 404
  // an init script notes lighting and phase of <html> after every pageshow listener (as backPage does): `shown`
  await open(page);
  await awayAndBack(page, (there) => there.clock.setFixedTime(new Date('2026-07-15T21:15:00+02:00')));
  expect(shown).toEqual({ lighting: 'day', phase: 'evening' }); // the head's table, not the old sun's night
  await expect.poll(() => asked).toBe(2);
  expect(await html(page)).toMatchObject({ lighting: 'day', phase: 'evening' });
  expect(fades).toBe(0);
  await expect(page.locator('.hero__weather')).toBeHidden();
});
test('a tab shown again takes up the look and the notices stored in another tab', async ({ page }) => { // Z139
  await open(page);
  const before = ((await page.locator('html').getAttribute('data-notice-closed')) ?? '').split(' ').filter(Boolean);
  await page.evaluate(() => {
    localStorage.setItem('lighting-mode', 'noc');
    localStorage.setItem('notice-closed', 'jina-karta');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => html(page)).toMatchObject({ lightingMode: 'noc', lighting: 'night' });
  expect((await page.locator('html').getAttribute('data-notice-closed'))!.split(' '))
    .toEqual(expect.arrayContaining(['jina-karta', ...before]));
});
test('on a phone on its side the weather label takes no room the page did not keep for it', async ({ page }) => {
  // 844 × 390; weather.json held until released; page.goto('/', { waitUntil: 'load' })
  // the top of .page-sheet in the page (box.y + scrollY) before and after the label shows;
  // a screenshot of the window → lab-shots/weather/landscape-844x390-<project>.png, before the assertion
  expect(after).toBeCloseTo(before, 0);
});
// lighting.spec.ts
test('a click during the cross-fade of day and night lands where the hand is', async ({ page }) => {
  // openAt(page, NOON, '/kontakty/'); a style of the test holds ::view-transition-old/new(root) for 3 s;
  // a capturing listener counts clicks inside `main a` and prevents them (`hits`);
  // document.startViewTransition(() => { document.documentElement.dataset.lighting = 'night'; });
  // poll until an animation of a ::view-transition pseudo-element runs; page.mouse.click on the middle of the first `main a`
  expect(hits).toBe(1);
});
```

- [ ] **Krok 2: Spusť, ulož snímek „před“ a sestav produkci „před“.**
  - Run:
    - nové testy v rychlém Playwrightu (`hero.spec.ts -g "half an hour after|about to grow|three hours with|another tab|side the weather"`, `lighting.spec.ts -g "cross-fade"`);
    - produkce „před“ do `$SCRATCH/8c/u5-before`.
  - Expected: FAIL.
    - Tik: `asked` je v 13:11 pořád 2.
    - Starý údaj: `asked` 1 a štítek zmizí.
    - Zpět: `shown` je noc a pak je prolnutí.
    - Štítek na šířku: list poskočí o 28,8 px.
    - Klik: `hits` 0.
    - Test „another tab“ projde už dnes, hlídá cestu `takeUpStored` (Z139). Že kouše, ukaž dočasným smazáním volání `takeUpStored` v `catchUp`. Změnu vrať.
    - Projde-li test kliku už dnes, Z15 neplatí: CSS z Interfaces se nepíše, test zůstane a report to řekne.
  - Snímky `lab-shots/weather/landscape-844x390-*.png` zkopíruj do `$SCRATCH/8c/before/`.
- [ ] **Krok 3: Implementuj podle Interfaces.** Komentář u `followTime` řekne pravidla z rozhodnutí 2 až 4.
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2, pak celé `hero.spec.ts -g "catches up|in front"`, `lighting.spec.ts`, `weather.spec.ts` a `album.spec.ts -g "view transition|lifts into"` v rychlém Playwrightu.
  - Expected:
    - PASS.
    - Na novém snímku je pod první obrazovkou místo pro štítek, i před příchodem dat. Oba páry snímků jmenuj v reportu s plnou cestou.
- [ ] **Krok 5: Spusť `make check`, `make perf` a porovnej produkci.**
  - Expected: PASS. Liší se JS hlavní stránky, CSS (`base.css` jde na každou stránku, styl hera na hlavní) a odkazy na ně. Text stránek ne. Rozpočet platí.
- [ ] **Krok 6: Commit.** `fix: the weather asks on time, a stale reading leaves before Back paints, a click passes a cross-fade (Z14, Z15, Z20, Z138, Z139, Z145)`

### Úkol 6: Kino (Z47, Z48, Z145)

**Files:**
- Modify:
  - `frontend/src/lib/kino.ts`: `PHOTO_WAIT_MS`
  - `frontend/src/scripts/kino.ts:121-160` (`arm`)
  - `frontend/src/styles/tokens.css`: `--sheet-paper` v `:root`
  - `frontend/src/styles/base.css:35-49`
  - `frontend/src/components/album/cinema.css:258-270`
- Test:
  - `frontend/tests/shots/album.spec.ts`: `test.describe('the projection')`, `'without JavaScript every photo of the cinema can be reached'`
  - `frontend/src/components/album/album.test.ts` (`describe('Cinema')`)

**Interfaces:**
- Consumes: v `album.spec.ts` `openHall`, `onScreen`, `nextPhotoLoaded`, `IDS`, `CURTAINS`, `reveal`, `control`, `hall`; `cssDeclarations()` z `tools/lib/css-walk.ts`.
- Produces:
  - `PHOTO_WAIT_MS = 10_000` v `lib/kino.ts`: nejdéle tolik promítání po tiku čeká na další fotku.
  - `arm()` v `scripts/kino.ts`: čeká-li po tiku další fotka, tik přijde po jejím `load`, `error`, nebo po `PHOTO_WAIT_MS`, co nastane dřív, jednou. `unwait()` zahodí všechny tři.
  - `tokens.css`, `:root` ve vrstvě `tokens`: `--sheet-paper: linear-gradient(color-mix(in srgb, var(--paper-cream) calc(100% - var(--tex-strength-page) * 100%), transparent) 0 0), var(--tex-page);`. Komentář: deklarovaný na kořeni, takže se počítá s barvou, kterou tam má noc (ADR 0016).
  - `base.css` (`body, .page-sheet`) a `cinema.css` (sál v promítání): `background-image: var(--sheet-paper)`. Barva, velikost a `background-blend-mode` zůstávají.
  - `openHall(page: Page, at?: Date)`: hodiny pro `stopClock(page, at)`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// album.spec.ts, test.describe('the projection')
test('a photo that never comes does not hold the show past ten seconds', async ({ page }) => {
  // every file of IDS[1] is held by page.route and never answered (aborted at the end)
  const play = await openHall(page); await play.click();
  await page.clock.runFor(CURTAINS + 5100); expect(await onScreen(page)).toBe(IDS[0]);
  await page.clock.runFor(PHOTO_WAIT_MS - 200); expect(await onScreen(page)).toBe(IDS[0]);
  await page.clock.runFor(400); await expect.poll(() => onScreen(page)).toBe(IDS[1]);
});
test('a photo that comes after the ceiling does not move the show again', async ({ page }) => {
  // as above; then the held route is released and the <img> of IDS[1] completes
  expect(await onScreen(page)).toBe(IDS[1]);
  await nextPhotoLoaded(page); await page.clock.runFor(5000);
  expect(await onScreen(page)).toBe(IDS[2]);
});
for (const way of ["the browser's Esc", 'pagehide', 'Odejít after a refused full screen'])
  test(`every way out gives the page back: ${way}`, async ({ page }) => {
    // the third way: an init script makes Element.prototype.requestFullscreen reject
    // play, CURTAINS: document.querySelectorAll('[inert]').length > 0
    // Esc: document.exitFullscreen(); pagehide: dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    // Odejít: reveal, control 'Odejít', CURTAINS
    await expect.poll(() => page.evaluate(() => document.querySelectorAll('[inert]').length)).toBe(0);
  });
test('at night the hall has the night paper of the big sheet', async ({ page }) => {
  const play = await openHall(page, new Date('2026-07-15T23:30:00+02:00')); await play.click();
  await page.clock.runFor(CURTAINS);
  // inHall, onBody: background-color and background-image computed on main .cinema and on body
  expect(inHall).toEqual(onBody);
});
// in 'without JavaScript every photo of the cinema can be reached', with the other window checks
expect(s.img.top, 'in the window').toBeGreaterThanOrEqual(-0.5);
// album.test.ts, describe('Cinema')
it("the big sheet's paper is written once, as a token", () => {
  const uses = cssDeclarations().filter((d) => d.value.includes('var(--tex-page)'));
  expect(uses.map((d) => `${d.file} ${d.prop}`)).toEqual(['src/styles/tokens.css --sheet-paper']);
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run: `cd frontend && npx vitest run src/components/album/album.test.ts`; nové testy v rychlém Playwrightu (`album.spec.ts -g "ten seconds|after the ceiling|way out|night paper|every photo of the cinema"`); produkce „před“ do `$SCRATCH/8c/u6-before`.
  - Expected:
    - FAIL: dvě deklarace s `var(--tex-page)` (`base.css`, `cinema.css`); fotka bez odpovědi drží `IDS[0]`; `PHOTO_WAIT_MS` neexistuje.
    - Testy cest ven, noci a `top` projdou už dnes, hlídají kód s jednou cestou přes `done()` (Z48). Že kousnou, ukaž dočasným smazáním `for (const el of behind) el.removeAttribute('inert')`. Změnu vrať.
- [ ] **Krok 3: Implementuj podle Interfaces.**
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2 a celé `album.spec.ts -g "cinema|projection|hall"` v rychlém Playwrightu.
  - Expected: PASS.
- [ ] **Krok 5: Spusť `make check`, `make perf` a porovnej produkci.**
  - Expected: PASS. Liší se JS kina, CSS (tokeny a `base.css` jdou na každou stránku) a odkazy na ně. Text stránek ne. Rozpočet kina platí.
- [ ] **Krok 6: Commit.** `fix: the cinema waits ten seconds at most, the hall reads the sheet's paper token (Z47, Z48, Z145)`

### Úkol 7: Světlo a papír v CSS (Z16, Z17, Z36, Z136, Z137)

**Files:**
- Modify:
  - `frontend/src/components/materials/materials.css`:
    - `.m` (`:13-20`): `--mask-fit: contain`;
    - `:396-398`: `mask-size: var(--mask-fit)`;
    - `:518`: hrana kartonu;
    - `:949-952`: papírová páska
  - `DESIGN.md:553` (§ Hardware, papírová páska)
  - `frontend/tools/light-audit.test.ts:123-160` (`fixedLight`)
- Test:
  - `frontend/tools/light-audit.test.ts`
  - `frontend/src/components/materials/materials.test.ts:813-814`
  - `frontend/tests/shots/lab.spec.ts` (test „renders without console errors“ pro každou stránku)
  - `frontend/tests/shots/lighting.spec.ts`
  - `frontend/tests/shots/hero.spec.ts` (`test.describe('the still collage')`)

**Interfaces:**
- Consumes: `lightFindings(declarations)` a `parseCss` v `light-audit.test.ts`; `openAt`, `NOON`, `DUSK`, `LATE`, `lightDx` v `lighting.spec.ts`.
- Produces:
  - `fixedLight` dostane dva důvody:
    - `brightness(<n>)` s n < 1 (číslo i procenta) → dnešní zpráva `` `${m[0]} is a fixed face brightness: use --face-*-light` ``. Nahradí dnešní pravidlo jen pro 0,9 a 0,62. Zesvětlení nad 1 (`brightness(1.06)` u tisku) zůstává povolené.
    - hodnota s `drop-shadow(` bez `var(--light-d` mimo `LIGHT_HOME` → `'a shadow that does not read the light: use --lift-N'`.
  - `materials.css`:
    - `.m { --mask-fit: contain; }` u ostatních resetů vnořeného materiálu;
    - `.m-cardboard > .m__lift > .m__edge { filter: brightness(var(--face-bottom-light)); }`;
    - `.m__fastener--paper { filter: var(--lift-1); }`.
  - `DESIGN.md` § Hardware, papírová páska: „stín `var(--lift-1)`: kontaktní vrstva a ambientní ke světlu, jako papír přilepený na papír“. Pevná hodnota zmizí.
  - `lab.spec.ts`: po kontrole přetečení má každý `.m-paper--sheet:is(.edge-torn, .edge-deckle, .edge-pinking) > .m__lift > .m__paper` `padding-top` větší než 0. Zpráva: `` `${path}: a torn, deckle or pinking sheet lost its padding (a --paper-pad of two values?)` `` (Z16).

- [ ] **Krok 1: Napiš padající testy.**

```ts
// light-audit.test.ts
it('catches a fixed shade and a shadow that does not read the light', () => {
  const found = (css: string, file = 'x.css') => lightFindings(parseCss(css, file).declarations);
  expect(found('.a { filter: brightness(0.72); }')).toEqual([
    'x.css:1 filter: brightness(0.72) — brightness(0.72) is a fixed face brightness: use --face-*-light']);
  expect(found('.a { filter: brightness(85%); }')).toHaveLength(1);
  expect(found('.a { filter: contrast(0.88) saturate(0.7) brightness(1.06); }')).toEqual([]);
  expect(found('.a { filter: brightness(var(--face-bottom-light)); }')).toEqual([]);
  expect(found('.a { filter: drop-shadow(0 1px 1.5px rgb(var(--shadow-rgb) / 0.28)); }')).toEqual([
    'x.css:1 filter: drop-shadow(0 1px 1.5px rgb(var(--shadow-rgb) / 0.28)) — a shadow that does not read the light: use --lift-N']);
  expect(found(':root { --lift-1: drop-shadow(0 0 0.25px rgb(var(--shadow-rgb) / 0.3)); }', 'src/styles/tokens.css')).toEqual([]);
});
// materials.test.ts, in place of expect(CLASSIC_CAPTION_LINE).toBe('2.1rem')
it('the line of a caption under a classic print is what the styles give it', () => {
  // note: the last argument of the clamp of --text-note in tokens.generated.css (rem);
  // lineHeight: line-height of `.m-instax > .m__caption`; margin: margin-block-start of
  // `.m-instax--classic > .m__caption` (em), both by parseCss of materials.css
  expect(CLASSIC_CAPTION_LINE.endsWith('rem')).toBe(true);
  expect(parseFloat(CLASSIC_CAPTION_LINE)).toBeCloseTo(note * (lineHeight + margin), 5);
});
// lighting.spec.ts
test('paper tape casts two shadows toward the light', async ({ page }, testInfo) => {
  for (const [time, name] of [[NOON, 'day'], [DUSK, 'evening'], [LATE, 'night']] as const) {
    await openAt(page, time);
    // the first .m__fastener--paper on the landing; a screenshot of the note it holds
    // → lab-shots/tape/<project>-<name>.png, before the assertions
    expect(drops).toHaveLength(2);                          // drop-shadow() in its computed filter
    expect(Math.sign(ambientDx)).toBe(Math.sign(await lightDx(page))); // the second one follows the light
  }
});
// hero.spec.ts, test.describe('the still collage')
test('a material inside the beach keeps its own mask fit', async ({ page }) => {
  await open(page);
  // append <div class="m m-paper--shape"><div class="m__lift"><div class="m__paper"></div></div></div>
  // into .hero-beach .m-cardboard--cutout .m__paper and read getComputedStyle(paper).maskSize
  expect(fit).toBe('contain');
});
```

- [ ] **Krok 2: Spusť, ulož snímky „před“ a sestav produkci „před“.**
  - Run:
    - `cd frontend && npx vitest run tools/light-audit.test.ts src/components/materials/materials.test.ts`;
    - v rychlém Playwrightu `lighting.spec.ts -g "paper tape"`, `hero.spec.ts -g "mask fit"`, `lab.spec.ts -g "renders"`;
    - produkce „před“ do `$SCRATCH/8c/u7-before`.
  - Expected: FAIL.
    - Celoplošný test světla najde `materials.css:518 brightness(0.72)` a `materials.css:951 drop-shadow(…)`.
    - Páska má jeden `drop-shadow`.
    - `maskSize` je `100% 100%`.
    - Test popisku projde už dnes. Že kouše, ukaž dočasným `margin-block-start: 0.5em`. Změnu vrať.
    - Kontrola okraje v `lab.spec.ts` projde už dnes, je to hlídač (Z16). Že kouše, ukaž dočasným `--paper-pad: var(--space-s) var(--space-m)` u `.paper-note` v `Note.astro` (lísteček s natrženým okrajem v labu). Změnu vrať.
  - Do `$SCRATCH/8c/before/` zkopíruj `lab-shots/tape/*.png` a `lab-shots/site-landing-{mobile-390,desktop-1440}.png` (hrana kartonu v hero).
- [ ] **Krok 3: Implementuj podle Interfaces.** Komentář u hrany kartonu řekne, že kopie ukazuje spodní stěnu ve stínu.
- [ ] **Krok 4: Spusť a porovnej snímky.**
  - Run: stejné jako v kroku 2, po novém sestavení labu.
  - Expected:
    - PASS.
    - Páska vrhá stín ke světlu, večer na druhou stranu.
    - Hrana pláže a dalších kartonových tvarů je o kus tmavší (0,61 ve dne místo 0,72).
    - Oba páry snímků (páska ve třech časech, hlavní stránka 390 a 1440) jmenuj v reportu s plnou cestou. Jsou to místa pro vkus majitele.
- [ ] **Krok 5: Spusť `make check` a porovnej produkci.**
  - Expected: PASS. Liší se jen CSS (`materials.css` jde na každou stránku) a odkazy na něj.
- [ ] **Krok 6: Commit.** `fix: paper tape and cardboard edges take the light from tokens, the light audit sees both (Z16, Z17, Z36, Z136, Z137)`

### Úkol 8: Mezery v testech nástěnky, alba a lišty o cookies (Z32, Z43, Z54)

**Files:**
- Modify:
  - `frontend/src/lib/board.ts:125`
  - `frontend/src/components/materials/Instax.astro`: řádky komentářů delší než 100 znaků se zalomí
- Test:
  - `frontend/src/lib/board.test.ts`
  - `frontend/src/components/materials/materials.test.ts`
  - `frontend/tests/shots/album.spec.ts:997-1000`
  - `frontend/tests/shots/site.spec.ts`: `test.describe('the cookie note')` a `test.describe('the privacy page')`

**Interfaces:**
- Consumes: `boardItems`, `many`, `TODAY` z `board.test.ts`; `render` a `photoFor` (`src/lib/photos.ts`); `settled` z `helpers.ts`.
- Produces:
  - `board.ts`: volby upevnění jsou `[...new Set<BoardFastener>([NATURAL[item.kind], 'tape', 'none'])]`. Hromádka tak nezkouší pásku dvakrát, výsledek se nemění.
  - `album.spec.ts`: smyčka oken testu `a photo in the quick viewer keeps its shape and fits the window` dostane `{ width: 1024, height: 2400 }`. Strop 1 500 px se tak měří i na vysokém okně.

- [ ] **Krok 1: Napiš testy.**

```ts
// board.test.ts
it('the fasteners give way in order: pins, then tape, then nothing', () => {
  const order = (stitek: 'akce' | 'fotky') =>
    boardItems(many(stitek, 30), [], TODAY).map((i) => i.fastener[0]).join('');
  expect(order('akce')).toBe('ppppttnn'.repeat(4).slice(0, 30));
  expect(order('fotky')).toBe('ttttttnn'.repeat(4).slice(0, 30));
});
// materials.test.ts
it('an Instax without widths and sizes asks for 320, 640 and 960 px', async () => {
  const html = await render(Instax, { src: photoFor('sample-instax.jpg'), alt: 'a' }); // 1200 px wide
  // imgSrcsetWidths: the numbers of the `<n>w` descriptors in the srcset of the <img>, in order
  expect(imgSrcsetWidths(html)).toEqual([320, 640, 960]);
  expect(html).toContain('sizes="(max-width: 640px) 90vw, 420px"');
});
// site.spec.ts, the cookie note (desktop-1440 only: a press with the mouse)
test('pressing Rozumím moves it 2° and 3 px at most from where it rests', async ({ page }) => {
  // /kontakty/ as a first visit; rotate and translate of the PaperButton, computed, at rest;
  // mouse down on its middle, settled(page, '.cookie-note'), the same again; mouse up
  expect(Math.abs(pressed.rotate - rest.rotate)).toBeLessThanOrEqual(2);
  expect(Math.hypot(pressed.x - rest.x, pressed.y - rest.y)).toBeLessThanOrEqual(3);
});
// site.spec.ts, the privacy page
test('no words of a source comment in privacy.md reach the page', async ({ page }) => {
  // every [//]: # '…' comment of privacy.md; the HTML of the page has none of their first 40 characters
});
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run src/lib/board.test.ts src/components/materials/materials.test.ts`; v rychlém Playwrightu `album.spec.ts -g "fits the window"`, `site.spec.ts -g "Rozumím|source comment"`.
  - Expected: PASS. Všechno jsou hlídače dnešního chování. Že kousnou, ukaž dočasnými změnami a každou vrať:
    - v `board.ts` volby `['none', 'tape']` → test pořadí spadne;
    - v `Instax.astro` `widths = [320, 640]` → test výchozích šířek spadne;
    - v `quick-viewer.css` `48rem` → `96rem` → okno 1024 × 2400 spadne na 1 500 px;
    - komentář `[//]: # '…'` v `privacy.md` přepsaný na odstavec → test zdrojů spadne.
- [ ] **Krok 3: Uprav `board.ts` a komentáře `Instax.astro` podle Interfaces.**
- [ ] **Krok 4: Spusť `make check` a porovnej produkci.**
  - Run: stejné jako v kroku 2, `make check` a `diff -rq` produkce před a po.
  - Expected: PASS, žádný rozdíl.
- [ ] **Krok 5: Commit.** `test: board fasteners in order, Instax defaults, a tall viewer, Rozumím and the privacy sources (Z32, Z43, Z54)`

### Úkol 9: Titulky, popisy a typy stránek (Z59, Z60, Z61, Z67, A10)

**Files:**
- Modify:
  - `frontend/src/i18n/cs.json`: `pages.aktuality.popis`, `pages.galerie.popis`, nové `pages.keStazeni.nazevBezDokumentu`
  - `frontend/src/lib/descriptions.ts`: `downloadsTitle`
  - `frontend/src/pages/ke-stazeni/index.astro:25`
  - `frontend/src/layouts/Layout.astro:54, 103`
  - `frontend/src/pages/_landing.astro:62`, `frontend/src/pages/tabor/[rok].astro:39`
  - `frontend/src/lib/routes.ts`: `siteOrigin`
  - `frontend/src/components/PhotoFrame.astro:34-37, 58-64`
  - `frontend/src/lib/schemas.ts:113, 265, 275` (telefon)
- Test:
  - `frontend/src/lib/descriptions.test.ts`
  - `frontend/src/lib/content-files.test.ts`
  - `frontend/src/components/album/album.test.ts`
  - `frontend/tools/routes.test.ts`
  - `frontend/src/lib/content.test.ts`

**Interfaces:**
- Consumes: `frontMatter` z `tools/lib/front-matter.ts` (Úkol 1); `pageTitle` z `lib/title.ts`; `render` a `photoFor` v `album.test.ts`.
- Produces:
  - `downloadsTitle(hasDocuments: boolean): string` v `descriptions.ts`: s dokumenty `cs.pages.keStazeni.nazev`, bez nich `cs.pages.keStazeni.nazevBezDokumentu`. Stránka ho volá místo `cs.pages.keStazeni.nazev`.
  - Texty v `cs.json` podle rozhodnutí 16. **Místa pro vkus majitele.**
  - `<slot name="head" />` v `Layout.astro` zmizí, nic ho nepoužívá (Z67).
  - `siteOrigin(site: URL | undefined): string` v `routes.ts`: `site.href`, bez `site` → `Error('astro.config.ts sets no site: canonical addresses and data blocks need it')`. Nahradí `Astro.site!.href` na třech místech z Files.
  - `PhotoFrame.astro`, bez `as`:
    - `DEVICES = { drone: DroneShot, gopro: GoProShot, dslr: DslrShot }`;
    - `isDevice(frame: Frame): frame is keyof typeof DEVICES`;
    - rámeček, který není tisk, film ani přístroj, vyhodí `` Error(`PhotoFrame: no frame "${ramecek}"`) ``.
  - `phone = z.string().regex(/^(\+\d{1,3} )?\d{3} \d{3} \d{3}$/, 'a phone is written 736 210 687, or +421 900 111 222')` ve `schemas.ts` pro `telefon` člena týmu, kontaktu a bloku Během tábora.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// descriptions.test.ts
it('the title of Ke stažení promises documents only once they are out', () => {
  expect(downloadsTitle(true)).toBe(cs.pages.keStazeni.nazev);
  expect(downloadsTitle(false)).not.toMatch(/dokument/i);
  expect(pageTitle(downloadsTitle(false)).length).toBeLessThanOrEqual(60);
});
// content-files.test.ts; articles: readdirSync(new URL('articles/', root)) without .md;
// albums: values('gallery') as { externi?: string; fotky: { draft?: boolean }[] }[]
it('the description of the board says brigáda in the number of brigades it has', () => {
  const brigades = articles.filter((id) => id.startsWith('brigada')).length;
  expect(cs.pages.aktuality.popis).toMatch(brigades > 1 ? /\bbrigády\b/ : /\bbrigáda\b/);
});
it('the description of the gallery names Rajče while an album lives there, and no game it has no photo of', () => {
  if (albums.some((a) => a.externi)) expect(cs.pages.galerie.popis).toMatch(/Rajč/);
  if (!albums.some((a) => a.fotky.some((f) => !f.draft)))
    expect(cs.pages.galerie.popis).not.toMatch(/celotáborov|táborové dny/);
});
// album.test.ts
describe('PhotoFrame', () => {
  it.each([['instax', 'm-instax'], ['classic', 'm-instax--classic'], ['drone', 'm-drone'],
    ['gopro', 'm-gopro'], ['dslr', 'm-dslr'], ['film', 'm-film']])('a %s frame draws %s', async (ramecek, cls) => {
    // foto { soubor: 'sample-instax.jpg', alt: 'a', ramecek }
    expect(html).toContain(cls);
  });
  it('a frame it does not know stops the build with its name', async () => {
    await expect(render(PhotoFrame, { foto: { soubor: 'sample-instax.jpg', alt: 'a', ramecek: 'polaroid' as never } }))
      .rejects.toThrow('PhotoFrame: no frame "polaroid"');
  });
});
// routes.test.ts
it('the origin of the site comes from astro.config.ts, or the build stops', () => {
  expect(siteOrigin(new URL('https://dt-maledivy.cz'))).toBe('https://dt-maledivy.cz/');
  expect(() => siteOrigin(undefined)).toThrow(/astro.config.ts sets no site/);
});
// content.test.ts, in 'the schema refuses what would mislead a parent'
it('a phone is written in groups of three, with or without its country', () => {
  // teamSchema.safeParse of a member of team.json with each telefon
  expect(okPhone('736 210 687')).toBe(true);
  expect(okPhone('+421 900 111 222')).toBe(true);
  expect(okPhone('736210687')).toBe(false);
  expect(okPhone('736 210 68')).toBe(false);
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run: `cd frontend && npx vitest run src/lib/descriptions.test.ts src/lib/content-files.test.ts src/components/album/album.test.ts tools/routes.test.ts src/lib/content.test.ts`; produkce „před“ do `$SCRATCH/8c/u9-before`.
  - Expected: FAIL. Chybí `downloadsTitle` a `siteOrigin`, popis Aktualit má „brigády“, popis Galerie nemá Rajče, `polaroid` nic nevyhodí, `736210687` projde.
- [ ] **Krok 3: Implementuj podle Interfaces.**
- [ ] **Krok 4: Spusť `make check` a porovnej produkci.**
  - Run: stejné jako v kroku 2, `make check` a `diff -rq` produkce před a po.
  - Expected:
    - PASS. `checkPageHeads` přijme nové délky (titulek 50, popisy 91 a 93 znaků).
    - Liší se jen `ke-stazeni/index.html` (titulek a jeho kopie v `og:title`), `aktuality/index.html` a `galerie/index.html` (popis a jeho kopie). Odstranění slotu nic nezmění.
- [ ] **Krok 5: Commit.** `fix: titles and descriptions say what the pages show, no cast in PhotoFrame (Z59–Z61, Z67, A10)`

### Úkol 10: Hlídače sestavení (Z42, Z143, Z144, Z145)

**Files:**
- Modify:
  - `frontend/tools/site-check.ts:84-146`: `attribute`, `checkInlineScripts`, `checkBuiltSite`, komentář u hlavového skriptu (`:92`)
  - `frontend/tools/docker-context.test.ts`
  - `frontend/tools/nginx-conf.test.ts:82-94`
  - `frontend/tools/fetch-weather.test.ts`
  - `frontend/tools/layers.test.ts:205-270`
- Test: `frontend/tools/site-check.test.ts` a soubory výše.

**Interfaces:**
- Consumes: `page(path, html)`, `nothingElse` a `head` ze `site-check.test.ts`; `leavingFrontend`, `OUTSIDE` z `docker-context.test.ts`.
- Produces:
  - `attribute(html, name)` čte hodnoty ve dvojitých i jednoduchých uvozovkách i bez nich (`name=value` do mezery nebo `>`), v pořadí zdroje.
  - `checkBuiltSite` navíc:
    - `` `${path}: id "${id}" twice` `` pro každé id, které je na stránce víc než jednou, jednou za id, v pořadí prvního výskytu (Z42);
    - chybějící soubory čte i z každého kandidáta `imagesrcset` a z každého `url(…)` v atributu `style` (bez uvozovek), se stejným pravidlem jako `src` (Z143).
  - `checkInlineScripts`: `` `${path}: a javascript: URL the CSP will block (${attribute})` `` pro každý atribut počáteční značky, jehož hodnota (po uvozovce a mezerách) začíná `javascript:`. Nahradí dnešní hlášku jen pro `href`; očekávání testu z plánu 8B se upraví.
  - Komentář u `checkInlineScripts` cituje ADR 0005, 0008 a 0020, ne 0016 (Z145).
  - `leavingFrontend(file, source)` čte navíc (Z144):
    - CSS `@import '…'` a `@import url('…')`, relativně ke složce souboru;
    - první řetězec volání `readFileSync|existsSync|readdirSync|statSync|globSync(`, když začíná `../`, od `frontend/` (pracovní složka sestavení);
    - `new URL('…', config.root)`, od `frontend/`.

    `walk` bere i `.css`. `OUTSIDE` dostane `'ops/redirects.map': 'read behind existsSync by integrations/site-check.ts: a build without it skips the check of the old addresses (Docker), make check runs it'`. Hlavička testu řekne, co čte.
  - `nginx-conf.test.ts`: `WEEK: Record<string, string>` = `brand`, `edges`, `textures`, každá s důvodem (pevná jména souborů), a `NOT_WEEK: Record<string, string>` = `{}`. Nová složka `public/` test shodí, dokud se nezapíše do jednoho z nich (Z145).
  - `fetch-weather.test.ts`: každou složku z `mkdtempSync` smaže `afterEach` přes `rmSync(dir, { recursive: true, force: true })` (Z145).
  - `layers.test.ts`: testy `rootOverrides` jdou z `describe('!important')` do `describe('the root of a later layer')` (Z145).

- [ ] **Krok 1: Napiš padající testy.**

```ts
// site-check.test.ts
it('an id twice on a page is refused, once for each id', () => {
  expect(checkBuiltSite([page('/', '<nav id="site-menu"></nav><li id="site-menu"></li><p id=a></p><p id="a"><b id="a">')], nothingElse))
    .toEqual(['/: id "site-menu" twice', '/: id "a" twice']);
});
it('reads attributes in single quotes and without quotes', () => {
  expect(checkBuiltSite([page('/', "<img src='/a.webp'><img src=/b.webp>")], nothingElse))
    .toEqual(['/: missing file /a.webp', '/: missing file /b.webp']);
});
it('a preload and an inline style name pictures too', () => {
  expect(checkBuiltSite([page('/', `<link rel="preload" as="image" imagesrcset="/p1.webp 1x, /p2.webp 2x"><div style="background-image: url('/c.webp')">`)], nothingElse))
    .toEqual(['/: missing file /p1.webp', '/: missing file /p2.webp', '/: missing file /c.webp']);
});
it('a javascript: URL in any attribute is refused', () => {
  expect(checkInlineScripts([page('/', `<a href="javascript:x()"><iframe src='javascript:y'><form action=javascript:z>`)], head))
    .toEqual(['/: a javascript: URL the CSP will block (href)', '/: a javascript: URL the CSP will block (src)',
      '/: a javascript: URL the CSP will block (action)']);
});
// docker-context.test.ts
it('sees a CSS import, a read of the file system and a URL from the root that leave', () => {
  expect(leavingFrontend('src/styles/x.css', "@import '../../../a.css';\n@import url(\"../../../b.css\");"))
    .toEqual(['src/styles/x.css:1 ../../../a.css', 'src/styles/x.css:2 ../../../b.css']);
  expect(leavingFrontend('integrations/x.ts', "readFileSync('../ops/a.map');\nexistsSync('src/a');\nnew URL('../docs/', config.root);"))
    .toEqual(['integrations/x.ts:1 ../ops/a.map', 'integrations/x.ts:3 ../docs/']);
});
// nginx-conf.test.ts
it('every folder of public/ is cached for a week or says why not', () => {
  // each folder of frontend/public in exactly one of WEEK, NOT_WEEK
});
it('the week of nginx.conf is the list WEEK', () => {
  expect(weekFolders(conf).sort()).toEqual(Object.keys(WEEK).sort());
});
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/site-check.test.ts tools/docker-context.test.ts tools/nginx-conf.test.ts tools/fetch-weather.test.ts tools/layers.test.ts`
  - Expected: FAIL.
    - Zdvojené id ani jednoduché uvozovky se nečtou.
    - `javascript:` mimo `href` projde.
    - Celoplošný test Dockeru najde `integrations/site-check.ts:99 ../ops/redirects.map`.
    - `WEEK` neexistuje.
- [ ] **Krok 3: Implementuj podle Interfaces.**
- [ ] **Krok 4: Spusť `make check` a porovnej produkci.**
  - Run: stejné jako v kroku 2, `make check` a `diff -rq` produkce před a po.
  - Expected:
    - PASS.
    - Produkční sestavení projde novými kontrolami. Zdvojené id 2026-11-15 nemělo (změřeno na `dist-perf`).
    - `ls $TMPDIR | grep weather-` po běhu Vitestu nic nového neukáže.
    - Žádný rozdíl v produkci.
- [ ] **Krok 5: Commit.** `test: the build refuses a doubled id and reads every quoting, the Docker guard reads CSS and fs paths (Z42, Z143, Z144, Z145)`

### Úkol 11: Dokumentace, hlídač cest a odškrtnutí (Z75, Z142, Z145)

**Files:**
- Create: `docs/adr/0030-measured-weather-and-the-stored-sun.md`
- Modify:
  - `frontend/tools/docs-paths.test.ts`
  - `CLAUDE.md`: řádek `frontend/src/i18n/cs.json` v § Kde co je, § Jak pracovat bod 4, § Co hlídá nástroj
  - `docs/review/2026-11-09-code-review.md`
  - `PRODUCT.md:47`

**Interfaces:**
- Consumes: hashe commitů úkolů 1–10 (`git log --oneline main..HEAD`).
- Produces:
  - `docs-paths.test.ts` (Z75):
    - `SHORT_ROOTS: Record<string, string>` = `tools/`, `src/`, `integrations/`, `tests/` → `frontend/`; `lib/`, `scripts/`, `styles/`, `theme/` → `frontend/src/`. `lab/` zůstává adresou labu, ne souborem.
    - `pathOf(token)` vrátí cestu od kořene repa, i pro krátké kořeny (`'tools/nbsp.ts'` → `'frontend/tools/nbsp.ts'`), bez `:N` a `:N-M` na konci.
    - `lineNamed(token: string): number | null`: nejvyšší řádek, který token jmenuje (`'tools/x.ts:12-40'` → 40).
    - Nález pro řádek: `` `${doc}:${line} ${path}:${n} — the file has ${k} lines` ``.

- [ ] **Krok 1: Napiš padající test hlídače cest.**

```ts
it('reads the short paths and the line numbers of the docs', () => {
  expect(pathOf('tools/nbsp.ts')).toBe('frontend/tools/nbsp.ts');
  expect(pathOf('lib/notes.ts')).toBe('frontend/src/lib/notes.ts');
  expect(pathOf('scripts/kino.ts:12')).toBe('frontend/src/scripts/kino.ts');
  expect(pathOf('lab/brand')).toBeNull();
  expect(lineNamed('tools/x.ts:12-40')).toBe(40);
  expect(lineNamed('tools/x.ts')).toBeNull();
  expect(resolves('frontend/tools/nope.ts', ROOT)).toBe(false);
});
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/docs-paths.test.ts`
  - Expected: FAIL, krátké cesty `pathOf` dnes nevrátí. Celoplošný test pak projde: 2026-11-15 nechyběla žádná krátká cesta z `CLAUDE.md`.
- [ ] **Krok 3: Implementuj a srovnej dokumentaci.**
  - **ADR 0030** (Kontext, Rozhodnutí, Důsledky; „Datum: <dnes>. Stav: přijato. Doplňuje ADR 0028 a ADR 0020. Staré ADR se neupravují.“):
    - bod 1: déšť a sníh se měří (Z142). Od `d5aea24` je měří `frontend/tests/perf/budget.spec.ts`, rozpočet pro ně platí. Bod „Scény se `weather.json`“ z ADR 0028 § Co se neměří neplatí;
    - bod 2: poškozené písmeno volby slunce je den (Z18). Hlava i `lighting.ts` čtou `<písmeno><základ><čas>` stejně: každé písmeno kromě `n` je den. Hlava kvůli tomu nepřibírá bajty.
  - **`CLAUDE.md`:**
    - řádek `frontend/src/i18n/cs.json` a řádek `tools/i18n.test.ts` v § Co hlídá nástroj: test měří i `frontend/src/pages/*.ts` (Z145);
    - § Jak pracovat, bod 4: rychlý běh Playwrightu na 4398 má `frontend/playwright.fast.config.ts`, postup je v jeho hlavičce;
    - § Co hlídá nástroj, k dnešním řádkům:
      - `tools/light-audit.test.ts`: i pevný stín `brightness(<1)` a `drop-shadow` bez světla;
      - `tools/site-check.ts`: zdvojené `id`, hodnoty v každých uvozovkách, `imagesrcset` a `url()` ve `style`; `javascript:` v kterémkoli atributu;
      - `frontend/tools/docker-context.test.ts`: i CSS `@import`, cesty `fs` a `config.root`; výjimky `media/` a `ops/redirects.map`;
      - `tools/docs-paths.test.ts`: i krátké cesty od `frontend/` a čísla řádků;
      - `tools/nginx-conf.test.ts`: každá složka `public/` má týdenní mezipaměť, nebo důvod, proč ne;
      - `frontend/tools/lib/production-build.ts`: test Playwrightu, který čte `dist-prod`, se zastaví na chybějícím nebo starém sestavení;
      - eslint: v `tests/**` `no-floating-promises`.
- [ ] **Krok 4: Spusť.**
  - Run: `make check`.
  - Expected: PASS, i `docs-paths.test.ts`.
- [ ] **Krok 5: Commit.** `docs: ADR 0030, the docs name every new guard, docs-paths reads short paths (Z75, Z142, Z145)`
- [ ] **Krok 6: Odškrtni položky a zapiš krok.**
  - V code review dej `[x]` a „Hotovo v plánu 8C, `<hash>`.“ s commitem úkolu u položek: K4, Z8–Z14, Z16–Z20, Z32, Z33, Z34, Z36, Z42, Z43, Z47, Z48, Z54, Z59, Z60, Z61, Z67, Z75, Z97, A10, Z136–Z145.
  - Z15 podle Úkolu 5: s opravou „Hotovo“, bez ní „Neplatí: test kliku během prolnutí prošel i bez opravy, `<hash>`.“
  - Kde oprava jde jinou cestou, než navrhuje code review, připiš půlvětu:
    - Z9, Z18: pravidlo v `lighting.ts`, ADR 0030;
    - Z42: kontrola sestavení, ne seznam ve schématu;
    - Z47: token `--sheet-paper`;
    - Z137: mění i hrany kartonu v hero, ne jen lab;
    - Z138: logo a tlačítka stojí, poskočil list pod první obrazovkou (28,8 px);
    - Z142: ADR 0030, ne úprava ADR 0028.
  - U G3 a G6 připiš, co plán udělal (Úkol 1) a že zbytek je v plánu 8D, nebo zapsaný jako „nedělá se“. Přeškrtnutí a „nedělá se“ z oddílu Mimo tento plán zapíše kontrolor.
  - V `PRODUCT.md:47` přepiš řádek na „8C Zbytek kroku 8. Hotovo: …“ jednou větou o tom, co se změnilo. Pod něj přidej řádek „8D Textury, tokeny a rozdělení `site.spec.ts` (C5–C7, zbytek G3).“
- [ ] **Krok 7: Spusť a commit.**
  - Run: `make check`.
  - Expected: PASS.
  - Commit: `docs: plan 8C items ticked in the code review`.
  - `**Stav:**` tohoto plánu přepíše kontrolor po `make merge` na `hotovo (main <hash>)`.
