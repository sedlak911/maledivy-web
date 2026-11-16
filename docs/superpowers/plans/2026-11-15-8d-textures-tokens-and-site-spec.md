# Krok 8, část D: textury, tokeny a rozdělení `site.spec.ts` (8D)

**Stav:** hotovo (main b6474e6)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generátory textur mají hlídané pixely a srozumitelnou chybu. Tokeny mají jeden zdroj pravdy. `site.spec.ts` je rozdělený po oblastech, testy se při tom nezmění.

**Architecture:**
- Plán 8C vzal ze zbytku kroku 8 vše, co návštěvník uvidí, a hlídače.
- Tady zůstávají dvě věci:
  - hlídače nástrojů, které se žádné stránky netýkají (C5, C6, C7);
  - jeden velký přesun bez změny chování (G3, `site.spec.ts` má 4 440 řádků).
- Plány se dělí proto, aby přesun souboru nešel přes deset jiných úkolů. Začne až po sloučení 8C, protože 8C v `site.spec.ts` mění čtení produkčního sestavení.
- Žádný nový ADR. Vzhled produkce se nemění.

**Tech Stack:** TypeScript, Vitest, `sharp` (už ve `frontend/node_modules`), Playwright (rychlý běh na 4398), stylelint, GNU make, git.

**Spec:**
- `docs/review/2026-11-09-code-review.md`, položky C5, C6, C7 a G3 (hledej `**<id> `).
- `PRODUCT.md` § Pořadí prací, bod 8D (zapíše ho Úkol 11 plánu 8C).
- `docs/superpowers/plans/2026-11-15-8c-rest-of-step-8.md` § Mimo tento plán, co z těch položek 8C už vyřešil nebo zapsal jako „nedělá se“.

## Mimo tento plán

- **Plán 8C:** G3 (pevná čekání, `trace`, `retries`, vizuální baseline), G6, A9, A10 a C6 `isMain`.
- **Neplatí** (kontrolor odškrtne s tímto důvodem):
  - ~~C6, `generate-edges` tiše předpokládá cestu~~: cestu odvozuje od svého souboru (`resolve(fileURLToPath(import.meta.url), '../..')`), ne od pracovní složky. Argument nepotřebuje.
  - ~~C7, „generované CSS vyrábějí tři nástroje“~~: `frontend/src/styles/README.md` všechny tři jmenuje. Hlavička `tokens.css` dostane odkaz (Úkol 2).
- **Nedělá se, cena převyšuje užitek:**
  - **C5, test pixelů loga a reliéfu.** Logo se rastruje z SVG přes librsvg uvnitř `sharp` a reliéf se rozmazává v libvips. Ani jejich pixely tedy na verzi `sharp` nezávisí méně než bajty. PNG reliéfu se navíc necommituje (C4).
  - **C5, přesné připnutí `sharp`:** potřebovalo by nový lockfile, tedy stahování. Lockfile už drží `sharp` i libvips pro `npm ci`.
  - **C6, rozdělení `generate-edges.ts` a `generate-logo.ts`:** výstup hlídá `generated-files.test.ts` bajt po bajtu a zápis je krátký `writeAll` nad mapou souborů.
  - **G3, rozdělení `motion.spec.ts` (1 585 řádků), `album.spec.ts` a `hero.spec.ts` (kolem 2 300):** každý soubor je jedna oblast se sdílenými pomocníky. Rozdělení by je jen rozneslo.

## Rozhodnutí, která plán dělá

1. **C5: hlídají se pixely mezisouborů PNG, ne bajty WebP a AVIF.** Test porovná, co generátor udělá dnes, s PNG commitnutým v `frontend/src/assets/textures/`. Tedy grain, fibre, plastic a cardboard (změřeno 2026-11-15: všechny čtyři se shodují pixel po pixelu).
   - Povýšení `sharp`, které změní jen kódování, test projde.
   - Změna dlaždice ho shodí.
2. **C6: chybějící zdroj fotografické textury řekne, odkud ho vzít.** Platí pro `import-texture` i `generate-relief`.
3. **C7: rampa stínů se čte z tabulky v `DESIGN.md` § Elevation & Depth.** Test ji nemá opsanou.
4. **C7: každá URL `--tex-*` míří na soubor, který generátor zapisuje. Každý soubor v `public/textures/` čte token, nebo má důvod.**
   - `relief-light-1024.webp` (105 kB) dnes nic nečte. Plán ho zapíše s důvodem: list má jediný volný pseudoelement a ten nese stinnou stranu.
   - Smazat ho, nebo ho nechat, je **na majiteli**.
5. **C7: prefixy vlastních vlastností jsou pole `TOKEN_GROUPS` ve `stylelint.config.js`.**
   - Skupina, kterou žádné `--jméno` v `src/` nepoužívá, z pole zmizí.
   - Změřeno 2026-11-15: `ambient`, `depth`, `section`, `reveal`, `note`, `body`, `cast`, `table`, `desk`.
   - `depth` zůstává sloupcem tabulky v `DESIGN.md`, vlastní vlastnost z něj dnes nic nedělá. Kdo ji zavede, skupinu vrátí.
6. **G3: `site.spec.ts` drží testy, které jmenují ADR, ostatní jdou do souborů po oblastech.**
   - ADR 0018, 0019, 0020, 0024 a 0025 jmenují testy v `tests/shots/site.spec.ts`. Staré ADR se neupravují, takže ty testy zůstanou tam.
   - Názvy testů se nemění. Mění se jen soubor, ve kterém leží.

## Global Constraints

- **Nic se nestahuje ani neinstaluje.** Zakázané jsou:
  - `npm install`, `npx <nový balíček>`, `npx playwright install`;
  - `docker pull` i `docker build`.

  Úkol 1 nespouští `npm run textures`, testy dlaždice staví samy v paměti.
- **Porty:**
  - 4321 je tabu, ani ho neotvírej;
  - rychlý Playwright jen na 4398;
  - `make perf` jen na 4396;
  - `serve-dist.mjs` vždy dostane port výslovně.
- **Rychlý Playwright:**
  1. Čte-li test produkční sestavení: `cd frontend && LAB_ENABLED= npx astro build --outDir node_modules/.cache/dist-prod`.
  2. `cd frontend && LAB_ENABLED=1 npx astro build && (nohup node tools/serve-dist.mjs 4398 dist > /dev/null 2>&1 &)`.
  3. `npx playwright test -c playwright.fast.config.ts <spec> -g "<název>"`.
  4. Na konci `pkill -f "serve-dist.mjs 4398"`.

  Po každé změně zdroje sestav znovu.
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
- **ADR:** plán žádný nepíše. Kdyby oprava měnila rozhodnutí z ADR, zastav a zeptej se kontrolora.
- **Vzhled produkčních stránek se nemění.** Ověř to porovnáním produkčního sestavení před a po:
  1. před první úpravou `LAB_ENABLED= npx astro build --outDir $SCRATCH/8d/u<N>-before`;
  2. na konci totéž do `…-after`;
  3. `diff -rq` obou složek.

  Rozdíl nesmí být žádný.
- **Obsah se nevymýšlí.**
- **Jazyk:**
  - próza v `.md` česky, bez rodových tvarů u majitele;
  - identifikátory, komentáře, názvy testů a commity anglicky.

## Review Focus

1. **Povýšení `sharp`, po kterém někdo nejdřív spustí `npm run textures`.**
   - Generátor přepíše i PNG, test pixelů pak srovná dlaždici sama se sebou a projde vždy.
   - Postup v `SOURCES.md` proto pouští testy pixelů **před** generátorem.
   - Test: Úkol 1, `'the steps after a sharp upgrade run the pixel tests before the generators'`.
2. **Token, který míří na dlaždici v jiném formátu, než generátor píše** (`grain-1024.avif`). Stránka by dostala 404 a list by ztratil zrno.
   - Test: Úkol 2, `'every texture a token names is a file the generators write'`.
3. **Řádek tabulky v `DESIGN.md`, který parser nepřečte.** Test stínů by tiše prošel nad prázdným polem.
   - Test: Úkol 2, `'a table without a lift stops the test, it does not pass on nothing'`.
4. **Test, který se při přesunu ztratí, nebo zdvojí.**
   - Test: Úkol 3, porovnání seznamu `--list` před a po.
5. **Pomocník sdílený mezi oblastmi, který zůstane jen v jednom souboru** (`open`, `noNotice`, `content`). Soubor, který ho volá, by nešel přeložit.
   - Test: Úkol 3, `make lint` (`astro check` a eslint) a plný běh všech `site*.spec.ts`.

---

### Úkol 1: Pixely textur a chybějící zdroj (C5, C6)

**Files:**
- Create: `frontend/tools/lib/source-file.ts`, `frontend/tools/lib/source-file.test.ts`
- Modify:
  - `frontend/tools/import-texture.ts` (`writeAll`, čtení zdroje)
  - `frontend/tools/generate-relief.ts` (`writeAll`, čtení zdroje)
  - `frontend/public/textures/SOURCES.md` (nový odstavec na konci)
  - `CLAUDE.md`, řádek „Všechny generované assety (textury, okraje, tokeny) jsou deterministické…“ v § Pravidla
- Test:
  - `frontend/tools/generate-textures.test.ts`
  - `frontend/tools/import-texture.test.ts`
  - `frontend/tools/lib/source-file.test.ts`

**Interfaces:**
- Consumes:
  - `generateTexture(kind)`, `TEXTURE_SOURCES_DIR`, `TEXTURE_SIZE` z `generate-textures.ts`;
  - `importTexture(src, spec)`, `TEXTURE_SOURCES` z `import-texture.ts`;
  - `RELIEF` z `generate-relief.ts` (má `height`, `license`, `url`).
- Produces:
  - `readSource(file: string, from: URL, origin: { license: string; url?: string }): Buffer` v `tools/lib/source-file.ts`:
    - čte `new URL(file, from)`;
    - při `ENOENT` vyhodí `` Error(`missing source ${path}: get it from ${origin.url ?? 'the address in public/textures/SOURCES.md'} (${origin.license})`) ``, kde `path` je `fileURLToPath(new URL(file, from))`;
    - jinou chybu pustí dál.
  - `import-texture` a `generate-relief` čtou zdroj přes `readSource(spec.file, new URL(import.meta.url), spec)` a `readSource(RELIEF.height, new URL(import.meta.url), RELIEF)`.

- [ ] **Krok 1: Napiš testy.**

```ts
// source-file.test.ts (a tool file in tmpdir(), removed in afterEach)
it('a missing source says where to get it', () => {
  expect(() => readSource('sources/none.jpg', tool, { license: 'CC0 1.0', url: 'https://ambientcg.com/view?id=X' }))
    .toThrow(/missing source .*sources\/none\.jpg: get it from https:\/\/ambientcg\.com\/view\?id=X \(CC0 1\.0\)/);
  expect(() => readSource('sources/none.jpg', tool, { license: 'CC0 1.0' }))
    .toThrow(/the address in public\/textures\/SOURCES\.md/);
});
it('reads a source that is there, and lets any other error through', () => {
  expect(readSource('sources/a.jpg', tool, { license: 'CC0 1.0' }).toString()).toBe('jpg');
  expect(() => readSource('sources', tool, { license: 'CC0 1.0' })).toThrow(/EISDIR/);
});
// generate-textures.test.ts (raw pixels: sharp(png).raw().toBuffer())
it.each(['grain', 'fibre', 'plastic'] as const)(
  '%s: the PNG in src/assets/textures is what the generator makes, pixel for pixel', async (kind) => {
    const made = await pixels(await generateTexture(kind));
    const kept = await pixels(readFileSync(join(TEXTURE_SOURCES_DIR, `${kind}-${TEXTURE_SIZE}.png`)));
    expect(Buffer.compare(made, kept),
      `${kind}: the tile changed; after a sharp upgrade that is sharp, not the generator (SOURCES.md)`).toBe(0);
  });
// import-texture.test.ts, the same for cardboard: importTexture(readSource(...), TEXTURE_SOURCES.cardboard)
// against src/assets/textures/cardboard-1024.png; the message names the JPEG decoder in sharp
// generate-textures.test.ts
it('the steps after a sharp upgrade run the pixel tests before the generators', () => {
  const steps = readFileSync('public/textures/SOURCES.md', 'utf8');
  const tests = steps.indexOf('npx vitest run tools/generate-textures.test.ts tools/import-texture.test.ts');
  expect(tests).toBeGreaterThan(-1);
  expect(tests).toBeLessThan(steps.indexOf('npm run textures', tests));
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run:
    - `cd frontend && npx vitest run tools/lib/source-file.test.ts tools/generate-textures.test.ts tools/import-texture.test.ts`;
    - `LAB_ENABLED= npx astro build --outDir $SCRATCH/8d/u1-before`.
  - Expected:
    - FAIL: `readSource` neexistuje, `SOURCES.md` postup nemá.
    - Testy pixelů projdou už dnes, jsou to hlídače. Že kousnou, ukaž dočasným `sd: 8` v `TEXTURE_SOURCES.cardboard` (test kartonu spadne) a dočasnou změnou seedu grainu (test grainu spadne). Obojí vrať.
- [ ] **Krok 3: Implementuj podle Interfaces a napiš postup.**
  - `SOURCES.md`, odstavec „Po povýšení `sharp`“ v tomto pořadí:
    1. `cd frontend && npx vitest run tools/generate-textures.test.ts tools/import-texture.test.ts` nad commitnutými PNG;
    2. projde-li, pixely dlaždic jsou stejné; až pak `npm run textures`;
    3. změněné WebP a AVIF jdou do commitu s verzí `sharp` ve zprávě;
    4. spadne-li test pixelů, změnila se dlaždice: prohlédni ji v labu, než ji přepíšeš.

    Logo a reliéf test pixelů nemají (rastrují se uvnitř `sharp`), jejich změnu ukáže `git diff` a lab.
  - `CLAUDE.md`, ten řádek: „…a commitují se. Pixely textur hlídají testy proti PNG v `frontend/src/assets/textures/`. Bajty WebP a AVIF závisí na verzi `sharp`, postup po povýšení je v `frontend/public/textures/SOURCES.md`.“
- [ ] **Krok 4: Spusť.**
  - Run: stejný Vitest jako v kroku 2 a `git status`.
  - Expected: PASS. `git status` neukáže změněnou dlaždici v `public/textures/` ani v `src/assets/textures/`.
- [ ] **Krok 5: Spusť `make check` a porovnej produkci.** Expected: PASS, žádný rozdíl.
- [ ] **Krok 6: Commit.** `test: texture tiles are guarded pixel for pixel, a missing source says where to get it (C5, C6)`

### Úkol 2: Jeden zdroj pravdy pro tokeny (C7)

**Files:**
- Create: `frontend/tools/lib/lift-table.ts`, `frontend/tools/lib/lift-table.test.ts`
- Modify:
  - `frontend/tools/generate-relief.ts` (`writeAll`: jména dlaždic z `RELIEF_TILES`)
  - `frontend/stylelint.config.js:62-65`
  - `frontend/src/styles/tokens.css:1-6` (hlavička)
  - `CLAUDE.md` § Co hlídá nástroj, řádek s `tools/dead-tokens.test.ts`
- Test: `frontend/tools/tokens-css.test.ts`

**Interfaces:**
- Consumes:
  - `TEXTURE_KINDS`, `TEXTURE_OUTPUT`, `TEXTURE_SIZE` z `generate-textures.ts`;
  - `TEXTURE_SOURCES` z `import-texture.ts`;
  - `RELIEF` z `generate-relief.ts`;
  - `cssDeclarations()` z `tools/lib/css-walk.ts`.
- Produces:
  - `liftRamp(markdown: string): { n: number; D: number; blur: number; alpha: number }[]` v `tools/lib/lift-table.ts`:
    - čte řádky liftů 1 až 5 tabulky v § Elevation & Depth;
    - ze třetího sloupce bere `D <n> px, blur <n> px, α.<nn>` (desetinná čárka i tečka);
    - chybí-li lift nebo jeho čísla, vyhodí `` Error(`DESIGN.md § Elevation & Depth: no lift ${n} in the table`) ``.
  - `RELIEF_TILES = ['relief-shade', 'relief-light'] as const` exportované z `generate-relief.ts`. `writeAll` je píše z něj.
  - `stylelint.config.js`:
    - `export const TOKEN_GROUPS: string[]`;
    - `custom-property-pattern` je `` `^(${TOKEN_GROUPS.join('|')})(-[a-z0-9]+)*$` `` se stejnou zprávou.
  - `tokens-css.test.ts`: `UNREAD_TEXTURES: Record<string, string>` = `{ 'relief-light-1024.webp': 'the light half of the paper relief: a sheet has one free pseudo-element and it carries the shade (DESIGN.md § Reliéf papíru)' }`.
  - Hlavička `tokens.css`: generované tokeny jsou ve třech souborech (`tokens.generated.css`, `edges.generated.css`, `motion.generated.css`), každý se svým příkazem; seznam vede `src/styles/README.md`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// lift-table.test.ts
it('reads the five lifts of the table in DESIGN.md', () => {
  expect(liftRamp(readFileSync(DESIGN_MD, 'utf8'))).toEqual([
    { n: 1, D: 2, blur: 2, alpha: 0.24 }, { n: 2, D: 4, blur: 4, alpha: 0.26 },
    { n: 3, D: 7, blur: 7, alpha: 0.28 }, { n: 4, D: 10, blur: 12, alpha: 0.24 },
    { n: 5, D: 18, blur: 22, alpha: 0.26 },
  ]);
});
it('a table without a lift stops the test, it does not pass on nothing', () => {
  const one = '## Elevation & Depth\n\n| lift | a | b | c | d |\n|---|---|---|---|---|\n' +
    '| 1 | x | `0 0 .5px α.30` + D 2 px, blur 2 px, α.24 | 0,15 | ano |\n';
  expect(() => liftRamp(one)).toThrow('no lift 2 in the table');
});
// tokens-css.test.ts, in place of 'the ramp opens up …' and of the 7px/12px/22px lines in 'ambient σ …'
it('every lift casts the ambient shadow the table in DESIGN.md gives it, in both twins', () => {
  for (const { n, D, blur, alpha } of liftRamp(readFileSync(DESIGN_MD, 'utf8'))) {
    for (const name of [`--lift-${n}`, `--sheet-lift-${n}`]) {
      expect(token(name), `${name} D`).toContain(`var(--light-dx) * ${D}px`);
      expect(token(name), `${name} α`).toContain(`calc(${alpha} * var(--shadow-gain, 1))`);
    }
    expect(token(`--sheet-lift-${n}`), `lift ${n} blur`).toContain(`1)) ${blur}px`);
  }
});
it('every texture a token names is a file the generators write', () => {
  // named: every url('/textures/<file>') in tokens.css
  // written: `${kind}-${TEXTURE_SIZE}.${TEXTURE_OUTPUT[kind].format}` for TEXTURE_KINDS,
  //          `${name}-${spec.size}.${spec.output.format}` for TEXTURE_SOURCES,
  //          `${tile}-${RELIEF.size}.webp` for RELIEF_TILES
  expect(named.filter((f) => !written.includes(f))).toEqual([]);
  expect([...written, 'SOURCES.md'].sort()).toEqual(readdirSync('public/textures').sort());
});
it('every texture in public/textures is read by a token or says why not', () => {
  expect(written.filter((f) => !named.includes(f) && !(f in UNREAD_TEXTURES))).toEqual([]);
  expect(Object.keys(UNREAD_TEXTURES).filter((f) => named.includes(f))).toEqual([]);
});
it('every prefix stylelint allows is used by a custom property in src', () => {
  // names: every /(?<![\w-])--([a-z][a-z0-9-]*)/ in the .css, .astro, .ts and .js files of src/
  // (a declaration, a var(), an anchor name, a style string; not a BEM modifier like about-camp--notes);
  // a group is used when some name is the group itself or starts with `${group}-`
  expect(TOKEN_GROUPS.filter((group) => !usedBy(group))).toEqual([]);
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run: `cd frontend && npx vitest run tools/lib/lift-table.test.ts tools/tokens-css.test.ts`; produkce „před“ do `$SCRATCH/8d/u2-before`.
  - Expected: FAIL.
    - `liftRamp`, `RELIEF_TILES` a `TOKEN_GROUPS` neexistují.
    - Po jejich přidání najde test prefixů devět skupin z rozhodnutí 5.
    - Testy textur pak projdou, jsou to hlídače. Že kousnou, ukaž dočasným `grain-1024.avif` v `--tex-grain` a dočasným smazáním záznamu v `UNREAD_TEXTURES`: oba spadnou. Změny vrať.
- [ ] **Krok 3: Implementuj podle Interfaces.** Ze `TOKEN_GROUPS` zmizí skupiny, které test prefixů najde. Zbytek zůstane v dnešním pořadí.
- [ ] **Krok 4: Spusť.**
  - Run: stejný Vitest jako v kroku 2, pak `make lint`.
  - Expected: PASS. Stylelint přijme každé dnešní `--jméno`, protože každá vyřazená skupina je nepoužitá.
- [ ] **Krok 5: Doplň `CLAUDE.md`.** K řádku s `tools/dead-tokens.test.ts` přidej: `tools/tokens-css.test.ts` čte rampu stínů z tabulky v `DESIGN.md` a každou URL `--tex-*` proti souborům generátorů. Prefixy vlastních vlastností jsou `TOKEN_GROUPS` ve `frontend/stylelint.config.js` a každý někdo používá.
- [ ] **Krok 6: Spusť `make check` a porovnej produkci.** Expected: PASS, žádný rozdíl (komentáře CSS sestavení zahodí).
- [ ] **Krok 7: Commit.** `test: the shadow ramp is read from DESIGN.md, texture URLs from the generators, stylelint groups from a list (C7)`

### Úkol 3: Rozdělení `site.spec.ts` po oblastech (G3)

**Files:**
- Create:
  - `frontend/tests/shots/site-fixtures.ts`
  - `frontend/tests/shots/site-sheet.spec.ts`
  - `frontend/tests/shots/site-chrome.spec.ts`
  - `frontend/tests/shots/site-notices.spec.ts`
  - `frontend/tests/shots/site-landing.spec.ts`
  - `frontend/tests/shots/site-pages.spec.ts`
  - `frontend/tests/shots/site-gallery.spec.ts`
- Modify:
  - `frontend/tests/shots/site.spec.ts`
  - komentáře, které jmenují `site.spec.ts` u testu, který se stěhuje: `frontend/tests/shots/helpers.ts` (u `stopClock`/první návštěvy), `frontend/tests/shots/hero.spec.ts` (hlavička), `frontend/src/lab/o-nas.astro` (hlavička)

**Interfaces:**
- Consumes: celý dnešní začátek `site.spec.ts` po `test.describe('the big sheet (ADR 0016)')`.
- Produces:
  - `site-fixtures.ts` exportuje beze změny těla: `cs`, `content`, `camp`, `site`, `landing`, `team`, `anyDraft`, `articleCount`, `documentsOfTheYear`, `preparing`, `noticeShown`, typ `Album`, `albumOf`, `draftPhotos`, `newestArticle`, `noNotice`, `open`, `openWithBar`, `expanded`, `plain`, `rgb` a úvodní komentář souboru. `STORY` a `NOTE` zůstanou u svých bloků.
  - Bloky podle názvu `test.describe` (a dvou samostatných `test`) se stěhují celé, v dnešním pořadí:

| soubor | bloky |
|---|---|
| `site-sheet.spec.ts` | `the big sheet (ADR 0016)`, `the notes on the big sheet (ADR 0016, 0017)` |
| `site-chrome.spec.ts` | `the navigation`, `the footer`, test `the 404 stays bare: no navigation, no footer`, test `the note in the footer lines up with its columns`, `the bar on top`, `the foot of the page`, `the top of the page`, `tapping on a phone`, `a browser without popover` |
| `site-notices.spec.ts` | `the notice bar`, `the cookie note`, `the privacy page` |
| `site-landing.spec.ts` | `the story`, `the landing page` |
| `site-pages.spec.ts` | `about, one day and the team`, `the picture on the page about us (P27)`, `gallery preview, other events, references`, `parents' information, FAQ, articles, joining the team`, `pages of their own`, `the questions, once more`, `how the page reads` |
| `site-gallery.spec.ts` | `the gallery`, `photos` |
| `site.spec.ts` (zůstává) | `the whole site` (rozpočty, ADR 0019, 0020, 0024, 0025), `what a search engine reads`, `during the camp` (dopis, ADR 0018) |

  - Každý soubor importuje jen to, co volá.
  - Hlavička každého nového souboru jednou větou řekne, co hlídá, a že sdílené věci jsou v `site-fixtures.ts`.
  - Hlavička `site.spec.ts` řekne, proč tu zbyly právě tyhle bloky: jmenují je ADR.

- [ ] **Krok 1: Zapiš seznam testů „před“ a výsledek plného běhu.**
  - Run (z `frontend/`, rychlý postup s `dist-prod`):
    - `npx playwright test -c playwright.fast.config.ts tests/shots/site.spec.ts --list | grep ' › ' | sed -E 's/ › [^ ]+\.spec\.ts:[0-9]+:[0-9]+ › / › /' | sort > $SCRATCH/8d/u3-list-before.txt`;
    - `npx playwright test -c playwright.fast.config.ts tests/shots/site.spec.ts --reporter=line`, poslední řádek si zapiš;
    - produkce „před“ do `$SCRATCH/8d/u3-before`.
  - Expected: seznam má všechny testy ve všech třech projektech. Plný běh projde (počty `passed`, `skipped`).
- [ ] **Krok 2: Přestěhuj bloky podle tabulky z Interfaces.** Těla testů se nemění, ani o mezeru. Jen se upraví importy a komentáře z Files: řeknou nový soubor, `site.spec.ts` u testů, které zůstaly, nech.
- [ ] **Krok 3: Porovnej seznam testů.**
  - Run: totéž jako v kroku 1 nad `tests/shots/site.spec.ts tests/shots/site-*.spec.ts`, do `u3-list-after.txt`, pak `diff $SCRATCH/8d/u3-list-before.txt $SCRATCH/8d/u3-list-after.txt`.
  - Expected: `diff` nevypíše nic. Žádný test nezmizel, žádný se nezdvojil, žádný nezměnil název ani blok.
- [ ] **Krok 4: Spusť plný běh a `make check`.**
  - Run:
    - `npx playwright test -c playwright.fast.config.ts tests/shots/site.spec.ts tests/shots/site-*.spec.ts --reporter=line`;
    - `make check`;
    - `diff -rq` produkce před a po.
  - Expected:
    - Stejné počty `passed` a `skipped` jako v kroku 1.
    - `make check` PASS (`astro check` a eslint najdou chybějící i nepoužitý import).
    - Žádný rozdíl v produkci.
- [ ] **Krok 5: Commit.** `test: site.spec.ts split by area, the tests the ADRs name stay in it (G3)`

### Úkol 4: Odškrtnutí

**Files:**
- Modify: `docs/review/2026-11-09-code-review.md`, `PRODUCT.md` (řádek 8D v § Pořadí prací)

**Interfaces:**
- Consumes: hashe commitů úkolů 1–3 (`git log --oneline main..HEAD`).
- Produces: jen dokumentaci.

- [ ] **Krok 1: Odškrtni položky.**
  - C5, C6, C7: `[x]` a „Hotovo v plánu 8D, `<hash>`.“ s commitem úkolu.
  - U C7 připiš půlvětu: `relief-light-1024.webp` nic nečte a je zapsaný s důvodem, smazání je na majiteli.
  - U G3 doplň za poznámku plánu 8C „rozdělení `site.spec.ts` v plánu 8D, `<hash>`“ a teprve teď `[x]`.
  - Přeškrtnutí a „nedělá se“ z oddílu Mimo tento plán zapíše kontrolor.
- [ ] **Krok 2: Zapiš krok.** V `PRODUCT.md` přepiš řádek 8D na „8D Textury, tokeny a rozdělení `site.spec.ts`. Hotovo: …“ jednou větou o tom, co se změnilo.
- [ ] **Krok 3: Spusť a commit.**
  - Run: `make check`.
  - Expected: PASS.
  - Commit: `docs: plan 8D items ticked in the code review`.
  - `**Stav:**` tohoto plánu přepíše kontrolor po `make merge` na `hotovo (main <hash>)`.
