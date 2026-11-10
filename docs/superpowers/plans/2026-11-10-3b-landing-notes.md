# Plán 3B: hlavní stránka na lístečcích

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hlavní stránka pod hero nemá velký list. Každý blok je barevný lísteček přilepený páskou přímo na dětský stůl, v pořadí z výzkumu konverze, a vede na svou stránku.

**Architecture:** Na hlavní stránce místo `LandingSheets` (jeden nebo dva `Sheet`) leží mřížka `.landing-notes` přímo v `.desk`. Lísteček je nová komponenta `Note.astro`: `Paper` v jednom ze čtyř tónů s páskou ve slotu `hardware`. Karta tábora zůstane vlastní kartou (`EventCard`) a fotky alba instaxy na stole. Vnitřní odsazení papíru dostane veřejný knoflík `--paper-pad`, takže lísteček ani karta nesahají dovnitř `Paper` (code review A5). Blok Během tábora se vykreslí skrytý a odkryje ho modul stránky jen ve dnech tábora.

**Tech Stack:** Astro 7 (statika), CSS `@layer`, Vitest, Playwright.

**Spec:** `research/landing-konverze.md` § 5.1 a 5.2; `PRODUCT.md` § Hlavní stránka; připomínky P21, P22, P23, P35 v `docs/review/2026-11-09-uzivatelske-review.md`; code review A5 v `docs/review/2026-11-09-code-review.md`; ADR 0012 a 0013 (stůl). Rozhodnutí majitele z 2026-11-10 jsou v části Rozhodnutí níže. Prototyp `frontend/src/lab/listecky.astro` (necommitnutý, varianta a) je předloha vzhledu, ne kód k převzetí.

## Global Constraints

- Próza v `.md` česky; identifikátory, komentáře a commit messages anglicky. Commity konvenční, s `Co-Authored-By` skutečného modelu. Prettier, eslint a stylelint se pouštějí z `frontend/` (`make lint`).
- Barvy jen přes `var(--…)`, `border-radius` jen přes `var(--rounded-*)`. Nové barvy mají noční hodnotu `night-*` v `DESIGN.md`. `tokens.generated.css` se ručně neupravuje (`make tokens`).
- Text jen na `Paper`, nejvýš tři materiály na obrazovku, grain pod textem ≤ 0,15. Hardware (páska, kolíček, špendlík): nejvýš 2 druhy a 6 kusů na obrazovku, ≥ 12 px od ovládacích prvků.
- Lísteček leží na liftu 1 a je statický vůči stolu. `transition` smí jen `translate`, `rotate`, `scale`, `opacity`; hover jen pod `@media (hover: hover) and (pointer: fine)`.
- `paper-sun` zůstává jedinou barvou CTA. Žluté tlačítko nikdy neleží na žlutém lístečku ani vedle něj.
- Obsah se nevymýšlí: co chybí, jde do `docs/obsah-chybi.md` a nezobrazí se; nepotvrzený text a fotka mají `draft: true`. Citace rodičů se nenavrhují.
- Mezera před zlomem řádku ve zdrojovém `.astro` je `{' '}`. Adresy stránek jen přes `lib/routes.ts`.
- CSS hlavní stránky ≤ 25 000 B gzip (test v `site.spec.ts`, dnes 23 421 B). Výška hlavní stránky ≤ 5 400 px na 1440 × 900.
- Téma ročníku se na lísteček nedostane; loď v hero zůstává (ADR 0015). Do `../maledivy/2027/` se nesahá.
- Po každém sestavení zkontroluj dev server na 4321 (`curl` na `/`), při 500 ho restartuj.

## Rozhodnutí

Majitel 2026-11-10 (všech šest doporučení přijal):

1. **Pořadí:** hero; lísteček „Dětský tábor Maledivy“ s textem P22; karta tábora; čtyři body a odkaz Více o nás; citace rodiče (až bude); výběr z alba (skutečné fotky); nejnovější aktualita; patička. Ve dnech tábora je pod hero blok Během tábora. Tabulka v `PRODUCT.md` dostane aktualitu až za album.
2. **Varianta a):** hlavní stránka nemá velký list, každý blok je lísteček přímo na stole a vede na svou stránku. Album jsou fotky ležící na stole. Ostatní stránky si list nechávají.
3. **Bledě žlutý lísteček:** nový token, zřetelně světlejší než `paper-sun`. Tlačítko nikdy neleží na něm ani vedle něj. Nový ADR, protože `DESIGN.md` říká, že `paper-sun` je jediná žlutá.
4. **Aktualita:** ano, jeden lísteček s datem a štítkem, vede na Nástěnku.
5. **Karta tábora:** zdravotnice jménem (`team.json`), odkaz na platbu a storno v Pro rodiče, fotka hlavního vedoucího jako `draft`.
6. **Během tábora:** postaví se z toho, co je, telefon přijde, až ho majitel dá; ukáže se jen od prvního do posledního dne tábora.

Rozhodnutí tohoto plánu, ke schválení spolu s ním:

- **Hnědý lísteček má vlastní barvu.** Na `paper-kraft #C49A6C` má tlumený text (`ink-soft`) jen 3,5 : 1 a v noci (`night-paper-kraft #7A6247`) světlá slova 3,2 : 1. Hnědý lísteček proto bude `paper-note-brown #D9B98F` (tlumený text 4,8 : 1), v noci `#4A3B2C` (6,1 : 1). Žlutý `paper-note-yellow #F9DFA3` je 45 % `paper-sun` v `paper-cream` jako v prototypu (tlumený text 6,8 : 1), v noci `#4A4636` (5,3 : 1). Modrý lísteček je `paper-sky`, bílý `paper-cream`. Obojí jde do ADR 0016.
- **Příběh ročníku z hlavní stránky odchází** už teď, jak říká `PRODUCT.md` (příběh i s průtrhem patří na stránku ročníku, krok 4). Bez listu by průtrh neměl co trhat. Komponenta `Pribeh` zůstává a její testy se stěhují na novou lab stránku `lab/pribeh`, kde leží mezi dvěma listy jako dnes.
- **P21 (list blíž k hero)** tím padá: list na hlavní stránce není, první lísteček začíná hned pod pláží.
- **Během tábora bez JS:** blok zůstane skrytý. Kontakty jsou i na stránce Kontakty a statická stránka neví, který je den.
- **A5 jen v souborech 3B:** `EventCard` a nové lístečky. `Hero.astro` sahá do `Paper` na čtyřech místech a opraví se v 3C, které hero otevírá. Test zdrojů hlídá, že se to nerozšíří.

## Co plán potřebuje od majitele

- **Fotka hlavního vedoucího:** cesta ke složce s fotkami vedoucích a která fotka. Bez ní karta fotku nemá a úkol 5 ji přeskočí.
- **Adresa pro dopisy a telefon během tábora** (`docs/obsah-chybi.md`). Do té doby blok Během tábora ukáže jen Instagram a odkaz na Kontakty.
- **Termín tábora 2027:** dokud `od` a `do` chybí, blok Během tábora se nikdy neukáže.

## Review Focus

1. **Tablet 1024–1200 px:** lístečky jsou natočené a stůl má kolem obsahu úzký okraj. Předmět na stole nesmí sáhnout na text lístečku ani na tlačítko. Test v úkolu 3: rozšířit `desk items never touch text or controls` (`desk.spec.ts:367`) o `.note`.
2. **Noc:** každý tón lístečku musí být čitelný se všemi nočními inkousty a páska na tmavém lístečku musí být vidět. Test v úkolu 2: `every note reads at night` v `tools/night-contrast.test.ts`.
3. **Hardware na obrazovku:** pásky na lístečcích plus kolíčky by snadno přetekly limit 6 kusů. Dnešní počítadlo pásky ve slotu `hardware` nevidí. Test v úkolu 3: počítadlo v `hardware.spec.ts:360` započítá `.m__fastener`.
4. **Skok na kotvu** `/#termin`, `/#galerie` a `/#nastenka` z pruhu se zprávou nebo z jiné stránky: cíl nesmí být pod lištou ani pod hero. Test v úkolu 3: dnešní `opening /#o-tabore or /#galerie never shows the hero over it` (`hero.spec.ts:405`) rozšířit na všechny kotvy hlavní stránky.
5. **Telefon 390 px:** lístečky jsou pod sebou v pořadí čtení a nic nevyčnívá do strany. Test v úkolu 3: `the notes read in order on a phone` (pořadí v DOM i na obrazovce shora dolů, `scrollWidth ≤ clientWidth`).

---

### Úkol 1: Odsazení papíru zvenku (A5)

**Files:**
- Modify: `frontend/src/components/materials/materials.css:443-449` (padding `.m__paper`)
- Modify: `frontend/src/components/sections/EventCard.astro:112,152`
- Create: `frontend/tools/paper-reach.test.ts`
- Modify: `DESIGN.md` § Paper & Texture (jedna věta o `--paper-pad`)

**Interfaces:**
- Produces: vlastní vlastnost `--paper-pad` na kořeni `Paper` (`.m`), výchozí `var(--space-m)`. Rozložení obsahu (grid, gap) dělá volající ve vlastním obalu uvnitř výchozího slotu, ne na `.m__paper`.

- [ ] **Step 1: Failing test** `tools/paper-reach.test.ts`: `no component reaches inside Paper`. Projde všechny `.astro` a `.css` pod `src/` mimo `src/components/materials/` a regulárem `/\.m__lift\s*>\s*(:global\()?\.m__paper/` najde zásahy. Povolený seznam s počty: `src/components/Hero.astro` 4 (3C) a další dnešní soubory z code review A5 se svým dnešním počtem, změřeným v tomto kroku. `EventCard.astro` v seznamu není. Test selže, když soubor mimo seznam zasáhne, nebo když počet v souboru ze seznamu stoupne.
- [ ] **Step 2: Run** `npx vitest run tools/paper-reach.test.ts`. Expected: FAIL na `EventCard.astro` (2 zásahy).
- [ ] **Step 3: Implement.** V `materials.css` padding `.m__paper` = `var(--paper-pad, var(--space-m))`. V `EventCard` nastav `--paper-pad` na třídě karty a grid s mezerami dej na vlastní obal `.event-card__body` uvnitř slotu. Vzhled karty se nesmí změnit.
- [ ] **Step 4: Run** `npx vitest run tools/paper-reach.test.ts`, pak `npx playwright test tests/shots/site.spec.ts -g "card"`. Expected: PASS; testy karty (`site.spec.ts:1198, 1212, 2075, 2346, 2362`) beze změny zelené.
- [ ] **Step 5: Commit** `refactor: paper takes its padding from outside, the card stops reaching in`.

### Úkol 2: Barvy lístečků (ADR 0016)

**Files:**
- Modify: `DESIGN.md` (front matter: `paper-note-yellow`, `paper-note-brown`, `night-paper-note-yellow`, `night-paper-note-brown`; próza u `paper-sun` a u papírů)
- Create: `docs/adr/0016-pale-yellow-and-brown-notes.md`
- Modify: `frontend/src/styles/tokens.css` (noční blok), `frontend/src/components/materials/types.ts` (`PaperColor`)
- Modify: `frontend/tools/night-contrast.test.ts`

**Interfaces:**
- Produces: `PaperColor` obsahuje `'note-yellow' | 'note-brown'`; tokeny `--paper-note-yellow`, `--paper-note-brown` (v noci jejich `night-*`).

- [ ] **Step 1: Failing tests** v `tools/night-contrast.test.ts`:
  - `every note reads at night`: `night-paper-note-yellow`, `night-paper-note-brown` a `night-paper-sky` přidat do `PAPERS`, takže každý z `night-ink`, `night-ink-soft` a `night-ink-navy` musí mít ≥ 4,5 : 1.
  - `every note reads by day`: `ink`, `ink-soft` a `ink-navy` na `paper-note-yellow`, `paper-note-brown`, `paper-sky` a `paper-cream` ≥ 4,5 : 1.
  - `the note yellow is plainly not the button's`: rozdíl jasu `paper-note-yellow` a `paper-sun` (relativní luminance) ≥ 0,15.
- [ ] **Step 2: Run** `npx vitest run tools/night-contrast.test.ts`. Expected: FAIL (tokeny neexistují).
- [ ] **Step 3: Implement.** Hodnoty z části Rozhodnutí: `#F9DFA3`, `#D9B98F`, `#4A4636`, `#4A3B2C`. `npm run tokens`, noční řádky v `tokens.css`, `PaperColor`. ADR 0016 (Kontext / Rozhodnutí / Důsledky): mění pravidlo „nic jiného není žluté“ v `DESIGN.md` § Colors. Bledá žlutá je jen pro lístečky a nikdy nenese tlačítko ani neleží vedle něj; hnědý lísteček má vlastní světlejší hnědou kvůli kontrastu. Pravidlo v `DESIGN.md` se přepíše s odkazem na ADR.
- [ ] **Step 4: Run** `npx vitest run tools/` a `npx @google/design.md lint ../DESIGN.md`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: pale yellow and brown paper for the notes (ADR 0016)`.

### Úkol 3: Hlavní stránka na stole

**Files:**
- Create: `frontend/src/components/Note.astro`, `frontend/src/lib/notes.ts`, `frontend/src/lab/pribeh.astro`
- Modify: `frontend/src/pages/index.astro`, `frontend/src/components/sections/AboutCamp.astro`, `frontend/src/content/landing.json` (`oTabore.uvod`), `frontend/src/lab/index.ts`
- Delete: `frontend/src/components/sections/LandingSheets.astro`
- Modify tests: `frontend/tests/shots/site.spec.ts`, `hero.spec.ts`, `lighting.spec.ts`, `weather.spec.ts`, `desk.spec.ts`, `hardware.spec.ts`
- Modify: `PRODUCT.md` § Hlavní stránka (tabulka), `DESIGN.md` (nová podsekce Lístečky v § Stůl a předměty)

**Interfaces:**
- Consumes: `--paper-pad` (úkol 1), `PaperColor` `'note-yellow' | 'note-brown'` (úkol 2).
- Produces:
  - `src/lib/notes.ts`: `export type NoteTone = 'yellow' | 'sky' | 'cream' | 'brown'`; `export const NOTE_PAPER: Record<NoteTone, PaperColor>`; `export const POINT_TONES: readonly NoteTone[] = ['yellow', 'sky', 'cream', 'brown']`.
  - `Note.astro` props: `tone: NoteTone`, `seed: number`, `tilt?: 'none' | 'xs' | 'sm'` (výchozí `'xs'`), `tiltSign?: 1 | -1`, `tape?: boolean` (výchozí `true`), `as?: 'div' | 'section' | 'article'`, `id?: string`, `class?: string`. Kořen má třídy `note` a `note--<tone>`, `Paper` na liftu 1, páska `tapeStyle(seed, ±TILT_DEG[tilt])` ve slotu `hardware`, obsah v obalu `.note__body` (grid, gap `--space-xs`), odsazení přes `--paper-pad: var(--space-l)`.
  - Kontejner `.landing-notes` v `index.astro` a kotvy `#o-tabore` (úvodní lísteček), `#termin` (karta), `#galerie`, `#nastenka` (úkol 4).

- [ ] **Step 1: Failing tests** v `site.spec.ts` (popis pro `/`):
  - `the landing lies on the table as notes, without a sheet`: `.sheet` na `/` je 0, `.landing-notes` je přímý potomek `.desk`, `.note` je aspoň 6.
  - `the notes come in the owner's order`: `[id]` v `.landing-notes` jsou v pořadí `o-tabore`, `termin`, `galerie`, `nastenka`; body (`.about .note`) leží mezi `#termin` a `#galerie`.
  - `the first note says what the camp is, in the old site's words (P22)`: `#o-tabore h2` = „Dětský tábor Maledivy“ a odstavec obsahuje „14denní“, „tematický“, „Naším cílem“ a „6–16 let“.
  - `the four points are notes of four colours`: 4 `.about .note` s třídami `note--yellow`, `note--sky`, `note--cream`, `note--brown`; skupina má `h2` „O táboře“ s třídou `visually-hidden`; „Více o nás“ je odkaz na `/o-nas/` na hnědém lístečku bez pásky.
  - `the button never lies on or by a yellow note`: vzdálenost rámečku každého `.paper-button` se žlutou barvou od rámečku každého `.note--yellow` ≥ 32 px na 390, 1024 i 1440.
  - `the notes read in order on a phone`: na 390 × 844 jsou `.note`, `.event-card` a `#galerie` shora dolů ve stejném pořadí jako v DOM a `document.documentElement.scrollWidth ≤ clientWidth`.
  - `the production page has no sheet, no rip and no story` (náhrada `site.spec.ts:619`).
  - `hardware.spec.ts:360`: počítadlo kusů na obrazovku bere i `.m__fastener`; test na `/` musí projít s limitem 6 kusů a 2 druhy.
  - `desk.spec.ts:367`: mezi kusy, na které předmět nesmí sáhnout, patří i `.note`.
- [ ] **Step 2: Run** `npx playwright test tests/shots/site.spec.ts tests/shots/hardware.spec.ts tests/shots/desk.spec.ts -g "notes|button never|no sheet|per screen|never touch"`. Expected: FAIL (lístečky nejsou).
- [ ] **Step 3: Implement.**
  - `Note.astro` a `lib/notes.ts` podle Interfaces.
  - `index.astro`: `Layout` beze změny, místo `LandingSheets` `<div class="landing-notes">` s mřížkou z prototypu (12 sloupců do 62 rem, pod tím jeden), `max-inline-size: 72rem`, boční odsazení `--sheet-pad-inline` a `z-index: var(--z-sheet)`. Úvodní lísteček (bílý, `#o-tabore`, sloupce 1–5), karta (`#termin`, sloupce 6–12), body (`AboutCamp` přepsaný na čtyři `Note` v tónech `POINT_TONES` a lísteček Více o nás), citace (`Quote`, jen když je reference), album a aktualita z úkolu 4.
  - `landing.json` `oTabore.uvod`: text P22 se čtyřmi opravami ze záznamu P22, slovo od slova.
  - `Pribeh` z `index.astro` pryč. `lab/pribeh.astro` ukáže `Sheet`, `Pribeh` a `Sheet` jako dnešní hlavní stránka s tématem. Testy `site.spec.ts:532–609` jdou na `/lab/pribeh/`.
  - Přesměrování testů listu (list zůstává na ostatních stránkách):
    - Na `/o-nas/` jdou: `site.spec.ts:78`, `lighting.spec.ts:36, 82, 312`, `weather.spec.ts:332`.
    - Místo `.sheet` testují `.landing-notes`: `site.spec.ts:1084, 1142, 1370` (65ch na `.note p`), `hero.spec.ts:288, 303, 405 (+ #termin, #nastenka), 486, 528`.
    - Na nové pořadí kotev se přepíše `site.spec.ts:1542`. Na `.about .note` se přepíše `:1295`.
  - `LandingSheets.astro` smazat. `PRODUCT.md`: tabulka v pořadí z Rozhodnutí 1, citace a Během tábora bez čísla.
  - `DESIGN.md` podsekce Lístečky: čtyři tóny, lift 1, páska, natočení xs/sm, žlutý nikdy u tlačítka, hlavní stránka bez listu (ADR 0016, P35).
- [ ] **Step 4: Run** celou sadu v pozadí: `make lint`, `npx vitest run`, `LAB_ENABLED=1 npm run shots`; přečti celé shrnutí. Expected: všechno zelené, CSS ≤ 25 000 B, výška ≤ 5 400 px. Prohlédni `/` na 390, 1024 a 1440 ve dne i v noci.
- [ ] **Step 5: Commit** `feat: the landing lies on the table as taped notes` (může být víc commitů: komponenta, stránka, přesunuté testy).

### Úkol 4: Album na stole a nejnovější aktualita

**Files:**
- Modify: `frontend/src/components/sections/GalleryPreview.astro`, `frontend/src/pages/index.astro`
- Create: `frontend/src/components/sections/NewsNote.astro`
- Test: `frontend/tests/shots/site.spec.ts` (`:1389` a nový)

**Interfaces:**
- Consumes: `Note` a `.landing-notes` (úkol 3); `loadArticles()` (bez draftů, od nejnovějšího), `routes.news`, `routes.article(id)`, `cs.news[stitek]`, `formatDate`.
- Produces: `NewsNote.astro` props `article: Article` (typ z `lib/schemas.ts`), kořen `#nastenka`.

- [ ] **Step 1: Failing tests:**
  - `the album is prints lying on the table`: `#galerie` má modrý lísteček s nadpisem a odkazem „…z roku 2026“ a 3 `Instax` s páskou (`fastener="tape"`), žádný provázek ani kolíček. Náhrada `site.spec.ts:1389`.
  - `the newest news item is one brown note`: `#nastenka` je `.note--brown` (element `article`) se štítkem a datem prvního článku z `loadArticles()`, titulek je odkaz na `routes.article(id)` a „Celá nástěnka“ odkaz na `/aktuality/`. Bez článků lísteček chybí.
- [ ] **Step 2: Run** `npx playwright test tests/shots/site.spec.ts -g "album is prints|newest news"`. Expected: FAIL.
- [ ] **Step 3: Implement.** `GalleryPreview` (používá ho jen hlavní stránka) se přepíše: štítek na modrém lístečku a tři instaxy s páskou v mřížce, sloupce 1–8. Provázek s kolíčky z hlavní stránky odchází. `NewsNote` ve sloupcích 9–12, hnědý, `tilt="sm"`. Pásky a kolíčky na jedné obrazovce hlídá test z úkolu 3.
- [ ] **Step 4: Run** test z kroku 2 a `npx playwright test tests/shots/hardware.spec.ts tests/shots/desk.spec.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: album prints and the newest news on the landing table`.

### Úkol 5: Karta tábora: zdravotnice, platba a storno, fotka vedoucího

**Files:**
- Modify: `frontend/src/components/sections/EventCard.astro`, `frontend/src/lib/content.ts`, `frontend/src/lib/routes.ts`, `frontend/src/lib/schemas.ts` (`teamSchema`), `frontend/src/content/team.json`
- Test: `frontend/src/lib/content.test.ts`, `frontend/src/lib/routes.test.ts`, `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Produces:
  - `nurseOf(team: TeamData[]): { jmeno: string } | undefined` v `content.ts` (role `zdravotnice`).
  - `routes.parentsBlock(id: 'platba' | 'storno'): string` = `/pro-rodice/#pro-rodice-<id>`.
  - `teamSchema` dostane `fotoDraft?: boolean`. `EventCard` dostane prop `zdravotnice?: { jmeno: string }` a `vedouci` rozšířené o `foto?: ImageMetadata`.

- [ ] **Step 1: Failing tests:**
  - Vitest `nurseOf finds the nurse by her role` (Vendula Poláčková z dnešního `team.json`, `undefined` bez role).
  - Vitest `routes.parentsBlock points into Pro rodiče` (`/pro-rodice/#pro-rodice-platba`, `…-storno`).
  - Playwright `the card names the nurse and leads to payment and storno`: `#termin` obsahuje „Zdravotnice Vendula Poláčková“ a odkazy na obě adresy z `parentsBlock`. Oba cíle na `/pro-rodice/` existují (`#pro-rodice-platba`, `#pro-rodice-storno`).
  - Playwright `the leader's photo is a draft`: v produkčním `index.html` fotka vedoucího není; v lab sestavení je u jména vedoucího s poznámkou „Návrh, čeká na potvrzení“. Test se přeskočí (`test.skip` s důvodem), dokud `team.json` fotku nemá.
- [ ] **Step 2: Run** `npx vitest run src/lib` a `npx playwright test tests/shots/site.spec.ts -g "nurse|leader's photo"`. Expected: FAIL.
- [ ] **Step 3: Implement.** Funkce a route podle Interfaces. V kartě je řádek se zdravotnicí pod řádkem vedoucího a dva odkazy „Platba“ a „Storno“ u ceny. Fotka: majitel určí soubor, ten jde do `media/` stejnou cestou jako fotky galerie (`lib/photos.ts`, originál a GPS se do sestavení nedostanou), v `team.json` `foto` a `fotoDraft: true`. Vykreslí se jen s `LAB_ENABLED`. Karta nesmí přerůst testy výšky a mřížky (`site.spec.ts:2346, 2362`).
- [ ] **Step 4: Run** testy z kroku 2 a testy karty. Expected: PASS (fotka skip, dokud ji majitel nedá).
- [ ] **Step 5: Commit** `feat: the event card names the nurse and leads to payment and storno`.

### Úkol 6: Během tábora

**Files:**
- Create: `frontend/src/scripts/camp-days.ts`, `frontend/src/scripts/camp-days.test.ts`, `frontend/src/components/sections/DuringCamp.astro`, `frontend/src/lab/behem-tabora.astro`
- Modify: `frontend/src/pages/index.astro`, `frontend/src/components/Hero.astro` (jediná značka `<script>` hlavní stránky; vlastní malý skript by Astro mohl vložit inline a CSP by ho zastavila), `frontend/src/lib/schemas.ts` (`siteSchema`), `frontend/src/lab/index.ts`, `docs/obsah-chybi.md`
- Test: `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Produces:
  - `campIsOn(od: string | undefined, konec: string | undefined, now: Date): boolean` v `camp-days.ts`. Data jsou ISO `YYYY-MM-DD`, porovnává se datum v `Europe/Prague` a oba krajní dny platí.
  - `revealDuringCamp(doc: Document, now = new Date()): void` v `camp-days.ts`: najde `#behem-tabora` a odebere `hidden`, když `campIsOn(data-od, data-do, now)`.
  - `siteSchema.behemTabora?: { telefon?: string; adresa?: string }` (dnes prázdné).
  - `DuringCamp.astro` props `od?: string`, `konec?: string`, `site: SiteData`. Kořen `#behem-tabora` má atribut `hidden` a `data-od`, `data-do`. Bez `od` nebo `do` se nevykreslí vůbec.

- [ ] **Step 1: Failing tests:**
  - Vitest v `camp-days.test.ts`: `campIsOn` je `true` první i poslední den (od 00:00 do 23:59 pražského času), `false` den před a den po, `false` bez data; přechod přes půlnoc UTC (23:30 UTC posledního dne v létě je v Praze už další den, tedy `false`).
  - Playwright na `/lab/behem-tabora/` (ukázkové `od`/`do` jen v labu, s poznámkou, že jsou ukázka) s `page.clock.setFixedTime`: uvnitř termínu je blok vidět hned pod hero před `#o-tabore` a obsahuje odkaz na Instagram ze `site.socialni` a na `/kontakty/`; mimo termín je skrytý; bez JS je skrytý.
  - Playwright `/`: dnes (`od` a `do` chybí) `#behem-tabora` v HTML není.
- [ ] **Step 2: Run** `npx vitest run src/scripts/camp-days.test.ts` a `npx playwright test tests/shots/site.spec.ts -g "during the camp"`. Expected: FAIL.
- [ ] **Step 3: Implement.** Blok je žlutý lísteček přes celou šířku nad úvodním lístečkem: nadpis „Během tábora“, Instagram, odkaz na Kontakty, a jakmile budou v `site.behemTabora`, i telefon a adresa pro dopisy. Skript v `Hero.astro` zavolá `revealDuringCamp(document)`, takže nová značka `<script>` nepřibývá. `lab/behem-tabora` je hlavní stránka s hero a ukázkovým termínem. Do `docs/obsah-chybi.md` zapiš, že blok čeká na termín, telefon a adresu.
- [ ] **Step 4: Run** testy z kroku 2. Expected: PASS.
- [ ] **Step 5: Commit** `feat: a during-the-camp note under the hero on camp days`.

### Úkol 7: Úklid a dokumentace

**Files:**
- Delete: `frontend/src/lab/listecky.astro` (necommitnutý prototyp) a jeho řádek v `src/lab/index.ts`
- Modify: `docs/review/2026-11-09-uzivatelske-review.md` (P21, P22, P23, P35), `docs/review/2026-11-09-code-review.md` (A5: co je hotové, co zbývá pro 3C), `PRODUCT.md` § Pořadí prací (3B hotovo)

- [ ] **Step 1: Run** celou sadu: `make lint`, `make test`, `LAB_ENABLED=1 npm run shots`, `npm run shots:dev`; přečti celé shrnutí. Expected: zelené.
- [ ] **Step 2:** Odškrtni P22, P23 a P35 s commity. P21 zapiš jako vyřešené variantou a). U A5 zapiš EventCard a lístečky, Hero zůstává pro 3C. Smaž poznámku v paměti `maledivy-plan-3b-notes`: její obsah teď nese repozitář.
- [ ] **Step 3: Commit** `docs: 3B done, review ticked`, pak `make merge`.
