# Plán 3B: hlavní stránka na lístečcích na velkém listu

**Stav:** hotovo (main 5893a02)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pod hero je každý blok hlavní stránky barevný lísteček přilepený páskou z barevného papíru na velký list (ADR 0016), v pořadí z výzkumu konverze, a vede na svou stránku. Ve dnech tábora je nahoře blok Během tábora s obálkou, ze které vyjedou věci, co rodiče dětem posílají.

**Architecture:** Hlavní stránka si nechá `Sheet`, který je od ADR 0016 jen sloupec. V něm místo `LandingSheets` leží mřížka `.landing-notes`. Lísteček je nová komponenta `Note.astro`: `Paper` v jednom ze čtyř vlastních tónů s papírovou páskou ve slotu `hardware`. Karta tábora zůstává `EventCard`, album jsou instaxy s páskou. Vnitřní odsazení papíru dostane veřejný knoflík `--paper-pad`, takže lísteček ani karta nesahají dovnitř `Paper` (code review A5). Blok Během tábora a obálka se vykreslí skryté a odkryje je modul stránky jen ve dnech tábora.

**Tech Stack:** Astro 7 (statika), CSS `@layer`, Vitest, Playwright.

**Spec:** `research/landing-konverze.md` § 5.1 a 5.2; `PRODUCT.md` § Hlavní stránka; připomínky P21, P22, P23, P35, P39 a P40 v `docs/review/2026-11-09-uzivatelske-review.md`; code review A5 v `docs/review/2026-11-09-code-review.md`; ADR 0016 (velký list). Rozhodnutí majitele jsou v části Rozhodnutí níže. Předloha vzhledu je necommitnutý prototyp `frontend/src/lab/velky-list.astro` (lístečky, pásky, obálka), ne kód k převzetí. Starší prototyp `lab/listecky` (lístečky na stole) už neplatí.

## Global Constraints

- Próza v `.md` česky; identifikátory, komentáře a commit messages anglicky. Commity konvenční, s `Co-Authored-By` skutečného modelu. Prettier, eslint a stylelint se pouštějí z `frontend/` (`make lint`).
- Barvy jen přes `var(--…)`, `border-radius` jen přes `var(--rounded-*)`. Nové barvy mají noční hodnotu `night-*` v `DESIGN.md`. `tokens.generated.css` se ručně neupravuje (`make tokens`).
- Text jen na `Paper`, nejvýš tři materiály na obrazovku, grain pod textem ≤ 0,15. Hardware (páska, kolíček, špendlík): nejvýš 2 druhy a 6 kusů na obrazovku, ≥ 12 px od ovládacích prvků, nikdy `sun`.
- Lísteček leží na liftu 1 a je statický vůči listu. `transition` smí jen `translate`, `rotate`, `scale`, `opacity`; přechodný pohyb nejvýš 2° a 3 px, výjimka jen pro obálku podle ADR 0018 (úkol 7). Hover jen pod `@media (hover: hover) and (pointer: fine)`.
- `paper-sun` zůstává jedinou sytou žlutou a barvou CTA. Žluté tlačítko nikdy neleží na žlutém lístečku ani vedle něj.
- Obsah se nevymýšlí: co chybí, jde do `docs/obsah-chybi.md` a nezobrazí se; nepotvrzený text a fotka mají `draft: true`. Citace rodičů se nenavrhují. Na obálce ani v ní nikdy není skutečná fotka.
- Mezera před zlomem řádku ve zdrojovém `.astro` je `{' '}`. Adresy stránek jen přes `lib/routes.ts`.
- CSS hlavní stránky ≤ 25 000 B gzip (test `the landing page keeps its budget` v `site.spec.ts`, dnes 22 435 B). Výška hlavní stránky ≤ 5 400 px na 1440 × 900 (`the landing is short`).
- Téma ročníku se na lísteček nedostane; loď v hero zůstává (ADR 0015). Do `../maledivy/2027/` se nesahá.
- Další volná čísla ADR: 0017 (barvy a páska lístečků), 0018 (pohyb obálky).
- Po každém sestavení zkontroluj dev server na 4321 (`curl` na `/`), při 500 ho restartuj.

## Rozhodnutí

Majitel 2026-11-10:

1. **Pořadí:** hero; lísteček „Dětský tábor Maledivy“ s textem P22; karta tábora; čtyři body a odkaz Více o nás; citace rodiče (až bude); výběr z alba (skutečné fotky); nejnovější aktualita; patička. Ve dnech tábora je pod hero blok Během tábora. Tabulka v `PRODUCT.md` dostane aktualitu až za album.
2. **Lístečky na velkém listu** (P35, P39, ADR 0016): stůl není, každý blok hlavní stránky je lísteček na velkém listu a vede na svou stránku. Barvy podle P35: žlutá, modrá, bílá, hnědá. Pásky inspirované starým návrhem.
3. **Bledě žlutý lísteček:** zřetelně světlejší než `paper-sun`. Tlačítko nikdy neleží na něm ani vedle něj. Nový ADR, protože `DESIGN.md` říká, že `paper-sun` je jediná žlutá.
4. **Aktualita:** ano, jeden lísteček s datem a štítkem, vede na Nástěnku.
5. **Karta tábora:** zdravotnice jménem (`team.json`), odkaz na platbu a storno v Pro rodiče, fotka hlavního vedoucího jako `draft`.
6. **Během tábora:** postaví se z toho, co je, telefon přijde, až ho majitel dá; ukáže se jen od prvního do posledního dne tábora.
7. **Obálka s adresou** (P40): skutečná obálka s napsanou adresou a známkou. Po najetí myší se posune níž, otevře se chlopeň a vyjedou věci, které se dětem posílají: instax s vektorovou kresbou rodičů na dovolené, pohled, dopis, sladkosti. Bez textu o tom, co psát. Vektory se nepředrenderují.

Rozhodnutí tohoto plánu, ke schválení spolu s ním:

- **Lístečky mají čtyři vlastní tóny** (ADR 0017). Prototyp `velky-list` měl úvodní lísteček v `paper-sun` vedle žlutého tlačítka, což porušuje rozhodnutí 3. Krémový lísteček by na krémovém listu splynul. Modrý `paper-sky` by v noci splynul s nočním listem (1,06 : 1). Proto:

  | Tón | Den | Noc | Text `ink-soft` / `night-ink-soft` | Proti listu den / noc |
  |---|---|---|---|---|
  | `paper-note-yellow` | `#F9DFA3` (45 % `paper-sun` v `paper-cream`) | `#4A4636` | 6,8 / 5,3 | 1,18 / 1,56 |
  | `paper-note-sky` | `#CBE8EE` (jako `paper-sky`) | `#2A4560` | 6,9 / 5,6 | 1,16 / 1,48 |
  | `paper-note-white` | `#FDFCF7` (jako `paper-gloss`) | `#38465A` | 8,6 / 5,4 | 1,08 / 1,54 |
  | `paper-note-brown` | `#D9B98F` | `#4A3B2C` | 4,8 / 6,1 | 1,68 / 1,37 |

  Bílý lísteček se od listu ve dne odlišuje stínem a páskou, ne barvou (bílý papír na krémovém papíře). Kdyby majitel chtěl syté tóny z prototypu, změní se jen tato tabulka, ADR 0017 a `NOTE_PAPER`.
- **Páska z barevného papíru** (P39, ADR 0017). Je to varianta washi, třída `m__fastener--paper`: plný tón bez rýžového papíru a bez potisku, skupina α 0,93, vlákno α 0,6, výška 2 rem, stín `drop-shadow(0 1px 1.5px rgb(var(--shadow-rgb) / 0.28))`, jak v prototypu. Starý návrh měl červenou, žlutou a zelenou. Hardware nesmí být `sun`, takže tóny jsou `coral`, `palm` a `sea` ze seedu, `sea` nikdy na modrém lístečku. Počítá se jako druh páska.
- **Příběh ročníku z hlavní stránky odchází** už teď, jak říká `PRODUCT.md` (příběh i s průtrhem patří na stránku ročníku, krok 4). Na hlavní stránce by průtrh rozdělil mřížku lístečků na dvě. Komponenta `Pribeh` zůstává a její testy se stěhují na novou lab stránku `lab/pribeh`.
- **P21 (obsah blíž k hero):** první lísteček začne nejvýš `--space-xl` (48 px) pod horní hranou velkého listu. Jak vysoko list vyjede nad pláž, je choreografie hero a patří do 3C.
- **Během tábora bez JS:** blok i obálka zůstanou skryté. Kontakty jsou i na stránce Kontakty a statická stránka neví, který je den.
- **Obálka leží v bloku Během tábora** vedle modrého lístečku, jako v prototypu, a jen když `site.behemTabora.adresa` existuje. Dnes adresa chybí, takže v produkci obálka není a ukáže ji jen `lab/behem-tabora` s ukázkovou adresou. Jestli má obálka ležet natrvalo i na Pro rodiče nebo na Kontaktech, rozhodne majitel později.
- **A5 jen v souborech 3B:** `EventCard` a nové lístečky. `Hero.astro` sahá do `Paper` na čtyřech místech a opraví se v 3C, které hero otevírá. Test zdrojů hlídá, že se to nerozšíří.

## Co plán potřebuje od majitele

- **Schválení rozhodnutí výše**, hlavně tónů lístečků a pásky.
- **Fotka hlavního vedoucího:** cesta ke složce s fotkami vedoucích a která fotka. Bez ní karta fotku nemá a úkol 5 ji přeskočí.
- **Adresa pro dopisy a telefon během tábora** (`docs/obsah-chybi.md`). Do té doby blok Během tábora ukáže jen Instagram a odkaz na Kontakty a obálka se nevykreslí.
- **Termín tábora 2027:** dokud `od` a `do` chybí, blok Během tábora se nikdy neukáže.

## Review Focus

1. **Pásky na obrazovku a na sousedech:** pásky lístečků, karty a alba snadno přetečou limit 6 kusů. Dnešní počítadlo pásku ve slotu `hardware` nevidí. Natočená páska na tabletu 1024–1200 px nesmí ležet na textu sousedního lístečku ani blíž než 12 px k tlačítku. Test v úkolu 3: počítadlo v `hardware.spec.ts` (`${path}: every screen keeps to 2 kinds and 6 pieces, 12 px from controls`) započítá `.m__fastener` a nový test `a tape never lies on a neighbour's words`.
2. **Noc:** každý tón lístečku musí být čitelný se všemi nočními inkousty a odlišit se od nočního listu. Testy v úkolu 2: `every note reads at night` a `every note stands off the sheet`.
3. **Skok na kotvu** `/#termin`, `/#galerie` a `/#nastenka` z pruhu se zprávou nebo z jiné stránky: cíl nesmí být pod lištou ani pod hero. Test v úkolu 3: `opening at ${label} never shows the hero over it` (`hero.spec.ts:444`) rozšířit na všechny kotvy hlavní stránky.
4. **Telefon 390 px:** lístečky jsou pod sebou v pořadí čtení a natočený lísteček ani páska nevyčnívají do strany. Test v úkolu 3: `the notes read in order on a phone`.
5. **Obálka bez myši a s omezeným pohybem:** na telefonu a z klávesnice ji otevře srdíčko na chlopni, Escape ji zavře a fokus zůstane na srdíčku. Otevřená obálka nepohne sousedy. S `prefers-reduced-motion` se otevře bez pohybu. Testy v úkolu 7.

---

### Úkol 1: Odsazení papíru zvenku (A5)

**Files:**
- Modify: `frontend/src/components/materials/materials.css:443-450` (padding `.m__paper`)
- Modify: `frontend/src/components/sections/EventCard.astro:112,152`
- Create: `frontend/tools/paper-reach.test.ts`
- Modify: `DESIGN.md` § Paper & Texture (jedna věta o `--paper-pad`)

**Interfaces:**
- Produces: vlastní vlastnost `--paper-pad` na kořeni `Paper` (`.m`), výchozí `var(--space-m)`. Rozložení obsahu (grid, gap) dělá volající ve vlastním obalu uvnitř výchozího slotu, ne na `.m__paper`.

- [ ] **Step 1: Failing test** `tools/paper-reach.test.ts`: `no component reaches inside Paper`. Projde všechny `.astro` a `.css` pod `src/` mimo `src/components/materials/` a `src/lab/` a regulárem `/\.m__lift\s*>\s*(:global\(|:is\()?\.m__paper/` najde zásahy. Povolený seznam s počty: `src/components/Hero.astro` 4 (3C) a další dnešní soubory se svým dnešním počtem, změřeným v tomto kroku. `EventCard.astro` v seznamu není. Test selže, když soubor mimo seznam zasáhne, nebo když počet v souboru ze seznamu stoupne.
- [ ] **Step 2: Run** `npx vitest run tools/paper-reach.test.ts`. Expected: FAIL na `EventCard.astro` (2 zásahy).
- [ ] **Step 3: Implement.** V `materials.css` padding `.m__paper` = `var(--paper-pad, var(--space-m))`. V `EventCard` nastav `--paper-pad` na třídě karty a grid s mezerami dej na vlastní obal `.event-card__body` uvnitř slotu. Vzhled karty se nesmí změnit.
- [ ] **Step 4: Run** `npx vitest run tools/paper-reach.test.ts`, pak `npx playwright test tests/shots/site.spec.ts -g "card|facts"`. Expected: PASS; testy karty (`facts lie flat and sharp`, `the card has four to six facts in every state`, `the camp card has one grid`, `on a phone the camp card is short…`) beze změny zelené.
- [ ] **Step 5: Commit** `refactor: paper takes its padding from outside, the card stops reaching in`.

### Úkol 2: Barvy a páska lístečků (ADR 0017)

**Files:**
- Modify: `DESIGN.md` (front matter: `paper-note-yellow`, `paper-note-sky`, `paper-note-white`, `paper-note-brown` a jejich `night-*`; próza u `paper-sun`, u papírů a u washi v § Materials a § Hardware)
- Create: `docs/adr/0017-note-colours-and-paper-tape.md`
- Modify: `frontend/src/styles/tokens.css` (noční blok), `frontend/src/components/materials/types.ts` (`PaperColor`)
- Modify: `frontend/tools/night-contrast.test.ts`

**Interfaces:**
- Produces: `PaperColor` obsahuje `'note-yellow' | 'note-sky' | 'note-white' | 'note-brown'`; tokeny `--paper-note-yellow`, `--paper-note-sky`, `--paper-note-white`, `--paper-note-brown` (v noci jejich `night-*`).

- [ ] **Step 1: Failing tests** v `tools/night-contrast.test.ts`:
  - `every note reads at night`: čtyři noční tóny do `PAPERS`, takže každý z `night-ink`, `night-ink-soft` a `night-ink-navy` musí mít ≥ 4,5 : 1.
  - `every note reads by day`: `ink`, `ink-soft` a `ink-navy` na čtyřech denních tónech ≥ 4,5 : 1.
  - `every note stands off the sheet`: kontrast tónu proti `paper-cream` ve dne a proti `night-paper-cream` v noci ≥ 1,15 : 1. Výjimka je jen bílý tón ve dne, ten má ≥ 1,05 : 1 a od listu ho odliší stín (test v úkolu 3).
  - `the note yellow is plainly not the button's`: rozdíl relativní luminance `paper-note-yellow` a `paper-sun` ≥ 0,15.
- [ ] **Step 2: Run** `npx vitest run tools/night-contrast.test.ts`. Expected: FAIL (tokeny neexistují).
- [ ] **Step 3: Implement.** Hodnoty z tabulky v části Rozhodnutí. `npm run tokens`, noční řádky v `tokens.css`, `PaperColor`. ADR 0017 (Kontext / Rozhodnutí / Důsledky) obsahuje:
  - Mění pravidlo „nic jiného není žluté“ v `DESIGN.md` § Colors. Bledá žlutá je jen pro lístečky a nikdy nenese tlačítko ani neleží vedle něj.
  - Proč čtyři vlastní tóny: kontrast textu, krém na krému, noční modrá.
  - Papírová páska `m__fastener--paper`: hodnoty z části Rozhodnutí, tóny `coral`, `palm`, `sea`, nikdy `sun`, `sea` ne na modrém lístečku, počítá se jako druh páska.

  Pravidla v `DESIGN.md` se přepíšou s odkazem na ADR.
- [ ] **Step 4: Run** `npx vitest run tools/` a `npx @google/design.md lint ../DESIGN.md`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: four note tones and paper tape for the notes (ADR 0017)`.

### Úkol 3: Lísteček a hlavní stránka na velkém listu

**Files:**
- Create: `frontend/src/components/Note.astro`, `frontend/src/lib/notes.ts`, `frontend/src/lib/notes.test.ts`, `frontend/src/lab/pribeh.astro`
- Modify: `frontend/src/components/materials/materials.css` (`.m__fastener--paper`), `frontend/src/pages/index.astro`, `frontend/src/components/sections/AboutCamp.astro`, `frontend/src/content/landing.json` (`oTabore.uvod`), `frontend/src/lab/index.ts`
- Delete: `frontend/src/components/sections/LandingSheets.astro`
- Modify tests: `frontend/tests/shots/site.spec.ts`, `hero.spec.ts`, `hardware.spec.ts`
- Modify: `PRODUCT.md` § Hlavní stránka (tabulka), `DESIGN.md` (nová podsekce Lístečky v § Components)

**Interfaces:**
- Consumes: `--paper-pad` (úkol 1), `PaperColor` s tóny lístečků (úkol 2).
- Produces:
  - `src/lib/notes.ts`:
    - `export type NoteTone = 'yellow' | 'sky' | 'white' | 'brown'`
    - `export const NOTE_PAPER: Record<NoteTone, PaperColor>`
    - `export const POINT_TONES: readonly NoteTone[] = ['yellow', 'sky', 'white', 'brown']` (pořadí z P35)
    - `export type TapeTone = 'coral' | 'palm' | 'sea'`
    - `export function noteTape(tone: NoteTone, seed: number): TapeTone`: tón pásky ze seedu, pro `sky` jen `coral` nebo `palm`.
  - `Note.astro` props:
    - `tone: NoteTone`, `seed: number`
    - `tilt?: 'none' | 'xs' | 'sm'` (výchozí `'xs'`), `tiltSign?: 1 | -1`
    - `tape?: boolean` (výchozí `true`)
    - `as?: 'div' | 'section' | 'article'`, `id?: string`, `class?: string`

    Kořen má třídy `note` a `note--<tone>` a leží v `Paper` na liftu 1 v barvě `NOTE_PAPER[tone]`. Ve slotu `hardware` je páska `m__fastener m__fastener--tape m__fastener--paper` se stylem `tapeStyle(seed, ±TILT_DEG[tilt])` a `--tape-color: var(--paper-<noteTape(tone, seed)>)`. Obsah je v obalu `.note__body` (grid, gap `--space-xs`), odsazení přes `--paper-pad: var(--space-l)`.
  - Kontejner `.landing-notes` uvnitř `Sheet` v `index.astro` a kotvy `#o-tabore` (úvodní lísteček), `#termin` (karta), `#galerie`, `#nastenka` (úkol 4).

- [ ] **Step 1: Failing tests:**
  - Vitest `notes.test.ts`, `noteTape never puts sea on a blue note and keeps its pick per seed`: pro seedy 0–199 je `noteTape('sky', s)` vždy `coral` nebo `palm`; stejný seed dává stejný tón; přes 200 seedů se u `white` objeví všechny tři tóny.
  - V `site.spec.ts` (popis pro `/`):
    - `the landing lies as notes on the big sheet`: `.page-sheet .sheet .landing-notes` existuje, `.note` je aspoň 6 a každý `h2`, `h3` a `p` v `.landing-notes` leží v `.note`, `.event-card` nebo `#galerie`.
    - `the notes come in the owner's order`: `[id]` v `.landing-notes` jsou v pořadí `o-tabore`, `termin`, `galerie`, `nastenka`; body (`.about .note`) leží mezi `#termin` a `#galerie`.
    - `the first note says what the camp is, in the old site's words (P22)`: `#o-tabore h2` = „Dětský tábor Maledivy“ a odstavec obsahuje „14denní“, „tematický“, „Naším cílem“ a „6–16 let“.
    - `the first note starts right under the sheet's edge (P21)`: horní hrana prvního lístečku minus horní hrana `.page-sheet` ≤ 48 px na 390, 1024 i 1440.
    - `the four points are notes of four colours`: 4 `.about .note` s třídami `note--yellow`, `note--sky`, `note--white`, `note--brown`; skupina má `h2` „O táboře“ s třídou `visually-hidden`; „Více o nás“ je odkaz na `/o-nas/` na hnědém lístečku bez pásky.
    - `a white note stands off the sheet by its shadow`: `.note--white > .m__lift` má `filter` se stínem (ne `none`).
    - `the notes are taped with paper tape`: každý `.note` s páskou má `.m__fastener--paper` a jeho `--tape-color` není `sun`; na `.note--sky` není `sea`.
    - `the button never lies on or by a yellow note`: vzdálenost rámečku každého žlutého `.paper-button` od rámečku každého `.note--yellow` ≥ 32 px na 390, 1024 i 1440.
    - `a tape never lies on a neighbour's words`: na 1024, 1200 a 1440 se rámeček žádné pásky nepřekrývá s rámečkem textového uzlu v jiném lístečku, kartě ani albu.
    - `the notes read in order on a phone`: na 390 × 844 jsou `.note`, `.event-card` a `#galerie` shora dolů ve stejném pořadí jako v DOM a `document.documentElement.scrollWidth ≤ clientWidth`.
    - `the production page has no rip and no story`: náhrada `the production page stays one sheet` (`site.spec.ts:665`).
  - `hardware.spec.ts:361`: počítadlo kusů na obrazovku bere i `.m__fastener`; test na `/` musí projít s limitem 6 kusů a 2 druhy.
  - `hero.spec.ts:444`: kotvy hlavní stránky rozšířit o `#termin` a `#nastenka`.
- [ ] **Step 2: Run** `npx vitest run src/lib/notes.test.ts` a `npx playwright test tests/shots/site.spec.ts tests/shots/hardware.spec.ts -g "notes|note|button never|no rip|every screen|neighbour|P21|P22"`. Expected: FAIL (lístečky nejsou).
- [ ] **Step 3: Implement.**
  - `lib/notes.ts` a `Note.astro` podle Interfaces. `.m__fastener--paper` do `materials.css` vedle washi, hodnoty z ADR 0017.
  - `index.astro`: `Layout` beze změny. Místo `LandingSheets` je `<Sheet><div class="landing-notes">…</div></Sheet>` s mřížkou z prototypu (12 sloupců od 62 rem, pod tím jeden). Do mřížky přijdou:
    - úvodní lísteček (bílý, `#o-tabore`, sloupce 1–5);
    - karta (`#termin`, sloupce 6–12) s jednou korálovou papírovou páskou jako v prototypu;
    - body: `AboutCamp` přepsaný na čtyři `Note` v tónech `POINT_TONES` a lísteček Více o nás;
    - citace (`Quote`, jen když je reference);
    - album a aktualita z úkolu 4.
  - `landing.json` `oTabore.uvod`: text P22 se čtyřmi opravami ze záznamu P22, slovo od slova.
  - `Pribeh` z `index.astro` pryč. `lab/pribeh.astro` ukáže `Sheet`, `Pribeh` a `Sheet` jako dnešní hlavní stránka s tématem. Testy příběhu (`site.spec.ts:578–655`, od `the story lies between the camp and the gallery` po `the theme says nothing it was not given`) jdou na `/lab/pribeh/`.
  - Testy, které na `/` počítají se starým uspořádáním, se přepíšou:
    - `about has its four points` (`site.spec.ts:1341`) na `.about .note`;
    - `the sections come in the order PRODUCT gives` (`:1588`) na nové pořadí kotev;
    - `a text column stays under 65 ch` (`:1416`) bere i `.note p`.

    Ostatní testy listu na `/` zůstávají, protože `.sheet` jako sloupec na hlavní stránce dál je. Kdyby některý počítal s nadpisem nebo odstavcem přímo na listu (kandidáti jsou `headings give up the marker tile` v `lighting.spec.ts:359` a `${season} changes the colours of the island only` v `weather.spec.ts:376`), jde na `/o-nas/`, kde text leží přímo na listu. Zapiš to jako `Ruling:`.
  - `LandingSheets.astro` smazat. `PRODUCT.md`: tabulka v pořadí z Rozhodnutí 1, citace a Během tábora bez čísla.
  - `DESIGN.md` podsekce Lístečky: čtyři tóny, lift 1, papírová páska, natočení xs/sm, žlutý nikdy u tlačítka, bílý se odliší stínem (ADR 0016, 0017, P35).
- [ ] **Step 4: Run** celou sadu v pozadí: `make lint`, `npx vitest run`, `LAB_ENABLED=1 npm run shots`; přečti celé shrnutí. Expected: všechno zelené, CSS ≤ 25 000 B, výška ≤ 5 400 px. Prohlédni `/` na 390, 1024 a 1440 ve dne i v noci.
- [ ] **Step 5: Commit** `feat: the landing lies on the big sheet as taped notes` (může být víc commitů: komponenta, stránka, přesunuté testy).

### Úkol 4: Album a nejnovější aktualita

**Files:**
- Modify: `frontend/src/components/sections/GalleryPreview.astro`, `frontend/src/pages/index.astro`
- Create: `frontend/src/components/sections/NewsNote.astro`
- Test: `frontend/tests/shots/site.spec.ts` (`the preview hangs on a line and links to the year`, `:1435`, a nový)

**Interfaces:**
- Consumes: `Note` a `.landing-notes` (úkol 3); `loadArticles()` (bez draftů, od nejnovějšího), `routes.news`, `routes.article(id)`, `cs.news[stitek]`, `formatDate`.
- Produces: `NewsNote.astro` props `article: Article` (typ z `lib/schemas.ts`), kořen `#nastenka`.

- [ ] **Step 1: Failing tests:**
  - `the album is prints lying on the sheet`: `#galerie` má modrý lísteček s nadpisem a odkazem „…z roku 2026“ a 3 `Instax` s páskou (`fastener="tape"`), žádný provázek ani kolíček. Náhrada `site.spec.ts:1435`.
  - `the newest news item is one brown note`: `#nastenka` je `.note--brown` (element `article`) se štítkem a datem prvního článku z `loadArticles()`, titulek je odkaz na `routes.article(id)` a „Celá nástěnka“ odkaz na `/aktuality/`. Bez článků lísteček chybí.
- [ ] **Step 2: Run** `npx playwright test tests/shots/site.spec.ts -g "album is prints|newest news"`. Expected: FAIL.
- [ ] **Step 3: Implement.** `GalleryPreview` (používá ho jen hlavní stránka) se přepíše na štítek na modrém lístečku a tři instaxy s páskou v mřížce, sloupce 1–8. Provázek s kolíčky z hlavní stránky odchází. `NewsNote` je ve sloupcích 9–12, hnědý, `tilt="sm"`. Pásky na jedné obrazovce hlídá test z úkolu 3.
- [ ] **Step 4: Run** test z kroku 2 a `npx playwright test tests/shots/hardware.spec.ts`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: album prints and the newest news on the landing`.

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
- [ ] **Step 3: Implement.** Funkce a route podle Interfaces. V kartě je řádek se zdravotnicí pod řádkem vedoucího a dva odkazy „Platba“ a „Storno“ u ceny. Fotka: majitel určí soubor, ten jde do `media/` stejnou cestou jako fotky galerie (`lib/photos.ts`, originál a GPS se do sestavení nedostanou), v `team.json` `foto` a `fotoDraft: true`. Vykreslí se jen s `LAB_ENABLED`. Karta nesmí přerůst testy `the camp card has one grid` a `on a phone the camp card is short and its text runs level` (`site.spec.ts:2392, 2408`).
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
  - `siteSchema.behemTabora?: { telefon?: string; adresa?: string[] }` (adresa po řádcích, dnes prázdné).
  - `DuringCamp.astro` props `od?: string`, `konec?: string`, `site: SiteData`. Kořen `#behem-tabora` má atribut `hidden` a `data-od`, `data-do`. Bez `od` nebo `do` se nevykreslí vůbec. Uvnitř je modrý `Note` (sloupce 1–5) a místo pro obálku z úkolu 7 (sloupce 6–12).

- [ ] **Step 1: Failing tests:**
  - Vitest v `camp-days.test.ts`: `campIsOn` je `true` první i poslední den (od 00:00 do 23:59 pražského času), `false` den před a den po, `false` bez data; přechod přes půlnoc UTC (23:30 UTC posledního dne v létě je v Praze už další den, tedy `false`).
  - Playwright na `/lab/behem-tabora/` (ukázkové `od`/`do` jen v labu, s poznámkou, že jsou ukázka) s `page.clock.setFixedTime`: uvnitř termínu je blok vidět hned pod hero před `#o-tabore` a obsahuje odkaz na Instagram ze `site.socialni` a na `/kontakty/`; mimo termín je skrytý; bez JS je skrytý.
  - Playwright `/`: dnes (`od` a `do` chybí) `#behem-tabora` v HTML není.
- [ ] **Step 2: Run** `npx vitest run src/scripts/camp-days.test.ts` a `npx playwright test tests/shots/site.spec.ts -g "during the camp"`. Expected: FAIL.
- [ ] **Step 3: Implement.** Blok je řádek přes celou šířku mřížky nad úvodním lístečkem. Modrý lísteček nese nadpis „Během tábora“, Instagram, odkaz na Kontakty a telefon, jakmile bude v `site.behemTabora`. Skript v `Hero.astro` zavolá `revealDuringCamp(document)`, takže nová značka `<script>` nepřibývá. `lab/behem-tabora` je hlavní stránka s hero, ukázkovým termínem a ukázkovou adresou. Do `docs/obsah-chybi.md` zapiš, že blok čeká na termín, telefon a adresu.
- [ ] **Step 4: Run** testy z kroku 2. Expected: PASS.
- [ ] **Step 5: Commit** `feat: a during-the-camp note under the hero on camp days`.

### Úkol 7: Obálka s adresou (P40, ADR 0018)

**Files:**
- Create: `frontend/src/components/sections/Letter.astro`, `frontend/src/scripts/letter.ts`, `frontend/src/scripts/letter.test.ts`, `docs/adr/0018-the-letter-may-move-further.md`
- Modify: `frontend/src/components/sections/DuringCamp.astro`, `frontend/src/components/Hero.astro` (volání `initLetters`), `frontend/src/lab/behem-tabora.astro`, `DESIGN.md` § Motion (výjimka s odkazem na ADR 0018), `CLAUDE.md` (pravidlo o pohybu zmíní výjimku)
- Test: `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `DuringCamp` a `site.behemTabora.adresa` (úkol 6).
- Produces:
  - `Letter.astro` props `adresa: string[]`. Kořen `.letter` (třída `.envelope` už patří `DocumentEnvelope`) s `data-letter` a `--letter-drop: 5.5rem` (z prototypu). Adresa je skutečný text na přední straně obálky (`address`), známka a obsah jsou `aria-hidden`. Pečeť je `<button class="letter__seal" aria-expanded="false">` se srdíčkem a přístupným názvem „Otevřít obálku“. Bez adresy se `Letter` nevykreslí.
  - `initLetters(doc: Document): void` v `letter.ts`: pečeť přepíná `data-open` na `.letter` a `aria-expanded`, Escape obálku zavře a fokus vrátí na pečeť.

- [ ] **Step 1: Failing tests:**
  - Vitest `letter.test.ts` (jsdom): `the seal opens and closes the letter` (`aria-expanded` a `data-open` se mění spolu) a `Escape closes it and the focus stays on the seal`.
  - Playwright na `/lab/behem-tabora/` (s pevným časem uvnitř termínu):
    - `the letter carries the address as text and a stamp`: `.letter address` obsahuje ukázkovou adresu, `.letter__stamp` existuje, obsah obálky je `aria-hidden`.
    - `hovering the letter opens it` (jen s myší): po najetí se obálka posune níž o `--letter-drop`, chlopeň je otevřená a čtyři věci (instax, pohled, dopis, sladkosti) jsou vidět nad obálkou.
    - `the seal opens the letter without a mouse` (telefon a klávesnice): `Tab` na pečeť, `Enter` obálku otevře, `Escape` zavře.
    - `the letter moves nobody else`: rámečky modrého lístečku a následujícího bloku jsou s otevřenou i zavřenou obálkou stejné.
    - `reduced motion: the letter opens without moving`: s `reducedMotion: 'reduce'` je po otevření `translate` obálky nulový a věci jsou vidět jen přes `opacity`.
    - `the instax holds a drawing, never a photo`: v `.letter` není žádný `img` ani `picture`, jen inline `svg`.
  - Playwright `/`: dnes (adresa chybí) `.letter` v HTML není.
- [ ] **Step 2: Run** `npx vitest run src/scripts/letter.test.ts` a `npx playwright test tests/shots/site.spec.ts -g "letter"`. Expected: FAIL.
- [ ] **Step 3: Implement.** Předloha je obálka z `lab/velky-list`: dvě vrstvy chlopně, srdíčko na pečeti, letecké proužky na přední straně a obsah oříznutý nad obálkou. Prototyp už přišel na tyto věci:
  - Přední kapsa se tvaruje `mask-image` (SVG `M0 0 L50 54 L100 0 V100 H0Z`, `preserveAspectRatio='none'`), ne `clip-path`. Chromium kreslil `clip-path` neoříznutý, když se hýbali sousedé.
  - Rozměry jsou v `cqi` kontejneru (`--h: calc(100cqi / 1.45)`). Věci vyjíždějí přes `--to` a `--turn`.
  - Chlopně mají `pointer-events: none`, jinak by srdíčko nešlo stisknout.
  - Místo pro posun dolů je rezervované v rozložení, takže obálka nepohne sousedy.

  ADR 0018 dovolí jen `.letter` přechodný posun až o `--letter-drop` a otočení chlopně až o 180°, jen na hover nebo pečeť a nikdy s `prefers-reduced-motion`. `DuringCamp` vykreslí `Letter`, jen když `site.behemTabora.adresa` existuje. `Hero.astro` zavolá `initLetters(document)`.
- [ ] **Step 4: Run** testy z kroku 2 a `npx playwright test tests/shots/motion.spec.ts tests/shots/hardware.spec.ts`. Expected: PASS. Prohlédni obálku na 390, 1024 a 1440 ve dne i v noci.
- [ ] **Step 5: Commit** `feat: the address for letters is an envelope that opens (ADR 0018)`.

### Úkol 8: Úklid a dokumentace

**Files:**
- Delete: `frontend/src/lab/listecky.astro`, `frontend/src/lab/velky-list.astro` a `frontend/src/lab/velky-list/` (necommitnuté prototypy) a jejich řádky v `src/lab/index.ts`
- Modify: `docs/review/2026-11-09-uzivatelske-review.md` (P21, P22, P23, P35, P39, P40), `docs/review/2026-11-09-code-review.md` (A5: co je hotové, co zbývá pro 3C), `PRODUCT.md` § Pořadí prací (3B hotovo), `CLAUDE.md` § Kde co je (`Note`, `lib/notes.ts`, `Letter`)

- [ ] **Step 1: Run** celou sadu: `make lint`, `make test`, `LAB_ENABLED=1 npm run shots`, `npm run shots:dev`; přečti celé shrnutí. Expected: zelené.
- [ ] **Step 2:** Odškrtni P22, P23, P35 a P40 s commity. P21 zapiš jako vyřešené prvním lístečkem pod hranou listu, výšku listu nad pláží jako 3C. U P39 doplň lístečky a pásky (otázka na původ textur zůstává otevřená, dokud majitel neodpoví). U A5 zapiš EventCard a lístečky, Hero zůstává pro 3C. Smaž poznámku v paměti `maledivy-plan-3b-notes`: její obsah teď nese repozitář.
- [ ] **Step 3: Commit** `docs: 3B done, review ticked`, pak `make merge`.
