# Fotogalerie, část B: fotka na obálce a rychlý prohlížeč (5B)

**Stav:** hotovo (main 860843f)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Obálky alb na polici nesou první fotku alba jako instax a album bez fotek kresbu (rozhodnutí 8 plánu 5A). Album dostane druhý režim, **Rychlý prohlížeč** na `/galerie/<album>/prohlizec/`: všechny fotky alba pod sebou, velké, bez listování a bez klikání.

**Architecture:**
- **Obálka:** `Shelf.astro` kreslí na obálku tisk. Co na obálce je (fotka, nebo kresba), rozhoduje `lib/shelf.ts`, stejně jako dnes barvu a místo.
- **Režimy:** vyhrazená jména režimů žijí na jednom místě (`lib/photo-id.ts`, `ALBUM_MODES`). Adresa režimu je `routes.mode(album, mode)`. Mapa webu je vynechá výslovně, ne náhodou přes vzor stránky fotky (code review Z37).
- **Prohlížeč:** statická stránka bez JS (ADR 0009: galerie JS nemá). Fotky leží pod sebou jako klasické tisky ve svém poměru. Načítá se jen první, ostatní líně.
- **Mimo tento plán:** Kino (5C).

**Tech Stack:** Astro 7 (statika), TypeScript, Vitest + Astro Container API, Playwright (`tests/shots`).

**Spec:**
- `PRODUCT.md` § Fotogalerie („Přijde v 5B“) a § Pořadí prací, bod 5.
- Poznámka majitele z 2026-11-09 (paměť `maledivy-owner-notes-night`): u stovek fotek je dnešní proklikávání moc pomalé, chce přepnout na odlehčený prohlížeč.
- ADR 0022 (police a album), body 8 a 9.
- `docs/review/2026-11-09-code-review.md` § 10: Z37.
- `DESIGN.md`: § Materials, § Hardware, § Components → Fotka, Police.
- `CLAUDE.md` § Pravidla.

## Rozhodnutí, která plán dělá za majitele

Jdou do ADR 0023 a dají se změnit.

1. **Obálka.**
   - Na obálce je první zveřejněná fotka alba jako čtvercový instax bez popisku. Výřez do čtverce je u náhledu dovolený, jako na nástěnce.
   - Album bez fotek (jen s Rajčetem) má na obálce instax s kresbou: pláž, stan, nebo oheň, ze seedu klíče alba.
   - Tisk je přilepený, bez pásky a špendlíku. Na obrazovce stojí až osm obálek a páska na každé by přetekla strop 6 kusů hardwaru.
   - Tisk leží na liftu 5 (`static`, `onLift={4}`) a není odkaz. Odkazem zůstává nadpis.
   - Pravidlo tří materiálů platí dál: papír, karton a tisk.
2. **Rychlý prohlížeč je svislý pás fotek.**
   - Fotky leží pod sebou v pořadí alba, každá přes šířku sloupce, s popiskem pod sebou. Listuje se scrollem, na telefonu palcem.
   - Žádné šipky ani JS. Proti proklikávání je nejrychlejší nic neotevírat.
3. **Fotka v prohlížeči.**
   - Každá fotka je klasický tisk ve svém poměru, bez filtru, bez náklonu a bez pásky, na liftu 1. Nic se neořízne a nic se nezabarví: prohlížeč ukazuje fotku, jak je.
   - Fotka na výšku je nejvýš tak vysoká jako okno, aby šla vidět celá.
   - Fotka není odkaz. Její stránka `/galerie/<album>/<id>/` zůstává pro sdílení.
   - Každá fotka má kotvu `#<id>`, takže `…/prohlizec/#<id>` otevře prohlížeč na ní.
4. **Štítky režimů:**
   - pořadí je Album, Rychlý prohlížeč, (Kino v 5C), Stáhnout;
   - prohlížeč má štítek jen album se stránkou;
   - na stránce prohlížeče je aktivní on (`aria-current="page"`).
5. **Vyhledávače:** stránka prohlížeče má `noindex` a v mapě webu není. Jsou to fotky dětí a album už je v mapě jednou.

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
  - koncepty (`draft: true`) jen v labu, a tam označené (`DraftNote`);
  - v sestavení nikdy originál, EXIF, GPS, XMP ani IPTC;
  - obsah se nevymýšlí.
- **Rozpočty:** CSS hlavní stránky ≤ 28 000 B gzip, hlavový skript se nemění, galerie nemá klientský JS (ADR 0009).
- **Jazyk:** próza v `.md` česky; identifikátory, komentáře a commity anglicky. Konvenční commity s `Co-Authored-By` skutečného modelu.
- **Implementéři:**
  - nic se nestahuje ani neinstaluje;
  - port 4321 je tabu;
  - nikdy `git stash` ani `git clean`;
  - rychlý Playwright jen na portu 4398 (`playwright.fast.config.ts`).

## Review Focus

1. **Prohlížeč s 48 fotkami.** Při otevření se stáhne jen první fotka (`loading="eager"` má nejvýš jedna) a `sizes` odpovídá šířce sloupce, takže telefon nestahuje obrázek pro počítač. Test: Úkol 2 na labovém albu se 48 fotkami.
2. **Fotka na výšku na 1440 × 900.**
   - Vejde se celá do okna a není vyšší než 1500 px.
   - Fotka na šířku zase nepřeteče sloupec.
   - Žádná se neořízne: poměr `<img>` je ±2 % od poměru souboru.
   - Test: Úkol 2.
3. **Kotva `#<id>`.** Otevření `…/prohlizec/#<id>` ukáže tu fotku celou pod lištou: horní hrana tisku je pod spodní hranou navigace. Test: Úkol 2.
4. **Obálka v produkci.**
   - Nikdy neukáže koncept. První zveřejněná fotka se počítá až po vyřazení konceptů.
   - Album jen s Rajčetem má kresbu, nikdy fotku.
   - Test: Úkol 1 nad produkčním sestavením (`dist-prod`): dnes jsou všechna tři alba jen s Rajčetem, takže tři kresby.
5. **Police s osmi alby na tabletu a na 1440.** Tisky na obálkách nepřidají žádný kus hardwaru a materiály zůstanou tři. Test: Úkol 1, `hardware.spec.ts` a test tří materiálů na `/lab/police/`.

---

### Úkol 1: Fotka nebo kresba na obálce

**Files:**
- Modify:
  - `frontend/src/lib/shelf.ts` (co je na obálce)
  - `frontend/src/components/album/Shelf.astro`
  - `frontend/src/components/album/shelf.css`
  - `frontend/src/components/materials/Instax.astro` (volitelné `widths` a `sizes`)
  - `frontend/src/lab/shelf-samples.ts`, pokud lab nemá album s konceptem jako první fotkou
- Test:
  - `frontend/src/lib/shelf.test.ts`
  - `frontend/tests/shots/album.spec.ts`
  - `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes:
  - `shelfLayout(albums)` a `ShelfAlbum<T>` z `lib/shelf.ts`;
  - `albumHasPage` z `lib/content.ts`;
  - `photoFor(soubor)` a `photoId` z `lib/photos.ts`;
  - kresby `components/drawings/` (`Beach`, `Tent`, `Campfire`) v okně instaxu, jak je kreslí `components/board/BoardPrints.astro`.
- Produces:
  - `ShelfAlbum<T>` dostane `cover: { kind: 'photo'; foto: T['fotky'][number] } | { kind: 'drawing'; drawing: 'beach' | 'tent' | 'campfire' }`;
  - `Instax` dostane volitelné props `widths?: number[]` a `sizes?: string`. Bez nich se nic nemění.

- [ ] **Krok 1: Napiš padající testy**
  - Vitest v `shelf.test.ts`:
    - `'a cover shows the first photo of its album'`;
    - `'an album with only Rajče gets a drawing, the same one on every build'`: kresba ze seedu klíče alba, dvě volání dají totéž;
    - `'two neighbours on a shelf do not get the same drawing'`, pokud jde o tři a více alb bez fotek.
  - Playwright v `album.spec.ts`:
    - `'every cover carries a print that lies still and leads nowhere'`: každá `.shelf__album` má právě jeden `.m-instax`, lift 5, `static`, bez `<a>` v tisku;
    - `'a print on a cover adds no hardware'`: na `/lab/police/` a `/galerie/` není v obálce žádný `.m__fastener`.
  - Playwright v `site.spec.ts`:
    - `'the production shelf never shows a draft'`: v `dist-prod/galerie/index.html` žádná obálka neukazuje soubor, který je v `gallery.json` `draft: true`;
    - dnes jsou všechny tři obálky kresby.
  - Lab: pokud v `shelf-samples.ts` není album, jehož první fotka je koncept, přidej ho. Na labové polici pak nad policí stojí jednou `DraftNote`.
- [ ] **Krok 2: Spusť testy**
  - Run: `cd frontend && npx vitest run src/lib/shelf.test.ts` a rychlý Playwright `album.spec.ts -g "cover"`.
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - Rozložení obálky shora:
    1. nadpis;
    2. tisk uprostřed, asi 60 % šířky obálky, náklon `xs` ze seedu;
    3. počet fotek, nebo „Album na Rajčeti“ u paty.
  - `sizes` tisku odpovídá jeho skutečné šířce (asi 10 rem), `widths` `[160, 320, 480]`.
  - Obálka nesmí přerůst: nadpis „Víkendovka 2025“ se na 390 vejde a tisk ho nepřekryje.
  - Prohlédni snímky police: 390 a 1440, den a noc, `/galerie/` i `/lab/police/`.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `album.spec.ts`, `site.spec.ts`, `hardware.spec.ts`, `lab.spec.ts`.
  - Expected: PASS, i `'three materials on a screen at most'` a `'the landing page keeps its budget'`.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: a print on every album cover, a drawing where there are no photos"`

### Úkol 2: Rychlý prohlížeč (`/galerie/<album>/prohlizec/`) a jména režimů (Z37)

**Files:**
- Create:
  - `frontend/src/pages/galerie/[album]/prohlizec.astro`
  - `frontend/src/components/album/QuickViewer.astro`
  - `frontend/src/components/album/quick-viewer.css`
  - `frontend/src/lab/prohlizec.astro` (prohlížeč nad 48 fotkami z `lab/album-samples.ts`, zapsaný v `lab/index.ts`)
- Modify:
  - `frontend/src/lib/photo-id.ts` (`ALBUM_MODES`)
  - `frontend/src/lib/schemas.ts` (bere `ALBUM_MODES` odtud)
  - `frontend/src/lib/routes.ts` (`mode`)
  - `frontend/tools/sitemap.ts`
  - `frontend/src/components/album/ModeTabs.astro`
  - `frontend/src/pages/galerie/[album]/index.astro`
  - `frontend/src/i18n/cs.json`
  - `CLAUDE.md` (řádek o vyhrazených jménech míří na `photo-id.ts`)
- Test:
  - `frontend/tools/sitemap.test.ts` (nebo kde dnes testy mapy webu jsou)
  - `frontend/src/lib/content.test.ts` nebo `photos.test.ts`
  - `frontend/tests/shots/album.spec.ts`
  - `frontend/tests/shots/site.spec.ts`
  - `frontend/tests/shots/hardware.spec.ts` (`SCREENS` + nová labová stránka `/lab/prohlizec/`)

**Interfaces:**
- Consumes:
  - `loadGallery`, `albumHasPage`;
  - `photoFor`, `photoId`;
  - `Instax` s `format="classic"`, `widths` a `sizes` (Úkol 1);
  - `DraftNote`;
  - `ModeTabs`.
- Produces:
  - `export const ALBUM_MODES = ['prohlizec', 'kino', 'stahnout'] as const; export type AlbumMode = (typeof ALBUM_MODES)[number];` v `lib/photo-id.ts`;
  - `routes.mode(album: string, mode: Exclude<AlbumMode, 'stahnout'>)` → `/galerie/${album}/${mode}/`;
  - `ModeTabs` props `{ album: string; externi?: string; active: 'album' | 'prohlizec' }`;
  - `QuickViewer.astro` props `{ album: string; photos: { foto: PhotoData & { id: string }; image: ImageMetadata }[] }`.

- [ ] **Krok 1: Napiš padající testy**
  - Vitest:
    - `'the mode names live in one place'`: `schemas.ts` odmítne `id: 'prohlizec'` a hláška se odvolává na `ALBUM_MODES`;
    - `'a mode page is never listed'`: `indexable('/galerie/tabor-2026/prohlizec/') === false`, `indexable('/galerie/tabor-2026/') === true`;
    - `'the sitemap tells a photo page from a mode page'`: obě vyřazené, každá ze svého důvodu (pojmenovaná funkce nebo vzor).
  - Playwright v `album.spec.ts`:
    - `'the quick viewer shows every photo of the album, in its order, once'`;
    - `'only the first photo of the quick viewer loads at once'`: nejvýš jeden `img[loading="eager"]` a `sizes` u každého;
    - `'a photo in the quick viewer keeps its shape and fits the window'`: 1440 × 900, každé `<img>` ±2 % od poměru souboru, fotka na výšku ≤ výška okna a žádný tisk > 1500 px;
    - `'a link to a photo in the quick viewer opens on it'`: `…/prohlizec/#<id>` → horní hrana tisku je pod spodní hranou navigace a v okně;
    - `'the tabs over the quick viewer: Rychlý prohlížeč is current'` a `'the tabs over an album lead to its quick viewer'`.
  - Playwright v `site.spec.ts`:
    - `'a quick viewer exists for an album with a page and carries noindex'`;
    - v produkčním sestavení dnes žádný prohlížeč není, protože žádné album nemá stránku;
    - mapa webu ho nikdy nemá.
  - `hardware.spec.ts` a test tří materiálů: přidej `/lab/prohlizec/` (48 fotek) do `SCREENS` a do seznamu stránek testu materiálů.
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - `prohlizec.astro`:
    - `getStaticPaths` jen pro alba, která projdou `albumHasPage`;
    - `noindex`;
    - nadpis alba (`h1`), pod ním `ModeTabs active="prohlizec"`, pod nimi `QuickViewer`;
    - dole odkaz „Všechna alba“ jako na stránce alba.
  - `QuickViewer`:
    - `ol` fotek v pořadí alba, `li` s `id={photoId}`;
    - tisk `Instax format="classic"` bez filtru, `tilt="none"` (nebo ekvivalent), lift 1, `static`, bez pásky;
    - popisek tisku je `popisek` fotky;
    - jedna `DraftNote` nad pásem, když je některá fotka koncept;
    - `widths` `[480, 800, 1200, 1600]`, `sizes` podle šířky sloupce (nejvýš asi 48 rem);
    - první fotka `eager`, ostatní `lazy`.
  - **CSS:**
    - Šířka tisku je `min(100 %, 48rem)` a u fotky na výšku navíc taková, aby výška tisku nepřesáhla `calc(100svh - výška lišty - mezera)`. Poměr znáš z rozměrů obrázku, předej ho jako custom property.
    - Na kotvě `scroll-margin-top` podle výšky lišty.
    - Mezery mezi tisky `--space-xl`, na telefonu `--space-l`.
  - Prohlédni snímky prohlížeče: 390 a 1440, den a noc, labové album se 48 fotkami.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `album.spec.ts`, `site.spec.ts`, `hardware.spec.ts`, `lab.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: a quick viewer, every photo of an album one under another"`

### Úkol 3: Dokumentace a odškrtnutí

**Files:**
- Create: `docs/adr/0023-cover-print-and-quick-viewer.md` (rozhodnutí 1–5 z hlavičky a rozhodnutí z provádění, řádky `Ruling:` v deníku plánu)
- Modify:
  - `PRODUCT.md`: § Fotogalerie, co je hotovo v 5B a co zbývá na 5C; § Pořadí prací bod 5.
  - `DESIGN.md`: § Components → Police (tisk na obálce) a nový odstavec **Rychlý prohlížeč**.
  - `docs/review/2026-11-09-code-review.md`: Z37 odškrtnout s commitem.
  - `CLAUDE.md`: tabulka Kde co je, `QuickViewer`, a řádek o vyhrazených jménech.

**Postup:**

- [ ] **Krok 1: Uprav soubory**
  - Česky, s diakritikou.
  - Hashe vezmi z `git log --oneline`.
  - Každé tvrzení ověř v kódu.
- [ ] **Krok 2: Spusť kontrolu**
  - Run: `make check`
  - Expected: PASS.
- [ ] **Krok 3: Commit**
  - `git commit -m "docs: the cover print and the quick viewer, ADR 0023"`
