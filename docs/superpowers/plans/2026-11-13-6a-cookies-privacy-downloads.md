# Krok 6, část A: lišta o cookies, ochrana osobních údajů a ke stažení (6A)

**Stav:** hotovo (main 1d0d130)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kroku 6 se tu dělají tyto části:
- web při první návštěvě jednou řekne, že cookies nesbírá (kartonová lišta s lampičkou, ADR 0011);
- každá stránka po Zpět srovná vzhled (code review Z2);
- vznikne návrh stránky Ochrana osobních údajů;
- Ke stažení dostane logo, barvy a obrázky pro sociální sítě;
- české texty z komponent se přestěhují do `cs.json` (A7).

**Architecture:**
- **Lišta o cookies:** je to další oznámení se seznamem zavřených v hlavě (`data-notice-closed~="cookies"`, ADR 0020). Pamatuje se bez probliknutí a bez jediného bajtu hlavy navíc.
- **Návrat po Zpět:** potřebuje posluchač `pageshow` v hlavovém skriptu. Hlava má 2 047 z 2 048 B, takže nový ADR posune limit (Z1).
- **Ochrana osobních údajů:** je obsah s `draft: true`. V produkci se neukáže, dokud ji majitel nepotvrdí.
- **Obrázky pro sociální sítě:** vzniknou při sestavení z loga (`sharp`), nic se nestahuje.
- **Mimo tento plán (6B):** titulky, popisy a texty stránek podle průzkumu hledaných slov (`research/hledana-slova.md`) a strukturovaná data.

**Tech Stack:** Astro 7 (statika), TypeScript, Vitest + Astro Container API, Playwright (`tests/shots`), esbuild (`make head`), sharp.

**Spec:**
- `PRODUCT.md` § Struktura webu (Ke stažení, Ochrana osobních údajů, Patička), § Provoz (Měření, Cookies) a § Pořadí prací bod 6.
- ADR 0011 (měření bez cookies, kartonový banner s lampičkou), ADR 0020 (nastavení v hlavě, limit 2 048 B), ADR 0005 (jediný inline skript).
- `docs/review/2026-11-09-code-review.md`: A7, Z1, Z2, Z21.
- `research/pravo-prihlasky-a-tabory.md` (osobní údaje, fotky dětí).
- `DESIGN.md` § Materials, § Osvětlení, § Motion.

## Rozhodnutí, která plán dělá za majitele

Rozhodnutí 2 jde do ADR 0025 (hlava, Úkol 2), ostatní do ADR 0026 (Úkol 5). Všechna se dají změnit.

1. **Lišta o cookies.**
   - Jak vypadá: kartonový pruh dole přes šířku okna, na který svítí lampička (papírová, světlo je místní zdroj jako v ADR 0011). Na něm leží papírový lístek s větou a tlačítkem Rozumím.
   - Text: „Tento web nesbírá cookies. V prohlížeči si pamatuje jen vaše volby: den a noc, pauzu animací a zavřená oznámení.“ Za ním odkaz na Ochranu osobních údajů, až bude zveřejněná.
   - Po kliknutí lampička zhasne a obojí odjede dolů (`opacity`, `translate`). Lišta se znovu neukáže.
   - Bez JS se lišta neukáže vůbec. Neměla by jak zmizet a web stejně nic nesbírá; patička to říká taky.
   - Platí na každé stránce kromě labu se scénou souhlasu. Na hlavní stránce čeká, až se ukáže lišta přehrávače (P30), aby nepřekryla úvod.
2. **Hlava smí mít 2 304 B** (ADR 0025 místo limitu z ADR 0020). Bajty navíc jsou jen pro `pageshow`: po Zpět z bfcache se znovu nastaví vzhled a animace podle uložené volby na každé stránce, ne jen na hlavní. Lišta o cookies žádné bajty nepotřebuje.
3. **Ochrana osobních údajů** (`/ochrana-osobnich-udaju/`) je návrh v `src/content/privacy.md` s `draft: true`. Píše jen fakta o webu a odkazuje na zdroje v `research/pravo-prihlasky-a-tabory.md`. Obsahuje:
   - kdo je správce (`site.json` → `poradatel`, `kontakt`);
   - že web nesbírá cookies ani neměří návštěvníky v prohlížeči;
   - co si pamatuje v úložišti prohlížeče: klíče z `head.source.ts` a proč;
   - že počasí jde přes náš server a třetí strana návštěvníka nevidí (ADR 0007);
   - fotky dětí: jen výběr majitele, bez metadat, se souhlasem rodičů;
   - přihláška ve verzi 0.1: papírová, údaje zpracovává pořadatel mimo web;
   - práva návštěvníka a kontakt.

   Hosting zatím není rozhodnutý, takže tam bude zástupný text `[hosting]` a položka v `docs/obsah-chybi.md`. Patička a lišta na stránku odkazují, jen když je zveřejněná.
4. **Ke stažení, oddíl Pro média.** Pod dokumenty:
   - logo SVG a PNG 1024 px s průhledným pozadím;
   - barvy z `DESIGN.md`: vzorky s názvem a hex, jen hlavní paleta;
   - profilový obrázek 1080 × 1080 (logo na krémovém papíře);
   - úvodní obrázek 1640 × 624 pro Facebook (logo na kraftovém kartonu).

   Obrázky vznikají při sestavení z `public/brand/logo-flat.svg` a textur, které web už má.
5. **i18n (A7).** Všechna čeština z komponent a z `format.ts` jde do `cs.json`. Titulek stránky skládá jedna funkce (`pageTitle(nazev)` → „… — DT Maledivy“). Nepoužívaný blok `i18n` v `astro.config.ts` zmizí, web je jednojazyčný.

## Global Constraints

- **Materiály:** nejvýš tři na obrazovku, počítá se i logo v liště (`Cardboard`). Text leží jen na `Paper`.
- **Hardware na obrazovku:** nejvýš 2 druhy, 6 kusů a 4 špendlíky.
- **Lift:** 4–5 vždy `static`, kus na kusu má `onLift`.
- **CSS:**
  - barvy jen `var(--…)`;
  - nikdy `transition` ani `animation` na `filter`, `mask*`, `clip-path`, `box-shadow`;
  - hýbat se smí jen `translate`, `rotate`, `scale`, `opacity` (`tools/motion-audit.test.ts`);
  - nic vysokého (> 1500 px) pod `filter`, maskou ani `clip-path`.
- **Rozpočty:**
  - CSS hlavní stránky ≤ 28 000 B gzip (ADR 0019); lišta o cookies se do něj musí vejít;
  - hlavový skript ≤ 2 304 B po ADR 0025;
  - jediný inline skript, CSP bez `unsafe-inline`;
  - stránky bez pohybu nenačtou žádný skript.
- **Soukromí a obsah:**
  - nic se nevymýšlí, návrhy textu mají `draft: true` a v produkci se neukážou;
  - e-mail ani jiné údaje se nikam neposílají.
- **Jazyk:** próza v `.md` česky; identifikátory, komentáře a commity anglicky. Konvenční commity s `Co-Authored-By` skutečného modelu.
- **Implementéři:**
  - nic se nestahuje ani neinstaluje;
  - port 4321 je tabu;
  - nikdy `git stash` ani `git clean`;
  - rychlý Playwright jen na portu 4398 (`playwright.fast.config.ts`).

## Review Focus

1. **První návštěva se zavřeným oznámením.** Lišta o cookies a oznámení nahoře se zavírají nezávisle: zavření jednoho nezavře druhé a seznam v úložišti drží obě id. Test: Úkol 1.
2. **Úložiště nedostupné** (soukromé okno v Safari, zakázané úložiště). Rozumím lištu zavře do konce stránky a stránka nespadne. Test: Úkol 1, `localStorage` hází.
3. **Zpět z jiné stránky po přepnutí noci** (Z2). Stránka z bfcache ukáže noc bez probliknutí dne. Test: Úkol 2 na `/o-nas/` a `/galerie/`.
4. **Hlavní stránka na telefonu.** Lišta o cookies nepřekryje tlačítko Přihlášení ani lištu přehrávače a nepřidá čtvrtý materiál. Test: Úkol 1, `hardware.spec.ts` a test tří materiálů.
5. **Produkce bez potvrzené ochrany údajů.** `/ochrana-osobnich-udaju/` v produkci neexistuje a nic na ni neodkazuje (patička, lišta, mapa webu). Test: Úkol 3 nad `dist-prod`.

---

### Úkol 1: Lišta o cookies

**Files:**
- Create:
  - `frontend/src/components/CookieNote.astro`
  - `frontend/src/components/cookie-note.css`, pokud se styly nevejdou do komponenty
- Modify:
  - `frontend/src/layouts/Layout.astro` (lišta na každé stránce)
  - `frontend/src/i18n/cs.json`
  - `frontend/src/components/SiteSettings.astro` (komentář u `GROUPS`, Z21)
  - `frontend/src/scripts/head.source.ts` jen pro pojistku Z21, pokud se vejde do dnešního limitu; jinak až Úkol 2
- Test:
  - `frontend/src/components/sections.test.ts` (nebo kde jsou testy komponent lišty)
  - `frontend/tests/shots/site.spec.ts`
  - `frontend/tests/shots/hardware.spec.ts`

**Interfaces:**
- Consumes: mechanismus zavírání oznámení v hlavě (`[data-notice-close="<id>"]` přidá id do `data-notice-closed` a do úložiště `notice-closed`; `NoticeBar.astro` je vzor CSS).
- Produces: `CookieNote.astro` bez props; id oznámení `cookies`; odkaz na ochranu údajů, jen když `privacyPublished` (Úkol 3) vrátí `true`. Do té doby se odkaz nevykreslí.

- [ ] **Krok 1: Napiš padající testy**
  - `'the cookie note shows on a first visit and never again once closed'`: Rozumím, reload, lišta pryč, `localStorage['notice-closed']` obsahuje `cookies`;
  - `'closing the cookie note leaves the notice bar open, and the other way round'`;
  - `'without storage the cookie note still closes'`: `addInitScript` nahradí `localStorage.setItem` výjimkou;
  - `'without JavaScript there is no cookie note'`;
  - `'the cookie note covers neither the sign-up button nor the landing bar'` na 390 a 1440;
  - `'the cookie note leaves on translate and opacity only'`: `motion-audit` projde a lišta má po zavření `display: none`.
  - Rozpočet CSS hlavní stránky dál ≤ 28 000 B (stávající test).
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - Lišta je `Cardboard` (rovný řez, lift 3, `static`) dole v okně, `position: fixed`. Lístek `Paper` s textem leží na ní (`onLift={3}`). Lampička je papírová kresba a světlo je statický radiální spád v `opacity`, žádný `filter`.
  - Ukáže se jen s `html[data-lighting]`, tedy když proběhl hlavový skript, a jen bez `cookies` v `data-notice-closed`.
  - Na hlavní stránce až s `html[data-bar-shown]`.
  - Prohlédni snímky: 390 a 1440, den a noc, hlavní stránka, `/galerie/` a `/kontakty/`.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `site.spec.ts`, `hardware.spec.ts`, `lab.spec.ts`, `album.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: the site says once that it keeps no cookies"`

### Úkol 2: Vzhled po Zpět na každé stránce (Z1, Z2, ADR 0025)

**Files:**
- Create: `docs/adr/0025-the-head-may-grow-to-2304-bytes.md`
- Modify:
  - `frontend/src/scripts/head.source.ts`
  - `frontend/src/scripts/head.inline.js` (jen přes `make head`)
  - `ops/nginx/security-headers.conf` (hash přes `make head`)
  - `frontend/tools/csp.test.ts` a rozpočet v `frontend/tests/shots/site.spec.ts` (2 304)
  - modul hlavní stránky, pokud tam dnešní `pageshow` zbude zdvojený
- Test:
  - `frontend/tools/generate-head.test.ts`
  - `frontend/tests/shots/site.spec.ts` nebo `hero.spec.ts`, podle toho, kde je dnešní test návratu na hlavní stránku

**Interfaces:**
- Consumes: dnešní `pageshow` na hlavní stránce (najdi, kde je, a převezmi jeho chování).
- Produces: hlavový skript poslouchá `pageshow` s `persisted` a znovu nastaví atributy vzhledu a pohybu na `<html>` z úložiště na každé stránce. Hlavní stránka si ho nenastavuje sama podruhé.

- [ ] **Krok 1: Napiš padající testy**
  - `'a page restored from the back-forward cache shows the look chosen elsewhere'`:
    1. otevři `/o-nas/`;
    2. přejdi na `/kontakty/`, přepni noc v nastavení, dej Zpět;
    3. `/o-nas/` má `data-lighting="night"`.
  - Totéž s Animace vypnuto.
  - Pokud Chromium v testu bfcache nepoužije, ověř to přes `page.evaluate` s ručně vyslaným `pageshow` s `persisted: true` a napiš to do komentáře.
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - `make head` vygeneruje výstup.
  - Limit v testech je 2 304 B.
  - ADR 0025 zapíše:
    - proč (Z2, žádný jiný skript na stránkách bez pohybu);
    - kolik bajtů to stálo;
    - že lišta o cookies žádné nepotřebuje;
    - že další růst hlavy chce nový ADR.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `site.spec.ts`, `hero.spec.ts`, `lab.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: every page comes back from Back in the look chosen elsewhere"`

### Úkol 3: Ochrana osobních údajů (návrh)

**Files:**
- Create:
  - `frontend/src/content/privacy.md` (front matter `nazev`, `draft: true`, `aktualizovano`)
  - `frontend/src/pages/ochrana-osobnich-udaju.astro`
- Modify:
  - `frontend/src/lib/routes.ts` (`privacy`)
  - `frontend/src/lib/content.ts` (`privacyPublished`)
  - `frontend/src/lib/schemas.ts` (schéma `privacy`)
  - `frontend/src/components/SiteFooter.astro` (odkaz, jen když je zveřejněná)
  - `docs/obsah-chybi.md` (potvrzení textu, `[hosting]`)
- Test:
  - `frontend/src/lib/content.test.ts`
  - `frontend/tests/shots/site.spec.ts`

**Interfaces:**
- Consumes: `site.json` → `poradatel`, `kontakt`; klíče úložiště z `head.source.ts`; `DraftNote`; `published()` a `isLabEnabled` z `lib/content.ts`.
- Produces:
  - `routes.privacy` → `/ochrana-osobnich-udaju/`;
  - `privacyPublished(): boolean` (`true`, jen když návrh nemá `draft: true`, nebo v labu).

- [ ] **Krok 1: Napiš padající testy**
  - `'the privacy page lists every key the site keeps in the browser'`: klíče z `head.source.ts` (najdi je regulárním výrazem ve zdroji) jsou všechny v textu stránky;
  - `'the privacy page names the organiser from site.json'`;
  - `'in production there is no privacy page and nothing links to it'`: `dist-prod` nemá `ochrana-osobnich-udaju/`, patička ani lišta na ni neodkazují a mapa webu ji nemá;
  - `'in the lab the privacy page carries the draft note'`.
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - Text píše jen fakta podle rozhodnutí 3. Každé tvrzení o právu má odkaz na oddíl `research/pravo-prihlasky-a-tabory.md`, a to v komentáři v `.md`, ne na stránce.
  - Stránka je `Sheet` s nadpisem a textem na listu, jako `/pro-rodice/`.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `site.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - `git commit -m "feat: a draft privacy page that waits for the owner"`

### Úkol 4: Ke stažení pro média a i18n (A7)

**Files:**
- Create:
  - `frontend/tools/generate-brand.ts` (+ test), napojený na sestavení jako ostatní generátory
  - `frontend/src/components/sections/BrandKit.astro`
- Modify:
  - `frontend/src/pages/ke-stazeni/index.astro`
  - `frontend/src/i18n/cs.json`
  - komponenty a stránky s češtinou natvrdo (`SiteFooter`, `ParentsInfo`, `LandingLinks`, `Team`, `OtherEvents`, `format.ts:21`, titulky stránek)
  - `frontend/astro.config.ts` (bez bloku `i18n`)
  - `frontend/src/lib/format.ts` nebo nový `lib/title.ts` (`pageTitle`)
- Test:
  - `frontend/tools/generate-brand.test.ts`
  - `frontend/src/lib/*.test.ts`
  - `frontend/tests/shots/site.spec.ts`
  - nový `frontend/tools/i18n.test.ts`

**Interfaces:**
- Produces:
  - `pageTitle(nazev?: string): string` → `"<nazev> — DT Maledivy"`, bez názvu jen `"DT Maledivy"`;
  - soubory v `public/brand/`: `logo.svg`, `logo-1024.png`, `profil-1080.png`, `uvod-facebook-1640x624.png` (generované, v gitu jako ostatní generované assety).

- [ ] **Krok 1: Napiš padající testy**
  - `generate-brand.test.ts`: obrázky mají přesné rozměry, PNG loga má alfa kanál a žádný soubor nemá EXIF ani XMP (`metadataKinds` z `tools/site-check.ts`).
  - `'the downloads page offers the logo, the colours and the social images'`: odkazy vedou na existující soubory; každý vzorek barvy je token z `DESIGN.md`.
  - `i18n.test.ts`: v `.astro` souborech mimo `src/lab/` a v `src/lib/format.ts` není česká věta natvrdo. Měř to jako text s diakritikou mimo komentáře, s výjimkami ve jménu a s důvodem.
  - `'every page title ends with the site name once'` nad sestavenými stránkami.
- [ ] **Krok 2: Spusť testy**
  - Expected: FAIL.
- [ ] **Krok 3: Implementuj**
  - Generátor kreslí přes `sharp` ze SVG loga a textur v `public/textures/`. Volá ho `make` jako `make edges`.
  - `BrandKit` jsou papírové lístky na listu: odkaz ke stažení a velikost souboru. Vzorky barev jsou `Paper` v dané barvě s popiskem.
  - Strop tří materiálů platí.
- [ ] **Krok 4: Spusť testy**
  - Run: `make lint && make test && make check`; rychlý Playwright `site.spec.ts`, `hardware.spec.ts`.
  - Expected: PASS.
- [ ] **Krok 5: Commit**
  - Dva commity:
    - `feat: logo, colours and social images to download`;
    - `refactor: every Czech word lives in cs.json`.

### Úkol 5: Dokumentace a odškrtnutí

**Files:**
- Modify:
  - `PRODUCT.md`: § Struktura webu (Ke stažení, Ochrana osobních údajů); § Provoz (Cookies); § Pořadí prací bod 6 (6A hotovo, 6B čeká).
  - `DESIGN.md`: § Components (Lišta o cookies, Ke stažení); § Osvětlení (lampička jako místní světlo).
  - `docs/review/2026-11-09-code-review.md`: odškrtnout A7, Z1, Z2 a Z21 s commity.
  - `docs/obsah-chybi.md`: potvrzení ochrany údajů a `[hosting]`; dokumenty k ročníku 2027.
  - `CLAUDE.md`: tabulka Kde co je; limit hlavy 2 304 B (ADR 0025).
- Create: `docs/adr/0026-cookie-note-privacy-and-brand-kit.md` (rozhodnutí 1, 3, 4 a 5 z hlavičky a řádky `Ruling:` z deníku plánu)

**Postup:**

- [ ] **Krok 1: Uprav soubory**
  - Česky, s diakritikou.
  - Hashe vezmi z `git log --oneline`.
  - Každé tvrzení ověř v kódu.
- [ ] **Krok 2: Spusť kontrolu**
  - Run: `make check`
  - Expected: PASS.
- [ ] **Krok 3: Commit**
  - `git commit -m "docs: cookies, privacy and downloads, step 6A"`
