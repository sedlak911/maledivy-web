# Nástěnka a obraz v O nás: implementační plán (3D)

**Stav:** hotovo (main 5e09bc6)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/aktuality/` je táborová nástěnka (P26): kartonová deska, články jako přišpendlené lístečky, akce jako plakátky, fotogalerie jako hromádky instaxů, nejnovější nahoře, filtr podle druhu jako štítky. Na O nás je připravený obraz (P27), který se ukáže, až majitel vybere fotku.

**Architecture:** Co na desce visí a čím je to připevněné, rozhoduje čistá funkce `boardItems` v `lib/board.ts`. Rozpočet hardwaru (`DESIGN.md` § Hardware) se tak hlídá už v datech: v každém okně osmi sousedních kusů je nejvýš 6 upevnění a 4 špendlíky, a to v plném výpisu i v každém filtru. Komponenty v `components/board/` jen kreslí, co funkce vrátí. Filtr jsou rádiová tlačítka a `:has()`, takže funguje bez JS.

**Tech Stack:** Astro 7 (statika), TypeScript, Vitest + Astro Container API, Playwright (`tests/shots`).

**Spec:**
- `docs/review/2026-11-09-uzivatelske-review.md` § Nástěnka a obraz v O nás (P26, P27).
- `DESIGN.md`: § Hardware, § Materials, § Elevation & Depth, § Motion, § Components → Lístečky.
- `CLAUDE.md` § Pravidla, která platí vždy.

## Rozhodnutí, která plán dělá za majitele

Majitel chce, aby se pokračovalo bez ptaní. Tato rozhodnutí jdou do ADR 0021 a dají se změnit.

1. **Deska je z kartonu**, ne z korku. `Cardboard` má texturu se známým původem (CC0). Korek by potřeboval novou texturu, a s ní stejnou otázku po původu jako P39.
2. **Kusy na desce se nehýbou.** Deska leží na liftu 3 (`static`), kusy na liftu 4 (`static`, `onLift={3}`) vrhají stín jen o jeden lift. Interaktivní kus smí ležet nejvýš na liftu 2, proto se kusy na desce na hover nezvedají. Odkazem je nadpis (`tap-link`), stejně jako u lístečku Nástěnka na hlavní stránce.
3. **Filtr je bez JS.** Tvoří ho `input type="radio"` a `.board:has(…:checked)`. Prohlížeč bez `:has()` ukáže všechno. Volba se nepamatuje a nepíše do adresy.
4. **Roky jako nadpisy odchází.** Každý kus nese své datum. Nadcházející akce (`isComing`) visí první a má razítko „Chystáme“.
5. **Hromádka ukazuje nejvýš 3 zveřejněné fotky svého roku** z `gallery.json`, s rokem podle `datum` článku. Bez fotek ukáže kresby, stejně jako obálka s adresou (P40: „instax s vektorovou kresbou, nikdy skutečná fotka“). Koncept fotky se do produkce nikdy nedostane (`loadGallery` ho odfiltruje).
6. **Upevnění podle druhu:** lísteček má špendlík (P26: „přišpendlené lístky“), plakátek špendlík a hromádka pásku na horní fotce. Kde by špendlík přetekl rozpočet, dostane kus papírovou pásku. Kde by přetekla i ta, je kus jen nalepený (precedens z hlavní stránky, `DESIGN.md` § Lístečky).
7. **Obraz v O nás (P27) se vykreslí jen s fotkou od majitele** (`landing.obraz`). Do té doby ho ukazuje lab s ukázkovou fotkou. Provázek patří k obrazu, není to kus hardwaru. Hardware je jen špendlík.

## Global Constraints

- **Hardware na obrazovku:** nejvýš 2 druhy, 6 kusů a 4 špendlíky; každý kus ≥ 12 px od ovládacích prvků; hardware nikdy v barvě `sun` (`DESIGN.md` § Hardware).
- **Materiály:** nejvýš tři na obrazovku. Text leží jen na `Paper` (nebo v popisku instaxu). Fotka nikdy přímo na kartonu: mezi nimi je vždy papír nebo páska.
- **Lift:** 4–5 vždy `static`. Interaktivní kus leží na liftu ≤ 2 a na hover jde na ≤ 3, ke světlu (`--lift-shift`). Kus na kusu má `onLift` = lift podkladu.
- **CSS:**
  - barvy jen `var(--…)`, `border-radius` jen `var(--rounded-*)`;
  - nikdy `transition`/`animation` na `filter`, `mask*`, `clip-path`, `box-shadow`;
  - hover jen pod `@media (hover: hover) and (pointer: fine)`;
  - klávesnicový fokus dělá totéž co hover.
- **Stín** je `rgb(60 38 20 / α)` z tokenů `--lift-N` / `--sheet-lift-N`. Nic nečte světlo napevno (`tools/light-audit.test.ts`).
- **Obsah se nevymýšlí:**
  - kresby nejsou fotky, nic netvrdí;
  - texty bere stránka z článků;
  - co chybí, jde do `docs/obsah-chybi.md`.
- **Mezera před zlomem řádku** ve zdroji `.astro` je `{' '}`. `&nbsp;` se ručně nepíše.
- **Jazyk:** próza v `.md` česky; identifikátory, komentáře a commity anglicky. Konvenční commity s řádkem `Co-Authored-By` se skutečným modelem.
- **Zákazy pro implementéry:**
  - nic se nestahuje ani neinstaluje (ani `npx playwright install`);
  - port 4321 je tabu (běží tam vývojový server majitele);
  - nikdy `git stash`.
- **Rychlý Playwright:**
  - `cd frontend && LAB_ENABLED=1 npx astro build && (nohup node tools/serve-dist.mjs 4398 dist >/dev/null 2>&1 &) && npx playwright test -c playwright.fast.config.ts tests/shots/<soubor> -g "<název>"; pkill -f "serve-dist.mjs 4398"`;
  - plná cesta je `npx playwright test tests/shots/<soubor>`.

## Review Focus

1. **Tablet 1024 × 1366** ukáže na obrazovce nejvíc kusů. Ani tam, ani v žádném filtru se nesmí přetéct 6 kusů, 2 druhy a 4 špendlíky. Test: Úkol 4 přidá `/aktuality/` do `SCREENS` v `hardware.spec.ts` i s filtry.
2. **Filtr bez JS, z klávesnice a bez `:has()`:**
   - Tab dojde na štítky a šipky volí;
   - fokus je vidět;
   - bez `:has()` je vidět všechno.

   Test: Úkol 4, `board.spec.ts` s `javaScriptEnabled: false` a s klávesnicí.
3. **Noc:** deska, lístečky, plakátky, kresby i štítky filtru se čtou. Kresby berou jen tokeny, takže v noci ztmavnou samy. Test: Úkol 3, kresby nemají v `fill` literál.
4. **Dlouhý nadpis a dlouhý úryvek na 390 px** nepřetečou kus a špendlík drží ≥ 12 px od odkazu. Test: Úkol 3, lab `#listecky` s dlouhým nadpisem; Úkol 4, `SCREENS`.
5. **Fotky bez fotek:**
   - článek se štítkem Fotky, jehož rok v `gallery.json` vůbec není (třeba 2023), sestaví stránku s kresbami;
   - fotka s `draft: true` se v produkci neukáže.

   Test: Úkol 1, `boardItems` bez roku; Úkol 4, produkční build bez `<img>` v hromádce, dokud `gallery.json` nemá zveřejněnou fotku.

---

### Úkol 1: Co visí na desce (`lib/board.ts`)

**Files:**
- Create: `frontend/src/lib/board.ts`
- Test: `frontend/src/lib/board.test.ts`
- Modify: `frontend/src/components/materials/types.ts` (export `hash32`, pokud ještě není exportovaný)

**Interfaces:**
- Consumes:
  - `newsOrder`, `isComing`, `pragueDay` z `lib/content.ts`;
  - `excerpt(markdown, max)` z `lib/rss.ts`;
  - `hash32` z `components/materials/types.ts`;
  - typy `ArticleData`, `GalleryData` z `lib/schemas.ts`.
- Produces:

```ts
export type BoardKind = 'note' | 'poster' | 'prints';
export type BoardFastener = 'pin' | 'tape' | 'none';
export interface BoardPhoto { soubor: string; alt: string }
export interface BoardItem {
  id: string;
  titulek: string;
  datum: string;
  stitek: ArticleData['stitek'];
  konani?: string;
  draft?: boolean;
  kind: BoardKind;          // clanek → note, akce → poster, fotky → prints
  coming: boolean;          // isComing(article, today)
  size: 'sm' | 'md' | 'lg'; // note: sm if excerpt ≤ 80 chars, else md; poster: lg; prints: md
  fastener: BoardFastener;
  seed: number;             // hash32(`board/${id}`)
  excerpt: string;          // excerpt(body, 140) for note and poster, '' for prints
  photos: BoardPhoto[];     // prints only: first 3 photos of the gallery year Number(datum.slice(0, 4)), else []
}
export const SCREEN_ITEMS = 8;
export const MAX_PIECES = 6;
export const MAX_PINS = 4;
export function boardItems(
  articles: (ArticleData & { id: string; body: string })[],
  years: Pick<GalleryData, 'rok' | 'fotky'>[],
  today?: string,
): BoardItem[];
/** every window of SCREEN_ITEMS neighbours, in the whole board and in each kind's own view */
export function boardWindows(items: BoardItem[]): { view: string; pieces: number; pins: number }[];
```

**Postup:**

- [ ] **Krok 1: Napiš padající testy do `board.test.ts`**
  - `'orders the board like the news: a coming event first, then newest first'`: syntetická akce s `konani` po `today` je první a má `coming: true`, ostatní jdou sestupně podle `datum`.
  - `'each label has its own piece'`: `clanek` → `note`, `akce` → `poster`, `fotky` → `prints`; `poster` má `size: 'lg'`; `note` s krátkým tělem (≤ 80 znaků po `excerpt`) má `'sm'`, s dlouhým `'md'`.
  - `'a pile takes up to three photos of its own year, none of another'`:
    - rok 2026 se 4 fotkami dá 3, v pořadí souboru;
    - rok bez záznamu dá `[]`;
    - prázdný rok dá `[]`;
    - `excerpt` hromádky je `''`.
  - `'fasteners follow the kind until the budget says otherwise'`: na 3 kusech je lísteček a plakátek `pin` a hromádka `tape`.
  - `'no window of eight neighbours holds more than six pieces or four pins, in any view'`: pro 30 syntetických akcí, 30 lístečků a pro střídání všech tří druhů (`akce, fotky, clanek` × 10) platí pro každý řádek `boardWindows(...)` `pieces ≤ 6` a `pins ≤ 4`. Kontroluje se `view` `'all'` i `'akce' | 'fotky' | 'clanek'`.
  - `'the seed is the article's own, whatever the order'`: tentýž `id` dá tentýž `seed` v různém pořadí vstupu.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/lib/board.test.ts`
  - Expected: FAIL, `board.ts` neexistuje.
- [ ] **Krok 3: Implementuj `boardItems` a `boardWindows`**
  - Pořadí je z `newsOrder(articles, today)`.
  - Upevnění se přiděluje hladově, po kusech v tomto pořadí.
  - Přirozené upevnění (`pin` / `pin` / `tape`) se zkusí jako první. Když by po přidání některé okno `SCREEN_ITEMS` sousedů obsahujících tento kus přeteklo, a to v plném výpisu nebo ve výpisu jeho štítku, zkusí se `tape` a pak `none`.
  - Okno počítá jen kusy, které už upevnění mají. Pozdější kusy kontrolují okna se staršími samy.
- [ ] **Krok 4: Spusť testy**
  - Run: `cd frontend && npx vitest run src/lib/board.test.ts`
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git add frontend/src/lib/board.ts frontend/src/lib/board.test.ts frontend/src/components/materials/types.ts`
  - `git commit -m "feat: decide what hangs on the board and what holds it"`

### Úkol 2: Kresby a instax s kresbou

**Files:**
- Create: `frontend/src/components/drawings/Beach.astro`, `Tent.astro`, `Campfire.astro`
- Modify: `frontend/src/components/materials/Instax.astro`, `frontend/src/components/materials/types.ts` (`src` v `PhotoProps` volitelné)
- Test: `frontend/src/components/materials/materials.test.ts`, `frontend/src/components/drawings/drawings.test.ts`

**Interfaces:**
- Produces:
  - `Beach`, `Tent`, `Campfire`: každá vykreslí `<svg viewBox="0 0 100 100" aria-hidden="true" class="drawing">` bez props a vyplní okno, do kterého ji někdo vloží.
  - `Instax` s pojmenovaným slotem `drawing`: kresba místo `<Picture>`.

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `drawings.test.ts`, test `'drawings paint only with tokens, so the night turns them too'`: každá kresba se vyrenderuje přes `AstroContainer` a všechny `fill`/`stroke` v ní jsou `var(--paper-…)`, `var(--ink…)` nebo `none`; žádný `#hex`, `rgb(` ani název barvy.
  - Kresby jsou tři různé, s jedním motivem na kresbu, ve stylu kresby v obálce (`sections/Letter.astro`, okno instaxu):
    - pláž s palmou a sluncem;
    - stan s vlajkou;
    - oheň s polenem a jiskrami.
  - `materials.test.ts`, `describe('Instax')`:
    - `'a drawn print holds its drawing in the window and no picture'`: render se slotem `drawing` obsahuje `class="drawing"` a neobsahuje `<img` ani `<picture`;
    - `'a print without a photo or a drawing stops the build'`: render bez `src` a bez slotu vyhodí chybu se slovem `Instax`.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/components/drawings src/components/materials/materials.test.ts`
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj kresby a slot `drawing` v `Instax`**
  - `Astro.slots.has('drawing')` má přednost před `src`.
  - Okno fotky, vlasová linka i lak zůstávají stejné.
  - Instax bez `src` a bez slotu hodí `Error('Instax: a print needs a photo (src) or a drawing (slot "drawing")')`.
- [ ] **Krok 4: Spusť testy a lint**
  - Run: `cd frontend && npx vitest run src/components && npx astro check`
  - Expected: PASS; `astro check` bez chyb.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: drawn instax prints for a pile without photos"`

### Úkol 3: Kusy nástěnky a lab `nastenka`

**Files:**
- Create:
  - `frontend/src/components/board/Board.astro`
  - `frontend/src/components/board/BoardNote.astro`
  - `frontend/src/components/board/BoardPoster.astro`
  - `frontend/src/components/board/BoardPrints.astro`
  - `frontend/src/lab/nastenka.astro`
- Modify: `frontend/src/lab/index.ts` (klíč `nastenka`)
- Test: `frontend/tests/shots/board.spec.ts`, `frontend/src/components/board/board.test.ts`

**Interfaces:**
- Consumes:
  - `BoardItem` z Úkolu 1;
  - `Instax` se slotem `drawing` a kresby z Úkolu 2;
  - `Cardboard`, `Paper`, `Pin`, `Stamp`, `DraftNote`;
  - `NOTE_PAPER`, `noteTape` z `lib/notes.ts`;
  - `photoFor` z `lib/photos.ts`;
  - `formatDate`, `routes.article`.
- Produces:
  - `Board.astro`:
    - props `{ items: BoardItem[]; filter?: boolean }`, kde `filter` je výchozí `true`;
    - vykreslí `<section class="board">` a uvnitř nejdřív filtr, pak desku;
    - každý kus je `<article class="board__item" data-kind={stitek}>` v pořadí `items`;
    - prázdný seznam: místo desky odstavec `cs.news.prazdna` = „Na nástěnce zatím nic nevisí.“ (nový klíč v `cs.json`);
    - Úkol 4 ho použije na `/aktuality/`.
  - Třídy pro testy: `.board__item--note|--poster|--prints`, `.board__filter`, `.board__surface` (karton).

**Jak to vypadá** (rozhodnutí z hlavičky platí):

- **Deska:**
  - `Cardboard` `lift={3} static`, barva `kraft`, okraj `cut`, přes šířku sloupce `.sheet`;
  - uvnitř mřížka `.board__grid`: pod 48 rem jeden sloupec, od 48 rem dva; `align-items: start`;
  - mezery `--space-l` / `--space-xl`;
  - odsazení desky `--space-xl`, na telefonu `--space-m`.
- **Nepravidelnost kusů:**
  - každý kus má ze `seed` posun nejvýš ±0,75 rem vodorovně a 0–1,5 rem svisle (custom properties v `style`, `translate`, žádný `transition`);
  - náklon `xs` nebo `sm` ze seedu;
  - sousedé (index i a i+1) se naklánějí opačně.
- **Lísteček (`note`):**
  - `Paper` v tónu `NOTE_PAPER[tón]`, tón ze `seed % 4`;
  - `lift={4} static onLift={3}`, okraj `cut`;
  - obsah: štítek a datum (`body-sm`, tučný štítek jako v `NewsNote`), nadpis `h2.display-sm` s `a.tap-link` na `routes.article(id)`, úryvek `body`;
  - šířka: `size: 'sm'` 70–85 % sloupce, `'md'` 100 %.
- **Plakátek (`poster`):**
  - `Paper` `parchment` nebo `sand` ze `seed`, `lift={4} static onLift={3}`;
  - formát na výšku, nejméně 1 : 1,2;
  - velký nadpis `display-md` jako odkaz;
  - datum akce `konani ?? datum` velkým `display-sm`, pod tím úryvek;
  - `coming` přidá `<Stamp text="Chystáme" />` přes pravý horní roh, ≥ 12 px od odkazu.
- **Hromádka (`prints`):**
  - 3 tisky `Instax` s `lift={4} static onLift={3}`; spodní dva `fastener="none"`, posunuté a natočené jinak než horní;
  - horní drží páska (`tape`), je-li `fastener` `tape`, jinak `none`;
  - s `photos` jsou tisky ty fotky (`photoFor(soubor)`, `alt` z galerie); bez nich `Beach`, `Tent`, `Campfire` ve slotu `drawing` s `alt=""`;
  - pod hromádkou, přes její spodní hranu, leží papírový štítek: `Paper` `cream`, `lift={5} static onLift={4}`, bez hardwaru, se štítkem, datem a nadpisem jako odkaz.
- **Špendlík:** `fastener: 'pin'` dá `<Pin seed={seed} />` uvnitř `Paper` uprostřed horní hrany jako v `lab/hardware` (`#hardware`, oznámení). `tape` na lístečku nebo plakátku je papírová páska jako v `Note.astro` (`m__fastener--paper`, tón `noteTape`).
- **Koncept:** `draft` dá `DraftNote` na začátek kusu.
- **Filtr:**
  - `<fieldset class="board__filter">` s legendou „Ukázat“ a čtyřmi štítky: Vše (výchozí, `checked`), Akce, Fotky, Články;
  - štítek je `label` s vizuálně skrytým `input type="radio" name="druh" value="…"` a papírem na liftu 1;
  - hover a `:focus-visible` (přes `:has(:focus-visible)`) ho zvednou na lift 2 posunem ke světlu;
  - zvolený štítek je tučný a má korálové podtržení, takže se nepozná jen podle barvy;
  - pravidlo `.board:has(input[value="akce"]:checked) .board__item:not([data-kind="akce"]) { display: none }` a obdobně pro další dva;
  - filtr leží na listu nad deskou, ne na kartonu.
- **Lab `nastenka`:** sekce `#plakaty`, `#hromadky`, `#listecky`, `#prazdna`, každá s vlastním malým `Board` a s ručně psanými `BoardItem`, které nejsou z obsahu.
  - `#plakaty`: nadcházející akce a proběhlá.
  - `#hromadky`: jedna s ukázkovými fotkami `sample-instax.jpg`, `sample-drone.jpg`, `sample-gopro.jpg`, jedna s kresbami.
  - `#listecky`: krátký lísteček a lísteček s nadpisem o 70 znacích a úryvkem o 140 znacích.
  - `#prazdna`: `items={[]}`.
  - Každá sekce drží lab test hardwaru (≤ 6 kusů, ≤ 2 druhy, ≤ 4 špendlíky).

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `board.test.ts` (Container API):
    - `'an empty board says so and draws no cardboard'`;
    - `'a pinned note holds one pin and its title leads to the article'`;
    - `'a pile without photos draws, with photos shows them, never both'`.
  - `board.spec.ts`, jen proti `/lab/nastenka/`:
    - `'every piece on the board casts the shadow of one lift'`: každý `.board__item .m.lift-4` má třídu `cast-1`;
    - `'no word lies on the cardboard'`: každý textový uzel uvnitř `.board__surface` má předka `.m-paper` nebo `figcaption`;
    - `'one column on a phone, two from 48 rem'`: počet různých `left` u `.board__item` je 1 na 390 px a 2 na 1440 px;
    - `'a coming event carries its stamp, a past one none'`;
    - `'a long title wraps inside its note'`: `scrollWidth ≤ clientWidth` u každého `.board__item h2` na 390 px.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/components/board` a rychlý Playwright pro `tests/shots/board.spec.ts`.
  - Expected: FAIL, komponenty ani lab neexistují.
- [ ] **Krok 3: Implementuj komponenty a lab podle odstavce Jak to vypadá**
- [ ] **Krok 4: Spusť testy**
  - Run: vitest jako v kroku 2; rychlý Playwright pro `board.spec.ts`, `hardware.spec.ts -g "lab/nastenka"`, `lab.spec.ts` a `motion.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Prohlédni snímky**
  - Run: `npx playwright test tests/shots/lab.spec.ts -g nastenka` (snímky v `frontend/lab-shots/`); den i noc na 390, 1024 a 1440.
  - Napiš do reportu, co jsi na snímcích viděl.
- [ ] **Krok 6: Commit**
  - `git commit -m "feat: the board, its notes, posters and piles of prints"`

### Úkol 4: Nástěnka na `/aktuality/` a ADR 0021

**Files:**
- Modify:
  - `frontend/src/pages/aktuality/index.astro`
  - `frontend/tests/shots/site.spec.ts` (testy `'news: newest first…'` a `'articles use the width of the sheet…'`)
  - `frontend/tests/shots/hardware.spec.ts` (`SCREENS`)
  - `DESIGN.md` (§ Components: odstavec **Nástěnka**)
  - `PRODUCT.md` (§ Stránky, řádek Nástěnka: „bez filtrů“ → filtr podle druhu)
- Create: `docs/adr/0021-the-board.md`
- Test: `frontend/tests/shots/board.spec.ts`

**Interfaces:**
- Consumes: `boardItems` (Úkol 1), `Board` (Úkol 3), `loadArticles`, `loadGallery`.

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `board.spec.ts`:
    - `'/aktuality/: every article hangs on the board, a coming event first, then newest first'`: počet `.board__item` = počet článků; `datetime` mimo nadcházející jdou sestupně;
    - `'the filter shows one kind without JavaScript'`: kontext `javaScriptEnabled: false`, klik na štítek Akce, pak jsou vidět jen `[data-kind="akce"]`; Vše vrátí všechny;
    - `'the filter is reachable by keyboard and shows its focus'`: Tab dojde na první rádio, šipka vpravo zvolí Akce, štítek se zvedne (`translate` ≠ klid) a filtr platí;
    - `'a pile shows no photo until its year has one published'`: na produkčním obsahu nemá žádná `.board__item--prints` `<img>`, dokud `gallery.json` nemá v roce článku zveřejněnou fotku; test se rozhodne podle obsahu souboru.
  - `hardware.spec.ts`:
    - položka `SCREENS` dostane volitelné `filter?: 'akce' | 'fotky' | 'clanek'`; test před měřením klikne na štítek filtru;
    - přidej `/aktuality/` bez filtru a se třemi filtry;
    - pro `/aktuality/` přidej podmínku `pins ≤ 4` na obrazovku.
  - `site.spec.ts`: oba testy přepiš z `.article-list` na `.board__item`. Nadpis roku už není; zůstane, že datum na nástěnce i v článku není ve fontu Caveat.
- [ ] **Krok 2: Spusť testy**
  - Run: rychlý Playwright pro `board.spec.ts -g aktuality`, `hardware.spec.ts -g aktuality`, `site.spec.ts -g "news|articles use"`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj stránku**
  - Stránka vykreslí `<h1 class="display-lg">Nástěnka</h1>` a `<Board items={boardItems(await loadArticles(), await loadGallery())} />` na `Sheet`.
  - Title a description zůstávají.
  - Smaž styly `.article-*`, které už nic nepoužívá.
- [ ] **Krok 4: Napiš dokumentaci**
  - ADR 0021 (Kontext, Rozhodnutí, Důsledky) zapíše body 1–6 z hlavičky plánu i pravidlo okna osmi sousedů.
  - `DESIGN.md` dostane odstavec **Nástěnka** v § Components, ve stylu odstavce Lístečky.
  - `PRODUCT.md` řádek Nástěnka v § Stránky.
- [ ] **Krok 5: Spusť testy a kontrolu**
  - Run: `make lint && make test` a plný `npx playwright test tests/shots/board.spec.ts tests/shots/hardware.spec.ts tests/shots/site.spec.ts`.
  - Expected: PASS. Rozpočet hlavní stránky (`'the landing page keeps its budget'`) zůstává zelený.
- [ ] **Krok 6: Commit**
  - `git commit -m "feat: the news page is a camp board with a filter by kind"`

### Úkol 5: Obraz v O nás (P27)

**Files:**
- Create: `frontend/src/components/sections/FramedPhoto.astro`
- Modify:
  - `frontend/src/lib/schemas.ts` (`landingSchema.obraz`)
  - `frontend/src/pages/o-nas/index.astro`
  - `frontend/src/lab/nastenka.astro` (sekce `#obraz`)
  - `docs/obsah-chybi.md`
  - `DESIGN.md` (§ Components: odstavec **Obraz**)
- Test: `frontend/src/components/sections/sections.test.ts`, `frontend/src/lib/content-files.test.ts` (nebo test schémat, kde jsou), `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Produces:
  - `landingSchema` dostane `obraz: z.object({ soubor: z.string().min(1), alt: z.string().trim().min(1) }).strict().optional()`.
  - `FramedPhoto.astro` má props `{ src: ImageMetadata; alt: string; seed?: number }`.

**Jak to vypadá:**

- Shora dolů: špendlík (`Pin`) a z něj provázek ke dvěma horním rohům podkladu.
  - Provázek je inline SVG `aria-hidden`, dvě čáry `stroke: var(--paper-wood)` 1,5 px, bez třídy `.hw`.
- Podklad `Cardboard` `kraft`, `lift={3} static`.
- Na něm svislá fotka A4 (210 : 297, `object-fit: cover`) na `Paper` `gloss`, `lift={4} static onLift={3}`.
- Navrchu kartonový rám `Cardboard`, `lift={5} static onLift={4}`.
  - Okno je statická CSS maska na vnitřní ploše, ne na `.m__lift`, takže stín rámu padá do okna.
  - Tvar okna (obdélník, oblouk, ovál) a barva rámu (jiná než podklad) jsou ze `seed`.
- Šířka nejvýš 24 rem, na telefonu 80 % sloupce.
- Na O nás leží mezi `about-pair` a `Team`, od 62 rem posunutý do pravé třetiny.
- Vykreslí se jen s `landing.obraz` (`photoFor(obraz.soubor)`).

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - Schéma: `obraz` jde vynechat; s prázdným `alt` neprojde.
  - `sections.test.ts`:
    - `'a picture hangs on one pin and a string'`: render má právě jeden `.hw-pin` a jedno `svg` s provázkem bez `.hw`;
    - `'frames differ by seed'`: dva různé `seed` dají různou třídu tvaru okna nebo barvu rámu.
  - `site.spec.ts`: `'/o-nas/ shows no picture until the owner chooses its photo'` čeká `.framed-photo` počet 0, dokud `landing.json` nemá `obraz`; test se rozhodne podle souboru.
  - Lab `#obraz` se třemi rámy (různé `seed`) projde lab testem hardwaru, protože každý rám má 1 špendlík.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/components/sections src/lib` a rychlý Playwright `site.spec.ts -g "picture"`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj** komponentu, schéma, místo na O nás a sekci v labu.
- [ ] **Krok 4: Napiš dokumentaci**
  - Do `docs/obsah-chybi.md` přidej řádek: „Fotka pro obraz v O nás (P27): svislá společná fotka z tábora; soubor do `media/`, název a popis do `landing.json` → `obraz`.“
  - `DESIGN.md` dostane odstavec **Obraz**.
- [ ] **Krok 5: Spusť testy a prohlédni snímky**
  - Run: `make lint && make test`; rychlý Playwright `hardware.spec.ts -g nastenka`, `lab.spec.ts -g nastenka`.
  - Expected: PASS.
  - Prohlédni snímky `#obraz` den a noc na 390 a 1440.
- [ ] **Krok 6: Commit**
  - `git commit -m "feat: a framed picture for the about page, waiting for its photo"`

### Úkol 6: Odškrtnutí a mapa

**Files:**
- Modify:
  - `docs/review/2026-11-09-uzivatelske-review.md` (P26 `[x]` s commity; P27 zůstává `[ ]` s větou „Rám hotový v `<commit>`, čeká na fotku od majitele.“)
  - `PRODUCT.md` (§ Pořadí prací: pod bod 3 odrážka „3D Nástěnka (P26) a obraz v O nás (P27). Hotovo: …“)
  - `CLAUDE.md` (tabulka Kde co je: řádky `frontend/src/components/board/` + `frontend/src/lib/board.ts`, `FramedPhoto.astro`, `frontend/src/components/drawings/`)

**Postup:**

- [ ] **Krok 1: Uprav tři soubory**
  - Česky, věcně, s hashi commitů z `git log --oneline main..HEAD`.
- [ ] **Krok 2: Spusť kontrolu**
  - Run: `make check`
  - Expected: PASS.
- [ ] **Krok 3: Commit**
  - `git commit -m "docs: tick the board, record the picture as waiting for its photo"`
