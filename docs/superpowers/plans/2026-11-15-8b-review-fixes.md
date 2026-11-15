# Krok 8, část B: opravy z revize kroku 8 (8B)

**Stav:** hotovo (main 7eec577)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nálezy Z103–Z131 z revize kroku 8 jsou opravené a každý má test, který bez opravy padá.

**Architecture:**
- Každá položka se opraví u svého zdroje. Test přijde první a na dnešním kódu spadne.
- Hlídač, který dnes projde, dostane rozbitou ukázku, na které spadne.
- Sestavení nečte nic mimo `frontend/`, jedinou výjimkou je `media/`.
- Žádné rozhodnutí z ADR se nemění, nový ADR proto nevzniká.

**Tech Stack:** TypeScript, Vitest, Playwright (rychlý běh na 4398, `make perf` na 4396), Astro 7, postcss přes `frontend/tools/lib/css-walk.ts`, nginx, GNU make, git.

**Spec:**
- `docs/review/2026-11-09-code-review.md` § 18, položky Z103–Z131 (blok „Plán 8B“).
- Podrobné nálezy (místo, oprava, test) psala revize 8A do scratchpadu session, `review8/<oblast>-findings.md`. Plán z nich přebírá vše, co úkol potřebuje, a každý nález ověřil proti kódu.
- `CLAUDE.md` § Pravidla a § Co hlídá nástroj; `PRODUCT.md` § Pořadí prací bod 8.

**Mimo tento plán:**
- **Před 1.0 (VPS):**
  - Z132: produkční sestavení s `media/` (nový ADR spolu s VPS);
  - Z133: HSTS s `includeSubDomains`;
  - Z134: zpevnění kontejneru `web`;
  - Z135: `@google/design.md` přes `npx`. Připnutí by balíček stáhlo, čeká na souhlas majitele.
- **Plán 8C:**
  - Z136: stín papírové pásky;
  - Z137: `brightness(0.72)` na hraně kartonového tvaru;
  - Z138: posun od štítku počasí pod 30 rem;
  - Z139: test `takeUpStored`;
  - Z140: `bar-arrived.test.ts`;
  - Z141: `test.skip` podle `config.projects[0]`;
  - Z142: ADR 0028 o dešti a sněhu;
  - doplnění G3 (68× `waitForTimeout`, ne 30×).
- **Vynechaný nález:** žádný, všech 29 položek platí. Pět návrhů z § 18 plán dělá jinak, viz rozhodnutí 1, 2, 7, 8 a 9.

## Rozhodnutí, která plán dělá

1. **Z103: barvy labu z `tokens.generated.css`.**
   - § 18 radí `src/components/materials/types.ts`, ten ale žádné hex hodnoty nemá.
   - `tokens.generated.css` leží ve `frontend/`. `generated-files.test.ts` ho drží bajt po bajtu u `DESIGN.md`, takže lab od specifikace dál neodjede.
   - Z `vite.server.fs.allow` zmizí `'../DESIGN.md'`.
   - Obraz Dockeru se nesestavuje, protože by stáhl základní image. Ověří se sestavení samotné kopie `frontend/`, jak to udělala revize. `deploy.md` to napíše s datem.
   - Hlídač se jmenuje `tools/docker-context.test.ts`, jak píše § 18.
2. **Z104: čistý strom je prázdné `git status --porcelain`.** Počítají se i nepřidané soubory, které git neignoruje, protože zapomenutý `git add` je nejčastější chyba. Obě kontroly běží před `make check`. Test je opravdový běh `make merge` v dočasném repu, ne hledání textu v `Makefile`.
3. **Z105: stránka ročníku ukáže tábor po jeho posledním dni jako `probehlo`.** Tím zmizí `Offer`, odkazy na platbu i tlačítko k přihlášce. `eventsWithPage` se smaže.
4. **Z113: nový text tlačítka platí jen pro stav `pripravujeme` s vyplněným `od`.** Zní `cta.zeptatPrihlasky`: „Zeptat se na přihlášky“. Je to místo pro vkus majitele. Proběhlý tábor dál nabízí „Zeptat se na termín“, protože rodič pak hledá termín dalšího.
5. **Z106: jedno `internationalPhone` ve `format.ts`.** Používá ho `telHref` i datový blok.
6. **Z116: délka tábora jsou jeho dny, nebo noci mezi `od` a `do`.** Projde obojí, protože tábor se počítá oběma způsoby. Spadne jen délka, která nesedí ani na jedno.
7. **Z107: deklarace, které noc přepisuje, se stěhují do vrstvy `tokens`.** Jde o `--wave-1..3` a `color-scheme: light`.
   - Stejná chyba je i ve `Faq.astro:31-33`: `.faq` nastavuje denní vlnky v každé denní době, i na nočním papíru. Revize ji nenašla, oprava ji bere s sebou.
   - Nový hlídač je v `tools/layers.test.ts`.
8. **Z117: popisek klasické fotky má v noci `--color-text`.** § 18 radí zesvětlit `night-ink-soft`. To by ale změnilo každé tlumené slovo v noci na celém webu. Popisek je přitom jediné tlumené písmo na písku (ověřeno grepem).
9. **Z121: pravidlo „na dosah“.** Platí jiné pravidlo téhož souboru, jehož poslední složený selektor sdílí třídu. Pseudotřídy a BEM modifikátor `--x` se nepočítají. Bez modifikátoru by audit falešně hlásil `.letter__flap--open` v `Letter.astro:298`.
10. **Z109: pomocník je `tools/lib/is-main.mjs`.** Čisté JS s JSDoc, aby ho systémový `node` na hostiteli načetl bez `tsx`. Strážce dostane i `serve-dist.mjs`, aby ho test mohl importovat (`DEFAULT_PORT`, `safeDecode`).
11. **Z125, Z126: sdílené `everyWhileVisible` v `shown-again.ts`.** Viditelná karta se srovná každých 30 minut: počasí se ptá po `ASK_AGAIN_MS`, dny tábora po `CAMP_DAYS_LOOK_MS`.
12. **Z127: tik kina počká na `load` nebo `error` další fotky.** Dnešní testy promítání proto před posunem hodin počkají, až se další fotka načte.
13. **Dokumentace:** Z131 a odškrtnutí v § 18 jsou dva commity, aby odškrtnutí neslo hash i toho prvního. `**Stav:**` plánu přepíše kontrolor po `make merge`.

## Global Constraints

- **Nic se nestahuje ani neinstaluje.** Zakázané jsou:
  - `npm install`, `npx <nový balíček>`, `npx playwright install`;
  - `docker pull` i `docker build` (stáhl by základní image).
- **Porty:**
  - 4321 je tabu, ani ho neotvírej;
  - rychlý Playwright jen na 4398, viz postup níže;
  - `make perf` jen na 4396;
  - `serve-dist.mjs` vždy dostane port výslovně.
- **Rychlý Playwright:**
  1. `cd frontend && LAB_ENABLED=1 npx astro build && (nohup node tools/serve-dist.mjs 4398 dist > /dev/null 2>&1 &)`.
  2. `npx playwright test -c playwright.fast.config.ts <spec> -g "<název>"`.
  3. Na konci `pkill -f "serve-dist.mjs 4398"`.

  Po každé změně zdroje sestav znovu. `playwright.fast.config.ts` je jen lokální soubor a necommituje se.
- **Vývojový server majitele:** sestavení do `frontend/dist/` může rozbít běžící `astro dev` (stránky odpovídají 500). Port 4321 neotvírej. V reportu napiš, že jsi sestavoval, ať to kontrolor ověří.
- **Git:**
  - nikdy `git stash` ani `git clean`;
  - `git add` jen s cestami úkolu;
  - soubor plánu needituj, stav vede kontrolor;
  - commity konvenční, anglicky, s řádkem `Co-Authored-By` skutečného modelu, který commit udělal.
- **Dočasné soubory** patří do scratchpadu session (dál `$SCRATCH`), nikdy do repa ani přímo do `/tmp`. Vitest smí používat `tmpdir()` jako dnes.
- **Nejdřív test.**
  - Nový test nejdřív spadne na dnešním kódu.
  - Hlídač, který dnes projde, dostane rozbitou ukázku, na které spadne.
  - Na konci každého úkolu projde `make check`.
- **ADR:** kdyby oprava měnila rozhodnutí z ADR, zastav a zeptej se kontrolora.
- **Vzhled produkčních stránek se nemění**, kromě:
  - noční vlnky odkazu, tmavých posuvníků a ovládacích prvků v noci (Úkol 5);
  - nočního popisku klasické fotky (Úkol 5);
  - ✕ oznámení bez JS (Úkol 8);
  - titulku a popisu RSS (Úkol 4).

  Dnes neviditelné zůstanou: stránka ročníku po táboře a tlačítko u známého termínu (Úkol 3), velikost fotek nástěnky (Úkol 9). Tábor 2027 totiž nemá termín a fotky jsou koncepty.

  Ověř to porovnáním produkčního sestavení před a po:
  1. před první úpravou `LAB_ENABLED= npx astro build --outDir $SCRATCH/8b/<úkol>-before`;
  2. na konci totéž do `…-after`;
  3. `diff -rq` obou složek.

  Rozdíl smí být jen ten, který úkol jmenuje.
- **Obsah se nevymýšlí.** Nový text je jen `cta.zeptatPrihlasky`, návrh pro majitele. Ostatní nové klíče v `cs.json` nesou věty, které web už má.
- **Rozpočty platí** (`frontend/tools/lib/budget.ts`). Úkoly 8 a 9 přidávají klientský JS, proto pustí `make perf`.
- **Jazyk:**
  - próza v `.md` česky, bez rodových tvarů u majitele;
  - `docs/obsah-chybi.md` oslovuje „ty“ jako dnes;
  - identifikátory, komentáře, názvy testů a commity anglicky.

## Review Focus

1. **Zapomenutý `git add`.**
   - Nový soubor ve `frontend/`, který nikdo nepřidal, `make merge` odmítne.
   - Soubory, které git ignoruje (`.env`, `weather/`, `frontend/dist/`), ho nezastaví.
   - Test: Úkol 2, `'lets through what git ignores'` a `'refuses a new file nobody added'`.
2. **Poslední den tábora.**
   - Na stránce ročníku je tábor v poslední den pořád ve svém stavu, den po něm už proběhl.
   - Den se počítá v Praze.
   - Test: Úkol 3, `'on the last day the camp is still on'`.
3. **Délka víkendovky a tábora.**
   - Jednodenní akce (`od` = `do`) projde, stejně jako tábor počítaný na dny i na noci.
   - Spadne jen délka, která nesedí ani na jedno.
   - Test: Úkol 4, `'the length of an event is its days or its nights'`.
4. **Karta nechaná vepředu přes půlnoc.**
   - Blok Během tábora se v první den ukáže a po posledním schová.
   - Platí to i pro kartu, která nikdy nebyla skrytá.
   - Test: Úkol 8, `'a page left in front shows the block on the first day and hides it after the last'`.
5. **Fotka v kině, která se nenačte.**
   - Promítání se nezastaví a po intervalu jde dál.
   - Test: Úkol 9, `'a photo that fails to load does not stop the show'`.

---

### Úkol 1: Sestavení nesahá mimo `frontend/` (Z103)

**Files:**
- Create:
  - `frontend/src/lab/token-colors.ts`
  - `frontend/src/lab/token-colors.test.ts`
  - `frontend/tools/docker-context.test.ts`
- Modify:
  - `frontend/src/lab/paper.astro:6-8, 47-51`
  - `frontend/astro.config.ts:43`: z `allow` zmizí `'../DESIGN.md'`
  - `docs/ops/deploy.md` § Build bez Dockeru

**Interfaces:**
- Consumes: nic z jiných úkolů.
- Produces:
  - `tokenColors(css: string): Record<string, string>` v `frontend/src/lab/token-colors.ts`:
    - čte každé `--<jméno>: #RRGGBB;` z prvního bloku `:root`, tedy denní hodnoty;
    - klíč je jméno bez úvodních pomlček (`paper-cream`, `ink`, `color-night-paper-sand`);
    - hodnotu nechá tak, jak je v souboru.
  - `leavingFrontend(file: string, source: string): string[]`, exportované z `frontend/tools/docker-context.test.ts`:
    - `file` je cesta od `frontend/`;
    - čte specifikátory `import … from '…'`, `import '…'`, `import('…')`, každý řetězec `import.meta.glob('…' | ['…', …])` a `new URL('…', import.meta.url)`;
    - relativní cestu řeší od složky souboru, glob začínající `/` od `frontend/`, balíčky přeskočí;
    - vrátí `"<file>:<řádek> <specifikátor>"` pro každý, který vede mimo `frontend/` a nepadne do výjimky v `OUTSIDE`.
  - `OUTSIDE: Record<string, string>` = `{ 'media/': '<důvod>' }`. Důvod: originály fotek leží vedle repa mimo git (ADR 0010); sestavení bez nich spadne s první zveřejněnou fotkou (Z132, před 1.0).
  - Čtení přes `new URL(…, config.root)` v `integrations/site-check.ts` (`../media/`, `../ops/redirects.map`) hlídač nečte. Obě leží za `existsSync`, takže bez souboru sestavení neshodí.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// token-colors.test.ts
it('reads the day colours of tokens.generated.css', () => {
  const colors = tokenColors(readFileSync(TOKENS, 'utf8'));
  expect(colors['paper-cream']).toBe('#FBF3E0');
  expect(colors.ink).toBe('#2B1D14');
});
it('has every paper and the ink of DESIGN.md, with the same hex', () => {
  // parseDesignMd + resolveRef from tools/tokens-from-design.ts: a test may read DESIGN.md
  for (const name of designNames.filter((n) => n === 'ink' || n.startsWith('paper-')))
    expect(colors[name], name).toBe(resolveRef(design, design.colors[name]));
});

// docker-context.test.ts — sources: every .astro/.ts/.mjs/.js under frontend/src (the lab
// too: Rollup resolves its imports even when no lab page renders) and frontend/integrations,
// and frontend/astro.config.ts; no *.test.ts
it('no import or glob of the build leaves frontend/, but media/', () => {
  expect(buildSources().flatMap(({ file, source }) => leavingFrontend(file, source))).toEqual([]);
});
it('sees an import, a dynamic import and a URL that leave', () => {
  expect(leavingFrontend('src/lab/x.astro', "import d from '../../../DESIGN.md?raw';"))
    .toEqual(['src/lab/x.astro:1 ../../../DESIGN.md?raw']);
  expect(leavingFrontend('integrations/x.ts',
    "const u = new URL('../../ops/a.map', import.meta.url);\nawait import('../../docs/a.md');"))
    .toEqual(['integrations/x.ts:1 ../../ops/a.map', 'integrations/x.ts:2 ../../docs/a.md']);
  expect(leavingFrontend('src/lib/x.ts',
    "import.meta.glob(['/src/a/*.jpg', '../../../media/**/*']); import y from 'astro/config';"))
    .toEqual([]);
});
it('every listed exception is still used', () => { /* media/ is matched by src/lib/photos.ts */ });
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run src/lab/token-colors.test.ts tools/docker-context.test.ts`
  - Expected: FAIL.
    - `token-colors` neexistuje.
    - Hlídač najde `src/lab/paper.astro:6 ../../../DESIGN.md?raw`.
- [ ] **Krok 3: Oprav.**
  - `paper.astro` čte barvy přes `import tokensCss from '../styles/tokens.generated.css?raw'` a `tokenColors`.
  - `hex(name)` vyhodí chybu se jménem, když barva chybí.
  - Importy `parseDesignMd` a `resolveRef` z labu zmizí.
  - Komentář řekne, že barvy jdou z `tokens.generated.css`, který `generated-files.test.ts` drží u `DESIGN.md`.
  - Do `deploy.md` § Build bez Dockeru přidej větu:
    - build stage pracuje jen s `frontend/`;
    - sestavení samotné kopie `frontend/` bylo ověřeno <dnešní datum>, obraz Dockeru ne;
    - hlídá to `frontend/tools/docker-context.test.ts`.
- [ ] **Krok 4: Spusť.**
  - Run: `cd frontend && npx vitest run src/lab/token-colors.test.ts tools/docker-context.test.ts tools/no-cwd.test.ts`
  - Expected: PASS.
- [ ] **Krok 5: Sestav samotné `frontend/`, jako to dělá Docker.**

```bash
S=$SCRATCH/8b/frontend-alone; R=/Users/dominik/git/personal-projects/maledivy-web
rm -rf "$S" && mkdir -p "$S" && rsync -a --exclude node_modules --exclude dist --exclude .astro \
  --exclude lab-shots --exclude 'test-results*' --exclude weather.json "$R/frontend/" "$S/frontend/" \
  && ln -s "$R/frontend/node_modules" "$S/frontend/node_modules" \
  && (cd "$S/frontend" && LAB_ENABLED= npx astro build --outDir "$S/dist"); echo "exit=$?"
```

  - Expected: `exit=0` a v logu `… page(s) and … image(s) checked`.
  - Před opravou tu bylo `UNRESOLVED_IMPORT … DESIGN.md?raw`.
- [ ] **Krok 6: Spusť `make check`.**
  - Run: `make check`.
  - Expected: PASS.
  - `diff -rq` produkčního sestavení před a po nehlásí žádný rozdíl, lab do produkce nejde.
  - `/lab/paper/` v rychlém Playwrightu (`lab.spec.ts -g "/lab/paper"`) projde bez chyb v konzoli.
- [ ] **Krok 7: Commit.**

```bash
git add frontend/src/lab/token-colors.ts frontend/src/lab/token-colors.test.ts frontend/src/lab/paper.astro \
  frontend/tools/docker-context.test.ts frontend/astro.config.ts docs/ops/deploy.md
git commit -m "fix: the build reads nothing outside frontend/ but the photos (Z103)"
```

### Úkol 2: Provoz: `make merge`, nginx a Node na hostiteli (Z104, Z110, Z111, Z112)

**Files:**
- Create: `frontend/tools/make-merge.test.ts`
- Modify:
  - `Makefile:47-51`
  - `ops/nginx/nginx.conf:23-27, 54-55`
  - `docs/ops/deploy.md`: § Postup bod 3 (`/brand/*` → 7 dní) a § Počasí z Borače
  - `CLAUDE.md` § Příkazy, řádek `make merge`
- Test:
  - `frontend/tools/make-merge.test.ts`
  - `frontend/tools/nginx-conf.test.ts`
  - `frontend/tools/ops-docs.test.ts`

**Interfaces:**
- Consumes: nic z jiných úkolů.
- Produces: recept `merge:` hned po kontrole větve `main`, před `$(MAKE) check`:
  1. Když `git status --porcelain` něco vypíše, recept napíše `make merge: commit or remove these first`, pod to `git status --short` a skončí kódem 1.
  2. Když `git merge-base --is-ancestor main HEAD` neprojde, recept napíše `make merge: main has commits this branch lacks, rebase on main first` a skončí kódem 1.

- [ ] **Krok 1: Napiš padající testy.**
  - `make-merge.test.ts` pracuje v dočasném repu v `tmpdir()`:
    - je v něm jen kopie kořenového `Makefile`, commit na `main` a větev `feat`;
    - git běží s `GIT_CONFIG_GLOBAL=/dev/null`, `GIT_CONFIG_SYSTEM=/dev/null`, jménem a e-mailem v env, `commit.gpgsign=false` a `core.hooksPath=/dev/null`;
    - spouští se `make -C <repo> merge` a čte se stdout i stderr.

```ts
it('refuses a change nobody committed, before any check', () => {
  // a tracked a.txt edited
  expect(run.status).not.toBe(0);
  expect(run.output).toContain('make merge: commit or remove these first');
  expect(run.output).toContain(' M a.txt');
  expect(run.output).not.toContain('run lint');
});
it('refuses a new file nobody added', () => {
  // frontend/src/new.ts, untracked
  expect(run.output).toContain('commit or remove these first');
  expect(run.output).toContain('?? frontend/');
});
it('lets through what git ignores', () => {
  // .gitignore with .env committed, .env present: the guards pass and the check starts
  expect(run.output).not.toContain('commit or remove these first');
  expect(run.output).toContain('run lint');
});
it('refuses a branch main has moved past', () => {
  // main gets a commit feat lacks
  expect(run.output).toContain('rebase on main first');
  expect(run.output).not.toContain('run lint');
});
```

  - `nginx-conf.test.ts`:

```ts
it('every folder of public/ with fixed names is cached for a week', () => {
  const week = /location ~ \^\/\(([a-z|]+)\)\/ \{\s*add_header Cache-Control "public, max-age=604800"/.exec(conf);
  for (const dir of foldersOf('frontend/public')) // brand, edges, textures
    expect(new RegExp(`^/(${week![1]})/`).test(`/${dir}/logo-nav-240.webp`), dir).toBe(true);
});
it('compression survives a proxy in front', () => {
  expect(conf).toMatch(/^\s*gzip_proxied any;$/m);
});
```

  - `ops-docs.test.ts` čte oddíl stejně jako `'deploy.md has each section once'`:

```ts
it('the weather section says which Node the host needs', () => {
  const major = /\d+/.exec(pkg.engines.node)![0]; // 22
  expect(section('Počasí z Borače')).toContain(`Node ${major}`);
  expect(section('Počasí z Borače')).toContain('node --version');
});
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/make-merge.test.ts tools/nginx-conf.test.ts tools/ops-docs.test.ts`
  - Expected: FAIL.
    - `make merge` hned spustí kontrolu (`run lint`).
    - `brand` v týdenní mezipaměti chybí.
    - `gzip_proxied` chybí.
    - Věta o Node chybí.
- [ ] **Krok 3: Oprav.**
  - `nginx.conf`:
    - `location ~ ^/(textures|edges|brand)/` a komentář: logo v liště a obrázek sdílení mají pevná jména;
    - `gzip_proxied any;` vedle `gzip_vary`.
  - `deploy.md` § Počasí z Borače: „Hostitel potřebuje Node 22 nebo novější, stejně jako `engines` ve `frontend/package.json` (skript používá `fetch` a `AbortSignal.timeout`). Před instalací časovače ověř `node --version`.“
  - `CLAUDE.md`: `make merge` odmítne neuložené změny a větev, které `main` utekl, dřív než pustí kontroly.
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2, pak `cd frontend && npx vitest run tools/serve-dist.test.ts`.
  - Expected: PASS. `serve-dist` dál čte `gzip_*` z konfigurace.
- [ ] **Krok 5: Spusť `make check`.** Expected: PASS.
- [ ] **Krok 6: Commit.** `fix: make merge refuses a dirty tree and a stale branch, nginx caches the brand (Z104, Z110–Z112)`

### Úkol 3: Stránka ročníku po táboře a tlačítko u známého termínu (Z105, Z113)

**Files:**
- Modify:
  - `frontend/src/lib/content.ts:91-120, 336-350`
  - `frontend/src/i18n/cs.json` (`cta.zeptatPrihlasky`)
- Test:
  - `frontend/src/lib/content.test.ts`: smazat testy `eventsWithPage` (asi řádky 175 a 183)
  - `frontend/src/lib/structured-data.test.ts`

**Interfaces:**
- Consumes: nic z jiných úkolů.
- Produces:
  - `shownEvent<T extends Dated>(event: T, today: string): T` v `content.ts`. Vrátí tutéž akci. Když jí podle `do` uplynul poslední den (`do < today`), vrátí kopii se `stav: 'probehlo'`.
  - `yearPages` dává stránce akci přes `shownEvent`. Signatura se nemění a `[rok].astro` se neupravuje.
  - `ctaFor(event)` má stejnou signaturu. Pro `pripravujeme` s `od` vrátí `{ text: cs.cta.zeptatPrihlasky, href: routes.contacts }`.
  - `eventsWithPage` zmizí.
  - `cs.cta.zeptatPrihlasky` = `"Zeptat se na přihlášky"`. **Místo pro vkus majitele**, druhá možnost je „Zeptat se na tábor“.

- [ ] **Krok 1: Napiš padající testy.**

```ts
const open = event({ ...dates, adresa: { obec: 'Borač', psc: '592 61' }, stav: 'prihlasky-otevreny',
  prihlaskaUrl: 'https://x.cz/', cena: { castka: 5000, rok: 2027 } });
it('the day after the camp its year page shows it as over, whatever its state says', () => {
  const shown = yearPages([open], '2027-08-15')[0]!.event!;
  expect(shown.stav).toBe('probehlo');
  expect(ctaFor(shown)).toEqual({ text: cs.cta.zeptat, href: routes.contacts });
});
it('on the last day the camp is still on', () => {
  expect(yearPages([open], '2027-08-14')[0]!.event!.stav).toBe('prihlasky-otevreny');
});
it('a camp in preparation with its dates asks about registration, not about the date', () => {
  expect(ctaFor(event(dates))).toEqual({ text: cs.cta.zeptatPrihlasky, href: routes.contacts });
  expect(ctaFor(event())).toEqual({ text: cs.cta.zeptat, href: routes.contacts });
  expect(ctaFor(event({ ...dates, stav: 'probehlo' })).text).toBe(cs.cta.zeptat);
});
// structured-data.test.ts
it('a camp over by its date offers nothing on its year page', () => {
  const shown = yearPages([open], '2027-08-15')[0]!.event!;
  expect(eventData(shown, ORIGIN)).not.toHaveProperty('offers');
});
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run src/lib/content.test.ts src/lib/structured-data.test.ts`
  - Expected: FAIL. Stav zůstane `prihlasky-otevreny`, chybí `cs.cta.zeptatPrihlasky` a `offers` tam je.
- [ ] **Krok 3: Oprav podle Interfaces.**
  - `isOver` zůstane jedno pravidlo pro `mainEvent`, `otherEvents` i `shownEvent`.
  - Komentář u `yearPages` řekne, že stránka ukazuje stav podle dne sestavení, jako `mainEvent`.
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2.
  - Expected: PASS.
- [ ] **Krok 5: Spusť `make check` a porovnej produkci.**
  - Run: `make check` a `diff -rq` produkčního sestavení před a po.
  - Expected: PASS, bez rozdílu. Tábor 2027 nemá termín a dnes nic z toho neukazuje.
- [ ] **Krok 6: Commit.** `fix: a year page after its camp shows it over, the button under a known date (Z105, Z113)`

### Úkol 4: Telefon, data spolku a drobná pravidla obsahu (Z106, Z114, Z115, Z116)

**Files:**
- Modify:
  - `frontend/src/lib/format.ts:71-73`
  - `frontend/src/lib/structured-data.ts:30-32, 54`
  - `frontend/src/components/sections/DuringCamp.astro:38`
  - `frontend/src/pages/rss.xml.ts:11-13`
  - `frontend/src/pages/404.astro:21`
  - `frontend/src/components/SiteNav.astro:36`: totéž `href="/"`, revize ho nenašla
  - `frontend/src/components/sections/EventCard.astro:44`
  - `frontend/src/pages/_landing.astro:76`
  - `frontend/src/i18n/cs.json`:
    - `share.rssPopis` = „Novinky z dětského tábora Maledivy.“;
    - `event.vekRozsah` = „{od}–{do} let“
  - `frontend/src/lib/schemas.ts:57-72`
  - `docs/obsah-chybi.md:26`: řádek o `odRoku` zmizí. Rok 2022 potvrdil majitel z ARES 2026-11-09.
- Test:
  - `frontend/src/lib/format.test.ts`
  - `frontend/src/lib/structured-data.test.ts`
  - `frontend/src/components/sections/sections.test.ts`
  - `frontend/tools/i18n.test.ts:171-180`
  - `frontend/tools/routes.test.ts`
  - `frontend/src/lib/content.test.ts`

**Interfaces:**
- Consumes: nic z jiných úkolů.
- Produces:
  - `internationalPhone(telefon: string): string` ve `format.ts`, přesunuté ze `structured-data.ts`. `'736 210 687'` → `'+420 736 210 687'`. Číslo, které začíná `+`, zůstane, jak je.
  - `telHref(telefon: string): string` = `'tel:'` + `internationalPhone(telefon)` bez mezer.
  - Nové kontroly `eventSchema.superRefine`:
    - **Délka.** Když jsou `od`, `do` i `delkaDni`, spočti noci jako `(Date.UTC(do) − Date.UTC(od)) / 86 400 000`. Projde `delkaDni` rovné nocím nebo nocím + 1. Jinak issue s cestou `['delkaDni']` a zprávou `` `${delkaDni} days do not fit ${od}–${do}: ${noci + 1} days, ${noci} nights` ``.
    - **Místa.** Když jsou `volnaMista` i `kapacita`, musí platit `volnaMista <= kapacita`. Cesta `['volnaMista']`.
    - **Cena.** `cena.castka` je `.int().positive()`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// format.test.ts
expect(telHref('736 210 687')).toBe('tel:+420736210687');
expect(telHref('+421 900 111 222')).toBe('tel:+421900111222');
expect(internationalPhone('736 210 687')).toBe('+420 736 210 687');
// sections.test.ts
it('the phone of the camp days dials from abroad too', async () => {
  // DuringCamp with od '2027-07-12', konec '2027-07-26', site.behemTabora.telefon '123 456 789'
  expect(html).toContain('href="tel:+420123456789"');
});
it('the ages of a camp read as before', async () => { expect(eventCardHtml).toContain('6–16 let'); });
// structured-data.test.ts
it('an organiser without odRoku has no foundingDate', () => {
  expect(structuredData(withoutYear, ORIGIN)[0]).not.toHaveProperty('foundingDate');
});
// i18n.test.ts: measured() also takes src/pages/**/*.ts → today 'src/pages/rss.xml.ts: nástěnka, …'
// routes.test.ts
it('nothing but lib/routes.ts writes the home address by hand', () => {
  // /\bhref=(["'])\/\1/ over the same files as the test above
  expect(writers).toEqual([]); // today ['components/SiteNav.astro', 'pages/404.astro']
});
// content.test.ts, in 'the schema refuses what would mislead a parent'
it('the length of an event is its days or its nights', () => {
  expect(ok({ ...dates, adresa, delkaDni: 14 })).toBe(true);
  expect(ok({ ...dates, adresa, delkaDni: 13 })).toBe(true);
  expect(ok({ ...dates, adresa, delkaDni: 10 })).toBe(false);
  expect(ok({ typ: 'vikendovka', od: '2028-04-01', do: '2028-04-01', delkaDni: 1 })).toBe(true);
  expect(ok({ typ: 'vikendovka', od: '2028-04-01', do: '2028-04-02', delkaDni: 2 })).toBe(true);
  expect(ok({ delkaDni: 14 })).toBe(true);
});
it('free places are never more than the places', () => {
  expect(ok({ kapacita: 40, volnaMista: 41 })).toBe(false);
  expect(ok({ kapacita: 40, volnaMista: 40 })).toBe(true);
  expect(ok({ volnaMista: 5 })).toBe(true);
});
it('a price is in whole crowns', () => {
  expect(ok({ cena: { castka: 5000.5, rok: 2027 } })).toBe(false);
});
```

- [ ] **Krok 2: Spusť a sestav produkci „před“.**
  - Run: `cd frontend && npx vitest run src/lib tools/i18n.test.ts tools/routes.test.ts src/components/sections/sections.test.ts`. Pak `LAB_ENABLED= npx astro build --outDir $SCRATCH/8b/u4-before`.
  - Expected: FAIL na telefonu s `+421`, `DuringCamp`, `foundingDate`, `rss.xml.ts`, `href="/"` a třech schématech. Test věku projde už dnes, hlídá jen úpravu.
- [ ] **Krok 3: Oprav podle Interfaces.**
  - `foundingDate` jen s `odRoku`.
  - `rss.xml.ts` bere `cs.share.rss` a `cs.share.rssPopis`.
  - `404.astro` a `SiteNav.astro` píší `routes.home`.
  - `EventCard` píše `fill(t.vekRozsah, { od, do })`.
  - `_landing.astro` předá `seed={campYear(events)}`. Dnes je to 2027, stejně jako teď.
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2, pak `make check`.
  - Expected: PASS.
  - `diff -rq $SCRATCH/8b/u4-before <po>` hlásí jen `rss.xml`, kde se změnil titulek a popis kanálu.
- [ ] **Krok 5: Commit.** `fix: the camp phone dials from abroad, content rules the schema holds (Z106, Z114–Z116)`

### Úkol 5: Noční vrstvy: vlnka, ovládací prvky a popisek fotky (Z107, Z117)

**Files:**
- Modify:
  - `frontend/src/styles/tokens.css`: v `:root` přibude `color-scheme: light` a `--wave-1..3: var(--edge-underline-1..3)`, před nočním blokem
  - `frontend/src/styles/base.css:11, 92-98`: tytéž deklarace zmizí
  - `frontend/src/components/Faq.astro:31-33`: přibude `:global(html[data-lighting='night']) .faq` s `--wave-1..3: var(--edge-underline-on-dark-1..3)`
  - `frontend/src/components/materials/materials.css:831-836`: přibude `html[data-lighting='night'] .m-instax--classic > .m__caption { color: var(--color-text); }`
- Test:
  - `frontend/tools/layers.test.ts`
  - `frontend/tools/night-contrast.test.ts`
  - `frontend/tests/shots/lighting.spec.ts`

**Interfaces:**
- Consumes: `layerOrder()`, `cssDeclarations()`, `parseCss()` z `layers.test.ts` a `tools/lib/css-walk.ts`.
- Produces: `rootOverrides(declarations: CssDeclaration[], order: string[]): string[]` v `layers.test.ts`.
  - Zdroj: deklarace z `src/styles/tokens.css` ve vrstvě `tokens` se selektorem `html[…]` (světlo, fáze, roční doba).
  - Nález: každá deklarace téže vlastnosti v pozdější vrstvě se selektorem kořene. Kořen je `html`, `:root`, `:global(html)` nebo `:global(:root)`, i jako položka seznamu.
  - Zpráva: `"<file>:<line> <prop> on <selector> (layer <vrstva>) outranks <file>:<line> <selector> (layer tokens)"`. Zprávy jdou v pořadí pozdějších deklarací.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// layers.test.ts
it('nothing in a later layer sets on the root what tokens.css sets for a light, a phase or a season', () => {
  expect(rootOverrides(cssDeclarations(), layerOrder())).toEqual([]);
});
it('the check sees a later root declaration that wins over the night', () => {
  const tokens = parseCss("@layer tokens { html[data-lighting='night'] { color-scheme: dark; --x: 1; } }",
    'src/styles/tokens.css').declarations;
  const base = parseCss('@layer base { html { color-scheme: light; } :root { --x: 0; } }',
    'src/styles/base.css').declarations;
  expect(rootOverrides([...tokens, ...base], ['tokens', 'base'])).toEqual([
    "src/styles/base.css:1 color-scheme on html (layer base) outranks src/styles/tokens.css:1 html[data-lighting='night'] (layer tokens)",
    "src/styles/base.css:1 --x on :root (layer base) outranks src/styles/tokens.css:1 html[data-lighting='night'] (layer tokens)",
  ]);
});
// night-contrast.test.ts
for (const word of ['night-ink', 'night-ink-navy'])
  it(`${word} on night-paper-sand reads at 4.5 : 1 and more`, /* contrastRatio ≥ 4.5 */);
it('the caption under a classic print reads on the sand of the album at night', () => {
  const caption = parseCss(materialsCss, 'materials.css').declarations.find((d) => d.prop === 'color' &&
    /html\[data-lighting='night'\].*\.m-instax--classic > \.m__caption/.test(d.selector));
  expect(caption?.value).toBe('var(--color-text)');
});
```

  - `lighting.spec.ts` s pomocníkem `openAt(page, LATE, path)`. Snímek vznikne před aserty, aby existoval i „před“.

```ts
test('by night a link answers with the wave drawn for dark paper, and the page asks for dark controls',
  async ({ page }, testInfo) => {
  await openAt(page, LATE, '/kontakty/');
  if (testInfo.project.name === 'desktop-1440') { /* hover the first main a[href^="tel:"]; screenshot
     its box ± 24 px → lab-shots/night/link-hover-desktop-1440.png */ }
  const root = (name: string) => page.evaluate((n) =>
    getComputedStyle(document.documentElement).getPropertyValue(n), name);
  expect(await root('--wave-1')).toContain('underline-on-dark-1');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('dark');
  await openAt(page, LATE, '/pro-rodice/');
  expect(await page.locator('.faq').first().evaluate((el) =>
    getComputedStyle(el).getPropertyValue('--wave-1'))).toContain('underline-on-dark-1');
});
test('at night the caption under a classic print is written in the ink of the night', async ({ page }, testInfo) => {
  await openAt(page, LATE, '/lab/album/');
  const caption = page.locator('main .m-instax--classic > .m__caption').first();
  if (testInfo.project.name === 'mobile-390') { /* screenshot of its figure → lab-shots/night/album-classic-caption-mobile-390.png */ }
  expect(await caption.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(238, 231, 216)');
});
```

- [ ] **Krok 2: Spusť a ulož snímky „před“.**
  - Run:
    - `cd frontend && npx vitest run tools/layers.test.ts tools/night-contrast.test.ts`;
    - oba testy v rychlém Playwrightu (`lighting.spec.ts -g "by night a link|classic print"`).
  - Expected: FAIL.
    - `layers.test.ts` najde `base.css:11 color-scheme` a `base.css:95-97 --wave-1..3`.
    - Popisek nemá noční pravidlo.
    - V Playwrightu je `--wave-1` denní, `colorScheme` je `light` a barva popisku `rgb(191, 195, 198)`.
  - Snímky `lab-shots/night/link-hover-desktop-1440.png` a `lab-shots/night/album-classic-caption-mobile-390.png` zkopíruj do `$SCRATCH/8b/before/`.
  - Sestav i produkci „před“ do `$SCRATCH/8b/u5-before`.
- [ ] **Krok 3: Oprav podle Files.**
  - Komentáře v `base.css` a `tokens.css` řeknou, proč deklarace leží ve vrstvě `tokens`: noc je přepisuje ve stejné vrstvě.
- [ ] **Krok 4: Spusť a porovnej snímky.**
  - Run: stejné jako v kroku 2, po novém sestavení labu.
  - Expected: PASS.
  - Na snímku odkazu je pod textem světlá ručně kreslená vlnka, předtím tam nebylo nic vidět.
  - Popisek je světlejší a čitelný.
  - Oba páry snímků (před a po) jmenuj v reportu s plnou cestou.
- [ ] **Krok 5: Spusť `make check` a porovnej produkci.**
  - Run: `make check` a `diff -rq` produkce před a po.
  - Expected: PASS. Liší se jen CSS a odkazy na něj v HTML, text stránek ne.
- [ ] **Krok 6: Commit.** `fix: the night's wave and dark controls win their layer, the album caption reads (Z107, Z117)`

### Úkol 6: Hlídače sestavení a audit pohybu (Z108, Z118, Z119, Z120, Z121)

**Files:**
- Modify:
  - `frontend/tools/site-check.ts`: nové `checkInlineScripts`; `checkBuiltSite:88-118` čte i `src` a `srcset`
  - `frontend/integrations/site-check.ts:94-136`
  - `frontend/tools/nbsp.ts:13, 26`
  - `frontend/tools/motion-audit.test.ts`
- Test:
  - `frontend/tools/site-check.test.ts`
  - `frontend/tools/nbsp.test.ts`
  - `frontend/tools/motion-audit.test.ts`

**Interfaces:**
- Consumes: `page(path, html)` a `nothingElse` ze `site-check.test.ts`; `parseCss`, `cssDeclarations`, `lastCompound` z `motion-audit.test.ts`.
- Produces:
  - `checkInlineScripts(pages: BuiltPage[], headScript: string): string[]` v `tools/site-check.ts`. Hlásí:
    - `'<path>: an inline script the CSP will block'` pro každý `<script>` bez `src` s typem jiným než `application/ld+json`, jehož tělo po `trim()` není `headScript.trim()`;
    - `'<path>: an inline handler the CSP will block (<atribut>)'` pro atribut `on<jméno>=` uvnitř počáteční značky;
    - `'<path>: a javascript: link the CSP will block'` pro `href="javascript:`.
  - Integrace volá `checkInlineScripts(built, readFileSync(new URL('src/scripts/head.inline.js', config.root), 'utf8'))` mezi produkčními kontrolami.
  - `checkBuiltSite` přidá `'<path>: missing file <url>'`. Platí pro každé `src` a každého kandidáta `srcset` (část před mezerou), který začíná `/` a nezačíná `//`. Bez `?` a `#`, po kontrole `href`, v pořadí zdroje.
  - `nbsp.ts`:
    - značka v `PROTECTED` je `<(?:[^>"']|"[^"]*"|'[^']*')*>`;
    - `DATE` je `/(?<=(?<!\d)\d{1,2}\.) +(?=\d)/g`.
  - `unboundTimings(declarations: CssDeclaration[]): string[]` v `motion-audit.test.ts`:
    - nález je nenulové `transition-duration` nebo `transition-delay` (ne `0`, `0s`, `0ms`) v pravidle bez `transition` a `transition-property`;
    - výjimka: jiné pravidlo téhož souboru s nimi, jehož poslední složený selektor (`lastCompound`, každá položka seznamu) sdílí třídu;
    - pseudotřídy a BEM modifikátor `--x` se nepočítají;
    - zpráva: `'<file>:<line> <prop>: <value> — transitions all: no transition-property in reach'`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// site-check.test.ts
const head = 'document.documentElement.dataset.x=1';
it('the head script, a data block and a module with src are all a page may carry', () => {
  expect(checkInlineScripts([page('/', `<script>${head}</script><script type="application/ld+json">{"a":1}</script><script type="module" src="/_astro/a.js"></script>`)], head)).toEqual([]);
  expect(checkInlineScripts([page('/tabor/', '<meta http-equiv="refresh" content="0;url=/tabor/2027/">')], head)).toEqual([]);
  expect(checkInlineScripts([page('/', '<p>onclick="x" is only words here</p>')], head)).toEqual([]);
});
it('a second inline script, a handler and a javascript: link are refused', () => {
  expect(checkInlineScripts([page('/', `<script>${head}</script><script>a()</script>`)], head))
    .toEqual(['/: an inline script the CSP will block']);
  expect(checkInlineScripts([page('/', '<button type="button" onclick="x()">')], head))
    .toEqual(['/: an inline handler the CSP will block (onclick)']);
  expect(checkInlineScripts([page('/', '<a href="javascript:x()">')], head))
    .toEqual(['/: a javascript: link the CSP will block']);
});
it('a picture the page names must be in the build', () => {
  expect(checkBuiltSite([page('/', '<img src="/_astro/a.webp" srcset="/_astro/a_Z1.webp 320w, /_astro/a_Z2.webp 640w">')], nothingElse))
    .toEqual(['/: missing file /_astro/a.webp', '/: missing file /_astro/a_Z1.webp', '/: missing file /_astro/a_Z2.webp']);
  expect(checkBuiltSite([page('/', '<img src="data:image/png;base64,AA" srcset="https://x.cz/a.jpg 1x">')], nothingElse)).toEqual([]);
});
// nbsp.test.ts
expect(nbspHtml('<div title="a > v lese">v lese</div>')).toBe('<div title="a > v lese">v lese</div>');
expect(nbspHtml("<div data-x='a > k nám'>k nám</div>")).toBe("<div data-x='a > k nám'>k nám</div>");
expect(nbspText('Konec 2026. 150 dětí')).toBe('Konec 2026. 150 dětí');
expect(nbspText('8. 11. 2026')).toBe('8. 11. 2026');
expect(nbspText('1.–14. 8. 2027')).toBe('1.–14. 8. 2027');
// motion-audit.test.ts
const timings = (css: string) => unboundTimings(parseCss(css, 'x.css').declarations);
expect(timings('.a:active { transition-duration: 1s; }'))
  .toEqual(['x.css:1 transition-duration: 1s — transitions all: no transition-property in reach']);
expect(timings('.a { transition: translate 1s; } .a:active { transition-duration: 1s; }')).toEqual([]);
expect(timings('.a { transition: scale 1s; } .a--open { transition-delay: 1s; }')).toEqual([]);
expect(timings('.a, .c { transition: opacity 1s; } .x .c:hover { transition-delay: 1s; }')).toEqual([]);
expect(timings('.b { transition-duration: 0s; transition-delay: 0ms; }')).toEqual([]);
it('no duration or delay of the site moves all', () => expect(unboundTimings(cssDeclarations())).toEqual([]));
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/site-check.test.ts tools/nbsp.test.ts tools/motion-audit.test.ts`
  - Expected: FAIL. Chybí funkce, `missing file` se nehlásí a `nbsp` dává `title="a > v lese">v lese` a `2026. 150`.
- [ ] **Krok 3: Implementuj podle Interfaces.**
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2, pak `make check`.
  - Expected: PASS.
  - Produkční sestavení projde novými kontrolami: v každé stránce je jen hlavový skript a každý obrázek existuje.
  - `diff -rq` produkce před a po nehlásí žádný rozdíl.
- [ ] **Krok 5: Commit.** `test: the build refuses inline scripts and missing images, nbsp and motion guards (Z108, Z118–Z121)`

### Úkol 7: Nástroje: strážce `isMain`, `serve-dist` a metadata loga (Z109, Z122, Z123, Z124)

**Files:**
- Create:
  - `frontend/tools/lib/is-main.mjs`
  - `frontend/tools/lib/is-main.test.ts`
- Modify:
  - strážce v `frontend/tools/`: `fetch-weather.mjs:51`, `generate-brand.ts:326`, `generate-clouds.ts:186`, `generate-edges.ts:763`, `generate-logo.ts:638`, `generate-head.ts:35`, `generate-relief.ts:235`, `generate-motion.ts:72`, `generate-textures.ts:375`, `import-texture.ts:90`, `tokens-from-design.ts:188`
  - `frontend/tools/serve-dist.mjs`: hlavička, port, `safeDecode`, strážce
  - `frontend/tools/import-texture.ts:3, 25`: `soft-light` → `hard-light`, jak říká `CLAUDE.md`
- Test:
  - `frontend/tools/lib/is-main.test.ts`
  - `frontend/tools/fetch-weather.test.ts`
  - `frontend/tools/serve-dist.test.ts`
  - `frontend/tools/generate-logo.test.ts:381-477`

**Interfaces:**
- Consumes: nic z jiných úkolů.
- Produces:
  - `isMain(metaUrl: string, argv1?: string): boolean` v `tools/lib/is-main.mjs`. Typy jsou v JSDoc, výchozí `argv1` je `process.argv[1]`.
    - Pravda, když se `realpathSync(argv1)` rovná `realpathSync(fileURLToPath(metaUrl))`.
    - Nepravda bez `argv1` a pro cestu, která neexistuje (`try`).
    - Všechny nástroje z Files volají `if (isMain(import.meta.url))`.
  - `serve-dist.mjs`:
    - exportuje `DEFAULT_PORT = 4396` a `safeDecode(path: string): string | null`, které vrátí `null` místo `URIError`;
    - port a složku čte z `argv` a poslouchá jen pod `isMain`;
    - na `null` z `safeDecode` odpoví 404 jako každá chybějící stránka, v `withSlash` i `resolveFile`;
    - hlavička řekne, že server slouží Playwrightu (`tests/shots`), `make perf` (ADR 0028) a `generate-og.mjs`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// is-main.test.ts — tmp/real/a.mjs, tmp/real/b.mjs, tmp/link -> tmp/real
it('a script reached through a symlink is still the one that runs', () => {
  expect(isMain(pathToFileURL(join(real, 'a.mjs')).href, join(link, 'a.mjs'))).toBe(true);
});
it('another script, no script, a path that is not there: not main', () => {
  const url = pathToFileURL(join(real, 'a.mjs')).href;
  expect(isMain(url, join(real, 'b.mjs'))).toBe(false);
  expect(isMain(url, undefined)).toBe(false);
  expect(isMain(url, join(real, 'gone.mjs'))).toBe(false);
});
it('no tool compares process.argv[1] by hand', () => {
  // every tools/*.{ts,mjs} and tools/lib/*.{ts,mjs} but is-main.mjs and the tests
  expect(filesNaming(/process\.argv\[1\]/)).toEqual([]);
});
// fetch-weather.test.ts — tmp/tools -> frontend/tools; stub.mjs: globalThis.fetch answers ANSWER
it('run through a symlinked path, it still writes the file', () => {
  const run = spawnSync(process.execPath,
    ['--import', pathToFileURL(stub).href, join(tmp, 'tools', 'fetch-weather.mjs'), out]);
  expect(run.status).toBe(0);
  expect(JSON.parse(readFileSync(out, 'utf8')).teplota).toBe(18.4);
});
// serve-dist.test.ts
it('a malformed escape is a 404 and the server keeps serving', async () => {
  expect((await raw('/%')).status).toBe(404);
  expect((await raw('/%E0%A4%A')).status).toBe(404);
  expect((await raw('/a.css')).status).toBe(200);
});
it('without a port it would serve on 4396, never on the dev server', async () => {
  expect((await import('./serve-dist.mjs')).DEFAULT_PORT).toBe(4396);
});
// generate-logo.test.ts, in 'logo outputs' after writeAll
it('the committed metadata is what the generator writes now', () => {
  expect(JSON.parse(readFileSync(COMMITTED_META, 'utf8')), 'make brand').toEqual(meta);
}); // COMMITTED_META = src/assets/brand/logo.generated.json
```

- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run tools/lib/is-main.test.ts tools/fetch-weather.test.ts tools/serve-dist.test.ts tools/generate-logo.test.ts`
  - Expected: FAIL.
    - `is-main.mjs` neexistuje, ruční porovnání najde 11 souborů.
    - Přes symlink se nic nezapíše (stav 0, soubor chybí).
    - Po `/%` server spadne.
  - Test metadat loga projde už dnes: commitnutý JSON se shoduje, ověřeno 2026-11-15.
  - Že hlídač kouše, ukaž dočasnou změnou `LOGO_SIZES.nav` v `generate-logo.ts`: test spadne s `make brand`. Změnu vrať a `git diff` ověř, že je pryč.
- [ ] **Krok 3: Implementuj podle Interfaces.** Generátory se jinak nemění: `make assets` dá bajt po bajtu stejné soubory (`git status` po něm čistý).
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2, pak `make check`.
  - Expected: PASS.
- [ ] **Krok 5: Commit.** `fix: one isMain for every tool, serve-dist survives a bad escape (Z109, Z122–Z124)`

### Úkol 8: Hlavní stránka v dlouho otevřené kartě a ✕ bez JS (Z125, Z126, Z129)

**Files:**
- Modify:
  - `frontend/src/scripts/shown-again.ts`
  - `frontend/src/scripts/weather.ts:373-383` (`followTime`)
  - `frontend/src/scripts/camp-days.ts:22-27`
  - `frontend/src/components/Hero.astro:133, 147`
  - `frontend/src/components/NoticeBar.astro` (styl)
- Test:
  - `frontend/src/scripts/shown-again.test.ts`
  - `frontend/src/scripts/camp-days.test.ts`
  - `frontend/tests/shots/hero.spec.ts`
  - `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `onShownAgain(run, win, doc)` ze `shown-again.ts` beze změny.
- Produces:
  - `everyWhileVisible(run: () => void, ms: number, doc: { readonly visibilityState: string } = document): void` v `shown-again.ts`: `setInterval` po `ms`, který zavolá `run` jen při `doc.visibilityState === 'visible'`.
  - `followTime` pustí své dnešní zpětné volání i přes `everyWhileVisible(…, ASK_AGAIN_MS)` jako `fromCache = false`.
  - `ask` ve `followTime` porovnává `>=`, ne `>`. Tik přijde přesně po `ASK_AGAIN_MS` od posledního dotazu a s `>` by se na počasí nezeptal.
  - `revealDuringCamp(doc: Document, now?: Date): void` nastaví `block.hidden = !campIsOn(…)`, tedy oběma směry.
  - `CAMP_DAYS_LOOK_MS = 30 * 60 * 1000` v `camp-days.ts`.
  - `initCampDays(doc: Document = document, win: EventTarget = window, clock: () => Date = () => new Date()): void` v `camp-days.ts` zavolá `revealDuringCamp`:
    - hned;
    - v `onShownAgain(…, win, doc)`;
    - v `everyWhileVisible(…, CAMP_DAYS_LOOK_MS, doc)`.
  - `Hero.astro` spouští `['initCampDays', () => initCampDays(document)]` místo `revealDuringCamp`.
  - `NoticeBar.astro`: `:global(html:not([data-season])) .notice-bar__close { display: none; }`. Bez hlavového skriptu ✕ nic nezavře, jako u `SiteSettings` a `CookieNote`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// shown-again.test.ts (vi.useFakeTimers)
it('a visible page runs it every interval, a hidden one does not', () => {
  const doc = { visibilityState: 'visible' }; let runs = 0;
  everyWhileVisible(() => runs++, 1000, doc);
  vi.advanceTimersByTime(2500); expect(runs).toBe(2);
  doc.visibilityState = 'hidden'; vi.advanceTimersByTime(5000); expect(runs).toBe(2);
});
// camp-days.test.ts — a fake page: EventTarget with visibilityState and querySelector('#behem-tabora')
it('a block shown inside the dates is hidden again outside them', () => {
  const block = { hidden: false, dataset: { od: '2027-07-12', do: '2027-07-26' } };
  revealDuringCamp(pageWith(block), prague('2027-07-27', '00:00:01'));
  expect(block.hidden).toBe(true);
});
it('a page left in front shows the block on the first day and hides it after the last', () => {
  vi.useFakeTimers(); vi.setSystemTime(prague('2027-07-11', '23:50:00'));
  initCampDays(doc, win); expect(block.hidden).toBe(true);
  vi.advanceTimersByTime(30 * 60_000); expect(block.hidden).toBe(false);
  vi.setSystemTime(prague('2027-07-27', '00:10:00')); vi.advanceTimersByTime(30 * 60_000);
  expect(block.hidden).toBe(true);
});
it('shown again, the page looks at the day again', () => {
  // initCampDays on 2027-07-11, then the clock on 2027-07-12, a visibilitychange: hidden is false
});
```

  - `hero.spec.ts`, uvnitř `test.describe('the landing catches up with what happened meanwhile')`, kde jsou `html` a `READING`. Test patří do vnořeného `test.describe` s `test.use({ fixedClock: false })`:

```ts
test('a tab left in front follows the sunset without being hidden', async ({ page }) => {
  // stopClock(page, new Date('2026-07-15T21:10:00+02:00')); weather.json answers
  // { ...READING, cas: Date.parse('2026-07-15T21:05:00+02:00') / 1000 } and counts `asked`
  await open(page);
  expect(await html(page)).toMatchObject({ phase: 'evening' });
  await page.clock.runFor(31 * 60_000); // no visibilitychange
  await expect.poll(() => html(page)).toMatchObject({ lighting: 'night', phase: 'night' });
  await expect.poll(() => asked).toBe(2);
});
```

  - `site.spec.ts`, v bloku s `javaScriptEnabled: false` a `test.skip(!noticeShown, noNotice)`:

```ts
test('without JavaScript the notice has no close button', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.notice-bar').first()).toBeVisible();
  await expect(page.locator('.notice-bar__close').first()).toBeHidden();
});
```

- [ ] **Krok 2: Spusť.**
  - Run:
    - `cd frontend && npx vitest run src/scripts/shown-again.test.ts src/scripts/camp-days.test.ts`;
    - oba testy v rychlém Playwrightu (`hero.spec.ts -g "left in front"`, `site.spec.ts -g "no close button"`).
  - Expected: FAIL. Chybí funkce, blok zůstane vidět, fáze zůstane `evening` a ✕ je vidět.
- [ ] **Krok 3: Implementuj podle Interfaces.**
  - V `weather.ts` z dnešního zpětného volání `followTime` udělej pojmenovanou funkci. Volají ji `onShownAgain` i `everyWhileVisible`.
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2, dál `hero.spec.ts -g "catches up|follows the sunset"` a `site.spec.ts -g "notice"` v rychlém Playwrightu, pak `make check` a `make perf`.
  - Expected: PASS. Rozpočet JS hlavní stránky platí.
- [ ] **Krok 5: Commit.** `fix: the landing keeps up in a tab left open, no close button without a script (Z125, Z126, Z129)`

### Úkol 9: Kino a nástěnka (Z127, Z128, Z130)

**Files:**
- Modify:
  - `frontend/src/scripts/kino.ts:121-135` (`arm`)
  - `frontend/src/components/album/cinema.css`: blok u `.cinema__desk`, asi řádek 478
  - `frontend/src/components/board/BoardPrints.astro:67-78`
- Test:
  - `frontend/src/components/album/album.test.ts` (`describe('Cinema')`)
  - `frontend/tests/shots/album.spec.ts` (`describe('the projection')`)
  - `frontend/tests/shots/board.spec.ts`

**Interfaces:**
- Consumes: v `album.spec.ts` pomocníci `openHall`, `onScreen`, `IDS`, `CURTAINS`, `reveal`, `control`.
- Produces:
  - `kino.ts`, bez nového exportu:
    - Když dojde časovač `tick` a `<img>` další fotky (`photos[(show.at + 1) % count]`) není `complete`, `dispatch({ type: 'tick' })` počká na její `load` nebo `error`, jednou.
    - Každé další `arm()` (pauza, krok, rychlost, odchod) takové čekání zahodí. Pozdní `load` po něm nic neudělá.
  - `nextPhotoLoaded(page: Page): Promise<void>` v `album.spec.ts` počká, až je `<img>` fotky po té s `data-shown="now"` `complete`. Použij ho v dnešních testech promítání před každým `page.clock.runFor`, který přejde tik. Jinak by na rychlém stroji čekaly na síť.
  - `cinema.css`: `@supports not selector(:popover-open) { .cinema__desk, .cinema__control[popovertarget] { display: none; } }`. Bez Popover API zůstane výchozí rychlost a promítání funguje.
  - `BoardPrints.astro`:
    - `PILE_WIDTHS = [320, 480, 640]`;
    - `PILE_SIZES`: řetězec `sizes` podle `--board-print-w: min(66cqi, 18rem)` (`board.css:204`), tedy podíl `vw`, kde je 66 % sloupce pod 18 rem, jinak `18rem`;
    - čísla jsou ta, která přijme sonda v kroku 1 při 390, 640 a 1440 px;
    - obě konstanty jdou do `Instax` jako `widths` a `sizes`, podobně jako `Shelf.astro:52-60`.

- [ ] **Krok 1: Napiš padající testy.**

```ts
// album.test.ts, describe('Cinema')
it('without the Popover API the desk and its button are not there', () => {
  const hidden = parseCss(cinemaCss, 'cinema.css').declarations.filter((d) =>
    d.atRules.includes('@supports not selector(:popover-open)') && d.prop === 'display' && d.value === 'none');
  expect(hidden.map((d) => d.selector).join(', ')).toContain('.cinema__desk');
  expect(hidden.map((d) => d.selector).join(', ')).toContain('.cinema__control[popovertarget]');
});
// album.spec.ts, describe('the projection')
test('the show waits for the next photo to arrive', async ({ page }) => {
  // every file of IDS[1] (srcset of its img and sources) is held by page.route until released
  const play = await openHall(page); await play.click();
  await page.clock.runFor(CURTAINS + 5100);
  expect(await onScreen(page)).toBe(IDS[0]);
  /* release the held route */
  await expect.poll(() => onScreen(page)).toBe(IDS[1]);
});
test('a photo that fails to load does not stop the show', async ({ page }) => {
  // every file of IDS[1] answers 404
  const play = await openHall(page); await play.click();
  await page.clock.runFor(CURTAINS + 5100);
  await expect.poll(() => onScreen(page)).toBe(IDS[1]);
  await nextPhotoLoaded(page); await page.clock.runFor(5000);
  expect(await onScreen(page)).toBe(IDS[2]);
});
// board.spec.ts — one project: sizes reads the viewport, not the engine
test('a photo in a pile asks for the width it shows at (390, 640 and 1440 px)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-390', 'one project is enough');
  for (const width of [390, 640, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    // /lab/nastenka/: every pile <img> with a srcset
    expect(widths).toEqual(['320w', '480w', '640w']);
    expect(sizesPx / shownPx).toBeGreaterThan(0.8);
    expect(sizesPx / shownPx).toBeLessThan(1.25);
  }
});
```

  - Čtení `sizes` převezmi ze sondy Z40 v `album.spec.ts` (`sizesPx`). Potřebují-li ho oba soubory, přesuň ho do `tests/shots/helpers.ts`.
- [ ] **Krok 2: Spusť.**
  - Run: `cd frontend && npx vitest run src/components/album/album.test.ts` a v rychlém Playwrightu `album.spec.ts -g "projection"` a `board.spec.ts -g "width it shows"`.
  - Expected: FAIL.
    - Chybí blok `@supports`.
    - Po 5,1 s je na plátně `IDS[1]` bez obrázku.
    - Hromádka má `320w, 640w, 960w` a `sizes` asi 1,5× až 1,8× širší, než se kreslí.
- [ ] **Krok 3: Implementuj podle Interfaces.**
- [ ] **Krok 4: Spusť.**
  - Run: stejné jako v kroku 2 a celé `album.spec.ts -g "cinema|projection"` v rychlém Playwrightu, pak `make check` a `make perf`.
  - Expected: PASS. Rozpočet kina platí.
  - `diff -rq` produkce před a po: liší se JS kina, CSS kina a stránky, které je načítají. Text stránek ne.
- [ ] **Krok 5: Commit.** `fix: the cinema waits for its next photo, the board asks for smaller prints (Z127, Z128, Z130)`

### Úkol 10: Dokumentace a odškrtnutí (Z131)

**Files:**
- Modify:
  - `DESIGN.md:646` (§ Motion, 1. Hero choreografie)
  - `DESIGN.md` § Theme Layer (věta „Výměna tématu je…“)
  - `CLAUDE.md`:
    - řádek `frontend/src/scripts/lighting.ts`;
    - řádek `frontend/src/dev/`;
    - řádek `frontend/src/theme/`;
    - § Co hlídá nástroj
  - `frontend/src/scripts/scene.ts:5`
  - `frontend/src/components/CookieNote.astro:2`
  - `docs/obsah-chybi.md` § Jak přidat fotku, bod 4
  - `docs/review/2026-11-09-code-review.md` § 18
  - `PRODUCT.md:46` (řádek 8B)

**Interfaces:**
- Consumes: hashe commitů úkolů 1–9 (`git log --oneline main..HEAD`).
- Produces: nic pro kód.

- [ ] **Krok 1: Srovnej texty s kódem (Z131).**
  - **`DESIGN.md:646`:**
    - věty o stole (`.desk`, `--z-desk`, „Počasí padá za stůl“, spacer `130svh`) nahraď velkým listem;
    - list je `.page-sheet` pod `.first-screen`, `--z-page` 3 a trhlá horní hrana z `Hero.astro`;
    - dráha končí, když hrana listu projde pod lištami (`trackEnd` v `frontend/src/scripts/hero.ts`), `scrub` je z `--hero-scrub`;
    - tabulka vrstev pod odstavcem zůstává.
  - **`CLAUDE.md`, řádek `lighting.ts`:** bez „sluneční tabulka“, s větou „sluneční tabulku (`SUNRISE`, `SUNSET`) má `weather.ts`“.
  - **`CLAUDE.md`, řádek `src/dev/` a `scene.ts:5`:** místo „budoucí `?debug`“ / „a ?debug later“ napiš, že přepínač sdílí i `?debug` (`frontend/src/scripts/debug.ts`).
  - **`CLAUDE.md`, řádek `theme/` a `DESIGN.md` § Theme Layer:** výměna tématu je složka `theme/<rok>/`, řádek v `theme/year.ts` (data pro `astro.config.ts` a kontrolu sestavení) a řádky v `theme/current.ts` (kusy `.astro`). Drží je u sebe `current.test.ts`.
  - **`CookieNote.astro:2`:** „ADR 0026, which ADR 0011 promised“ místo „ADR 0011“.
  - **`docs/obsah-chybi.md`, bod 4:** jméno souboru je veřejná adresa fotky. Nepiš do něj jméno dítěte. Kde ho soubor má, zapiš u fotky vlastní `id`.
  - **`CLAUDE.md` § Co hlídá nástroj:**
    - řádek o `frontend/tools/docker-context.test.ts`: žádný import ani glob sestavení nesahá mimo `frontend/`, jediná výjimka je `media/` s důvodem v testu;
    - do řádku o `tools/site-check.ts` doplň `checkInlineScripts`: jediný inline skript stránky je hlavový.
- [ ] **Krok 2: Spusť.**
  - Run: `make check`.
  - Expected: PASS, i `docs-paths.test.ts` (každá cesta v backtickách existuje).
- [ ] **Krok 3: Commit.** `docs: the docs and comments match the code (Z131)`
- [ ] **Krok 4: Odškrtni § 18 a zapiš krok.**
  - U Z103–Z131 dej `[x]` a „Hotovo v plánu 8B, `<hash>`.“ s commitem úkolu, který položku opravil.
  - Kde oprava jde jinou cestou, než § 18 navrhuje, připiš půlvětu:
    - Z103: barvy z `tokens.generated.css`, hlídač `tools/docker-context.test.ts`; ověřeno sestavení samotného `frontend/`, obraz Dockeru ne;
    - Z104: test je běh `make merge` v dočasném repu (`tools/make-merge.test.ts`);
    - Z107: i `.faq`;
    - Z117: popisek v noci `--color-text`, `night-ink-soft` beze změny;
    - Z121: počítá s BEM modifikátorem.
  - V `PRODUCT.md:46` přepiš řádek na „8B Opravy z revize. Hotovo: …“ jednou větou o tom, co se změnilo. Dodej, že zbytek kroku 8 je plán 8C a před 1.0 čekají Z132–Z135 (code review § 18).
- [ ] **Krok 5: Spusť a commit.**
  - Run: `make check`.
  - Expected: PASS.
  - Commit: `docs: plan 8B items ticked in the code review`.
  - `**Stav:**` tohoto plánu přepíše kontrolor po `make merge` na `hotovo (main <hash>)`.
