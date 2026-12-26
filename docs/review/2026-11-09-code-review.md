# Code review 2026-11-09: architektura, bezpečnost, udržitelnost

Review celého repa bez hodnocení obsahu a vizuálního designu: architektura, struktura kódu, bezpečnost, opravitelnost, možnosti ladění, technický dluh. Dělalo ho pět agentů (Opus: bezpečnost a provoz, architektura buildu, klientský JS; Sonnet: CSS a generované assety, testy a tooling) nad commitem `ebf2cab`; hlavní tvrzení jsem pak ověřil sám (spuštěním nebo čtením kódu).

## Jak s dokumentem pracovat

- Před každým krokem z `PRODUCT.md` § Pořadí prací na 0.1 si v tabulce [Podle kroků](#podle-kroků-roadmapy) najdi položky, které k němu patří, a udělej je v rámci kroku (nejdřív test, jak říká `CLAUDE.md`). Položky „hned“ nečekají na žádný krok.
- Hotovou položku označ `[x]` a připiš hash commitu. Když se ukáže, že položka neplatí, nech ji tu přeškrtnutou s důvodem.
- Jistota u každé položky: **ověřeno** (spuštěno nebo přečteno při ověřování), **reviewer** (reviewer četl kód, znovu neověřeno), **pravděpodobné** (odvozeno, před opravou ověř).
- Cesty a čísla řádků platí pro commit `ebf2cab`. Krok 2 přejmenovává `pages/clanky/` → `pages/aktuality/` a `pages/kontakt/` → `pages/kontakty/`, takže se řádky posunou; hledej podle názvu.
- Oprava, která mění rozhodnutí z ADR, znamená nový ADR, ne úpravu starého.

## Stav nástrojů v `ebf2cab`

- `vitest`: 751 testů ve 43 souborech prošlo.
- `eslint`, `stylelint`, `prettier --check`, `astro check`: bez chyb (3 hinty).
- `npm audit --omit=dev`: 0 zranitelností. Celý strom: 10 moderate jen ve vývojových balíčcích (`minimatch` ReDoS přes `eslint` a `typescript-eslint`), nízká priorita.
- Ve výstupu Vitestu jsou 4 varování lightningcss k `:global(...)` v `src/theme/2027/Pribeh.astro`. Ověřeno, že kompilátor Astra `:global()` odstraní a výsledné CSS je čisté: produkci to nerozbije, je to jen šum v testech (vzniká při renderování přes `AstroContainer`).

## Podle kroků roadmapy

| Kdy | Položky |
|---|---|
| **Hned** (nezávisle na kroku, ~1 h dohromady) | S1, S2, S3, S5, K5, G1 |
| Krok 1: testovací panel (rozpracovaný) | K10 (sdílet přepínání scény s `?debug`), K1 |
| Krok 2: menu a přesun obsahu (probíhá) | A1, A2, A4, S4 |
| Krok 3: hlavní stránka a stav během tábora | K2, K3, K6, K7, K9, A5 |
| Krok 5: fotogalerie | A3, S8 |
| Krok 6: ke stažení, ochrana osobních údajů, texty | G5 (před cookie bannerem z ADR 0011), A7 |
| Krok 7: přístupnost, výkon, dokumentace | K8, C1, C2, C3, C4, G2, G3, G4, G7, A8, S10 |
| Krok 8: review commitů | G6, A9, A10, C5, C6, C7, U1–U6 |
| Před verzí 0.2 | B1–B5 (B5 ovlivňuje už přihlášku ke stažení ve 0.1) |
| Odloženo z plánu 3C ([oddíl 8](#8-odloženo-z-plánu-3c)) | Z1, Z2, Z21 (krok 6); Z3–Z7, Z22–Z26 (krok 7); Z8–Z20 (krok 8) |
| Odloženo z plánu 3D ([oddíl 9](#9-odloženo-z-plánu-3d)) | Z27–Z31 (krok 7); Z32–Z34 (krok 8) |
| Odloženo z plánu 5A ([oddíl 10](#10-odloženo-z-plánu-5a)) | Z37 (5B); Z35, Z38, Z39 (krok 7); Z36 (krok 8) |
| Odloženo z plánu 5B ([oddíl 11](#11-odloženo-z-plánu-5b)) | Z40, Z41 (krok 7); Z42, Z43 (krok 8) |
| Odloženo z plánu 5C ([oddíl 12](#12-odloženo-z-plánu-5c)) | Z44–Z46 (krok 7); Z47, Z48 (krok 8) |
| Odloženo z plánu 6A ([oddíl 13](#13-odloženo-z-plánu-6a)) | Z49–Z53 (krok 7); Z54 (krok 8) |
| Odloženo z plánu 6B ([oddíl 14](#14-odloženo-z-plánu-6b)) | Z55–Z58, Z63–Z65 (krok 7); Z59–Z62, Z66, Z67 (krok 8) |
| Odloženo z plánu 7A ([oddíl 15](#15-odloženo-z-plánu-7a)) | Z68–Z74, Z76–Z79 (krok 7, část 7D); Z75 (krok 8) |
| Odloženo z plánu 7B ([oddíl 16](#16-odloženo-z-plánu-7b)) | Z80, Z81, Z86 (čekají na majitele); Z82 (P41); Z83 (7C); Z84, Z85, Z87–Z94 (krok 7, část 7D) |
| Odloženo z plánu 7D ([oddíl 17](#17-odloženo-z-plánu-7d)) | Z95 (před 1.0, VPS); Z97 (krok 8); Z98–Z102 (drobnosti) |
| Revize kroku 8 ([oddíl 18](#18-revize-kroku-8-kód-z-commitů-s-opusem)) | Z103–Z131 (plán 8B); Z132, Z135 (před 1.0, čekají na majitele); Z136–Z148 (plán 8C a závěrečná revize 8D) |
| Před 1.0 (VPS) | Z132 a Z135 (čekají na majitele); dimenzování serveru, Dokploy, fronta a úložiště v `docs/ops/kapacita-serveru.md` |

## 1. Bezpečnost a provoz

- [x] **S1 · vysoká · hned · ověřeno: open redirect v nginx.** `ops/nginx/nginx.conf:86` `rewrite ^([^.]*[^/])$ $1/ permanent;` pustí zpětné lomítko a ne-ASCII znaky. Ověřeno na `nginx:1.27-alpine` s konfigurací repa: `GET /%5C3232235777` → `301 Location: /\3232235777/`, `GET /%5Cevil%E3%80%82com` → `Location: /\evil%E3%80%82com/`. Prohlížeč (WHATWG URL) čte `/\` jako `//` a `。` převede na tečku, takže odkaz na doméně tábora pošle rodiče na cizí server (phishing). Testovací `tools/serve-dist.mjs` se chová jinak, testy to nechytí. Hotovo v `f4676ad`.
  Oprava: `rewrite ^(/[a-z0-9/_-]*[a-z0-9_-])$ $1/ permanent;` a test v Playwrightu nebo `curl` kontrola v `docs/ops/deploy.md`.
- [x] **S2 · vysoká (latentní) · hned · ověřeno: `/media/` zveřejní celý volume.** `ops/nginx/nginx.conf:68-74` servíruje `/var/www/media/`, `docker-compose.yaml.dist:15` tam připojí volume `media`. `docs/ops/backup.md:7` a krok obnovy 1 přitom říkají, že ve volume jsou originály fotek. Kdo se podle runbooku zařídí, zveřejní fotky dětí v plném rozlišení i s EXIF/GPS na uhodnutelných adresách, mimo kontrolu metadat při buildu. To je v rozporu s ADR 0010 a `PRODUCT.md` (originály na server nejdou). Hotovo v `f4676ad`.
  Oprava: do verze 0.2 `location ^~ /media/ { return 404; }` a bez mountu; od 0.2 smí volume obsahovat jen zmenšené veřejné varianty bez metadat (soukromé soubory přes `X-Accel-Redirect`, viz `docs/ops/kapacita-serveru.md` § Úložiště souborů), originály nikdy. Přepsat `backup.md` podle ADR 0010.
- [x] **S3 · střední · hned · ověřeno (token) / pravděpodobné (soubory fontu): téma 2027 prosakuje do produkce.** `frontend/src/styles/tokens.generated.css:88` dává `--font-theme: "Pirata One"` do `:root` v každém buildu. `frontend/astro.config.ts:53` registruje font pro každý build; podle zdrojáku Astra (`vite-plugin-fonts.js:311-321`) se soubory fontu zkopírují do `dist` i bez použití. Téma má zůstat skryté, dokud ho majitel neodhalí. Komentář v `src/theme/current.ts:6` („výměna = jen tyto řádky“) navíc neplatí: výměna sahá i do `astro.config.ts` a `DESIGN.md`. Hotovo v `4adfe6d`.
  Oprava: font definovat v `theme/2027/index.ts` a přidat do `fonts` jen při zobrazeném tématu; token mimo `:root`, dokud je téma `draft`. Ověřit na `dist`: `grep -r Pirata dist` musí být prázdný.
- [x] **S4 · vysoká (latentní) · krok 2 · ověřeno: kontrola konceptů visí na české větě.** `frontend/tools/site-check.ts:41` hledá doslovně `'Návrh, čeká na potvrzení'`, kopii `cs.json` → `draft`. Přeformulování textu kontrolu tiše vypne. `<DraftNote>` navíc chybí v `TeamCard.astro`, `DocumentEnvelope.astro`, `OtherEvents.astro` a obou stránkách článků, přestože jejich schémata `draft` připouštějí: koncept by se tam ukázal bez poznámky a kontrola by ho nenašla. Hotovo v `7b87b92`.
  Oprava: koncept nese atribut `data-draft` (jeden obal nebo povinně v každé komponentě), `site-check` hledá atribut. Doplnit `DraftNote` do všech čtyř míst.
- [x] **S5 · střední · hned · ověřeno: lab se může dostat do produkčního buildu mimo Docker.** `Makefile:19-20` `build` nemaže `LAB_ENABLED` a `integrations/site-check.ts:65` při nastaveném příznaku přeskočí kontroly stránek. Shell s exportovaným `LAB_ENABLED` postaví `/lab/`, koncepty i téma 2027 a build projde; `docs/ops/deploy.md` říká, že `dist/` „jde nahrát kamkoliv“. Hotovo v `f4676ad`.
  Oprava: `LAB_ENABLED= $(FRONTEND) build` (jako v `playwright.config.ts`) a v nginx `location ^~ /lab/ { return 404; }`.
- [x] **S6 · střední · před 1.0 · reviewer: nepinované obrazy.** `frontend/Dockerfile:11` `nginx:1.27-alpine` je mainline větev nahrazená 1.28 stable (duben 2025), opravy už nedostává. `docker-compose.yaml.dist` má `:latest` u Mailpitu, otel collectoru a Umami. Plánovaný noční `docker compose up -d --build` nové základní obrazy nestáhne. Hotovo 2026-12-26: celé verze všude (nginx 1.30 stable, Node 24.24), noční `make nightly` s `--pull` a datem, takže Docker stránky opravdu přestaví. Digest schválně není: s ním by `--pull` nepřinesl opravy Alpine. Hlídá `frontend/tools/compose.test.ts`, návod ve `docs/ops/deploy.md` § Verze obrazů.
  Oprava: udržovaná stable verze pinovaná digestem, Renovate, `--pull` v nočním buildu. Pravidlo z `../infra` (incident Hetzner): pinované verze.
- [x] **S7 · nízká · před 1.0 · reviewer: vývojové porty na všech rozhraních.** `docker-compose.yaml.dist:26` (`dev`) a porty Mailpitu nemají `127.0.0.1:`; na VPS Docker obchází ufw. `make dev` váže na `0.0.0.0` a `vite.server.fs.allow` obsahuje `../media`, takže kdokoli na stejné Wi-Fi stáhne originály přes `/@fs/…`. Hotovo 2026-12-26: porty jen na `127.0.0.1`, `make dev` a `make preview` jen pro tenhle počítač, pro telefon `make dev-lan`, kde server originály z `media/` odmítne vydat (`frontend/tools/dev-server.test.ts`).
  Oprava: prefix `127.0.0.1:` v compose; LAN přístup jako zvláštní cíl (`make dev-lan`).
- [x] **S8 · nízká · krok 5 · reviewer: kontrola metadat hlídá jen EXIF.** `frontend/integrations/site-check.ts:60` kontroluje jen `.exif`. GPS nebo jména v XMP/IPTC u originálu, který se dostal do buildu přes glob import, projdou. Hotovo v `6ffe7f1` (kontrola odmítne i XMP a IPTC).
  Oprava: `!!(m.exif || m.xmp || m.iptc)`.
- [x] **S9 · nízká · před 1.0 · reviewer: hash CSP se synchronizuje ručně.** Hash se ručně vkládá do `ops/nginx/security-headers.conf`, hlídá ho `tools/csp.test.ts`, ale Dockerfile ani noční build testy nepouští. Změněný head skript s neplatným hashem prohlížeč zablokuje (noc, pamatování lišty). Selže bezpečně, ale potichu. Řeší G1 a G5. Hotovo 2026-12-26: `checkScriptPolicy` při každém produkčním sestavení spočítá hash hlavového skriptu z hotových stránek a porovná ho s CSP, i v Dockeru.
- [x] **S10 · nízká · krok 7 · reviewer (dvojitá sekce ověřena): dokumentace provozu nesedí s konfigurací.**
  - `docs/ops/deploy.md`: sekce „Počasí z Borače“ je tam dvakrát; chybí volume pro `weather.json` (časovač na hostiteli nemá kam zapsat, webroot je v image).
  - `.dockerignore` nevylučuje `frontend/public/weather.json`, takže lokální kopie se zapeče do image.
  - Umami je pořád v compose, `.env.dist` a `docs/ops/security.md:31`, přestože ho ADR 0011 opustil.
  - `security.md:20` zmiňuje komponentu cookie lišty, která neexistuje; `security.md:23` „npm audit v CI“, ale CI není; `security.md:27` „jediné odchozí volání“ nepočítá s npm, Google Fonts a Docker Hubem při nočním buildu.
  - `ops/rclone/rclone.conf.dist` neexistuje, obnova nebyla nikdy vyzkoušena.
  - Ochrany `:?` v compose přijmou zástupné `change-me`; json-file logy Dockeru rostou bez limitu a obsahují IP.
  - `tools/fetch-weather.mjs` nemá timeout.
  Hotovo v plánu 7D, `3ed7009`. Zbytek, vyzkoušet obnovu ze zálohy, je Z95 v oddílu 17.

XSS: nic zneužitelného. JSON-LD escapuje `<` (`src/lib/structured-data.ts:35`), ve skriptech není `innerHTML`, `insertAdjacentHTML`, `outerHTML` ani `document.write`, štítek počasí jde přes `textContent`.

## 2. Pojistky proti regresím

Největší páka na technický dluh: pravidla z `CLAUDE.md` dnes hlídá z velké části jen to, že si na ně agent vzpomene.

- [x] **G1 · vysoká · hned · ověřeno: nic nespouští testy.** Není CI (`.github/` neexistuje), nejsou git hooky, Dockerfile testy nepouští. „`make lint && make test` před každým commitem“ je jen věta v `AGENTS.md`. Hotovo v `eb6acbe` (`make check`, `make merge`, hooky v `.githooks/`; CI až se vzdáleným repem).
  Oprava: cíl `make check` (lint + test + produkční build) a `.githooks/pre-merge-commit` + `pre-push`, které ho spustí, zapnuté přes `git config core.hooksPath .githooks`. Sedí na lokální fast-forward merge do `main`. GitHub Actions až s remote.
- [x] **G2 · vysoká · krok 7 (lépe hned) · ověřeno: rozjetí vygenerovaných souborů se zdrojem nic nechytí.** `tools/tokens-from-design.test.ts` kontroluje výstup generátoru v paměti, nikdy ho neporovná s commitnutým `src/styles/tokens.generated.css`. Totéž `edges.generated.css` a `motion.generated.css`. Kdo změní `DESIGN.md` nebo seed a zapomene `make assets`, testy projdou. Hotovo v plánu 7A, `e72dcb2` (`tools/generated-files.test.ts`; manifest sha256 pro binárky zůstává C5, krok 8).
  Oprava: test, který zavolá čisté funkce `*Css()` a porovná je bajt po bajtu s commitnutými soubory; pro binárky manifest sha256 (viz C5).
- [x] **G3 · střední · krok 7 · ověřeno (počty): Playwright nemá vizuální baseline a čeká natvrdo.** 0× `toHaveScreenshot`, `page.screenshot` jen ukládá obrázky k prohlédnutí, vizuální regresi chytí jen lidské oko. 30× `waitForTimeout` (12 v `hero.spec.ts`, 1300 ms v `hero-scene.spec.ts:44`), `retries: 0`, chybí `trace: 'retain-on-failure'`. `site.spec.ts` má 2170 řádků, `motion.spec.ts` 1541.
  Oprava: `toHaveScreenshot` s tolerancí na 5–8 stabilních stránkách v jednom viewportu; čekání nahradit `settled()` z `helpers.ts`, `expect.poll` nebo atributem `data-ready`; `trace: 'retain-on-failure'`; `site.spec.ts` rozdělit podle stránek se sdíleným `fixtures.ts`.
  - Revize kroku 8: `waitForTimeout` je 68×, ne 30× (38 v `hero.spec.ts`). Jedenáct z nich je pevných 800 ms po `scrollTrack()`, přestože na to existuje `data-hero-done` na `.first-screen` (`perf.spec.ts:181` ho už čeká). Žádná konfigurace nemá `trace: 'retain-on-failure'` ani `retries`.
  - Plán 8C, `1b7facc` a `d42ca94`: 15 pevných čekání po posunu dráhy hera čeká na `data-hero-done`, `trace: 'retain-on-failure'` je zapnuté, spouštěč opakuje jen zaseknutý start a test stránky ochrany údajů porovnává adresu, jak ji stránka tiskne.
  - ~~Vizuální baseline (`toHaveScreenshot`)~~ **Nedělá se, cena převyšuje užitek:** binární PNG v gitu, které se přepíší s každou změnou vzhledu. Snímky posuzuje člověk a každý plán jmenuje snímky před a po.
  - ~~`retries`~~ **Nedělá se:** zůstává 0. Nespolehlivý test se má opravit, ne opakovat.
  - ~~Ostatní pevná čekání~~ **Nedělá se:** vzorkují okamžik schválně (prostřed zhoupnutí, prolnutí CSS pod zastavenými hodinami), každé by potřebovalo vlastní rozbor.
  - ~~Rozdělení `motion.spec.ts`, `album.spec.ts` a `hero.spec.ts`~~ **Nedělá se, cena převyšuje užitek:** každý soubor je jedna oblast se sdílenými pomocníky, rozdělení by je jen rozneslo.
  - Plán 8D, `f85c6cb`: `site.spec.ts` je rozdělený po oblastech do sedmi souborů se sdíleným `site-fixtures.ts`, názvy všech 795 testů zůstaly stejné. `17e1674` opravil test titulku Ke stažení, který plán 8C rozbil.
- [x] **G4 · střední · krok 7 · ověřeno: auditní testy jsou regexy nad zdrojákem.** `tools/light-audit.test.ts:30-40` zakazuje `255 255 255`, ale projde `#fff`, `white`, `rgb(255,255,255)`, `-135deg`. `tools/motion-audit.test.ts` neodhalí `transition: var(--x)` ani přechod nastavený z JS. `marker-css.test.ts` hlídá přesné řetězce a padá na neškodné ladění. Chybová hláška neukáže řádek ani text. Hotovo v plánu 7A, `fd6d250` a `2c072f9` (`tools/lib/css-walk.ts` a čtyři audity nad ním; plugin stylelintu se nedělal, hláška ukazuje `soubor:řádek`).
  Oprava: sdílený průchod deklaracemi přes postcss (`postcss-html` už je v závislostech) s výpisem `file:line prop: value`; jednoduchá pravidla přesunout do vlastního pluginu stylelintu, aby je editor ukázal hned.
- [x] **G5 · střední · krok 6 (před cookie bannerem) · ověřeno: head skript je na limitu.** `frontend/src/scripts/head.inline.js` má 990 z 1000 bajtů (`tools/csp.test.ts:18`), je ručně minifikovaný a nemá čitelný zdroj. Banner z ADR 0011 se má pamatovat jako lišta (bez probliknutí), takže potřebuje bajty v hlavě. `notice-closed` drží jediné id, banner se stejným mechanismem by přepsal zavřenou lištu. Hotovo v `5b51f3a` (čitelný zdroj, generátor, ADR 0020) a `ab4abe5` (seznam zavřených lišt); bajty pro cookie banner zůstávají v Z1.
  Oprava: čitelný zdroj, z něj generovat minifikovaný soubor i hash do `security-headers.conf`; ukládat víc id a porovnávat `[data-notice-closed~=id]`; nový ADR: zvednout limit, nebo povolit externí blokující `/head.js` (`'self'` ho pustí).
- [x] **G6 · nízká · krok 8 · ověřeno (tsconfig): přísnost typů.** `frontend/tsconfig.json` jen `astro/tsconfigs/strict`, chybí `noUncheckedIndexedAccess`. Testy stojí na `!` (`html.match(...)![1]` v `materials.test.ts`), takže chybějící shoda skončí „Cannot read properties of null“ místo srozumitelné hlášky. Eslint jen `recommended`, chybí `@typescript-eslint/no-floating-promises` pro `tests/**` (nečekané `expect` v Playwrightu tiše projde). Hotovo v plánu 8C, `1b7facc`. Pravidlo `@typescript-eslint/no-floating-promises` platí v `tests/**`. ~~`noUncheckedIndexedAccess`~~ **Nedělá se, cena převyšuje užitek:** změřeno 2026-11-15, 614 chyb. 407 je v testech a 190 v generátorech, kde by přibyl jen `!`. 17 je v kódu pro prohlížeč a indexuje pevné tabulky (`SUNRISE[month]`, výběr ze seedu), jejichž rozsah drží testy.
- [x] **G7 · nízká · krok 7 · reviewer: dokumentace pro agenty bez kontroly.** Cesty v `CLAUDE.md` dnes existují, ale nic to nehlídá. `AGENTS.md` říká lint a test, `CLAUDE.md` lint, test a shots. Plány v `docs/superpowers/plans/` (10 souborů, 3631 řádků) nemají stav hotovo/nahrazeno. `CHANGELOG.md` „Unreleased“ roste jako vyprávění bez verzí. Hotovo v plánu 7A, v commitu kroku 7A (`tools/docs-paths.test.ts`, `**Stav:**` v každém plánu, `AGENTS.md` odkazuje na `CLAUDE.md`). `CHANGELOG.md` zůstává vyprávěním bez verzí.
  Oprava: malý test, který vytáhne cesty v backtickách z `CLAUDE.md` a `AGENTS.md` a ověří, že existují; řádek `status:` v každém plánu; sjednotit `AGENTS.md` s `CLAUDE.md`.

Která pravidla z `CLAUDE.md` hlídá nástroj (podle reviewera):

| Pravidlo | Hlídá | Mezera |
|---|---|---|
| Barvy přes `var()`, radius přes `--rounded-*` | stylelint | inline styly v TS řetězcích |
| Žádná animace `filter`/`mask`/`clip-path`/`box-shadow` | stylelint + `motion-audit` | `transition` nastavený z JS |
| Seznam povolených vlastností `transition` | `motion-audit` (regex) | `var()`, template literály |
| Světlo jen přes `--light-*` | `light-audit` (regex) | jiné zápisy barev, soubory `.ts` |
| Stín `rgb(60 38 20 / α)`, dvě vrstvy | nic | jen próza |
| Přechodný pohyb ≤ 2° a 3 px | nic jistého | neověřeno |
| Hover jen pod `@media (hover: hover)` | nic | jen próza |
| Hardware: 2 druhy, 6 kusů, ≥ 12 px | `hardware.spec.ts` | jen lab stránky |
| Lift 4–5 statický, ≤ 3 materiály, grain ≤ 0,15 | nic | jen próza |
| `tokens.generated.css` se neupravuje ručně | nic | G2 |
| Fonty, preload jen Caveat Brush | nic | jen próza |
| Mezera `{' '}` před zlomem řádku | nic | jen próza |
| Obsah se nevymýšlí, koncepty skryté | `site-check` | S4 |
| Nové barvy mají `night-*` | `night-contrast` | v pořádku |
| Formát commitu a `Co-Authored-By` | nic | hook `commit-msg` |

## 3. Architektura buildu

- [x] **A1 · střední · krok 2 · reviewer: adresy jsou natvrdo ve 13 souborech.** Např. `/kontakt/`, `/clanky/`, `/pro-rodice/#tym`, `/kontakt/#do-tymu` v `src/lib/content.ts:99-131`, `LandingLinks`, `Team`, `Hero`, `rss.xml.ts`. Krok 2 přejmenovává a přidává 6 stránek; mrtvé odkazy chytí `site-check` jen v produkčním buildu (s labem končí hned na začátku). Hotovo v `d1e11d2`.
  Oprava: `src/lib/routes.ts` s jedinou definicí adres a kotev, ideálně v rámci kroku 2.
- [x] **A2 · střední · krok 2–3 · ověřeno (hasDay) / reviewer: sdílené komponenty si načítají data samy a pravidla se rozcházejí.** `Layout.astro:38`, `SiteNav.astro:16` a `SiteFooter.astro:11` volají loadery samy, stránka čte obsah 5–8×. „Je denní program“: `SiteNav.astro:20` `Boolean(landing.den)`, `index.astro:42` `polozky.length > 0`. Při prázdném programu menu odkazuje na `/#den`, které stránka nevykreslí. Hlavní vedoucí a jeho telefon se odvozují ve třech souborech; `index.astro:40` bere `references[0]` a `pro-rodice/index.astro:46` `slice(1)`, takže dvě stránky spojuje index v poli. Blok pořadatele a kontaktu je vykreslený třikrát (`SiteFooter`, `kontakt/index.astro`, `ParentsInfo`). Hotovo v `8c794c0`.
  Oprava: `leaderOf`, `hasDay` a výsledek `pageChrome()` spočítat jednou na stránce a předat props do `Layout`, `SiteNav` a `SiteFooter`; loadery cachovat; komponenta `ContactDetails`. Tím odpadne i A6.
- [x] **A3 · střední · krok 5 · ověřeno: adresa fotky je její pořadí v seznamu.** `src/pages/galerie/[rok]/[n].astro:17-19` čísluje `i + 1` po vyřazení konceptů. Potvrzení nebo přidání fotky přečísluje všechny další a sdílený odkaz pak ukáže fotku jiného dítěte; lab a produkce číslují jinak. Jméno view transition `foto-${rok}-${n}` se skládá na třech místech (`[n].astro`, `GalleryPreview.astro:25-26`, `YearGallery.astro:27-28`); když se jedno rozejde, přechod tiše selže. Hotovo v `8ce615e` a `a96f274` (`/galerie/<album>/<id>/` podle jména souboru, jedna funkce pro jméno přechodu, špatné album zastaví sestavení).
  Oprava: jedna funkce `photoPages(year)` v `lib/` vracející `{foto, href, transitionName}` podle stabilního id (název souboru nebo explicitní `id`).
- [x] **A4 · střední · krok 2 / před 0.2 · reviewer: rozhraní obsahu pro 0.2 propouští Astro.** `src/lib/load.ts:32` vrací u článků přímo Astro `entry`, `clanky/[slug].astro` volá `render(entry)` a `rss.xml.ts` čte `entry.body`; backendová verze by musela objekt Astra napodobit. Pravidla přes celou kolekci (právě jeden hlavní vedoucí, `contentConflicts`) hlídá jen Vitest nad JSON soubory, při buildu se nekontrolují a obsah z administrace v 0.2 je neprojde; druhý `hlavni-vedouci` by dnes build prošel a `.find()` by vzal prvního. Hotovo v `5649e07` (typy bez Astra, právě jeden hlavní vedoucí při buildu); JSON Schema a vlastní loader zbývají před 0.2.
  Oprava: `renderArticle()`, deklarované návratové typy v `load.ts`, `assertContent()` volané při buildu. Pro 0.2 zvážit vlastní loader v `content.config.ts` (stránky se nemění, validace Zodem zůstane při buildu) a JSON Schema pro backend generované přes `z.toJSONSchema()` ze stejných schémat.
- [ ] **A5 · střední · krok 3 a průběžně · reviewer: komponenty sahají dovnitř `Paper`.** Asi 50 selektorů ve 24 souborech míří na `.m__lift > .m__paper` (`404.astro`, `kontakt`, `ParentsInfo`, `EventCard`, `DocumentEnvelope.astro:58-93`); `index.astro` stylu je `:global(.about__leaf …)` sekce, `Hero.astro` styluje `.first-screen + .sheet` z `Layout`. Každá změna vnitřního DOM materiálu je rozbije. **Částečně hotovo v 3B:** `EventCard` (`dba333c`) a nové lístečky (`Note`, `Letter`) nesahají do `Paper` zevnitř. `Hero.astro` sahá do `Paper` na čtyřech místech (povolená výjimka v `tools/paper-reach.test.ts`) a opraví se v 3C; do té doby položka zůstává otevřená. Hero hotovo v `225a49e`, zbytek sleduje Z5 a G4.
  Oprava: prop `contentClass` nebo pár custom properties (padding, layout) na `Paper`.
- [x] **A6 · nízká · s A2 · pravděpodobné: výchozí seed závisí na pořadí renderu.** `src/components/materials/types.ts:165` `pageSeed` počítá kusy přes `Astro.locals.seedIndex` v pořadí, v jakém běží frontmatter. Astro renderuje asynchronní sourozence paralelně; dnes jsou data v paměti, takže pořadí drží. Načítání ze sítě v 0.2 nebo nové `await` v komponentě může koláž mezi buildy změnit. Hotovo s A2 v `8c794c0`: sdílené komponenty už data nenačítají, pořadí renderu drží stránka.
- [x] **A7 · nízká · krok 6 · reviewer: i18n napůl.** `cs.json` používá 13 z 60 komponent a stránek; čeština natvrdo v `SiteFooter`, `ParentsInfo`, `LandingLinks`, `Team`, `OtherEvents`, `format.ts:21` („Termín upřesníme“) a devíti titulcích `" — DT Maledivy"`. Blok `i18n` v `astro.config.ts` se nikde nepoužívá.
  Oprava: rozhodnout jedno pravidlo (typované `t()`, nebo se i18n vzdát, dokud nepřijdou překlady); příponu titulku přidává `Layout`.
  Hotovo v plánu 6A (úkol 4): čeština komponent, stránek a `format.ts` je v `cs.json` a `tools/i18n.test.ts` hlídá, že se tam nevrátí; titulek skládá `pageTitle` v `lib/title.ts` (volá ho stránka, ne `Layout`, a test nad sestavenými stránkami hlídá, že každý titulek končí jménem webu); blok `i18n` z `astro.config.ts` zmizel. `LandingLinks` a `OtherEvents` už neexistovaly.
- [x] **A8 · nízká · krok 7 · reviewer: integrace závisí na skrytém pořadí.** `site-check` čte `sitemap.xml` z integrace sitemap a spoléhá, že už proběhlo `prune-images`; zaručuje to jen pořadí pole v `astro.config.ts:12`. Převod stránky na cestu k souboru je napsaný dvakrát s různými kandidáty (`czech-typography.ts`, `site-check.ts`). Hotovo v plánu 7A, `515c6dd` a `c911026` (`pageFile` v `tools/lib/page-file.ts`, `tools/integrations-order.test.ts`).
- [ ] ~~**A9 · nízká · krok 8 · reviewer: názvy a navigace.** `lib/content.ts` obsahuje pravidla zobrazení, ne obsah (lépe `visibility.ts`); `contentConflicts` používají jen testy. `tools/` a `integrations/` sdílejí tři názvy souborů. `src/` importuje z `tools/lib/{noise,cut}`. České názvy props (`bloky`, `vedouci`, `slovo`) jdou proti pravidlu „identifikátory anglicky“.~~ **Nedělá se (plán 8C), cena převyšuje užitek:** přejmenovat `lib/content.ts` na `visibility.ts` by stálo 22 importérů a dokumentaci kvůli jménu, `CLAUDE.md` říká, co soubor drží. Stejná jména v `tools/` a `integrations/` jsou záměr: integrace je tenký obal nad funkcí nástroje. `src/` importuje `tools/lib/{noise,cut}`, aby determinismus měl jednu kopii pro generátory i komponenty; obojí leží ve `frontend/`, takže Docker ho má. České props (`vedouci`, `bloky`, `slovo`) nesou pole obsahu, která schémata jmenují česky a majitel je píše v JSON. `contentConflicts` už neexistuje.
- [x] **A10 · nízká · krok 8 · reviewer: drobnosti v typech.** `PhotoFrame.astro` přetypuje `ramecek as 'drone'|'gopro'|'dslr'` (nový rámeček selže až při renderu); `Astro.site!` v `index.astro:43`; `as LabPage` v lab route; `telHref` předpokládá české číslo bez `+420` a schéma formát telefonu nekontroluje. Hotovo v plánu 8C, `7b31aa6`. `siteOrigin` místo `Astro.site!`, `PhotoFrame` bez přetypování, formát telefonu ve schématu. ~~`telHref` bez `+420`~~ opravil Z106 v plánu 8B; ~~`as LabPage`~~ je jen v labu a do produkce nejde.

## 4. Klientský JS a ladění

Bez úniků: web nemá ClientRouter, každá navigace je plné načtení a úklid GSAP `matchMedia` v `hero.ts:114-120` je úplný.

- [x] **K1 · střední · krok 1 a 7 · ověřeno: chyby v provozu nenechají stopu.** V `src/` není jediné `console.*`. `loadWeather` (`src/scripts/weather.ts:144-155`) spolkne každou chybu a fetch nemá timeout; `parseWeather` vrátí `undefined` bez důvodu; `perf.ts:63` zahodí změřený medián snímků. Když na VPS umře časovač počasí, hero po 3 h potichu přijde o počasí a nikdo to nepozná; „nic se nehýbe“ od rodiče nejde rozlišit mezi slabým prohlížečem, zapamatovanou pauzou a omezeným pohybem. Krok 1 hotový v `3c6b932` (stopy `data-weather-state`, `data-frame-ms`, poznámky v konzoli za `?debug`, timeout 3 s); překryv `?debug` a hlášení chyb zbývají na krok 7.
  Oprava: `hero.dataset.weatherState = ok|none|stale|bad|error`, uložit medián snímků, malý modul diagnostiky se jmennými prostory (`[maledivy:weather]`), který mlčí, dokud není zapnuté ladění. Viz [Návrh ladicího režimu](#návrh-ladicího-režimu).
  Hotovo v plánu 7D, `336f0a8` a `dc13e22`. Zbytek, hlášení chyb na server přes `/_chyba`, je Z96; vynechané přepínače a chyby hlavového skriptu jsou Z97 a Z98 (oddíl 17).
- [x] **K2 · střední · krok 3 · reviewer: hlavní stránka po načtení přeskočí mezi dnem a nocí.** `weather.ts:132-135, 148-152` `applyWeather` přepíše `data-phase` a `data-lighting` bez view transition. Koncem října v 17:30 skutečný západ (16:35) znamená noc od 17:05, tabulka head skriptu až od 18:36: stránka se vykreslí světlá a za stovky ms (na pomalé síti sekundy) ztmavne. `data-lighting` zapisují tři moduly (`head.inline.js`, `weather.ts`, `lab/hero-preview.ts`) a žádný ho nevlastní. Hotovo v `ab4abe5` a `91e62c5`.
  Oprava: změnu zabalit do `document.startViewTransition?.()` (ne při omezeném pohybu), fetch s `AbortSignal.timeout(3000)`.
- [x] **K3 · nízká–střední · krok 3 · reviewer: moduly hera běží při importu.** `Hero.astro:123-132`, `hero.ts:23-132`, `motion-toggle.ts:50-73`. Výjimka v `motion-toggle` nebo `hero` zastaví i `loadWeather`. Detekce slabého prohlížeče vyšle `WEAK_EVENT` dřív, než `hero.ts` poslouchá; funguje jen proto, že `hero.ts:63` znovu čte `data-motion-auto` a importy jsou v tomhle pořadí. Rozhodnutí o pohybu jde testovat jen Playwrightem. Hotovo v `0cf3bfe` a `9fa05d9`.
  Oprava: každý modul exportuje `init()`, vstupní skript je volá každý ve vlastním `try`; stav pohybu v jednom modulu s `get()` a `subscribe()`, znovupoužitelném pro další stránky z ADR 0009.
- [x] **K4 · nízká · s G5 · reviewer: logika fází dne existuje dvakrát.** Head skript a `phaseOf`/`seasonOf` implementují stejná pravidla; `tools/head-script.test.ts` hlídá shodu jen pro roční dobu a světlo o půlnoci a v poledne, ne hranice fází, expiraci 16,7 h ani poškozené uložené hodnoty. `weather.ts:113` opakuje klíč `'lighting'` jako holý řetězec; `html:not([data-season])` slouží jako nezdokumentovaný příznak „head skript proběhl“ (`HeroSun.astro:170`, `LightingToggle.astro`).
  Oprava: čisté TS funkce `clockPhase(hours, month)` a `lightingFrom(stored, phase, now)` jako referenční implementace; test head skriptu proti nim po 15 minutách přes všech 12 měsíců; exportovat názvy klíčů localStorage a ověřit, že je head skript obsahuje.
  Hotovo v plánu 8C, `f29979a`. Fázi a roční dobu hlídal `head-script.test.ts` už před plánem (porovnání s `clockPhaseOf` po 15 minutách přes 12 měsíců) a `weather.ts` čte `OVERRIDE_KEY`; plán doplnil expiraci a poškozené hodnoty.
- [x] **K5 · nízká · hned · ověřeno: `parseWeather` nekontroluje východ a západ.** `weather.ts:79-90` validuje `cas`, `teplota`, `kod`, `oblacnost`, `vitr`, `den`, ale ne `vychod`/`zapad`. Při `"vychod": null` vrací `phaseOf` noc celý den, při řetězci den o půlnoci. Dnes to brání jen kontroly ve `fetch-weather.mjs`. Hotovo v `b91388c`.
  Oprava: obě pole zahodit, pokud nejsou konečné číslo (2 řádky + test).
- [x] **K6 · nízká · krok 3 · reviewer: rychlost větru se ztratí při restartu animací.** `weather.ts:128-130` nastaví `playbackRate` animacím mraků a listí. Nové animace (přestavba hera po detekci slabého prohlížeče v `hero.ts:127-128`, přepnutí omezeného pohybu za běhu, přechod šířky 48rem v `HeroCloud.astro:117-121`) běží rychlostí 1. Hotovo v `0cf3bfe` a `9fa05d9`.
  Oprava: rychlost si pamatovat a aplikovat přes delegovaný `animationstart` na `.hero`.
- [x] **K7 · nízká · krok 3 · pravděpodobné: nic se nesynchronizuje po tlačítku Zpět ani v dlouho otevřené kartě.** Žádný `pageshow` ani `visibilitychange`. Noc přepnutá na `/pro-rodice/` a Zpět vrátí hlavní stránku z bfcache ve dni; karta otevřená přes západ slunce drží starou fázi a počasí. Hotovo v `0cf3bfe` a `9fa05d9`.
- [x] **K8 · nízká · krok 7 · reviewer: přístupnost interaktivních kusů.** Oba přepínače světla (`hero/HeroSun.astro:52-57`, `LightingToggle.astro:16-22`) mají pevný popisek bez stavu, čtečka nepozná aktuální režim (řešení bez JS: dva skryté popisky, jeden schovaný CSS podle `[data-lighting]`). Zavření lišty (`NoticeBar.astro:59`) schová tlačítko s fokusem a fokus spadne na `<body>`. Jediný zbývající přepínač má název podle režimu. Zavření lišty předává fokus na hlavní obsah (ADR 0025 a 0031).
- [x] **K9 · nízká · krok 3 · reviewer: pokračování po automatické pauze vynechá parallax.** `motion-toggle.ts:60-66` smaže `data-motion-auto`, ale scroll animaci postavenou bez parallaxu (`hero.ts:63`) nikdo nepřestaví; parallax se vrátí až po načtení stránky. Hotovo v `0cf3bfe` a `9fa05d9`.
- [x] **K10 · krok 1 · návrh: sdílet přepínání scény mezi testovacím panelem a `?debug`.** Rozpracovaný panel (krok 1) běží jen na vývojovém serveru; `?debug` níže funguje i v produkci. Kód pro přepnutí fáze, světla, sezóny, počasí a slabého prohlížeče má být jeden. Vzorky počasí z `lab/hero-preview.ts` přesunout do `src/scripts/` (v pracovním stromu už vzniká `weather-samples.ts`). V labu dnes `?pocasi` samo vynutí denní světlo i v noci, protože vzorek má `den: true` (`hero-preview.ts:19-27`). Hotovo v `4939eed` (sdílený přepínač `src/scripts/scene.ts`; samotné `?debug` je krok 7).

### Návrh ladicího režimu

- **`?debug` (~120 řádků + ~2 řádky v každém modulu stránky).** Načítat dynamickým `import('./debug')`, jen když URL obsahuje `debug`; běžná návštěva zaplatí 0 bajtů.
- **Přepínače:** `faze`, `svetlo`, `sezona`, `pocasi`, `cas=HH:MM` přes sdílené funkce hodin (K4), `slaby=1`, `pohyb=0|1`. Kombinují se: `?debug&faze=night&pocasi=snih&slaby=1` zopakuje „noc + sníh + slabý prohlížeč“ na kterémkoli serveru včetně produkce.
- **Overlay:** atributy `<html>` a `.hero`, hodnoty v localStorage, stav a stáří počasí, signály prohlížeče a medián snímků, omezený pohyb, bfcache, viewport a hustota obrazovky, posledních 5 chyb.
- **Tlačítko „Kopírovat“:** JSON do schránky, rodič ho pošle e-mailem; iPhone rodiče jde diagnostikovat bez backendu.
- **Pro 1.0 (v duchu ADR 0011):** jedna chyba na stránku přes `window.onerror` a `unhandledrejection` jako `fetch('/_chyba?m=…&s=file:line&p=/cesta', {keepalive: true})`, v nginx `location = /_chyba { access_log …/js-errors.log; return 204; }`. Bez identifikátorů, ~25 řádků.

## 5. CSS a generované assety

- [ ] **C1 · střední · krok 7 · reviewer: `materials.css` je monolit (1680 řádků) a materiály jsou provázané.** Selektory přes všechny materiály `:is(.m-paper,.m-cardboard,.m-drone,.m-gopro,.m-dslr,.m-film).cast-N > .m__lift` (od ř. 60, blok pro každou úroveň) a `:not(...)` od ř. 85; řetězce o 4–5 úrovních (`.m-drone > .m__lift > .m__frame > .m-drone__phone > .m__photo`). Nový materiál = úpravy na několika místech.
  Oprava: `core.css` (`.m`, `.m__lift`, cast, náklon) + soubor na materiál vedle jeho `.astro`; bloky `cast-N` generovat smyčkou nebo nahradit custom property `--cast: N`. Zapsat pravidlo, kdy styl patří do `.css` a kdy do `<style>` komponenty (dnes v `styles/README.md` jen „Komponenty mají styly u sebe“).
- [x] **C2 · střední · krok 7 · ověřeno (`!important`) / reviewer: vrstvy `@layer` nikdo nevynucuje.** Pořadí je deklarované v `Layout.astro:50` a popsané v `styles/README.md`, ale nevrstvené CSS tiše přebije všechny vrstvy a nic to nehlídá. `Faq.astro:25` je `<style is:global>`; `hero/HeroWeather.astro:82` má jediné `!important`; vrstva `utilities` je deklarovaná a prázdná; `.visually-hidden` (`base.css:404`) je ve vrstvě `base`, takže ji přebije každé pravidlo komponenty. Hotovo v plánu 7A, `c125915` (`tools/layers.test.ts`, `!important` pryč).
  Oprava: pravidlo stylelintu (průchod rootem), že každé pravidlo nejvyšší úrovně je v `@layer`; `.visually-hidden` do `utilities`; `!important` nahradit pravidlem ve vrstvě.
- [x] **C3 · nízká–střední · krok 7 · ověřeno (8 tokenů): mrtvé tokeny a selektory.** Nikde nečtené: `--depth-0..5`, `--section-gap`, `--reveal-shift`, `--z-dialog`, `--paper-brightness`, `--ambient-alpha`, `--light-gloss` (vše `tokens.css`), z generátoru `--color-primary/-secondary/-surface-alt/-shadow`, `--font-weight-display-*`, `--font-weight-body-sm`, `--rounded-none`. `--edge-*` žijí, jen se skládají v template literálech (`materials/types.ts:213-217`), takže je žádný lint nevidí. Selektor `.visually-hidden` nemá uživatele; `.m__tape-print--dots/stripes/waves` nemají statického uživatele (možná z props, ověřit). Hotovo v plánu 7A, `c125915` (`tools/dead-tokens.test.ts`; pět tokenů zůstává pro `design.md`, se zdůvodněním v testu).
  Oprava: test, že každá custom property z `tokens*.css` má aspoň jedno `var()` nebo shodu prefixu v template literálu, s allowlistem dynamických prefixů.
- [x] **C4 · střední · krok 7 (výkon) · ověřeno: 3,3 MB nepoužitých PNG.** `public/textures/{fibre,grain,plastic,cardboard,formation}-1024.png` (≈ 460–760 kB každé) nic nenačítá: tokeny používají jen `.webp`/`.avif` a testy si dlaždice staví samy. Zapisuje je `tools/generate-textures.ts:291` a `tools/import-texture.ts:88`. Každá regenerace přidá do historie gitu až 3,3 MB a soubory jdou i do `dist`. Hotovo v plánu 7A, `9ec27f9` (PNG v `frontend/src/assets/textures/`, `public/` pod 6 000 000 B). Velikosti stránek měří 7B.
  Oprava: PNG nezapisovat, `git rm`, přidat test rozpočtu velikosti `public/`.
- [x] **C5 · nízká · krok 8 · pravděpodobné: binárky nejsou bajtově stabilní.** Seedy jsou pevné, ale finální kódování jde přes `sharp`/libvips (`generate-textures.ts:228,251,277`, `generate-relief.ts`, `generate-logo.ts`, `import-texture.ts`); bajty WebP/AVIF závisí na verzi knihoven v `sharp`. Upgrade `sharp` může změnit všechny binárky.
  Oprava: pinovat `sharp` přesně, hashovat surová data pixelů (stabilní část), u ztrátového kódování hlídat jen velikost a σ.
  - ~~Přesné připnutí `sharp`~~ **Nedělá se, cena převyšuje užitek:** lockfile už drží `sharp` i libvips pro `npm ci`; změna rozsahu v `package.json` by potřebovala nový lockfile, tedy stahování.
  - ~~Test pixelů loga a reliéfu~~ **Nedělá se:** logo se rastruje z SVG přes librsvg uvnitř `sharp` a reliéf se rozmazává v libvips, jejich pixely tedy na verzi `sharp` nezávisí o nic méně než bajty.
  - Hotovo v plánu 8D, `c98fb3e`: dlaždice textur hlídá test dekódovaných pixelů (`tools/lib/pixel-match.ts`). Po závěrečné revizi 8D přesně u grain, fibre a plastic, s tolerancí jen u lepenky z JPEG.
- [x] **C6 · nízká · krok 8 · reviewer: generátory míchají geometrii a IO.** `tools/generate-edges.ts` (761 řádků) má 100řádkový `writeAll` se 14× `writeFileSync` a natvrdo seed `2027 + variant*17`; `generate-logo.ts` 652 řádků. Každý nástroj má vlastní blok `isMain`/`process.argv` (`generate-textures.ts:297`, `generate-relief.ts:235`, `import-texture.ts:94`, `generate-motion.ts:43`, `generate-edges.ts:760`); `generate-edges` nebere argument a tiše předpokládá cestu. `import-texture` při chybějícím zdroji spadne na ENOENT bez nápovědy.
  Oprava: `tools/lib/cli.ts` (`run(main, usage)`) s režimem `--check` (využije G2), `tools/lib/emit.ts`, který zapíše jen při změně; `generate-edges` rozdělit na `edges/geometry.ts`, `edges/svg.ts`, `edges/write.ts`.
  - ~~Vlastní `isMain` v každém nástroji~~ **Neplatí:** opravil Z109 v plánu 8B. `generate-edges` odvozuje cestu od svého souboru.
  - ~~Rozdělení `generate-edges.ts` a `generate-logo.ts`~~ **Nedělá se, cena převyšuje užitek:** generátor vrací mapu souborů, zápis je krátký `writeAll` a výstup hlídá `generated-files.test.ts` bajt po bajtu. `tools/lib/cli.ts` s `--check` nahradil G2.
  - Hotovo v plánu 8D, `c98fb3e`: chybějící zdroj textury řekne, odkud ho vzít (`tools/lib/source-file.ts`).
- [x] **C7 · nízká · krok 8 · reviewer: hranice tokenů je měkká.** Generované CSS vyrábějí tři nástroje, ne jen „tokens z `DESIGN.md`“; `tokens.css:11-14` má URL textur natvrdo; `tokens-css.test.ts` hlídá přesné hodnoty `--lift-N`, které `DESIGN.md` uvádí i v próze (dva zdroje pravdy). `custom-property-pattern` ve `stylelint.config.js` je jeden regex se 60 prefixy.
  Oprava: hlavička v `tokens.css` se seznamem tří generovaných souborů; URL `--tex-*` generovat z manifestu textur.
  - ~~Generované CSS vyrábějí tři nástroje~~ **Neplatí:** `frontend/src/styles/README.md` všechny tři jmenuje a hlavička `tokens.css` na něj od plánu 8D odkazuje.
  - Hotovo v plánu 8D, `d0d75f8`: stupnici stínů test čte z `DESIGN.md`, URL textur z generátorů a skupiny tokenů stylelintu ze seznamu `TOKEN_GROUPS`. `relief-light-1024.webp` nic nečte a je zapsaný s důvodem, smazání je na majiteli.

## 6. Před verzí 0.2

Dnes stojí jen text v `docs/api/registration.yaml`; po napsání backendu to bude refaktor.

- [ ] **B1 · reviewer: skutečná IP a limity.** `ops/nginx/nginx.conf` nemá `set_real_ip_from`/`real_ip_header`, za proxy na VPS je `$remote_addr` proxy: `limit_req` by škrtil všechny návštěvníky jako jednoho a logy nemají skutečné IP. Ověřovací e-mail pošle zprávu na libovolnou adresu: limit na IP i na adresu, honeypot, bez reCAPTCHA (CSP a GDPR).
- [ ] **B2 · reviewer: tokeny a osobní údaje v logu.** Token v URL skončí v access logu (`nginx.conf:13-15` loguje `$request` i s query stringem) a v ClickStacku; `ops/otel/collector.yaml:14-19` maže jen `user.email` a `enduser.id`, ne `url.full` ani `http.url`. Tokeny do těla POST, query string v collectoru odstranit.
- [ ] **B3 · reviewer: přístup a uchování.** Rozhodnout přístup vedoucích (HttpOnly SameSite cookie + CSRF token, nebo bearer JWT), MFA, role a log, kdo viděl který záznam. Dumpy backendu se v bucketu drží rok (`docs/ops/backup.md:16`), což je v rozporu s mazáním dat dítěte, pokud to neříká informace o zpracování. Schémata jako hranice důvěry: `maxLength`, formáty, `additionalProperties: false`, minimum polí (rodné číslo jen pokud ho vyžaduje zákon).
- [ ] **B4 · ověřeno (`z.url`) / reviewer: obsah z administrace jako uložená XSS.** Až bude obsah z administrace vstupovat do statického buildu (ADR 0010): `href` v `src/lib/schemas.ts:11` nemá žádné omezení, `z.url()` přijme `javascript:alert(1)` (ověřeno) a markdown v článcích propouští HTML (`clanky/[slug].astro:16`). Povolit jen `https:`, `mailto:`, `tel:` a relativní cesty; HTML v markdownu vypnout nebo sanitizovat. Spouštěč přestavby nesmí dostat `docker.sock` (pravidlo z `../infra`).
- [ ] **B5 · ověřeno (zákon a PDF přihlášky): zdravotní údaje mimo online přihlášku.**
  - **Dnešní stav:** přihláška 2026 (https://dt-maledivy.cz/wp-content/uploads/2026/01/prihlaska_tabor_dtMD_2026.pdf) má na straně 2 „Dotazník o zdravotním stavu dítěte (anamnéza)“, podle strany 1 „nedílnou součástí této přihlášky“. Ptá se na alergie, trvalé choroby, léky, váhu, omezení pohybu, plavání, zdravotní pojišťovnu a rodné číslo. Bezinfekčnost, posudek a souhlas s poskytováním informací o zdravotním stavu rodič odevzdává až při odjezdu.
  - **Zákon 258/2000 Sb.:**
    - Prohlášení o bezinfekčnosti „nesmí být starší než jeden den“ (§ 9 odst. 3).
    - Posudek vystavuje lékař, platí dva roky a pořadatel ho po táboře vrací (§ 11 odst. 1 písm. c).
    - Při převzetí posudků a prohlášení musí být zdravotník (§ 11 odst. 1 písm. b).
    - Zdravotnický deník, seznam, prohlášení a výpisy z posudků se uchovávají 6 měsíců po táboře (§ 11 odst. 1 písm. e).
  - **GDPR:** zpracování podle GDPR (čl. 4 odst. 2) je jakákoli operace, takže i zdravotní údaj, který server drží jen v paměti kvůli PDF, je zpracování zvláštní kategorie se všemi povinnostmi.
  - **Směr podle majitele (2026-11-09):** zdravotní údaje do online přihlášky nepatří. Stav dítěte se mezi lednem a odjezdem mění a ostatní zdravotní dokumenty se stejně odevzdávají na papíře při odjezdu zdravotníkovi. Online přihláška = strana 1 bez anamnézy. Rodič ji vyplní, vznikne PDF a tlačítko ho pošle na předem danou adresu vedení. Anamnéza jde jako PDF ke stažení mezi dokumenty k odjezdu, případně v prohlížeči předvyplněná jménem dítěte.
  - **K rozhodnutí s vedoucím a zdravotnicí:**
    - Co musí tábor vědět předem (potravinové alergie pro kuchyni, vážná onemocnění, kvůli kterým tábor dítě vzít nemůže)? Cokoli z toho v online přihlášce je zase zdravotní údaj na serveru, takže raději telefonem.
    - Text strany 1 o anamnéze jako „nedílné součásti“ se musí změnit (obsah schvaluje majitel).
    - Rodné číslo slouží dnes i jako variabilní symbol a objevuje se tak na výpisech obou stran. Místo něj stačí číslo přihlášky. RČ ani pojišťovnu nevyžaduje žádný táborový předpis a spolek smí RČ využívat prakticky jen se souhlasem (§ 13c zák. 133/2000 Sb.), takže z přihlášky i anamnézy vypadnou.
  - **Právní rozbor:** `research/pravo-prihlasky-a-tabory.md` § 4. Obsahuje, co jde online a co na papír, náležitosti online smlouvy (tlačítko, potvrzení e-mailem, chybějící 14denní odstoupení), storno podmínky, platby přes Fio API a otázky pro advokáta, KHS a MMR.
  - **Technicky:**
    - `mailto:` neumí přiložit soubor.
    - Web Share API přílohu na telefonu přiloží, ale adresáta nepředvyplní.
    - Ve 0.1 bez backendu tedy PDF ke stažení a odkaz `mailto:` s předvyplněnou adresou a předmětem.
    - Ve 0.2 PDF pošle server přes procrastinate vedení a kopii rodiči. Bez zdravotních údajů smí argumenty úlohy ležet v Postgresu.

## 7. Úklid

- [ ] **U1:** `engines: >=22.23.4` v `frontend/package.json` vs `.nvmrc` 24 a `node:24-alpine`; chybí `.npmrc` s `engine-strict=true` a pole `packageManager`.
- [ ] **U2:** `Makefile` nemá `check` (G1), `.PHONY` nepokrývá novější cíle, `make lint` řetězí pět nástrojů přes `&&`, takže první chyba schová ostatní.
- [ ] **U3:** `materials.test.ts` (692 řádků) testuje HTML regexy (`--tape-rotate:\s*(-?[\d.]+)deg`), padá na pořadí atributů; parsovat přes `node-html-parser` nebo `linkedom`.
- [ ] **U4:** `docs/obsah-chybi.md` se udržuje ručně a může se rozejít s JSON; šel by generovat z polí `draft` a chybějících polí ve schématech.
- [ ] **U5:** 10 moderate zranitelností ve vývojových závislostech (`minimatch` přes eslint), vyřeší update `eslint`/`typescript-eslint`.
- [ ] **U6:** šum lightningcss k `:global()` ve výstupu Vitestu (viz Stav nástrojů); schovává skutečná varování.

## 8. Odloženo z plánu 3C

Drobnosti, které se při revizích úkolů 1 až 7 plánu 3C ukázaly a nevešly se do něj. Každá patří ke kroku, kde se má udělat. Odškrtni je s hashem commitu.

**Krok 6 (cookie banner)**

- [x] **Z1 · krok 6 · ověřeno: hlavový skript je na 2 047 z 2 048 B.** Cookie banner se má pamatovat jako lišta, takže potřebuje bajty v hlavě. Je k tomu potřeba nový ADR o místě v hlavě (limit nastavil ADR 0020).
  Hotovo v plánu 6A (úkol 2, `0ce87fa`, `c09f438`): ADR 0025 zvedá limit na 2 304 B, hlava má 2 273 B. Lišta o cookies bajty nepotřebovala.
- [x] **Z2 · krok 6 · ověřeno: ostatní stránky po Zpět drží starý vzhled.** Hlavní stránku po Zpět (bfcache) srovná `pageshow`, ostatní stránky ne: noc přepnutá jinde se tam neprojeví. Oprava potřebuje bajty v hlavě, takže jde spolu s Z1.
  Hotovo v plánu 6A (úkol 2, `0ce87fa`, `c09f438`): hlava znovu nastaví vzhled, hodiny, Animace a zavřená oznámení na `pageshow` na každé stránce (ADR 0025); s nečitelným úložištěm nic nemění. Hlídá `every page comes back from Back as chosen on another page`.

**Krok 7 (přístupnost, výkon, dokumentace)**

- [ ] **Z3 · krok 7 · ověřeno: rozpočet vrstev na telefonu se měří jen v poledne.** Počet je závislý na časování (25 platí jen při 0,9 s zatahování, potom 22) a test nepokrývá noc ani prosté zataženo. V noci při zatahování oblohy je 26 vrstev po 0,9 s; viz P41.
- [x] **Z4 · krok 7 · reviewer: mezerník na už zaškrtnutém přepínači nepošle událost.** Chromium i WebKit; opětovná volba z klávesnice jde šipkami. Zvážit při revizi přístupnosti. Zachováváme ovládání šipkami, které ověřuje lighting.spec.ts (ADR 0031).
- [x] **Z5 · krok 7 · reviewer: regex v `tools/paper-reach.test.ts` chytí jen `.m__lift > .m__paper`.** Holé `:global(.m__paper)` jinde zůstává nepoznané. Souvisí s G4. Hotovo v plánu 7A, `fd6d250` a `2c072f9`.
- [x] **Z6 · krok 7 · ověřeno: komentář v `ops/nginx/security-headers.conf` jmenuje jen `csp.test.ts`.** Chybí zmínka, že hash se po změně hlavového skriptu generuje přes `make head`. Hotovo v plánu 7D, `3ed7009`.
- [x] **Z7 · krok 7 · ověřeno: `head.source.ts` je globální skript (bez `export {}`).** Jména nejvyšší úrovně se můžou srazit s jiným souborem `.ts` bez exportu. Hotovo v plánu 7A, `e72dcb2` (`export {}`).

**Krok 8 (review commitů)**

- [x] **Z8 · krok 8 · ověřeno: expirace volby slunce není u spodní hranice připnutá testem.** Přidat případ těsně uvnitř 16,7 h (`NOW - 6e7 + 1` se počítá). Hotovo v plánu 8C, `f29979a`.
- [x] **Z9 · krok 8 · reviewer: matice shody hlavy a `lighting.ts` je řídká.** Hlava a `lighting.ts` se rozcházejí na poškozeném písmenu volby při platném základu (jen u ručně zasaženého úložiště). Hotovo v plánu 8C, `f29979a`. Pravidlo je v `chosenOver` v `lighting.ts` (vše kromě `n` je den), ADR 0030.
- [x] **Z10 · krok 8 · ověřeno: `lighting.test.ts` nikdy neběžel červený.** Ověřit, že selže, když se pravidlo rozbije. Hotovo v plánu 8C, `f29979a`.
- [x] **Z11 · krok 8 · reviewer: test reloadu je slabší.** Kontroluje jen `arrivedInside`; chybí přímý test, že úvod ukončený scrollem nenechá žádný posluchač ani časovač. Hotovo v plánu 8C, `39ab425`.
- [x] **Z12 · krok 8 · reviewer: spouštěč v `hero.spec.ts` opakuje start na jakoukoli chybu,** ne jen na timeout (po třech pokusech stejně selže). Hotovo v plánu 8C, `1b7facc`.
- [x] **Z13 · krok 8 · reviewer: okrajový případ `motion-toggle.ts`.** Při selhávajícím zápisu do úložiště a starší uložené hodnotě vrátí návrat na kartu volbu Animace udělanou na stránce. Hotovo v plánu 8C, `f29979a`.
- [x] **Z14 · krok 8 · reviewer: `weather.ts` kolem řádku 405.** Neúspěšné znovunačtení po Zpět se zastaralým údajem spustí doladění měkce, tedy prolnutí po tvrdém vykreslení. Hotovo v plánu 8C, `2470cd2`.
- [ ] **Z15 · krok 8 · reviewer: klik do 250 ms od prolnutí počasí.** Běžící view transition ho spolkne. **Zůstává (plán 8C):** CSS oprava `::view-transition { pointer-events: none; }` nezabrala. Pozorování v Chromiu 158.0.8127.18 (Playwright 1.65.0): i s `pointer-events: none` na `::view-transition` a všech `::view-transition-*` vrací `document.elementFromPoint` během prolnutí `<html>` a klik dopadne na odkaz 0krát. Hlídá to test `test.fixme('a click during the cross-fade of day and night lands where the hand is')` v `frontend/tests/shots/lighting.spec.ts`; v novějším prohlížeči ho ověříš tak, že `fixme` odstraníš: projde-li, stačí to pravidlo do `base.css`. Klik do prolnutí (při načtení nebo každých 30 minut) se do té doby může ztratit.
- [x] **Z16 · krok 8 · reviewer: dvouhodnotové `--paper-pad` platí jen na vystřižených listech** a nic to nevynucuje, jen dokumentace. Hotovo v plánu 8C, `8a46b8b`.
- [x] **Z17 · krok 8 · reviewer: `--mask-fit` se dědí do vnořených materiálů.** Dnes žádný vnořený na pláži není. Hotovo v plánu 8C, `8a46b8b`.

**Z18 až Z26 ze závěrečné revize 3C**

- [x] **Z18 · krok 8 · revize: hlava přijme poškozené písmeno volby slunce, stránka ne.** `head.source.ts:83-86` bere cokoli, `lighting.ts` `chosenOver` jen `d`/`n`. Sjednotit buď v `chosenOver` (vše kromě `n` je den), nebo v hlavě. Hotovo v plánu 8C, `f29979a`. Sjednoceno v `chosenOver` v `lighting.ts` (vše kromě `n` je den), hlava nepřibrala bajt, ADR 0030.
- [x] **Z19 · krok 8 · revize: `onShownAgain` se může spustit dvakrát,** pokud prohlížeč pošle `pageshow` a `visibilitychange` v různých úlohách (`shown-again.ts:20-25`). Držet `ran` do příštího `pagehide`. Hotovo v plánu 8C, `f29979a`.
- [x] **Z20 · krok 8 · revize: `ask` v `weather.ts:358-366` se měří od posledního dotazu, zapomenutí od stáří údaje.** Údaj starý 2 h 50 min se zapomene dřív, než se zeptá znovu; doplnit podmínku o stáří údaje. Hotovo v plánu 8C, `2470cd2`.
- [x] **Z21 · krok 6 · revize: `showSettings` nemá pojistku pro formulář bez skupiny** (`head.source.ts:108-111`). Dnes bezpečné; hlídat při cookie liště (krok 6) a poznamenat u `GROUPS` v `SiteSettings.astro`.
  Hotovo v plánu 6A (úkol 1 `7e2babc`, úkol 2 `0ce87fa`): `showSettings` zapíše skupinu jen do kopie, která ji má; poznámka u `GROUPS` v `SiteSettings.astro`.
- [x] **Z22 · krok 7 · revize: čtyři vteřiny úvodu se počítají od spuštění modulu hera, ne od prvního vykreslení.** Na pomalé lince panel čeká déle; zvážit čistě CSS záložní animaci po 4 s, nebo mez zapsat do `DESIGN.md` § Pohyb. Odpadá (2026-11-12): úvod po 4 s nahradila lišta jako ovládání přehrávače (uživatelské review P30) a sama od sebe se už neukazuje.
- [x] **Z23 · krok 7 · revize: časová osa hera se na slabém prohlížeči staví dvakrát** (s parallaxem, pak bez po `WEAK_EVENT`). Spustit `initMotion` před `initHero`, nebo číst `weakByNature` přímo v `initHero`. Hotovo v `dcfe337`.
- [x] **Z24 · krok 7 · revize: ADR 0020 nezapisuje, jak se pozná „přišel zevnitř“** (`head.source.ts:62`: Zpět vždy uvnitř, odkaz jen se stejným původem, reload nikdy). Doplnit větu do § Rozhodnutí. Hotovo v plánu 7D, `075c732`.
- [x] **Z25 · krok 7 · revize: `DESIGN.md` § Den a noc říká, že hlavní stránka dohání, ale ne že ostatní ne** (Z2). Doplnit jednu větu.
  Hotovo v plánu 6A (úkol 2, `0ce87fa`): `DESIGN.md` § Den a noc říká, že po Zpět to platí na každé stránce, a že kartu přes západ slunce a skutečné slunce dohání jen hlavní stránka.
- [x] **Z26 · krok 7 · revize: komentáře se rozešly s kódem.** `motion-toggle.ts:33` (`pauseAsWeak` volá i `scene-dom.ts` pro lab) a `weather.ts:60` vs `head.source.ts:22` (tabulku drží `weather.ts`, ne `lighting.ts`); odkázat na `head-script.test.ts`. Hotovo v plánu 7D, `075c732`.

## 9. Odloženo z plánu 3D

Drobnosti z revizí plánu 3D (nástěnka, obraz v O nás, lišta jako přehrávač). Žádná z nich návštěvníka nezastaví. Odškrtni je s hashem commitu.

**Krok 7 (přístupnost, výkon, dokumentace)**

- [x] **Z27 · krok 7 · revize: dokumentace o úvodu se rozešla s lištou jako přehrávačem.**
  - `PRODUCT.md` v odrážce 3C ještě píše, že se úvod po 4 s sám prolne.
  - Komentáře v `head.source.ts:54-57` popisují úvod, který hlavní stránka „hraje“. Úprava komentáře `head.inline.js` nezmění.
  - `DESIGN.md` § Navigace tvrdí, že `data-bar-shown` má hodnotu `fade`, „když se prolíná“. Ve skutečnosti ji drží po celou dobu, kdy byla lišta ukázaná myší nebo scrollem.
  Hotovo v plánu 7D, `075c732`.
- [ ] ~~**Z28 · krok 7 · revize: ve filtru se sousední kusy nástěnky můžou naklánět stejně.**
  - `Board.astro` střídá náklon podle pořadí v plném výpisu. Ve filtru Akce proto tři plakátky po sobě míří na stejnou stranu.
  - Filtr čistě v CSS náklon ve výpisu jednoho druhu střídat neumí.
  - Řešení: zapsat to do nového ADR jako cenu rozhodnutí 3 z ADR 0021, nebo střídat náklon uvnitř druhu.~~ **Zůstává (plán 7D, rozhodnutí 6):** Náklon se střídá podle plného výpisu, protože ten lidé vidí nejčastěji. Cenu zapisuje ADR 0029.
- [x] **Z29 · krok 7 · revize: hromádka s fotkami v konceptu nemá poznámku „Návrh, čeká na potvrzení“.** Týká se jen labu, produkce koncepty fotek nedostane. Doplnit `DraftNote`, jako ho má článek v konceptu. Hotovo v plánu 7D, `5ac1200`.
- [ ] ~~**Z30 · krok 7 · revize: `/o-nas/` nese asi 2 KB CSS obrazu, i když obraz ještě nevisí.** Až majitel vybere fotku, přestane to být zbytečné. Do té doby jde o drobnou cenu.~~ **Neplatí (plán 7B):** Asi 2 kB CSS obrazu zmizí samo, až majitel vybere fotku. Dynamický import kvůli tomu nestojí za složitost (rozhodnutí 6, ADR 0028).
- [x] **Z31 · krok 7 · revize: umístění obrazu na O nás se testuje, až když existuje `landing.obraz`.**
  - Do té doby rozložení nic nehlídá.
  - Řešení: přidat lab fixture se stránkou O nás a obrazem.
  - V téže komponentě vysvětlit komentářem, proč vyhrává `--paper-pad: 0` přes `:global`.
  Hotovo v plánu 7D, `5ac1200`.

**Krok 8 (review commitů)**

- [x] **Z32 · krok 8 · revize: test rozpočtu nástěnky nehlídá pořadí náhrad.**
  - `board.test.ts` ověří jen to, že limity drží. Nezachytí chybu, kdy by se všude zvolilo `none`.
  - Doplnit kontrolu na 30 plakátcích: první kusy mají špendlík, pak pásku a pak nic.
  - Přidat dvě drobnosti:
    - v `board.ts` vynechat zdvojenou možnost `tape` u hromádky;
    - v `Instax.astro` zalomit dlouhý řádek komentáře.
  Hotovo v plánu 8C, `b7a5f67`.
- [x] **Z33 · krok 8 · revize: křehké pomocníky v testech.**
  - `board.spec.ts` čte front matter regulárním výrazem.
  - Test hromádek bez produkčního sestavení spadne na ENOENT místo srozumitelné hlášky.
  - `stopClock` v `hero.spec.ts` stojí na tom, jak Playwright instaluje falešné hodiny.
  - Testy s mezipamětí prohlížeče umí při plné zátěži ztratit `browser.newContext`. Fixture by měl i to zkusit znovu, jako už to dělá při startu.
  Hotovo v plánu 8C, `1b7facc`.
- [x] **Z34 · krok 8 · revize: `bar-arrived.ts` spoléhá na to, že každé „držení“ lišty má událost, která ho uvolní a zavolá `calm()`.** Platí to pro myš, fokus i popovery. Budoucí dialog by potřeboval vlastní uvolnění. Napsat k `held()` komentář. Hotovo v plánu 8C, `39ab425`.

## 10. Odloženo z plánu 5A

Drobnosti ze závěrečné revize plánu 5A (police a album). Žádná z nich návštěvníka nezastaví. Odškrtni je s hashem commitu.

**Plán 5B (rychlý prohlížeč)**

- [x] **Z37 · 5B · revize: mapa webu by stránky režimů označila jako stránky fotek.** Hotovo v d579e52.
  - Vzor v `tools/sitemap.ts:8` (`/galerie/<album>/<cokoli>/`) by vzal i `/galerie/<album>/prohlizec/` a `/kino/`.
  - Vyhrazená jména režimů žijí v `schemas.ts`, ale `CLAUDE.md` je hledá v `photo-id.ts`.
  - Řešení: exportovat `ALBUM_MODES` z `photo-id.ts` a použít je v `schemas.ts` i v `sitemap.ts`.

**Krok 7 (přístupnost, výkon, dokumentace)**

- [x] **Z35 · krok 7 · revize: páska v albu je vždy právě jedna, kód i test to říkají jinak.**
  - Výpočet v `lib/album.ts:131-132` dá vždy 1.
  - Test v `album.test.ts` se jmenuje „at most two strips of tape on a page“ a ADR 0022 píše „nejvýš jeden“.
  - Sjednotit na „právě jeden“, nebo dovolit 0–1.
  Hotovo v plánu 7D, `5ac1200`.
- [x] **Z38 · krok 7 · revize: rozložení `ctyri` udělá z fotky na výšku čtverec a třetinu z ní ořízne.**
  - Ruční `ramecek: 'classic'` tomu zabrání.
  - `docs/obsah-chybi.md` to majiteli neříká. Doplnit jednu větu.
  Hotovo v plánu 7D, `5ac1200`.
- [x] **Z39 · krok 7 · revize: zastaralý komentář v `album.spec.ts:11`** („pages of cream paper“; stránky jsou od 609baac pískové). Hotovo v plánu 7D, `075c732`.

**Krok 8 (review commitů)**

- [x] **Z36 · krok 8 · revize: `CLASSIC_CAPTION_LINE = '2.1rem'` v `materials/types.ts` je ručně opsané z `--text-note`.**
  - Test kontroluje jen samotný řetězec.
  - Odvodit hodnotu z tokenu, nebo ji změřit v Playwrightu.
  Hotovo v plánu 8C, `8a46b8b`.

## 11. Odloženo z plánu 5B

Drobnosti z revizí plánu 5B (fotka na obálce, rychlý prohlížeč). Žádná z nich návštěvníka nezastaví. Odškrtni je s hashem commitu.

**Krok 7 (přístupnost, výkon, dokumentace)**

- [x] **Z40 · krok 7 · revize: `sizes` se hlídá jen na 390 a 1440.** Hotovo v `238ca09`.
  - Obálka na polici má jedno `7.5rem` pro tři rozložení. Kolem 640 px se třemi alby na polici přeceňuje asi 1,4×.
  - Prohlížeč má 48 rem a zastávku pod lištou (`STOP_REM`) zapsané v CSS i v TS. Test s tolerancí 1,25 rozjetí obou míst nezachytí.
  - Řešení: sonda `sizes` na ~640 px pro obálku i prohlížeč, nebo test, který obě kopie porovná.
- [x] **Z41 · krok 7 · revize: test kotvy v prohlížeči neměří trhlou hranu lišty a stav se zavřeným oznámením.**
  - Rezerva je dnes 8 px.
  - `sizes` počítá s `vh`, CSS s `svh`. Jen přeceňuje.
  Hotovo v plánu 7D, `d5aea24`.

**Krok 8 (review commitů)**

- [x] **Z42 · krok 8 · revize: id fotky stejné jako id prvku stránky rozbije její kotvu v prohlížeči.**
  - Jde například o `site-menu`.
  - Řešení: schéma odmítne id prvků lišty, nebo test najde v sestavených stránkách zdvojená id.
  Hotovo v plánu 8C, `35424d3`. Zdvojené `id` hledá kontrola sestavení, ne seznam zakázaných id ve schématu; chytí každé zdvojení, nejen fotku.
- [x] **Z43 · krok 8 · revize: drobné mezery v testech.**
  - Žádný test nehlídá, že `Instax` bez `widths` a `sizes` zůstal u `[320, 640, 960]` a `(max-width: 640px) 90vw, 420px`.
  - Strop 1500 px v prohlížeči se netestuje na vysokém okně.
  - ~~Kresby na obálkách se hlídají jen v pořadí police, ne nad sebou (ADR 0023).~~ **Neplatí (plán 8C):** ADR 0023 nad sebou shodné kresby dovoluje („kresby nad sebou se shodovat mohou“).
  Hotovo v plánu 8C, `b7a5f67`.

## 12. Odloženo z plánu 5C

Drobnosti z revizí plánu 5C (kino). Odškrtni je s hashem commitu.

**Krok 7 (přístupnost, výkon, dokumentace)**

- [ ] **Z44 · krok 7 · revize: kino bez Fullscreen API je ověřené jen v Chromiu.** Na skutečném iPhonu (`make dev`) zkusit Přehrát, potáhnout prstem a Odejít. Stránka pod sálem se nesmí posunout a po odchodu musí být na stejném místě. Podle výsledku opravit ADR 0024 § 3 a `DESIGN.md` § Kino.
- [x] **Z45 · krok 7 · revize: fokus spadne na `body`, když se uprostřed promítání schová Pozastavit.** Stane se to po vypnutí animací nebo po příchodu omezeného pohybu. Fokus přebírá Předchozí. Obě změny pohybu ověřuje album.spec.ts (ADR 0031).
  - Klávesy dál fungují.
  - Čistší je dát fokus na sál.
  - Navíc samotný Shift nebo Ctrl ukáže ovládání (`scripts/kino.ts:246`).
- [x] **Z46 · krok 7 · revize: při ← se předchozí fotka nepřednačte.** Hotovo v `dcfe337`.
  - Při rychlém listování zpět je chvíli tmavé plátno.
  - Pak prolínání přes třetí krok krátce ztmaví plátno.
  - Přednačtení `at − 1` by znamenalo třetí požadavek po Přehrát. Je potřeba rozhodnout vědomě a upravit test „nejvýš dvě“.

**Krok 8 (review commitů)**

- [x] **Z47 · krok 8 · revize: `cinema.css` má opsané pozadí velkého listu z `base.css`.**
  - Změna listu se do sálu nedostane.
  - Řešení: `--sheet-background` na `.page-sheet`.
  - `--cinema-spare` spoléhá na to, že `100%` je všude výška (dnes platí, je to v komentáři).
  Hotovo v plánu 8C, `2d79d43`. Papír velkého listu je token `--sheet-paper`, ne `--sheet-background` na `.page-sheet`.
- [x] **Z48 · krok 8 · revize: mezery v testech kina.**
  - ~~Test závěsů běží jen na počítači.~~ **Neplatí (plán 8C):** testy závěsů dnes běží ve všech třech projektech, žádný `test.skip` je neomezuje.
  - Poslední fotka bez JS nemá kontrolu `top ≥ 0`.
  - Zrušení `inert` se ověřuje jen po Odejít, ne po Esc prohlížeče, `pagehide` ani po odmítnutém `requestFullscreen` (kód má jednu cestu přes `done()`).
  Hotovo v plánu 8C, `2d79d43`.

## 13. Odloženo z plánu 6A

Drobnosti z revizí plánu 6A (lišta o cookies, Zpět na každé stránce, ochrana osobních údajů, Ke stažení, `cs.json`). Odškrtni je s hashem commitu.

**Krok 7 (přístupnost, výkon, dokumentace)**

- [x] **Z49 · krok 7 · revize: `tools/i18n.test.ts` měří jen slova s diakritikou, a jen v `.astro` a `format.ts`.** Hotovo v plánu 7A, `8a6c9a5` (měří i `lib/` a `scripts/`); věta bez diakritiky zůstává, viz Z68.
  - Česká věta bez diakritiky projde.
  - `lib/content.ts`, odkud plán 6A přestěhoval čtyři texty, `weather.ts` ani `panel.ts` se neměří.
  - Regulární výraz pro řádkový komentář by spolkl `//` uvnitř textu šablony (jen falešně negativní).
- [x] **Z50 · krok 7 · revize: `BrandKit.astro` čte `DESIGN.md` a `public/brand` přes `process.cwd()`.** Funguje jen sestavení spuštěné z `frontend/`; generátor cestu bere z `import.meta.url`, stránka by měla taky. Hotovo v plánu 7D, `5ac1200`.
- [x] **Z51 · krok 7 · revize: SVG ke stažení má po stranách asi 18 % prázdna, PNG je oříznuté k inkoustu.**
  - `logo-flat.svg` (viewBox 4000 × 800) je zároveň maska loga v hero, takže se měnit nesmí.
  - Novinář, který použije obě verze, dostane jiné okraje.
  - Řešení: generátor zapíše oříznutou kopii (`inkBox` už okraj počítá), nebo lísteček okraj zmíní.
  Hotovo v plánu 7D, `5ac1200`.
- [ ] ~~**Z52 · krok 7 · revize: profilový a úvodní obrázek jsou PNG po zhruba 1 MB.** Ke stažení to stačí; JPG vedle by víc sedělo k doporučení Facebooku.~~ **Neplatí (plán 7B):** Nápověda Facebooku radí PNG pro profil a úvodní fotku s logem nebo textem (rozhodnutí 7, ADR 0028).
- [x] **Z53 · krok 7 · revize: po Rozumím z klávesnice jde fokus na `main`.** Lišta je v DOM poslední, takže kdo k ní došel tabulátorem, začne další Tab zase nahoře. Zvážit první odkaz patičky a zapsat to k ADR 0025. Po zvážení ponecháváme hlavní obsah (ADR 0031).

**Krok 8 (review commitů)**

- [x] **Z54 · krok 8 · revize: mezery v testech plánu 6A.**
  - Náklon Rozumím při stisku nemá ověřenou velikost.
  - Test, že citace z `privacy.md` nejdou na stránku, je tenký.
  - ~~Chybí test, že stránka ochrany údajů v produkci po zveřejnění opravdu existuje.~~ **Neplatí (plán 8C):** po zveřejnění na ni odkazuje patička a mrtvý odkaz shodí `checkBuiltSite`; pravidlo drží `privacyPublished` v `content.test.ts`.
  - ~~Místo pro lištu (`scroll-padding` 14 a 9 rem) je odhad z naměřených výšek, ne výpočet.~~ **Neplatí (plán 8C):** měří ho test `with the cookie note open the end of the page scrolls clear above it` v `site.spec.ts`.
  - ~~Test titulků potřebuje sestavený `dist`.~~ **Neplatí (plán 8C):** titulky hlídá `checkPageHeads` při sestavení (Z65). Zbylé čtení `dist-prod` v Playwrightu má kontrolu čerstvosti (`1b7facc`).
  Hotovo v plánu 8C, `b7a5f67`.

## 14. Odloženo z plánu 6B

Drobnosti z revizí plánu 6B (titulky, popisy, strukturovaná data). Odškrtni je s hashem commitu.

**Krok 7 (přístupnost, výkon, dokumentace)**

- [x] **Z55 · krok 7 · revize: popis hlavní stránky má natvrdo 14 dní, 6–16 a „neziskový“.** Při změně akce se rozejde s obsahem (`cs.json` → `pages.landing.popis`). `Organization.description` ho přebírá. Hotovo v plánu 7D, `b1caac7` a `c33a028`.
- [x] **Z56 · krok 7 · revize: „nedaleko Tišnova“ je jen na `/pro-rodice/`, ne na hlavní stránce.** Popis hlavní stránky ho slibuje; tvrzení pochází z `faq.json` (`kde`). Hotovo v plánu 7D, `b1caac7` a `c33a028`.
- [x] **Z57 · krok 7 · revize: `Organization.address` je prostý řetězec.** Google uvítá `PostalAddress` jako u `Event`; `poradatel.adresa` je dnes jedno pole. Hotovo v plánu 7D, `b1caac7` a `c33a028`.
- [ ] ~~**Z58 · krok 7 · revize: `eventStatus` je vždy `EventScheduled`.**
  - Pro minulý tábor to sedí (byl naplánovaný).
  - Zrušený nebo přeložený tábor by stav musel umět.
  - Dostupnost nabídky podle stavu (`PreOrder`, `InStock`, `SoldOut`, po táboře bez nabídky) je hotová už v plánu 6B (závěrečná revize).~~ **Odloženo (plán 7D, rozhodnutí 5):** Zrušený nebo přeložený tábor dnes obsah neumí ukázat ani na stránce. Stav jen v datovém bloku by popíral pravidlo 6B. Vrátí se, až to obsah bude potřebovat.

**Krok 8 (review commitů)**

- [x] **Z59 · krok 8 · revize: popis stránky Aktuality říká „brigády“ v množném čísle** a je jediný článek (`brigada-v-boraci`). Hotovo v plánu 8C, `7b31aa6`.
- [x] **Z60 · krok 8 · revize: popis Galerie jmenuje „celotáborovou hru a táborové dny“ podle článků k albům**, ne podle fotek; police má jen odkazy na Rajče. Hotovo v plánu 8C, `7b31aa6`.
- [x] **Z61 · krok 8 · revize: titulek Ke stažení nemá test slibů** (jen popis) a testy titulků věří čerstvému `dist-prod`. Hotovo v plánu 8C, `7b31aa6`. Čerstvost `dist-prod` hlídá `1b7facc`.
- [ ] ~~**Z62 · krok 8 · revize: název kroku v drobečkové navigaci u ročníku a H1 mají stejnou formulaci, ale ne společnou proměnnou.** Rozchod chytí test.~~ **Neplatí (plán 8C):** `checkPageHeads` při každém sestavení porovná poslední krok drobečkové navigace s H1 (`frontend/tools/site-check.ts`); rozchod shodí `make check`.
- [x] **Z63 · krok 7 · závěrečná revize: tábor s termínem bez `adresa` vypíše `Event` bez adresy místa.** Google adresu u akce vyžaduje; ročník 2028 zkopírovaný bez `adresa` by o ni tiše přišel. Řešení: schéma vyžaduje `adresa` u tábora s termínem. Hotovo v plánu 7A, `8a6c9a5` (schéma vyžaduje `adresa` u tábora s termínem).
- [x] **Z64 · krok 7 · závěrečná revize: `telephone` v datech spolku je v národním tvaru** (`736 210 687`). Google chce předvolbu; jen v datovém bloku `+420 736 210 687`, na stránce beze změny. Hotovo v plánu 7D, `b1caac7` a `c33a028`.
- [x] **Z65 · krok 7 · závěrečná revize: hlídače titulků, popisů a datových bloků čtou soubory `dist-prod`, ale jsou v Playwrightu**, který `make check` ani `make merge` nespouští. Titulek o 61 znacích projde do main. Přesunout je do `tools/site-check` nebo do Vitestu nad `dist-prod`. Hotovo v plánu 7A, `515c6dd` a `c911026` (`checkPageHeads` v `tools/site-check.ts` běží při každém sestavení).
- [x] **Z66 · krok 8 · závěrečná revize: titulek ročníku `{nazev} pro děti {od}–{do} let` nemá test délky.** Delší název ročníku by přešel 60 znaků. Hotovo v plánu 7A, `515c6dd`: `checkPageHeads` měří titulek každé stránky k indexaci, i ročníku.
- [x] **Z67 · krok 8 · závěrečná revize: `<slot name="head" />` v `Layout.astro` už nic nepoužívá.** Druhý datový blok přes něj by chytil jen Playwright; slot odstranit, nebo napsat, proč zůstává. Hotovo v plánu 8C, `7b31aa6`.

## 15. Odloženo z plánu 7A

Drobnosti z revizí plánu 7A (hlídače, které chytí, co se rozjede). Odškrtni je s hashem commitu.

**Krok 7, část 7D (opravy a dokumentace)**

- [x] **Z68 · krok 7 · revize: `tools/i18n.test.ts` pořád nezachytí českou větu bez diakritiky.** Zbytek Z49. Hotovo v plánu 7D, `95261ae`. Seznam slov, která jsou i anglická, je Z99 v oddílu 17.
- [x] **Z69 · krok 7 · revize: komentář v `tools/public-budget.test.ts` říká „these three“, ale jmen je čtyři** (`cardboard`, `fibre`, `grain`, `plastic`). Hotovo v plánu 7D, `075c732`.
- [x] **Z70 · krok 7 · revize: audit pohybu s `var()` může schovat další část `transition`.** Hodnota `var(--x)` se nerozbaluje (`tools/motion-audit.test.ts`). Hotovo v plánu 7D, `e342329`. Vnořené `var()` v definici z více částí je Z100 v oddílu 17.
- [x] **Z71 · krok 7 · revize: tokeny značky (`marker`) se kontrolují jen v první definici.** Druhá definice téhož tokenu by prošla. Hotovo v plánu 7D, `e342329`.
- [x] **Z72 · krok 7 · revize: `transparent` se zakazuje jen jako barva výplně textu** (`tools/marker-css.test.ts`). Hotovo v plánu 7D, `e342329`.
- [x] **Z73 · krok 7 · revize: složený název `var(--paper-${…})` drží při životě všechny barvy papíru, a komentář `//` ve frontmatter `.astro` se počítá jako čtení.** Mrtvý token papíru, nebo token jmenovaný jen v komentáři, tak `tools/dead-tokens.test.ts` nechytí. Hotovo v plánu 7D, `e342329`. Odstíny washi a hardwaru proti `PaperColor` jsou Z101 v oddílu 17.
- [x] **Z74 · krok 7 · revize: `checkEvents` v `tools/site-check.ts`: se dvěma tábory s termínem hlavní stránka přijme jakýkoli `Event`** (zobrazuje jen `mainEvent`). Shoda `Event` s táborem podle řetězců dat není vyzkoušená na skutečných datech a kontroly počtů z dřívějších Playwrightových testů se nepřevzaly. Hotovo v plánu 7D, `b1caac7` a `c33a028`.
- [x] **Z76 · krok 7 · závěrečná revize: kontrola zbytků (`undefined`, `NaN`, `{`, dvojitá mezera) běží jen na indexovaných stránkách** (`tools/site-check.ts`). Titulek 404 a stránek s `noindex` by mohl ukázat `undefined — DT Maledivy`; kontrolu titulku pustit před `continue` u 404. Hotovo v plánu 7D, `95261ae`.
- [x] **Z77 · krok 7 · závěrečná revize: `tools/client-json.test.ts` chytí jen výchozí import `cs.json`.** `import * as cs` by přibalil celý soubor a prošel; vložené `<script>` v `.astro` se neprohledávají a test nemá rozbitou ukázku. Hotovo v plánu 7D, `95261ae`.
- [x] **Z78 · krok 7 · závěrečná revize: hledání `!important` v `tools/layers.test.ts` nevynechá komentáře `//` ve frontmatter `.astro`.** Neškodná poznámka typu „no !important here“ shodí sestavení. Hotovo v plánu 7D, `e342329`.
- [x] **Z79 · krok 7 · závěrečná revize: `tools/integrations-order.test.ts` čte `integrations/<jméno>.ts` relativně k pracovní složce.** Z kořene repa by spadl; cestu brát z `import.meta.dirname`. Hotovo v plánu 7D, `95261ae`.

**Krok 8 (review commitů)**

- [x] **Z75 · krok 8 · revize: `tools/docs-paths.test.ts` ověřuje jen cesty s pěti předponami z plánu a existenci, ne obsah.** Odkaz na soubor bez `frontend/` (například `tools/…`, `src/…`) a čísla řádků v dokumentaci nehlídá. Hotovo v plánu 8C, `dae055c`. Hlídač čte i krátké cesty od `frontend/` a čísla řádků.

## 16. Odloženo z plánu 7B

Co plán 7B (výkon, ADR 0028) nechal otevřené. Odškrtni položky s hashem commitu.

**Čeká na majitele**

- [ ] **Z80 · krok 7 · výjimka: fonty mají 219 kB místo 120 kB** (`OVER_BUDGET.fontBytes` v `frontend/tools/lib/budget.ts`, strop 219 000 B). Zruší ji souhlas majitele se stažením české sady písmen z Google Fonts (`experimental.glyphs` Google provideru). Po něm se výjimka smaže; `make perf` na to sám upozorní, jakmile se fonty vejdou.
- [ ] **Z81 · krok 7 · výjimka: obrázky na první pohled mají 308 kB místo 250 kB** (`OVER_BUDGET.imageFirstViewBytes`, strop 308 000 B). Zbývají texturové dlaždice papíru. Zruší ji rozhodnutí majitele: jemnější zrno (laťka 80 % směrodatné odchylky se sníží), nebo nový rozpočet.
- [ ] **Z86 · krok 7 · závěrečná revize: prvek LCP je na každé stránce textura papíru, ne H1.** Tabulka rozpočtu říká „LCP element = H1 (text) nebo jeden `priority` obrázek“. Chrome ale jako největší vykreslený obsah hlásí kus papíru s texturou na pozadí: na `/` karton (`cardboard-1024.avif`), jinde velký list (`speckle-1024.webp`). `make perf` prvek zapisuje do zprávy, ale nehlídá ho. Čas LCP se do rozpočtu vejde (nejvýš 1,25 s proti 2,0 s). Majitel rozhodne, jestli textura jako LCP vadí (pak menší dlaždice nebo jiné načítání), nebo se pravidlo v tabulce přepíše.

**Čeká na jiný krok**

- [ ] **Z82 · krok 7 · Z3 čeká na P41.** Vrstvy hera v noci se dál nehlídají; plán 7B to jen potvrdil.
- [x] **Z83 · krok 7, část 7C · INP (≤ 150 ms) se neměří.** Potřebuje scénáře kliknutí a patří k přístupnosti ovládacích kusů. Tři scénáře v interaction.spec.ts hlídají odezvu v laboratoři (ADR 0031).

**Krok 7, část 7D (opravy a dokumentace)**

- [x] **Z84 · krok 7 · revize: hvězdná dlaždice hera má cestu `d` v jednoduchých uvozovkách a nesbalí se** (asi 1 kB, `compactSvg` ji nepřepíše). Hotovo v plánu 7D, `95261ae`.
- [x] **Z85 · krok 7 · známá mezera: scény se `weather.json` (déšť, sníh) se nikdy neměří.** Pevný čas dělá soubor zastaralý, takže stránka scénu zahodí. Rozpočet pro ně neplatí, dokud se neměří. Hotovo v plánu 7D, `d5aea24`.
- [x] **Z87 · krok 7 · závěrečná revize: čísla výjimek v `DESIGN.md` (219 a 308 kB) nehlídá žádný test proti `OVER_BUDGET`.** Po zpřísnění stropu se tabulka rozejde. Hotovo v plánu 7D, `95261ae`.
- [x] **Z88 · krok 7 · závěrečná revize: 105 vygenerovaných SVG okrajů a tvarů nehlídá `generated-files.test.ts`.** Ruční úprava souboru by prošla. Hotovo v plánu 7D, `95261ae`.
- [x] **Z89 · krok 7 · závěrečná revize: `compactPathData` má mrtvý parametr `decimals` a lichý počet souřadnic tiše dá `NaN`.** Vstup je z generátoru, dnes se to nestane. Hotovo v plánu 7D, `95261ae`.
- [x] **Z90 · krok 7 · závěrečná revize: `svgDataUri` mění každé `"` na `'` a nekontroluje, že vstup žádné `'` nemá.** Hotovo v plánu 7D, `95261ae`.
- [x] **Z91 · krok 7 · závěrečná revize: ADR 0028 neříká, co dělat, když `make merge` spadne jen na LCP** (pustit znovu, nebo hledat příčinu). Rezerva je 1,6–1,8×. Hotovo v plánu 7D, `075c732`.
- [x] **Z92 · krok 7 · závěrečná revize: pruhy okrajů v `public/edges/` nejsou v rasterovém testu.** Odchylka je spočtená na nejvýš 0,07 px. Hotovo v plánu 7D, `95261ae`.
- [x] **Z93 · krok 7 · závěrečná revize: generátor okrajů má v jedné funkci dva způsoby, jak zapsat úsporné SVG.** Hotovo v plánu 7D, `95261ae`.
- [x] **Z94 · krok 7 · závěrečná revize: `image/x-icon` není v `gzip_types`.** Hotovo v plánu 7D, `3ed7009`.

## 17. Odloženo z plánu 7D

Co plán 7D (opravy a dokumentace) nechal otevřené. Odškrtni položky s hashem commitu.

**Před 1.0 (VPS)**

- [ ] **Z95 · před 1.0 · zbytek S10: obnova ze zálohy nebyla vyzkoušena.** Runbook a `ops/rclone/rclone.conf.dist` jsou, ale obnovu ještě nikdo nespustil. Vyzkoušet až na VPS.
- [x] **Z96 · před 1.0 · zbytek K1: hlášení chyb na server.** `window.onerror` a `unhandledrejection` pošlou jednu chybu na stránku na `/_chyba` (`fetch` s `keepalive`) a nginx ji zapíše do `js-errors.log` a vrátí 204. Potřebuje nginx na VPS. Panel `?debug` mezitím chyby ukazuje na místě. Hotovo 2026-12-26: `frontend/src/scripts/report.ts` hlásí první chybu stránky, nginx ji zapíše bez IP adresy na 30 dní (`docs/ops/observability.md` § Chyby stránek). Hlášení má jen stránka se skriptem; chyby hlavy zůstávají v Z98.

**Krok 8**

- [x] **Z97 · krok 8 · K1: `?debug` nemá přepínače `pohyb=0|1` a `cas=HH:MM`.** Pro `cas` chybí sdílené hodiny z K4. `pohyb` nemá čistý exportovaný nastavovač. `slaby=1` zatím pokrývá cestu slabého prohlížeče. Hotovo v plánu 8C, `1daf85b`.

**Drobnosti**

- [ ] **Z98 · drobnost · K1: chyby hlavového skriptu panel `?debug` nevidí.** Nic dřív než `diag.ts` nemůže poslouchat bez bajtů z rozpočtu hlavy.
- [ ] **Z99 · drobnost · Z68: seznam slov v `tools/i18n.test.ts` má i slova, která jsou anglická** (`take`, `ale`, `mate`, `nas`, `vas`; tvary s diakritikou stačí). Do vzorků přidat odkaz nebo řetězec tříd a do komentáře napsat, že česká věta bez diakritiky a s nejvýš jedním slovem ze seznamu projde.
- [ ] **Z100 · drobnost · Z70: audit pohybu nerozbaluje vnořené `var()` uvnitř definice z více částí.** Dnes takové definice nejsou.
- [ ] **Z101 · drobnost · Z73: odstíny washi a hardwaru se nekontrolují proti `PaperColor`.**
- [ ] **Z102 · drobnost · K1: `?debug` stojí každou návštěvu asi 1,4 kB gzip na hlavní stránce a 1,1 kB v kině** (závěrečná revize 7D, produkční sestavení: JS hlavní stránky 50 546 → 51 978 B, kina 3 972 → 5 116 B). Asi 0,9 kB je pomocník, kterým Vite 8 obalí každý klientský `import()`; vypnout ho nejde, `build.modulePreload: false` ani `/* @vite-ignore */` nepomohly. Zbytek je sběr chyb v `diag.ts`. Bez pomocníka by panel musel být samostatný soubor a sdílet buffer chyb přes `window`. Do rozpočtu 60 000 B se to vejde.

## Co zachovat

- Přísná Zod schémata (`.strict()`, kontroly přes pole) sdílená kolekcemi a Vitestem; špatný soubor shodí build srozumitelnou hláškou. Pravidla zobrazení v `content.ts` jsou čisté funkce s `showDrafts` a `today` jako parametry, hodiny čte jen `pragueDay`.
- Jediné místo čtení obsahu (`lib/load.ts`), vynucené testem, který zakazuje `getCollection`/`getEntry` jinde.
- Kontrola `site-check` po buildu: koncepty, vzorky, odkazy do labu, EXIF, kopie originálů, mrtvé odkazy a kotvy, canonical a sitemap proti noindex. Každá integrace je tenký obal nad čistou testovanou funkcí v `tools/`.
- CSP bez `unsafe-inline` a `unsafe-eval` pro skripty; Playwright běží pod produkční CSP načtenou z konfigurace nginx.
- Počasí: `fetch-weather.mjs` kopíruje jen pevný seznam číselných polí a zapisuje atomicky, `parseWeather` kontroluje typy a stáří, prohlížeč nemluví s třetí stranou; testy počasí mockují (`page.route`).
- Smyčky animací existují jen pod `.hero-anim`, bez JS se nic nehýbe; každý přístup k localStorage je v `try` a test hlídá stránku bez úložiště.
- Deterministické generátory (`mulberry32`) s testy vedle sebe, pevné hodiny v Playwrightu (`base.ts`), commitnutý lockfile a `npm ci` v Dockeru, dvě runtime závislosti (astro, gsap).
- Disciplína ADR a vrstvy CSS deklarované jednou v `Layout.astro` s komponentami konzistentně v `@layer components`.

## 18. Revize kroku 8 (kód z commitů s Opusem)

Fable 5.1 prošel dne 2026-11-15 současný stav 389 souborů, kterých se dotkly commity s Claude Opus, v osmi oblastech (lab je vynechán, do produkce nejde). Odškrtni položky s hashem commitu.

**Plán 8B**

- [x] **Z103 · vážná · krok 8 · revize: Docker image se nesestaví.** `src/lab/paper.astro:6` importuje `DESIGN.md` z kořene repa (od `5ac1200`), ale `frontend/Dockerfile:7-8` kopíruje jen `frontend/`. Sestavení padá na `UNRESOLVED_IMPORT`, takže `make up` na VPS i noční přestavba `web` selžou; `make check` to nevidí, protože běží uvnitř repa. Oprava: řádek `COPY DESIGN.md /DESIGN.md` před sestavením (lepší: barvy papíru v labu brát z `src/components/materials/types.ts`), nový `tools/docker-context.test.ts` a nové datum ověření v `deploy.md:19`.
  Hotovo v plánu 8B, `9e2283a`. Barvy labu jsou z `tokens.generated.css`, ne z `types.ts`; hlídač je `tools/docker-context.test.ts` (opravu doladil `2d86005`). Ověřeno sestavení samotného `frontend/`, obraz Dockeru ne.
- [x] **Z104 · důležitá · krok 8 · revize: `make merge` nehlídá čistý strom a předka.** `Makefile:48-51` pustí `check` a `perf` nad pracovním stromem, ale na `main` posune commit z HEAD. Neuložená úprava tak může kontrolu propustit, i když commit ji nemá, a zastaralá větev selže až po pěti minutách. Oprava: před `check` ověřit `git diff --quiet HEAD` a `git merge-base --is-ancestor main HEAD`, test v `tools/nginx-conf.test.ts`.
  Hotovo v plánu 8B, `970b660`. Test je běh `make merge` v dočasném repu (`tools/make-merge.test.ts`).
- [x] **Z105 · důležitá · krok 8 · revize: `/tabor/<rok>/` po táboře pořád otevírá přihlášky.** `yearPages` v `src/lib/content.ts:230-250` předává stránce roku nezměněnou akci, i když ji `mainEvent` už nepovažuje za aktuální. Karta (`EventCard.astro:60`) pak ukazuje „Přihlášky jsou otevřené“ a tlačítko, datový blok (`structured-data.ts:95-105`) má `Offer` s `InStock`; `eventsWithPage` je mrtvý kód. Oprava: v `[rok].astro` odvodit stav `probehlo` přes exportované `isOver` a smazat nebo použít `eventsWithPage`.
  Hotovo v plánu 8B, `3a30088`.
- [x] **Z106 · důležitá · krok 8 · revize: telefon v bloku Během tábora bez `+420`.** `DuringCamp.astro:38` skládá `tel:` ručně (`tel:736210687`), zbytek webu používá `telHref`. `telHref` navíc přidá `+420` i k číslu s vlastní předvolbou (`tel:+420+421…`). Oprava: `href={telHref(telefon)}` a v `telHref` převzít logiku `internationalPhone` ze `structured-data.ts`.
  Hotovo v plánu 8B, `a0ea8e0`.
- [x] **Z107 · důležitá · krok 8 · revize: noční `--wave-1..3` a `color-scheme: dark` nikdy nezaberou.** Blok `html[data-lighting='night']` v `tokens.css:164-212` (vrstva `tokens`) přebijí `base.css:10-11` a `base.css:94-98`, které leží v pozdější vrstvě `base`. Vrstvy vyhrají nad specificitou, takže v noci zůstávají vlny denní a `color-scheme` je `light`. Ověřeno v prohlížeči. Oprava: přesunout deklarace `--wave-*` a `color-scheme: light` z `base.css` do `tokens.css`, nebo noční řádky do `base.css`.
  Hotovo v plánu 8B, `4df18cb`. Opraveno i `.faq`.
- [x] **Z108 · důležitá · krok 8 · revize: žádná kontrola sestavení nehledá druhý inline skript.** Nic v `make check` nečte sestavené HTML kvůli druhému `<script>` bez `src`, atributu `on*=` ani `javascript:` (`tools/site-check.ts`, `integrations/site-check.ts:129-136`). Produkční CSP takový skript tiše zablokuje a projde lint, Vitest i build. Oprava: `checkInlineScripts(pages, headScript)` v `tools/site-check.ts`, volaná z integrace.
  Hotovo v plánu 8B, `62d0070`.
- [x] **Z109 · důležitá · krok 8 · revize: strážce `isMain` selže přes symlink.** `fetch-weather.mjs:51` porovnává `process.argv[1]` s `import.meta.url`, což je skutečná cesta. Při volání absolutní cestou přes symlink skript skončí s kódem 0 a nic nezapíše; stejný zápis mají generátory (`generate-logo.ts:632`, `generate-brand.ts:323` a další). Dokumentované volání v `deploy.md:37` je relativní, takže je bezpečné. Oprava: porovnat `realpathSync(process.argv[1])`, nejlépe sdíleným pomocníkem v `tools/lib/` (souvisí s C6).
  Hotovo v plánu 8B, `713eb9b`.
- [x] **Z110 · drobnost · krok 8 · revize: `/brand/` bez doby v mezipaměti.** `ops/nginx/nginx.conf:55-59, 89-97` dává týden jen `/textures/` a `/edges/`; logo v liště (`Logo.astro:28,55`) a `/brand/og.jpg` mají `no-cache`, takže telefon je při každé stránce znovu ověřuje. Oprava: `location ~ ^/(textures|edges|brand)/` a test v `tools/nginx-conf.test.ts`.
  Hotovo v plánu 8B, `970b660`.
- [x] **Z111 · drobnost · krok 8 · revize: chybí `gzip_proxied`.** `ops/nginx/nginx.conf:23-27` nekomprimuje odpověď na požadavek s hlavičkou `Via`; za proxy, která ji přidává, odchází HTML nekomprimované a nic v repu to nepozná. Oprava: `gzip_proxied any;` a test.
  Hotovo v plánu 8B, `970b660`.
- [x] **Z112 · drobnost · krok 8 · revize: `deploy.md` neříká, jakou verzi Node potřebuje hostitel.** `fetch-weather.mjs` používá globální `fetch` a `AbortSignal.timeout`, ale `engines` v `package.json` platí jen pro kontejner. Na starším Ubuntu nebo Debianu časovač selže na `fetch is not defined`. Oprava: do `docs/ops/deploy.md:37` jedna věta, že hostitel potřebuje Node 22 nebo novější.
  Hotovo v plánu 8B, `970b660`.
- [x] **Z113 · drobnost · krok 8 · revize: „Zeptat se na termín“ i pod známým termínem.** `ctaFor` v `src/lib/content.ts:118-127` pro stav `pripravujeme` vždy nabídne tento text, i když jsou `od` a `do` vyplněné (`_landing.astro:95-97`). Hero pak ukáže datum a hned pod ním tlačítko, které se na datum ptá. Oprava: druhý řetězec v `cs.json`, vybraný v `ctaFor`, když je `event?.od` vyplněné.
  Hotovo v plánu 8B, `3a30088`.
- [x] **Z114 · drobnost · krok 8 · revize: `foundingDate: "undefined"` bez `odRoku`.** `structured-data.ts:35,53` zapíše `String(odRoku)` i při chybějícím roku a `site-check` datový blok nekontroluje. `docs/obsah-chybi.md:26` navíc pořád hlásí rok založení jako chybějící. Oprava: `...(odRoku && { foundingDate: String(odRoku) })` a smazat řádek z `obsah-chybi.md`.
  Hotovo v plánu 8B, `a0ea8e0`.
- [x] **Z115 · drobnost · krok 8 · revize: čeština a pevné hodnoty mimo `cs.json`.** `rss.xml.ts:11-13` má český titulek a popis natvrdo (a jiný titulek než `cs.share.rss`), `404.astro:21` ručně `href="/"`, `EventCard.astro:44` slovo „let“ a `_landing.astro:86` rok `2027`. Guardy `src/pages/*.ts` neměří. Oprava: texty do `cs.json`, `routes.home`, `campYear(events)` a rozšířit `measured()` v `i18n.test.ts` o `src/pages/**/*.ts`.
  Hotovo v plánu 8B, `a0ea8e0`.
- [x] **Z116 · drobnost · krok 8 · revize: schéma akce neváže související údaje.** `eventSchema` (`src/lib/schemas.ts:27-70`) nehlídá, že `delkaDni` odpovídá `od`–`do`, že `volnaMista` nepřekročí `kapacita` a že `cena.castka` je celé číslo (`formatKc` jinak vytiskne „5000.5 Kč“). Oprava: tři kontroly v `superRefine`.
  Hotovo v plánu 8B, `a0ea8e0`.
- [x] **Z117 · drobnost · krok 8 · revize: popisek klasického instaxu v noci na písku 4,32 : 1.** `.m-instax--classic > .m__caption` (`materials.css:831-836`) má `ink-soft`, v noci `#BFC3C6` na `#57534A`, pod AA pro malé písmo. `tools/night-contrast.test.ts:15` písek nezkouší, přestože je to papír každé stránky alba. Oprava: přidat `night-paper-sand` do `PAPERS` a zesvětlit `night-ink-soft` na asi `#CBCFD2`.
  Hotovo v plánu 8B, `4df18cb`. Popisek v noci má `--color-text`, `night-ink-soft` zůstal. Album už psalo klasický popisek `--color-text` (`album.css`); nové noční pravidlo ho drží čitelný i mimo album.
- [x] **Z118 · drobnost · krok 8 · revize: kontrola mrtvých odkazů nečte `src` a `srcset`.** `checkBuiltSite` (`tools/site-check.ts:102-116`) sleduje jen `href`, přitom `prune-images` maže rastry podle hledání podstřetězce. Fotka, jejíž název se ve stránce zapíše jinak, by zmizela bez hlášky. Oprava: ověřit i `src` a každého kandidáta `srcset` a hlásit `dead image`.
  Hotovo v plánu 8B, `62d0070`.
- [x] **Z119 · drobnost · krok 8 · revize: `nbsp.ts` končí značku na prvním `>`.** Alternativa `<[^>]*>` v `tools/nbsp.ts:26` skončí značku uvnitř atributu (`data-x="a > v lese"`) a pak by šla do textu, kam nemá. Dnes to nic nespouští. Oprava: `<(?:[^>"']|"[^"]*"|'[^']*')*>`.
  Hotovo v plánu 8B, `62d0070`.
- [x] **Z120 · drobnost · krok 8 · revize: `nbsp.ts` DATE slepí číslo na konci věty.** `(?<=\d\.) +(?=\d)` v `tools/nbsp.ts:13` spojí „Konec 2026. 150 dětí“ do `2026. 150`. Oprava: před tečkou jedna nebo dvě číslice, `(?<=(?<!\d)\d{1,2}\.) +(?=\d)`.
  Hotovo v plánu 8B, `62d0070`.
- [x] **Z121 · drobnost · krok 8 · revize: audit pohybu nečte `transition-duration` a `-delay`.** `isTransition` v `tools/motion-audit.test.ts:41` zná jen `transition` a `transition-property`; samotné `transition-duration` pohybuje `all`, tedy i zakázaným `filter` nebo `box-shadow`. Dnešní čtyři použití jsou v pořádku. Oprava: hlásit nenulové `transition-duration` a `-delay` v pravidle bez `transition`, pokud je jiné pravidlo téhož souboru s týmž selektorem nenastavuje.
  Hotovo v plánu 8B, `62d0070`. Pravidlo počítá s BEM modifikátorem.
- [x] **Z122 · drobnost · krok 8 · revize: `serve-dist.mjs` spadne na chybném `%` v adrese.** `decodeURIComponent` v `tools/serve-dist.mjs:92` (`withSlash`) a `:80` (`resolveFile`) vyhodí `URIError` a server skončí; po `GET /%` neodpovídá nic. Oprava: `safeDecode` vracející `null` a odpověď 404.
  Hotovo v plánu 8B, `713eb9b`.
- [x] **Z123 · drobnost · krok 8 · revize: `logo.generated.json` nehlídá test proti generátoru.** `logo outputs` v `tools/generate-logo.test.ts:381-477` zapisuje JSON do dočasné složky a porovnává jen dvě běhy; commitnutý `src/assets/brand/logo.generated.json` se s výstupem generátoru nesrovnává. Oprava: po `writeAll` přidat `expect(JSON.parse(readFileSync(committedMetaPath, 'utf8'))).toEqual(meta)`.
  Hotovo v plánu 8B, `713eb9b`.
- [x] **Z124 · drobnost · krok 8 · revize: komentáře a výchozí port v nástrojích.** `tools/import-texture.ts:3,25` mluví o `soft-light`, ale dlaždice se míchají `hard-light`. `tools/serve-dist.mjs:2-6,13` má výchozí port 4321 (vývojový server majitele) a hlavička nezmiňuje, že slouží i perf a OG. Oprava: dvě úpravy komentářů a výchozí port 4396.
  Hotovo v plánu 8B, `713eb9b`.
- [x] **Z125 · drobnost · krok 8 · revize: hlavní stránka otevřená hodiny stárne.** `followTime` v `src/scripts/weather.ts:373-383` a `shown-again.ts:14-39` reagují jen na `pageshow` a `visibilitychange`. Viditelná karta otevřená hodiny nedohoní slunce a drží počasí starší 3 h, které má `forgetOldWeather` zahodit. Oprava: jeden `setInterval` po `ASK_AGAIN_MS` se stejným zpětným voláním, když je karta viditelná.
  Hotovo v plánu 8B, `e73bca9`.
- [x] **Z126 · drobnost · krok 8 · revize: `revealDuringCamp` běží jednou.** `src/scripts/camp-days.ts:23-27` jen odstraní `hidden` a při návratu na kartu (`onShownAgain`) se nespustí; blok Během tábora (`Hero.astro:144-148`) se nikdy neschová zpět. Oprava: nastavovat `block.hidden = !campIsOn(...)` a volat z `onShownAgain`.
  Hotovo v plánu 8B, `e73bca9`.
- [x] **Z127 · drobnost · krok 8 · revize: kino nečeká na načtení další fotky.** `arm` a `draw` v `src/scripts/kino.ts:131-176` přepnou po uplynutí intervalu bez ohledu na `img.complete`. Na pomalé síti zůstane plátno prázdné a chyba `error` se nezpracuje. Oprava: v `arm()` čekat na `load` nebo `error` další fotky, nebo držet starou fotku, dokud se nová nenačte.
  Hotovo v plánu 8B, `cc67dca`.
- [x] **Z128 · drobnost · krok 8 · revize: pult kina bez náhrady pro prohlížeč bez Popover API.** `.cinema__desk` (`cinema.css:430-446`, `Cinema.astro:152-172`) je bez Popover API obyčejný blok přilepený nahoře a tlačítko Pult nedělá nic. Oprava: `@supports not selector(:popover-open)` skryje pult i tlačítko, jako to dělá `SiteSettings.astro:328`.
  Hotovo v plánu 8B, `cc67dca`.
- [x] **Z129 · drobnost · krok 8 · revize: ✕ oznámení je vidět i bez JS.** Zavírací tlačítko v `NoticeBar.astro:60-67` se bez JavaScriptu ukáže, ale zavřít nic nemůže; `SiteSettings` a `CookieNote` se pod `html:not([data-season])` skrývají. Oprava: `:global(html:not([data-season])) .notice-bar__close { display: none; }`.
  Hotovo v plánu 8B, `e73bca9`.
- [x] **Z130 · drobnost · krok 8 · revize: fotky v hromádce nástěnky stahují zbytečně moc.** `BoardPrints.astro:67-78` použije výchozí `widths` a `sizes` z `Instax.astro:67-68`, ale otisk na nástěnce má nejvýš 18 rem (`board.css:214`). Prohlížeč stahuje asi 1,5× až 1,8× víc, než potřebuje. Oprava: vlastní `widths=[320, 480, 640]` a `sizes` z `--board-print-w`, jako má `Shelf.astro`.
  Hotovo v plánu 8B, `cc67dca`.
- [x] **Z131 · drobnost · krok 8 · revize: zastaralé věty v dokumentaci a komentářích.** Pět míst, kde text nesedí s kódem. Oprava: přepsat každé, jak je uvedeno.
  Hotovo v plánu 8B, `1459793`.
  - `DESIGN.md:646` (§ Motion, 1. Hero choreografie) pořád popisuje Stůl `.desk`, `--z-desk` a spacer `130svh`; stůl odešel s ADR 0016, dnes je to `.page-sheet`, `--z-page` a dráha končí pod lištami.
  - `CLAUDE.md:46` (řádek `lighting.ts`) říká, že tam je sluneční tabulka; je v `weather.ts:66-67`.
  - `CLAUDE.md` (řádek `src/dev/`) a `scene.ts:5` mluví o „budoucím `?debug`“, který od plánu 7D existuje.
  - `CLAUDE.md` (řádek `frontend/src/theme/`) a `DESIGN.md` § Theme Layer jmenují jen `theme/current.ts`; výměna tématu sahá i do `theme/year.ts`.
  - `CookieNote.astro:2` cituje ADR 0011, ne ADR 0026, který lištu rozhodl; `docs/obsah-chybi.md:148` neříká, že název souboru fotky je veřejná adresa, tedy bez jména dítěte.

**Před 1.0 (VPS)**

- [ ] **Z132 · důležitá · před 1.0 · revize: žádné zdokumentované produkční sestavení nemá `media/`.** `lib/photos.ts:34-39` potřebuje originály z `media/` (mimo git, jen na Macu majitele), ale Docker kontext je vynechává (`.dockerignore:10`) a GitHub Actions je nemá. Dnes jsou všechny tři fotky koncepty, takže sestavení projde; první zveřejněná fotka ho shodí v Dockeru i v CI. `deploy.md:43-45`, `kapacita-serveru.md:95,156-158` a `backup.md:9` si navzájem odporují. Oprava: rozhodnout s VPS (nový ADR), buď sestavovat na Macu a na VPS jen stahovat image či `dist/`, nebo jednou zmenšit fotky; pak sjednotit tři dokumenty. Návrh 2026-12-26 v ADR 0049 (stavět na serveru ze zmenšeného výběru fotek), tři dokumenty jsou sjednocené. **Čeká na majitele**, bez něj nejde zveřejnit žádnou fotku z `media/`.
- [x] **Z133 · drobnost · před 1.0 · revize: HSTS s `includeSubDomains` na dva roky.** `ops/nginx/security-headers.conf:3` hlásí `max-age=63072000; includeSubDomains` od prvního nasazení. Subdoména dostupná jen přes HTTP (webmail, stará přesměrování, `dev.` a `test.`) přestane v prohlížečích, které web otevřely, fungovat a nejde to vrátit. Oprava: začít bez `includeSubDomains` nebo s `max-age=300`, přidat až po přechodu všech subdomén; věta do `deploy.md` § Ověření. Hotovo 2026-12-26: `max-age=300` bez `includeSubDomains`, kroky ke zvednutí jsou v `docs/ops/deploy.md` § HSTS.
- [x] **Z134 · drobnost · před 1.0 · revize: kontejner `web` bez zpevnění.** `docker-compose.yaml.dist:12-24` nemá `read_only`, `cap_drop` ani `no-new-privileges` a nginx běží jako root (vedle S6). Oprava: `read_only: true`, `tmpfs`, `cap_drop: [ALL]` s nutnými `cap_add` a `security_opt: [no-new-privileges:true]`, nebo `nginx-unprivileged`; test v `tools/nginx-conf.test.ts`. Hotovo 2026-12-26: jen pro čtení, `cap_drop: [ALL]`, `no-new-privileges`, nginx bez roota; ověřeno na nginx 1.29.1 z místní mezipaměti Dockeru, celý image ještě ne.
- [ ] **Z135 · drobnost · před 1.0 · revize: `make check` spouští `@google/design.md` přes `npx`.** `Makefile:40` stahuje balíček, který není v `package.json`; na čistém klonu offline nebo po nové hlavní verzi se kontrola změní bez commitu a její výstup jde do `/dev/null`. Oprava: připnout jako devDependency a pustit přes `npm exec`. Připnutí stáhne balíček, takže čeká na souhlas majitele.

**Plán 8C**

- [x] **Z136 · drobnost · krok 8 · revize: páska z papíru vrhá jednovrstvý stín rovně dolů.** `.m__fastener--paper` (`materials.css:944-947`) má jednu vrstvu `drop-shadow` bez `--light-dx/dy`, což odporuje `CLAUDE.md`; `DESIGN.md` § Hardware tu hodnotu sám zapisuje. Oprava: `filter: var(--lift-1)` a z `DESIGN.md` smazat pevnou hodnotu, nebo výjimku zapsat do `CLAUDE.md`. Hotovo v plánu 8C, `8a46b8b`.
- [x] **Z137 · drobnost · krok 8 · revize: hrana kartonového tvaru má `brightness(0.72)` natvrdo.** `materials.css:508-520` obchází `--face-left-light` a `--face-bottom-light`, které `CLAUDE.md` určuje jako jediný způsob osvětlení stěny. Dnes se tvar vykresluje jen v labu. Oprava: `brightness(var(--face-bottom-light))`. Hotovo v plánu 8C, `8a46b8b`. Mění i tři hrany kartonu `.m__edge` v hero na hlavní stránce, ne jen lab.
- [x] **Z138 · drobnost · krok 8 · revize: posun rozvržení od štítku počasí pod 30 rem výšky.** Pod `(min-height: 30rem)` je `.hero__corner` v toku mřížky (`Hero.astro:117-123, 546-588`) a skrytý štítek počasí (`weather.ts:261-266`) po příchodu dat přidá řádek, takže logo a tlačítka poskočí. Neměřeno. Oprava: změřit posun na 844 × 390 a případně rezervovat řádek přes `visibility: hidden` a `min-block-size`. Hotovo v plánu 8C, `2470cd2`. Změřeno na 844 × 390: logo a tlačítka stojí, poskočil velký list pod první obrazovkou (28,8 px). Pod 30 rem výšky proto štítek drží své místo i skrytý.
- [x] **Z139 · drobnost · krok 8 · revize: větev `takeUpStored` nemá test.** Přebrání režimu a seznamu oznámení z jiné karty v `src/scripts/weather.ts:292-308` testují jen cesty přes bfcache (`hero.spec.ts:2001-2300`). Oprava: jeden případ v Playwrightu, který přes `page.evaluate` zapíše `lighting-mode` a `notice-closed`, vyvolá `visibilitychange` a ověří `data-lighting-mode`, noc a sloučený `data-notice-closed`. Hotovo v plánu 8C, `2470cd2`.
- [x] **Z140 · drobnost · krok 8 · revize: lišta jako přehrávač je hlídaná jen v Playwrightu.** Chování `src/scripts/bar-arrived.ts` (3 s klidu, držení při zaostření, ochrana tapu) kontroluje jen `hero.spec.ts:1276-1700`, který `make check` ani `make merge` nespouští. Oprava: `bar-arrived.test.ts` s falešným dokumentem a falešnými časovači podle `tools/head-script.test.ts`. Hotovo v plánu 8C, `39ab425`.
- [x] **Z141 · drobnost · krok 8 · revize: `test.skip` podle `config.projects[0]` přeskočí při `--project` všude.** `album.spec.ts:763, 971` porovnává s prvním projektem celé konfigurace, takže při `--project desktop-1440` se oba testy přeskočí v každém projektu a svítí zeleně. `site.spec.ts:3780` je navíc prázdný trvale přeskočený test. Oprava: porovnávat s `'mobile-390'` jako `hero.spec.ts:195`, prázdný test smazat a poznámku nechat v `docs/obsah-chybi.md`. Hotovo v plánu 8C, `1b7facc`.
- [x] **Z142 · drobnost · krok 8 · revize: ADR 0028 tvrdí, že se déšť a sníh neměří.** § Co se neměří (`docs/adr/0028-measuring-performance.md:67`) říká, že scény s `weather.json` se nikdy neměří, ale od `d5aea24` je měří `budget.spec.ts:156-167`. Oprava: datovaný řádek „Doplněno“ pod stavem ADR, nebo krátký ADR 0029, který bod nahradí. Hotovo v plánu 8C, `dae055c`. ADR 0030 bod 1, ne úprava ADR 0028.
- [x] **Z143 · drobnost · krok 8 · úkol 6 plánu 8B: hlídače inline skriptů a obrázků v sestavení čtou jen část cest.** `tools/site-check.ts` nečte `javascript:` mimo `href`, ani `imagesrcset`, `url()` v inline stylech a `src` v jednoduchých uvozovkách. Dnešní sestavení nic z toho nemá. Oprava: čtení doplnit a ke každému případu rozbitou ukázku. Hotovo v plánu 8C, `35424d3`.
- [x] **Z144 · drobnost · krok 8 · úkol 1 plánu 8B: `tools/docker-context.test.ts` nečte CSS `@import` ani cesty s `..`.** Hlavička testu to říká: nečte `@import` v CSS a cesty `readFileSync`/`fs` s `..`, jen specifikátory modulů. Oprava: doplnit obojí, nebo zapsat, proč to nejde. Hotovo v plánu 8C, `35424d3`.
- [x] **Z145 · drobnost · krok 8 · závěrečná revize 8B: drobnosti po plánu 8B.** Hotovo v plánu 8C, `dae055c` (každý bod má svůj commit).
  - `frontend/tools/site-check.ts:92` cituje u hlavového skriptu ADR 0016; patří tam ADR 0005, 0008 a 0020. Hotovo, `35424d3`.
  - `CLAUDE.md` § Co hlídá nástroj, řádek `tools/i18n.test.ts`: test od plánu 8B měří i `frontend/src/pages/*.ts`, řádek to neříká. Hotovo, `dae055c`.
  - `frontend/src/scripts/kino.ts`: čekání na další fotku nemá strop. Na zaseklém spojení drží promítání starou fotku, dokud prohlížeč nevzdá síť (i minuty). Hotovo, `2d79d43`.
  - `frontend/src/scripts/weather.ts`: půlhodinový tik běží od načtení stránky, ne od posledního dotazu, takže se karta může zeptat až po 59 minutách. Hotovo, `2470cd2`.
  - `frontend/tools/nginx-conf.test.ts`: test „every folder of public/ with fixed names“ žádá týdenní mezipaměť pro každou složku `public/`; nová složka s měnícím se obsahem by test shodila nebo dostala špatnou mezipaměť. Hotovo, `35424d3`.
  - `frontend/src/scripts/camp-days.ts:22`: `import` uprostřed souboru. Hotovo, `f29979a`.
  - `frontend/tools/layers.test.ts`: testy `rootOverrides` leží v `describe('!important')`. Hotovo, `35424d3`.
  - `frontend/tools/fetch-weather.test.ts`: dočasnou složku `weather-cli-*` nikdo nesmaže. Hotovo, `35424d3`.
  - `frontend/playwright.fast.config.ts` je vyloučený jen v `.git/info/exclude`; v čerstvém klonu ho `make merge` odmítne jako nepřidaný soubor. Hotovo, `1b7facc`.
- [ ] **Z146 · drobnost · krok 8 · závěrečná revize 8C: jednotlivé pády rychlého Playwrightu pod zátěží.** 2026-11-16: široké běhy `playwright.fast.config.ts` (5 workerů) měly jednotlivé pády, které při samostatném běhu prošly: `a tab left in front follows the sunset without being hidden`, `back from another page the landing keeps the notice closed there`, album `focus is visible on a photo` a nový `a tab asks again half an hour after its last question, not after its load`. Podezřelá příčina je zátěž. U testů s zastavenými hodinami (tik, západ slunce) to potvrdilo měření: druhý dotaz na `weather.json` se v pádu k routě nedostane, drží ho `AbortSignal.timeout` 3 s, a bez zátěže (`-j1`) projdou všechny. Stejně padal test západu i na kódu před plánem 8C (`2470cd2~1`), takže to nezpůsobil nový tik. `reducedMotion: 'reduce'` v obou testech sníží pády z asi třetiny na asi 5 %, nezmizí. Oprava: najít, co drží dotaz při zastavených hodinách; zbylé tři testy opakovat s `--repeat-each` a ověřit, že jde o zátěž.
- [ ] **Z147 · drobnost · krok 8 · závěrečná revize 8C: drobnosti v pomocnících testů.**
  - `frontend/tools/lib/production-build.ts`: čerstvost sestavení se pozná jen podle `index.html` proti `src/`. Přerušené sestavení nebo změna v `public/`, `integrations/`, `tools/lib/` či `astro.config.ts` projde jako čerstvé.
  - `frontend/tests/shots/hero.spec.ts`: `retryHung` u `chromium.launch` nemá `onLate`, takže pozdě spuštěný prohlížeč zůstane otevřený do konce běhu.
  - `frontend/tests/shots/helpers.ts`: `trackSettled` může ohlásit klid dřív, než se scrub hera rozběhne (pět stejných snímků hned po `scrollTo`).
- [ ] **Z148 · drobnost · krok 8 · závěrečná revize 8D: `TOKEN_GROUPS` počítá skupinu za použitou i z komentáře.** `frontend/tools/tokens-css.test.ts` čte celé soubory, takže `/* --desk-… */` by skupinu `desk` udržel naživu, a skupinu `sheet` drží i `--sheet-lift-*`. Oprava: číst deklarace přes `css-walk` a hledat celé jméno skupiny.

**Co plán 8C odložil**

- Plán 8D: C5 (pixely textur), C6 (chybějící zdroj textury), C7 (tokeny) a rozdělení `site.spec.ts` z G3.
- Nedělá se, s důvodem u každé položky: G6 `noUncheckedIndexedAccess`, přejmenování z A9, vizuální baseline a `retries` z G3, rozdělení generátorů z C6, připnutí `sharp` a test pixelů loga z C5.
- Zůstává: Z15, klik do prolnutí počasí se může ztratit; Chromium 158.0.8127.18 ho nepustí ani s `pointer-events: none`, ověří se odstraněním `fixme` u testu `a click during the cross-fade of day and night lands where the hand is` v `lighting.spec.ts`. A Z146, jednotlivé pády rychlého Playwrightu pod zátěží.

## 19. Přístupnost veřejného webu (7C, 17. a 18. prosince 2026)

- Všech 96 kontrol axe 4.14.1 prošlo bez hlášeného porušení pravidel. Šlo o 16 stránek vývojového sestavení včetně návrhů, každou ve dne i v noci při šířce 390, 1024 a 1440 px. Automatická kontrola výchozího stavu nemůže ověřit všechny interakce.
- K8, Z4, Z45, Z53 a Z83 řeší ADR 0031. Opravu názvu přepínače světla a předání fokusu v kině ověřují samostatné testy klávesnice.
- U Z146 se podařilo zopakovat pád kontroly obrysu fotky. Tab může posunout stránku, takže test nově zjišťuje polohu fotky při každém snímku. Prošel třikrát na každé šířce. Ostatní části Z146 zůstávají otevřené.
- Kontrola odsazení natrženého papíru měří u oznamovací lišty vnitřní řádek, kde je odsazení nastavené. Test písma ladicího panelu čte všechny styly najednou, protože časovač nahrazuje nadpisy.
- Z44 stále vyžaduje reálný iPhone. Rozhodnutí o odchylkách od rozpočtu výkonu zůstávají v oddílu 16.
