# Fotogalerie, část A: police a album (5A)

**Stav:** hotovo (main bff7fde)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/galerie/` je police s jedním albem na akci. Album `/galerie/<album>/` vypadá jako skutečné fotoalbum (dvoustrana na počítači, jedna strana na telefonu) s nalepenými instaxy a klasickými fotkami s filtry, rozloženými automaticky při sestavení. Adresa fotky je stabilní (code review A3) a kontrola soukromí hlídá všechna metadata (S8).

**Architecture:**
- **Data:** `gallery.json` je klíčované albem (`tabor-2026`), ne rokem. Fotka má stabilní `id` ze jména souboru.
- **Rozložení:** stránky alba, rámečky, filtry a pásky rozhoduje čistá funkce `albumPages` v `lib/album.ts`. Komponenty jen kreslí.
- **Mimo tento plán:** režimy Rychlý prohlížeč (5B) a Kino (5C) přijdou ve vlastních plánech. Tady vzniknou štítky režimů Album a Stáhnout.

**Tech Stack:** Astro 7 (statika), TypeScript, Vitest + Astro Container API, Playwright (`tests/shots`), sharp (kontrola metadat).

**Spec:**
- `PRODUCT.md` § Fotogalerie a § Pořadí prací, bod 5.
- `docs/review/2026-11-09-code-review.md`: A3, S8.
- `DESIGN.md`: § Materials, § Hardware, § Components → Fotka.
- `CLAUDE.md` § Pravidla.

## Rozhodnutí, která plán dělá za majitele

Jdou do ADR 0022 a dají se změnit.

1. **Album je akce.**
   - Klíč alba je `<typ>-<rok>` (`tabor-2026`, `vikendovka-2025`). Má `nazev`, `typ`, `rok`, `externi` (Rajče) a `fotky`.
   - Dnešní tři roky se přejmenují na `tabor-2026`, `tabor-2025` a `tabor-2024`.
   - Web ještě neběží, takže změna adres nic nerozbije. Přesměrování z `/galerie/<rok>/` přidáme jen tam, kam vede `ops/redirects.map`.
2. **Stabilní adresa fotky.**
   - Adresa je `/galerie/<album>/<id>/`.
   - `id` je jméno souboru bez přípony, převedené na malá písmena a s jinými znaky než `a-z0-9` nahrazenými pomlčkou. Fotka může mít `id` napsané ručně.
   - Dvě fotky se stejným `id` v jednom albu zastaví sestavení.
   - Jméno pro view transition skládá jediná funkce `photoTransitionName(album, id)`.
3. **Aktualita ví, ke kterému albu patří.**
   - Článek se štítkem Fotky dostane `album: "tabor-2026"`.
   - Hromádka na nástěnce bere fotky z tohoto alba. Článek bez pole `album` bere album `tabor-<rok z data>`, jako dosud.
4. **V albu jsou jen tisky:** instax a klasická fotka 10 × 15. Klasická fotka je varianta `Instax` (`format="classic"`): poměr 3 : 2, tenký rovnoměrný okraj, bez brady.
   - **Kinofilm do alba nejde.** Na obrazovce je vždy logo na kartonu, papír stránek a tisky. Film by byl čtvrtý materiál, a `DESIGN.md` jich dovoluje nejvýš tři. Kinofilm patří do kina (5C).
   - Přístroje (dron, GoPro, zrcadlovka) do alba nejdou, majitel je chce mimo sbírku fotek.
5. **Filtry** mají jen klasické fotky: `zadny`, `teply`, `vybledly`, `cb` (černobílý). Instax má svůj vzhled.
   - Filtr je statický CSS `filter` na `<img>`, nikdy animovaný.
   - Volí ho `albumPages` ze seedu, fotka ho může přepsat (`filtr`). Stejně jde přepsat i rámeček (`ramecek` je teď nepovinný).
6. **Stránky alba:**
   - Fotky jsou nalepené. Jen některé drží páska, nejvýš 2 na stránku, takže dvoustrana má nejvýš 4 kusy hardwaru.
   - Stránky jsou papír rovnou na velkém listu (lift 1), fotky na nich jsou odkazy na liftu 2. Kartonové desky by fotky zvedly nad lift 2, kde se odkaz nesmí zvedat.
  - Na počítači leží dvoustrany pod sebou a listuje se scrollem. Na telefonu je jedna stránka na šířku.
   - Otáčení listů animací nebude. Fotka vede na svou stránku jako dnes.
7. **Režimy.**
   - Nad albem jsou papírové štítky. Album je výchozí. Stáhnout je odkaz na Rajče, jen když album `externi` má.
   - Rychlý prohlížeč a Kino přibudou s 5B a 5C. Prázdný štítek se neukazuje.
8. **Album bez fotek** stojí na polici a vede rovnou na Rajče, jako dnes rok „jen s albem“.
   - Album s fotkami má na hřbetu počet fotek.
   - Na obálce je první fotka alba (instax), nebo kresba, když fotky nejsou.

## Global Constraints

- **Materiály:** nejvýš tři na obrazovku, počítá se i logo v liště (`Cardboard`). Text leží jen na `Paper` nebo v popisku tisku.
- **Hardware na obrazovku:** nejvýš 2 druhy, 6 kusů a 4 špendlíky; každý kus ≥ 12 px od ovládacích prvků; nikdy v barvě `sun`.
- **Lift:**
  - 4–5 vždy `static`;
  - odkazovaná fotka leží na liftu ≤ 2 a na hover jde na ≤ 3;
  - kus na kusu má `onLift`.
- **CSS:**
  - barvy jen `var(--…)`;
  - `border-radius` jen `var(--rounded-*)`;
  - nikdy `transition` ani `animation` na `filter`, `mask*`, `clip-path`, `box-shadow`;
  - nic vysokého (> 1500 px) pod `filter`, maskou ani `clip-path` (Safari, `Sheet.astro`).
- **Soukromí a obsah:**
  - fotky jen z výběru majitele;
  - koncepty (`draft: true`) jen v labu;
  - v sestavení nikdy originál, EXIF, GPS, XMP ani IPTC;
  - obsah se nevymýšlí.
- **Rozpočty:** CSS hlavní stránky ≤ 28 000 B gzip, hlavový skript se nemění. Galerie nemá klientský JS (ADR 0009).
- **Jazyk:** próza v `.md` česky; identifikátory, komentáře a commity anglicky. Konvenční commity s `Co-Authored-By` skutečného modelu.
- **Implementéři:**
  - nic se nestahuje ani neinstaluje;
  - port 4321 je tabu;
  - nikdy `git stash`;
  - rychlý Playwright jen na portu 4398 (`playwright.fast.config.ts`, mimo git).

## Review Focus

1. **Album s 50 fotkami na telefonu a na tabletu 1024 × 1366** nepřeteče 3 materiály ani 6 kusů hardwaru na žádné obrazovce. Test: Úkol 5, lab album se 48 fotkami v `SCREENS` a v testu materiálů.
2. **Fotka na výšku a na šířku v jednom albu.** Rozložení nikdy nenatáhne ani neořízne obličej mimo obraz (`object-fit: cover` jen u instaxu, klasická fotka drží svůj poměr). Test: Úkol 3 (orientace ve slotech) a Úkol 5 (žádný `<img>` se vlastním poměrem víc než 2 % od poměru svého slotu, kromě instaxu).
3. **Zveřejnění další fotky nezmění adresu ostatních.** Test: Úkol 1, `photoId` a `getStaticPaths` nezávisí na pořadí ani na konceptech.
4. **Originál s GPS v XMP nebo IPTC** zastaví produkční sestavení. Test: Úkol 2.
5. **Album jen s odkazem na Rajče a album bez ničeho.** První stojí na polici a vede ven, druhé se neukáže. Test: Úkol 6.

---

### Úkol 1: Alba místo roků, stabilní adresy fotek (A3)

**Files:**
- Modify:
  - `frontend/src/lib/schemas.ts` (`photoSchema`, `gallerySchema` → album; `articleSchema.album`)
  - `frontend/src/content/gallery.json` (klíče `tabor-2026`, `tabor-2025`, `tabor-2024`, pole `nazev`, `typ`)
  - `frontend/src/lib/load.ts`, `frontend/src/lib/content.ts` (`yearsWithContent` → `albumsWithContent`)
  - `frontend/src/lib/routes.ts` (`album(id)`, `photo(album, photoId)`)
  - `frontend/src/lib/photos.ts` (`photoId(soubor)`, `photoTransitionName(album, id)`)
  - `frontend/src/lib/board.ts` (`album` článku, jinak `tabor-<rok>`)
  - `frontend/src/content/articles/fotogalerie-2024.md`, `fotogalerie-2025.md`, `fotogalerie-2026-2.md` (pole `album`)
  - stránky `frontend/src/pages/galerie/` (`[rok]` → `[album]`, `[n]` → `[foto]`; vzhled zatím stejný)
  - `GalleryPreview.astro` a `YearGallery.astro` (jméno přechodu z helperu)
  - `ops/redirects.map` (cíle `/galerie/<rok>/` → `/galerie/tabor-<rok>/`)
- Test: `frontend/src/lib/photos.test.ts`, `frontend/src/lib/content.test.ts`, `frontend/src/lib/board.test.ts`, `frontend/tests/shots/site.spec.ts` (galerie)

**Interfaces:**
- Produces:

```ts
// schemas.ts
photoSchema: { soubor; alt; id?: string /* [a-z0-9-]+ */; ramecek?: 'instax' | 'classic'; filtr?: 'zadny' | 'teply' | 'vybledly' | 'cb'; popisek?; draft }
gallerySchema (album): { nazev: string; typ: 'tabor' | 'vikendovka'; rok: number; externi?: url; fotky: photo[] (max 60) }
  // refine: unique photoId within the album
articleSchema: + album?: string /* gallery key */
// photos.ts
export function photoId(foto: { soubor: string; id?: string }): string;
export function photoTransitionName(album: string, id: string): string; // `foto-${album}-${id}`
// routes.ts
routes.album(album: string): string;           // /galerie/<album>/
routes.photo(album: string, id: string): string; // /galerie/<album>/<id>/
// content.ts
export function albumsWithContent<T extends { fotky: unknown[]; externi?: string }>(albums: T[]): T[];
// load.ts
loadGallery(): Promise<(GalleryData & { id: string })[]>; // newest first by rok, then tabor before vikendovka
```

- `ramecek` přijímá dnes i `drone`, `gopro`, `dslr`, `film`. Tyto hodnoty z enumu vypadnou. Sestavení musí projít, protože v `gallery.json` nejsou nikde jinde než u konceptů v roce 2026 (`instax`).

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `photos.test.ts`:
    - `'a photo is known by its file name, not its place'`: `photoId({ soubor: '2026/Ohen u vody.JPG' })` vrátí `'ohen-u-vody'`, ruční `id` má přednost;
    - `'one name for the shared transition'`: `photoTransitionName('tabor-2026', 'ohen')` vrátí `'foto-tabor-2026-ohen'`.
  - `content.test.ts`:
    - `'two photos with one id stop the build'`: schéma odmítne album se dvěma `a.jpg` v různých složkách;
    - `'an album with a link or photos stands on the shelf, an empty one does not'`.
  - `board.test.ts`: `'a pile takes the photos of its own album'`. Článek s `album: 'vikendovka-2025'` bere fotky toho alba, ne `tabor-2025`.
  - `site.spec.ts`:
    - přepiš testy galerie na nové adresy;
    - přidej `'publishing another photo keeps every address'`: v labu jsou adresy fotek alba `tabor-2026` stejné, ať je koncept vidět, nebo ne; porovná se `href` podle `id`.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/lib` a rychlý Playwright `site.spec.ts -g "gallery|galerie|photo|fotk"`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj** schéma, migraci obsahu, loadery, routy a stránky.
  - Vzhled stránek alba a fotky zůstává jako dnes: `YearGallery` a `PhotoFrame`.
  - Každé místo, které skládá jméno přechodu, volá `photoTransitionName`.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test`; rychlý Playwright `site.spec.ts`, `board.spec.ts`, `lab.spec.ts`.
  - Expected: PASS, včetně `'redirect targets exist'` a procházení odkazů.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: albums by event, photos by name"`

### Úkol 2: Kontrola soukromí hlídá všechna metadata (S8)

**Files:**
- Modify: `frontend/integrations/site-check.ts`, `frontend/tools/site-check.ts`
- Test: `frontend/tools/site-check.test.ts`

**Interfaces:**
- Produces: `checkBuiltImages` hlásí obrázek, který nese `exif`, `xmp`, `iptc` nebo `tifftagPhotoshop` (pole z `sharp().metadata()`). Hláška jmenuje soubor i druh metadat. ICC profil je povolený.

**Postup:**

- [ ] **Krok 1: Napiš padající test**
  - `'an image that keeps XMP or IPTC stops the build, an ICC profile does not'`.
  - Vstupy vyrobí test sám přes sharp: JPEG s `withXmp(...)` (nebo `withMetadata`, podle toho, co nainstalovaná verze sharp umí, zjisti z `node_modules/sharp`), a JPEG jen s ICC.
- [ ] **Krok 2: Spusť test**
  - Run: `cd frontend && npx vitest run tools/site-check.test.ts`
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
- [ ] **Krok 4: Spusť test a celé sestavení**
  - Run: test z kroku 2, pak `make check`.
  - Expected: PASS; produkční build projde, protože dnešní obrázky metadata nenesou.
- [ ] **Krok 5: Commit**
  - `git commit -m "fix: the privacy check refuses XMP and IPTC, not only EXIF"`

### Úkol 3: Rozložení alba (`lib/album.ts`)

**Files:**
- Create: `frontend/src/lib/album.ts`
- Test: `frontend/src/lib/album.test.ts`

**Interfaces:**
- Consumes: `photoId` z Úkolu 1, `hash32` z `components/materials/types.ts`.
- Produces:

```ts
export type Orientation = 'portrait' | 'landscape' | 'square';
export interface AlbumInput { id: string; soubor: string; alt: string; popisek?: string; draft?: boolean;
  ramecek?: 'instax' | 'classic'; filtr?: Filtr; orientation: Orientation }
export type Filtr = 'zadny' | 'teply' | 'vybledly' | 'cb';
export interface AlbumSlot { photo: AlbumInput; frame: 'instax' | 'classic'; filtr: Filtr;
  tape: boolean; tilt: 'none' | 'xs' | 'sm'; tiltSign: 1 | -1; area: string /* grid-area name of the template */ }
export interface AlbumPage { template: AlbumTemplate; slots: AlbumSlot[] }
export type AlbumTemplate = 'jedna' | 'dve-pod-sebou' | 'dve-vedle' | 'tri' | 'ctyri';
export const MAX_TAPE_PER_PAGE = 2;
export function albumPages(album: string, photos: AlbumInput[]): AlbumPage[];
```

- Orientaci zjistí Úkol 5 z `photoFor(soubor)` (`width` / `height`; poměr ±10 % kolem 1 je `square`). `albumPages` dostává orientaci hotovou, aby zůstala čistá.

**Pravidla, která testy přibijí:**

- **Pořadí a úplnost.** Každá fotka je právě jednou, v pořadí vstupu.
- **Šablony stránek:**
  - `jedna` je jedna fotka na šířku, jako velká klasická;
  - `dve-pod-sebou` jsou dvě fotky na šířku;
  - `dve-vedle` jsou dvě na výšku nebo čtvercové;
  - `tri` je jedna na šířku a dvě instaxy;
  - `ctyri` jsou čtyři instaxy.

  Šablona se vybírá ze seedu `hash32(album + index stránky)` mezi těmi, které sedí na orientace dalších fotek. Na stránce jsou 1–4 fotky.
- **Rámeček.** Čtvercová fotka je `instax`. Fotka na šířku nebo na výšku je `classic`, jinak by ji instax ořízl na čtverec. Výjimka: šablona `ctyri` dá instax i fotce na výšku, ořízne ji na střed. Ruční `ramecek` vyhrává.
- **Filtr** jen u `classic`, ze seedu fotky. Rozdělení je zhruba 50 % `zadny`, 20 % `teply`, 20 % `vybledly` a 10 % `cb`. Ruční `filtr` vyhrává. U instaxu je filtr vždy `zadny`.
- **Páska** nejvýš na `MAX_TAPE_PER_PAGE` fotkách stránky, vybraných ze seedu. Ostatní jsou nalepené.
- **Náklon.** Sousedé na stránce se naklánějí opačně. `none` jen u šablony `jedna`.

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `'every photo lands once, in order'` pro 1, 7 a 50 fotek s mixem orientací;
  - `'a page holds one to four photos and a template that fits their orientation'`;
  - `'a landscape or portrait photo is never squared, unless four instax share a page'`;
  - `'a hand-picked frame and filter win'`;
  - `'filters only on classic prints, roughly in the given shares'`: na 400 fotkách ±8 procentních bodů;
  - `'at most two strips of tape on a page'`;
  - `'the same album lays out the same way every build'`: deterministické, nezávislé na tom, co se stalo s jiným albem.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/lib/album.test.ts`
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
- [ ] **Krok 4: Spusť testy**
  - Run: jako v kroku 2.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: lay an album out at build time"`

### Úkol 4: Klasická fotka a filtry

**Files:**
- Modify:
  - `frontend/src/components/materials/Instax.astro` (`format?: 'square' | 'classic'`, `filtr?: Filtr`)
  - `frontend/src/components/materials/materials.css`
  - `DESIGN.md` (§ Materials, řádek Lesklý tisk: varianta classic a filtry)
- Test: `frontend/src/components/materials/materials.test.ts`, `frontend/tests/shots/` (nová sekce v `lab/paper` nebo `lab/sections`, kterou projde `lab.spec.ts`)

**Interfaces:**
- Consumes: `Filtr` z Úkolu 3.
- Produces:
  - `<Instax format="classic" filtr="teply" …>`.
  - Classic má poměr 3 : 2 na šířku nebo 2 : 3 na výšku, podle obrázku. Okraj je ze všech stran 4 % kratší strany, bez brady. Popisek je pod okrajem.
  - Lak, odlesk, stín, rohy `rounded.print` a pravidla upevnění jsou stejná jako u instaxu.

**Filtry** jsou statický CSS `filter` na `<img>` ve třídě `.m__photo--<filtr>`:
- `teply`: `sepia(.25) saturate(1.15) hue-rotate(-8deg)`;
- `vybledly`: `contrast(.88) saturate(.7) brightness(1.06)`;
- `cb`: `grayscale(1) contrast(1.08)`.

Na rámeček ani lak filtr nesahá.

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `'a classic print keeps its picture's shape and an even border'`: render s `format="classic"` dá třídu `m-instax--classic` a `aspect-ratio` z obrázku.
  - `'a filter lies on the picture only'`: třída filtru je na `.m__photo`, ne na `.m`.
  - `'no filter on a square print'`: `filtr` u `square` se ignoruje, nebo vyhodí chybu. Rozhodni a napiš do reportu.
  - Playwright v labu: `'the filter never moves'`. Computed `transition-property` u fotky neobsahuje `filter`.
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj** variantu, filtry a řádek v `DESIGN.md`.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test`; rychlý Playwright `lab.spec.ts`, `motion.spec.ts`, `texture.spec.ts`.
  - Expected: PASS. `tools/light-audit.test.ts` a `motion-audit` zelené.
  - Prohlédni snímky dne a noci.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: a classic print with the filters of a real album"`

### Úkol 5: Album jako kniha (`/galerie/<album>/`)

**Files:**
- Create: `frontend/src/components/album/Album.astro`, `AlbumPage.astro`, `frontend/src/components/album/album.css`, `frontend/src/lab/album.astro` (+ `src/lab/index.ts`)
- Modify:
  - `frontend/src/pages/galerie/[album]/index.astro` (místo `YearGallery`)
  - `frontend/tests/shots/hardware.spec.ts` (`SCREENS` + lab album)
  - `frontend/tests/shots/site.spec.ts` (materiály ≤ 3 na obrazovku i na lab albu)
- Test: `frontend/tests/shots/album.spec.ts`, `frontend/src/components/album/album.test.ts`

**Interfaces:**
- Consumes: `albumPages`, `AlbumPage`, `AlbumSlot` (Úkol 3); `Instax` `format`/`filtr` (Úkol 4); `photoFor`, `photoTransitionName`, `routes.photo` (Úkol 1).
- Produces:
  - `Album.astro` s props `{ album: string; photos: AlbumInput[] }`.
  - Vykreslí `<section class="album">`. Stránky jsou `Paper` `cream` na liftu 1 a leží rovnou na velkém listu, bez kartonových desek.
    - Odkazovaná fotka smí ležet nejvýš na liftu 2. Desky na liftu 3 by ji nutily ležet výš a nesměla by se na hover zvednout.
    - Pravidla designu se tak nemění.
  - Od 62 rem leží vedle sebe dvě stránky jako dvoustrana, se stínem hřbetu uprostřed (statický gradient z tokenů světla `--light-*`). Pod 62 rem je jedna stránka na šířku.
  - Každá stránka je vlastní `Paper`, aby nic nebylo vyšší než 1500 px.
  - Fotka je `Instax` s `href={routes.photo(...)}` a `transitionName`. Leží na liftu 2 s `onLift={1}` a na hover jde na lift 3 jako každá odkazovaná fotka (DESIGN § Components → Fotka).
  - Pro šablonu `jedna` je fotka na celou stránku s okrajem.
- Lab `album`:
  - album se 48 fotkami (4 ukázkové soubory opakované s ručním `id`, různé orientace přes `objectPosition`, nebo přes ukázky s jiným poměrem, pokud existují);
  - album se 3 fotkami;
  - album s 1 fotkou.

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `album.spec.ts` proti `/lab/album/`:
    - `'two pages side by side from 62 rem, one page on a phone'`;
    - `'every photo leads to its own page and back'`: klik, URL `/galerie/<album>/<id>/`, odkaz zpět na album;
    - `'nothing tall sits in a filter, mask or clip-path'`: jako `board.spec.ts`;
    - `'a classic print keeps the shape of its picture'`: poměr `<img>` ±2 % od poměru slotu;
    - `'focus is visible on a photo'`: Tab dojde na první fotku a obrys je vidět.
  - `hardware.spec.ts`: lab album v `SCREENS` (≤ 6 kusů, ≤ 2 druhy).
  - `site.spec.ts`: test `'three materials on a screen at most'` poběží i nad `/lab/album/`.
  - `album.test.ts`: render `Album` s 5 fotkami dá 2 stránky a 5 obrázků, s draftem jeho `DraftNote`.
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj** komponenty, stránku alba a lab.
  - Prohlédni snímky na 390, 1024 a 1440, den i noc.
  - Iteruj, dokud to nevypadá jako skutečné fotoalbum, ne jako mřížka karet.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test`; rychlý Playwright `album.spec.ts`, `hardware.spec.ts`, `site.spec.ts`, `lab.spec.ts -g album`, `motion.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: an album you leaf through like a real one"`

### Úkol 6: Police, štítky režimů a náhled na hlavní stránce

**Files:**
- Create: `frontend/src/components/album/Shelf.astro`, `frontend/src/components/album/ModeTabs.astro`
- Modify:
  - `frontend/src/pages/galerie/index.astro` (police)
  - `frontend/src/pages/galerie/[album]/index.astro` (štítky nad albem)
  - `frontend/src/components/sections/GalleryPreview.astro` (z alb)
  - `frontend/src/i18n/cs.json`
- Delete: `frontend/src/components/sections/YearGallery.astro` a jeho testy, pokud ho už nic nepoužívá. `Clothesline.astro` zůstává, protože ho používá `lab/motion`.
- Test: `frontend/tests/shots/album.spec.ts`, `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `loadGallery`, `albumsWithContent`, `routes.album` (Úkol 1); kresby `components/drawings/`.
- Produces:
  - `Shelf.astro`, props `{ albums: (GalleryData & { id: string })[] }`.
    - Police jsou `Cardboard` `edge="straight"` lift 3, jedna police na řadu alb.
    - Alba stojí jako desky (`Paper`, lift 4, `static`, `onLift={3}`). Na desce je název a počet fotek, nebo „Album na Rajčeti“.
    - Deska se nehýbe. Odkazem je její název (`tap-link`), stejně jako na nástěnce (ADR 0021).
    - Album s fotkami vede na `routes.album`.
    - Album jen s `externi` vede ven a říká to (`rel="noopener"`, text odkazu „… na Rajčeti“).
    - Nejnovější vlevo nahoře.
    - Na telefonu jedna police na dvě alba.
  - `ModeTabs.astro`, props `{ album: string; externi?: string; active: 'album' }`. Papírové štítky jako filtr nástěnky: radio-like vzhled, ale **odkazy**. Album je aktivní (`aria-current="page"`), Stáhnout vede na `externi`.
- `GalleryPreview` bere nejnovější album s instaxovou fotkou místo roku.

**Postup:**

- [ ] **Krok 1: Napiš padající testy**
  - `'the shelf holds every album, newest first, and an album without photos leads to its Rajče page'`;
  - `'an album with nothing at all is not on the shelf'`: lab fixture;
  - `'the tabs over an album: Album is current, Stáhnout leaves for Rajče'`;
  - `'the landing preview leads into the album'`: `#galerie` odkazy míří na `/galerie/tabor-2026/…`.
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - Prohlédni snímky police (390 a 1440, den a noc).
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test`; rychlý Playwright `album.spec.ts`, `site.spec.ts`, `hardware.spec.ts`, `lab.spec.ts`.
  - Expected: PASS, i `'the landing page keeps its budget'`.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: a shelf of albums and the tabs over an album"`

### Úkol 7: Dokumentace a odškrtnutí

**Files:**
- Create: `docs/adr/0022-albums-on-a-shelf.md` (rozhodnutí 1–8 z hlavičky)
- Modify:
  - `PRODUCT.md` (§ Fotogalerie: co je hotovo v 5A, co přijde v 5B a 5C; § Pořadí prací bod 5)
  - `DESIGN.md` (§ Components: **Police** a **Album**)
  - `docs/obsah-chybi.md` (návod: fotka do `media/<album>/`, řádek do `gallery.json` s `alt`, volitelně `ramecek` a `filtr`)
  - `docs/review/2026-11-09-code-review.md` (A3, S8 odškrtnout s commity)
  - `CLAUDE.md` (tabulka Kde co je: `components/album/`, `lib/album.ts`)

**Postup:**

- [ ] **Krok 1: Uprav soubory**
  - Česky, s diakritikou.
  - Hashe vezmi z `git log --oneline`.
- [ ] **Krok 2: Spusť kontrolu**
  - Run: `make check`
  - Expected: PASS.
- [ ] **Krok 3: Commit**
  - `git commit -m "docs: the shelf and the album, ADR 0022"`
