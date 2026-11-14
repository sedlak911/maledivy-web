# Plán 3A: dětský stůl

**Stav:** hotovo (main 1b33897)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pod hero vyjede celá stránka jako školkový stůl z březové překližky. Kolem obsahu leží skutečné předměty dětského stolu a v noci je stůl pod lampičkou.

**Architecture:** Stůl je pozadí nového obalu `.desk` kolem obsahu každé stránky. Jeho barva a textura jsou tokeny, takže deska jde vyměnit třemi řádky (záloha: světlý papír jako ve starém návrhu). Na stránce s hero je `.desk` neprůhledný a mezi zadní a přední skupinou scény, takže vyjede mezi mořem a pláží a scénu zakryje. Předměty jsou inline SVG nasvícené tokeny světla jako hardware. Leží v okrajích podle rozpisu v `lib/desk.ts`. Lampička je lepivá (`sticky`) vrstva uvnitř `.desk`, takže nikdy nesvítí na scénu nad ním.

**Tech Stack:** Astro 7 (statika), CSS `@layer`, `sharp` v generátoru textur, Vitest, Playwright.

**Spec:** `docs/adr/0012-the-page-lies-on-a-kids-table.md`; připomínky P24, P34, P36 v `docs/review/2026-11-09-uzivatelske-review.md`; rozpis předmětů `research/predmety-na-stole.md`.

## Global Constraints

- Próza v `.md` česky; identifikátory, komentáře a commit messages anglicky. Commity konvenční, s `Co-Authored-By` skutečného modelu. Prettier a eslint se pouštějí z `frontend/`.
- Barvy jen přes `var(--…)`, `border-radius` jen přes `var(--rounded-*)`. Žádný `transition` ani `animation` na `filter`, `mask*`, `clip-path`, `box-shadow`.
- Stín je `rgb(var(--shadow-rgb) / α)` z tokenů `--lift-N` / `--sheet-lift-N`. Vše o světle jde přes `--light-*` (`--light-dx/dy`, `--light-x/y`, `--light-rgb`, `--spec-x/y`), nic napevno (`tools/light-audit.test.ts`).
- `transition` smí jen `translate`, `rotate`, `scale`, `opacity` (`tools/motion-audit.test.ts`). Předměty na stole se nehýbou vůbec.
- Text jen na `Paper`. Předměty nikdy pod textem, ≥ 12 px od ovládacích prvků, `aria-hidden`, `pointer-events: none`.
- Generované assety jsou deterministické podle seedu a commitují se. Fotografické textury jen CC0 s původem v `frontend/public/textures/SOURCES.md`. Textury ze starého návrhu (`../maledivy/demo-frontend/app/public/images/`) mají neznámý původ a nepoužívají se.
- `DESIGN.md` je zdroj tokenů (`make tokens`), `tokens.generated.css` se ručně neupravuje. Nové rozhodnutí = nový ADR.
- Po každém sestavení zkontroluj dev server na 4321 (`curl` na `/`), při 500 ho restartuj.
- Téma 2027 se ve stole neobjeví. Do `../maledivy/2027/` se nesahá.

## Rozhodnutí před plánem

- **Úvodní obrazovka (P30) se přesouvá do 3C.** První otevření pozná jen skript, který běží před prvním vykreslením (inline skript v `<head>`). Ten má 990 z 1000 bajtů (code review G5). V 3C ho stejně otevírá nastavení s ozubeným kolečkem (P10), takže obojí dostane čitelný zdroj a nový rozpočet spolu.
- **Barevné lístečky (P35) jsou 3B.** V 3A leží obsah dál na krémovém listu (`Sheet`), jen na novém stole.
- **Lampička svítí z místa světla.** Teplý kruh má střed v `--light-x` / `--light-y`, tedy tam, odkud padají všechny stíny. Pravidla světla zůstávají jedna.
- **První sada předmětů** je osm věcí, které jmenoval majitel: nůžky, propiska, pastelky, razítko, otisk razítka, lepidlo, guma, ešus s příborem. Ostatní z `research/predmety-na-stole.md` přibudou v krocích svých stránek.

## Review Focus

1. **Šířky 1024 a 1200 px**, kde je okraj kolem listu úzký: natočený předmět nesmí sáhnout na text ani na tlačítko. Test v úkolu 5: `desk items never touch text or controls`.
2. **Načtení stránky uprostřed nebo skok na kotvu** na hlavní stránce: v okrajích pod hero nesmí ani na jeden snímek probleskout obloha. Test v úkolu 3: `after a jump the desk already covers the scene`.
3. **Omezený pohyb a stránka bez JS:** stůl prostě navazuje pod pláží, nic se nepřekrývá a pevné vrstvy nejsou. Test v úkolu 3: `without motion the desk simply follows the island`.
4. **Noc na telefonu:** lampička nesmí tónovat oblohu nad hranou stolu, když ještě vyjíždí. Test v úkolu 2: `the lamp lights the desk, never the sky above it`.
5. **Výměna desky jen tokeny:** zpátky na papír se jde třemi řádky v `tokens.css` a vrátí se reliéf. Test v úkolu 2: `the desk goes back to paper by tokens alone`.

---

### Úkol 1: Textura březové překližky

**Files:**
- Modify: `frontend/tools/generate-textures.ts` (nový druh `wood`)
- Modify: `frontend/tools/generate-textures.test.ts`
- Create: `frontend/public/textures/wood-1024.webp` (generovaný, commituje se)
- Modify: `frontend/public/textures/SOURCES.md`

**Interfaces:**
- Produces: `TEXTURE_KINDS` obsahuje `'wood'`; `export function woodGrain(size = TEXTURE_SIZE, seed = 2027): Float32Array` (hodnoty 0–1, střed 0,5); soubor `/textures/wood-1024.webp`.

- [ ] **Step 1: Failing tests** v `tools/generate-textures.test.ts`, nad zakódovaným souborem stejně jako u ostatních dlaždic:
  - `the wood tile is centred on mid grey`: průměr 128 ± 3, aby barva stolu zůstala tokenem `paper-table`.
  - `its grain runs along the board`: průměrný rozdíl sousedů vodorovně < 0,5 × svisle.
  - `it tiles without a seam`: rozdíl prvního a posledního sloupce i řádku nejvýš 1,5× průměrný rozdíl sousedních sloupců (řádků).
  - `calm enough beside the notes`: směrodatná odchylka 5–12 úrovní.
- [ ] **Step 2: Run** `npx vitest run tools/generate-textures.test.ts`. Expected: FAIL (druh `wood` neexistuje).
- [ ] **Step 3: Implement `woodGrain`.** Loupaná březová dýha: jemná kresba (vysokofrekvenční šum natažený 24× podél osy x), široké měkké pruhy (nízkofrekvenční šum natažený 6×) a mírné vlnění (posun y nízkofrekvenčním šumem o ±6 px). Bez suků. Všechno periodické na dlaždici, jako `formation`. `TEXTURE_OUTPUT.wood = { format: 'webp', quality: 60 }`. Stejně jako `marker` se nezapisuje PNG (code review C4); podmínku v `writeAll` přepiš na množinu `NO_PNG`.
- [ ] **Step 4: Generate** `npm run -s textures`, pak `npx vitest run tools/generate-textures.test.ts`. Expected: PASS. Do `SOURCES.md` řádek: `wood-1024.webp`, procedurální, `tools/generate-textures.ts`, seed 2027.
- [ ] **Step 5: Commit** `feat: a birch plywood tile for the kids' table`.

### Úkol 2: Stůl z tokenů a lampička

**Files:**
- Modify: `DESIGN.md` (YAML `paper-table`, `night-paper-table`; § Paper & Texture, § Layout, nový odstavec Lampička v § Elevation & Depth nebo u Den a noc)
- Modify: `frontend/src/styles/tokens.css` (`--tex-table`, `--tex-table-size`, `--table-relief`, `--lamp-rgb`)
- Modify: `frontend/src/styles/base.css` (pozadí `body` a reliéf)
- Modify: `frontend/src/layouts/Layout.astro` (`.desk` a lampička)
- Create: `frontend/src/components/Desk.astro`
- Test: `frontend/tests/shots/desk.spec.ts` (nový)

**Interfaces:**
- Consumes: `/textures/wood-1024.webp` z úkolu 1.
- Produces: `Desk.astro` (props `page?: DeskPage`, slot = obsah stránky; `DeskPage` z úkolu 5, do té doby jen `slot`); třída `.desk` a `.desk__lamp`; tokeny `--tex-table`, `--tex-table-size`, `--table-relief`, `--lamp-rgb`.

- [ ] **Step 1: Failing tests** v `tests/shots/desk.spec.ts` (projekty jako ostatní, `/o-nas/` a `/kontakty/`):
  - `the table is birch plywood in the colour of paper-table`: průměrná barva výřezu okraje vedle listu (1440 px, den) je `paper-table` ± 4 úrovně na kanál a `body` má v `background-image` `wood-1024`.
  - `the lamp lights the desk, never the sky above it` (noc, `/`, 1440 × 900): v polovině dráhy hero je jas oblohy nad hranou stolu stejný jako bez lampičky (± 2 úrovně), na stole je blíž ke světlu o ≥ 12 úrovní světlejší než v protějším rohu.
  - `by day there is no lamp`: `.desk__lamp` má ve dne `display: none`.
  - `the desk goes back to paper by tokens alone`: test vloží `:root { --tex-table: var(--tex-formation); --tex-table-size: var(--tex-formation-size); --table-relief: 1 }` a ověří, že `body` má v pozadí `formation` a `body::before` neprůhlednost > 0.
- [ ] **Step 2: Run** `LAB_ENABLED=1 npx playwright test tests/shots/desk.spec.ts --project desktop-1440`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `DESIGN.md`: `paper-table: "#E7D2AF"` (světlá bříza), `night-paper-table: "#2C2219"`. Próza u `paper-table`: deska školkového stolu z březové překližky (ADR 0012), tón dřeva nese token, kresbu dlaždice `wood-1024`, záloha je papír `#FCF6E5` s `formation` a reliéfem. Pak `make tokens`.
  - `tokens.css`: `--tex-table: url('/textures/wood-1024.webp'); --tex-table-size: 512px; --table-relief: 0;`. V komentáři jsou tři řádky zálohy. V nočním bloku `--lamp-rgb: 255 214 160`.
  - `base.css`: třetí vrstva pozadí `body` je `var(--tex-table)` s velikostí `var(--tex-table-size)`. Neprůhlednost obou pseudoprvků reliéfu se násobí `var(--table-relief)`.
  - `Desk.astro`: `<div class="desk"><div class="desk__lamp" aria-hidden="true"></div><slot /></div>`. `.desk` má `position: relative; isolation: isolate` a stejné pozadí jako `body` (deklarace se nekopíruje: obě pravidla sdílí selektor v `base.css`). `.desk__lamp` je jen v noci: `position: sticky; top: 0; block-size: 100lvh; margin-block-end: -100lvh; pointer-events: none`. Má dva radiální přechody se středem v `calc(var(--light-x) * 100%) calc((1 - var(--light-y)) * 100%)`: teplý kruh `rgb(var(--lamp-rgb) / 0.2)` do průhledna na 55 % a tmavnutí okrajů `rgb(var(--shadow-rgb) / 0.35)` od 50 %. Lepivá vrstva nikdy nevyjede nad horní hranu `.desk`, takže na oblohu nesvítí.
  - `Layout.astro`: obsah `<main>` za `.first-screen` jde do `<Desk>`. Totéž na stránkách bez hero (stůl je pak všude stejný a lampička svítí všude).
- [ ] **Step 4: Run** testy úkolu, pak `npx vitest run tools/light-audit.test.ts tools/motion-audit.test.ts` a `npm run -s lint`. Expected: PASS, lint exit 0.
- [ ] **Step 5: Commit** `feat: the page lies on a birch table, under a lamp at night`.

### Úkol 3: Stůl vyjede mezi mořem a pláží

**Files:**
- Modify: `frontend/src/styles/tokens.css` (`--z-*`)
- Modify: `frontend/src/components/Hero.astro` (styly `.first-screen:has(.hero) + …`)
- Modify: `frontend/src/components/Desk.astro`
- Modify: `frontend/src/scripts/hero.ts` (komentáře, výběr prvku za první obrazovkou)
- Modify: `DESIGN.md` § Motion (Hero choreografie) a § Layout
- Test: `frontend/tests/shots/desk.spec.ts`; uprav testy v `hero.spec.ts` a `site.spec.ts`, které míří na `.first-screen + .sheet`

**Interfaces:**
- Consumes: `.desk` z úkolu 2.
- Produces: `--z-desk`; pořadí vrstev `--z-hero-back 0 < --z-hero-logo 1 < --z-desk 2 < --z-hero-front 3 < --z-hero-content 4 < --z-sheet 5`.

- [ ] **Step 1: Failing tests** v `desk.spec.ts`:
  - `the desk rises between the sea and the beach`: na `/` v 1440 × 900 v 30 % dráhy (`window.scrollY = 0,3 × trackEnd`) je na průsečíku pláže a horní hrany stolu (`elementsFromPoint`) pláž nad `.desk` a `.desk` nad mořem.
  - `once up, the desk covers the whole scene`: na konci dráhy jsou okraje vlevo i vpravo uprostřed okna `.desk`, ne `.hero-group`, a mají barvu `paper-table` ± 6.
  - `after a jump the desk already covers the scene`: `goto('/#galerie')` a hned první snímek (`page.screenshot` po `domcontentloaded`): okraje u kotvy mají barvu stolu.
  - `without motion the desk simply follows the island`: s `reducedMotion: 'reduce'` nejsou skupiny hero `fixed` a horní hrana `.desk` leží přesně na spodku `.first-screen` (± 2 px): pláž končí na hraně stolu, nic se nepřekrývá.
- [ ] **Step 2: Run.** Expected: FAIL (`.desk` je zatím nad přední skupinou a list s utrženým okrajem leží přes pláž).
- [ ] **Step 3: Implement.**
  - Tokeny `--z-*` podle Interfaces; `.desk` na stránce s hero dostane `z-index: var(--z-desk)` a `box-shadow: var(--sheet-lift-2)`. Horní hrana je rovná hrana desky stolu s 1 px odleskem `rgb(var(--light-rgb) / 0.5)` nahoře.
  - V `Hero.astro` přejdou pravidla `.first-screen:has(.hero) + .sheet` na `+ .desk`. Utržený okraj listu už neleží přes pláž: list začíná pod hranou stolu s mezerou `--space-xl`.
  - `hero.ts`: logika dráhy se nemění (konec dráhy je pořád dno `.first-screen` plus jeho okraj), jen komentáře mluví o stole. Přední skupina mizí jako dosud (0,2–0,7 dráhy), takže stůl vyjede zpoza pláže a pak je celý vidět.
  - `DESIGN.md`: v tabulce hero choreografie stůl místo listu. V § Layout: stůl je celá šířka, list na něm má dál 72 rem.
- [ ] **Step 4: Run** `desk.spec.ts`, `hero.spec.ts`, `hero-scene.spec.ts`, `motion.spec.ts` ve všech projektech. Expected: PASS.
- [ ] **Step 5: Commit** `feat: the table slides up between the sea and the beach`.

### Úkol 4: Předměty na stole

**Files:**
- Create: `frontend/src/components/desk/DeskItem.astro`, `frontend/src/components/desk/desk.css`, `frontend/src/components/desk/items.ts`, `frontend/src/components/desk/items.test.ts`
- Create: `frontend/src/lab/desk.astro`; Modify: `frontend/src/lab/index.ts`
- Test: `frontend/tests/shots/desk.spec.ts`

**Interfaces:**
- Produces:
  - `export type DeskKind = 'scissors' | 'pen' | 'crayons' | 'stamp' | 'stamp-print' | 'glue' | 'eraser' | 'mess-tin'` (ešus s příborem je jeden předmět, příbor leží přes ešus).
  - `export interface DeskPart { d: string; role: 'body' | 'detail' | 'gloss'; tone: DeskTone }`, `export type DeskTone` = jména tokenů barev bez `--` (jen existující tokeny, např. `paper-coral`, `paper-sea`, `paper-sun`, `paper-palm`, `paper-wood`, `paper-cream`, `color-metal-steel`, `color-metal-steel-dark`, `ink`).
  - `export const DESK_ITEMS: Record<DeskKind, { viewBox: string; width: number; parts: DeskPart[]; shadow: boolean }>` (`width` v px na stole; `shadow: false` jen u otisku).
  - `DeskItem.astro` props: `kind: DeskKind`, `rotate?: number` (stupně), `class?: string`.

- [ ] **Step 1: Failing unit tests** v `items.test.ts`:
  - `every item has a body and catches the light`: každý druh má aspoň jeden díl `body` a aspoň jeden `gloss`, kromě `stamp-print`, který odlesk nemá.
  - `items carry no words`: v `d` ani nikde v datech není text; `DeskItem` nevykreslí `<text>`.
  - `tones are tokens`: každý `tone` existuje jako vlastní vlastnost v `tokens.generated.css` nebo `tokens.css`.
  - `a print has no shadow, everything else lies on the table`: `shadow` je `false` právě u `stamp-print`.
- [ ] **Step 2: Failing browser tests** v `desk.spec.ts` na `/lab/desk/`:
  - `items are inert`: každý `.desk-item` má `aria-hidden="true"`, `pointer-events: none` a žádnou animaci ani `transition`.
  - `items turn with the light`: `.desk-item__shade` se posune na stranu od světla (znaménko posunu x opačné než `--light-dx` při `--light-x` 0,08 a 0,92, stejně jako test hardwaru `hardware flips with the light`).
  - `their shadow is the static lift 2`: `filter` obalu je `var(--lift-2)` (spočtený `drop-shadow`), u otisku `none`.
- [ ] **Step 3: Run** `npx vitest run src/components/desk` a `desk.spec.ts`. Expected: FAIL.
- [ ] **Step 4: Implement.**
  - `DeskItem.astro` vykreslí `<span class="desk-item desk-item--{kind}" aria-hidden="true" style="--desk-rotate: {rotate}deg; --desk-w: {width}px">` s inline `<svg viewBox>`. Uvnitř jsou tři skupiny:
    - `desk-item__shade`: kopie dílů `body` v tónu smíchaném 70 % s `--ink`, posunutá o `var(--light-dx) * 1.5px`, `var(--light-dy) * 1.5px`. Dává předmětu tloušťku na straně od světla, jako stín drátu u sponky.
    - `desk-item__body`: díly `body` a `detail` ve svých tónech.
    - `desk-item__gloss`: díly `gloss` v `rgb(var(--light-rgb) / 0.7)`, posunuté o `−0.6 ×` světlo.
  - Obal má `filter: var(--lift-2)` a je statický (`static`, nikdy ve vrstvě, která se hýbe). Otisk razítka nemá stín ani odlesk: barva `paper-coral-text` s průhledností 0,85 a maskou `var(--tex-grain)`, aby vypadal jako tisk.
  - Tvary nakresli do `items.ts`: dětské nůžky s kulatou špičkou a dvěma barevnými oky, propiska s víčkem a klipem, tři pastelky (šestihran a papírový obal, jedna vyvalená), dřevěné razítko s držadlem, otisk razítka (palma), lepidlo v tyčince, dvoubarevná guma, hranatý ešus s lžící a vidličkou přes něj. Bez textu, značek a drobností, které by se ve 100 px slily.
  - `src/lab/desk.astro`: všechny druhy na stole, každý dvakrát (0° a natočený), s přepínačem světla v hlavičce labu. Zapiš do `src/lab/index.ts`.
- [ ] **Step 5: Run** testy úkolu, `light-audit`, `motion-audit`, lint. Expected: PASS. Prohlédni `/lab/desk/` ve dne i v noci ve třech šířkách.
- [ ] **Step 6: Commit** `feat: scissors, crayons and stamps for the kids' table`.

### Úkol 5: Kam který předmět patří

**Files:**
- Create: `frontend/src/lib/desk.ts`, `frontend/src/lib/desk.test.ts`
- Modify: `frontend/src/components/Desk.astro` (vykreslí předměty), `frontend/src/layouts/Layout.astro` (prop `desk`), stránky v `frontend/src/pages/` (každá předá svůj klíč)
- Modify: `DESIGN.md` (nová sekce § Stůl a předměty za § Hardware), `CLAUDE.md` (řádek v Kde co je a pravidlo jako u hardwaru), `PRODUCT.md` (§ Pořadí prací: krok 3 jako 3A, 3B, 3C), `docs/review/2026-11-09-uzivatelske-review.md` (odškrtnout P24, P34, P36; P30 poznamenat jako 3C)
- Test: `frontend/tests/shots/desk.spec.ts`

**Interfaces:**
- Consumes: `DeskKind`, `DESK_ITEMS`, `DeskItem` z úkolu 4; `Desk.astro` z úkolu 2.
- Produces:
  - `export type DeskPage = 'home' | 'year' | 'news' | 'gallery' | 'about' | 'contacts' | 'downloads' | 'parents' | 'registration' | 'notFound'`
  - `export interface DeskPlacement { kind: DeskKind; side: 'start' | 'end'; at: number; rotate: number }` (`at` = 0–1 výšky stolu)
  - `export function deskFor(page: DeskPage): DeskPlacement[]`
  - Layout prop `desk?: DeskPage`; bez něj stůl předměty nemá (lab).

- [ ] **Step 1: Failing unit tests** v `lib/desk.test.ts`:
  - `every page has two to four things on its table, at most two a side`.
  - `the same page lies the same way every build`: `deskFor` je čistá funkce, dvě volání dají totéž.
  - `the table follows research/predmety-na-stole.md`: sestavy podle tabulky „stránka → předměty“ zúžené na druhy z úkolu 4: `home` pastelky, razítko a otisk, nůžky; `year` pastelky; `news` lepidlo, otisk; `gallery` razítko, otisk; `about` lepidlo, nůžky; `contacts` propiska; `downloads` nůžky; `parents` ešus, propiska; `registration` propiska, guma; `notFound` razítko, otisk.
- [ ] **Step 2: Failing browser tests** v `desk.spec.ts`, ve všech projektech a na všech stránkách menu, `/prihlaska/` a 404:
  - `desk items never touch text or controls`: obdélník žádného předmětu (`getBoundingClientRect`, tedy i s natočením) se nepřekrývá s obdélníky textových uzlů v `main` (přes `Range.getClientRects`) ani s odkazy, tlačítky a poli zvětšenými o 12 px.
  - `a screen holds at most four`: při posunu po polovinách okna je ve výřezu nejvýš 4 předměty.
  - `on a phone they only peek`: v 390 px je z každého předmětu ve výřezu vidět nejvýš `--sheet-pad-inline − 8 px` na šířku.
- [ ] **Step 3: Run.** Expected: FAIL.
- [ ] **Step 4: Implement.**
  - `deskFor` vrací sestavy podle Step 1, strany se střídají, `at` rozprostřené po výšce (první u 0,08, další po 0,22), `rotate` ze seedu stránky v rozmezí ±25°.
  - `Desk.astro` vykreslí `deskFor(page)` jako `DeskItem` absolutně: `top: calc(var(--at) * 100%)`. Vodorovně na straně `start`: `inset-inline-start: max(calc((100% - min(100%, 72rem)) / 2 - var(--desk-w) - 12px), calc(var(--sheet-pad-inline) - 8px - var(--desk-w)))`, strana `end` zrcadlově. Kde je okraj široký, leží předmět celý vedle listu. Kde je úzký, jen vykoukne přes okraj listu bez textu.
  - Layout a stránky: každá stránka předá svůj klíč (`/` home, `/tabor/<rok>/` year, `/aktuality/` news, `/galerie/` gallery, `/o-nas/` about, `/kontakty/` contacts, `/ke-stazeni/` downloads, `/pro-rodice/` parents, `/prihlaska/` registration, 404 notFound). Stránky článků a fotek předávají klíč své sekce (news, gallery).
  - `DESIGN.md` § Stůl a předměty: co je deska (token, záloha), lampička, předměty jako kategorie vedle hardwaru (skutečné věci, světlo z tokenů, lift 2 staticky, otisk bez stínu, nejvýš 4 na obrazovku a 2 na stranu, nikdy pod textem, ≥ 12 px od ovládacích prvků, na telefonu jen vykukují), rozpis v `lib/desk.ts` podle `research/predmety-na-stole.md`. `CLAUDE.md`: řádek `frontend/src/components/desk/` a pravidlo vedle hardwaru. `PRODUCT.md` § Pořadí prací: krok 3 rozepsaný na 3A, 3B, 3C (3C obsahuje i P30).
- [ ] **Step 5: Run** `make check` a celé `LAB_ENABLED=1 npx playwright test tests/shots` do souboru v `$SP`, pak `npm run -s shots:dev`. Expected: vše PASS. Prohlédni snímky `/`, `/o-nas/`, `/pro-rodice/` ve dne i v noci ve třech šířkách. Zkontroluj dev server.
- [ ] **Step 6: Commit** `feat: each page lays its own things on the table`.
