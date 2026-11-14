# ADR 0026: Lišta o cookies, ochrana osobních údajů a kit pro média

Datum: 2026-11-14. Stav: přijato. Doplňuje ADR 0011 (kartonový banner s lampičkou je teď postavený) a ADR 0020 (lišta je další oznámení hlavového skriptu). Rozhodl plán 6A (rozhodnutí 1, 3, 4 a 5), dá se změnit. Rozhodnutí 2 je v ADR 0025.

## Kontext

Web nesbírá cookies, ale pamatuje si volby návštěvníka (ADR 0020). ADR 0011 slíbil, že to jednou řekne kartonový banner s lampičkou. Web zároveň potřeboval stránku Ochrana osobních údajů, kterou majitel zatím nepotvrdil, a kit pro média na `/ke-stazeni/`. Code review (A7) chtěla všechnu češtinu na jednom místě.

## Rozhodnutí

- **Lišta o cookies je `CookieNote.astro`.**
  - Kartonový pruh (`Cardboard`, kraft) přišpendlený dole přes šířku okna, na něm papírová lampička a lístek `Paper` s větou a tlačítkem Rozumím (`data-notice-close="cookies"`). Věta je v `cs.json` → `cookies`: „Tento web nesbírá cookies. V prohlížeči si pamatuje jen vaše volby: den a noc, pauzu animací a zavřená oznámení.“
  - Je to další oznámení hlavového skriptu (ADR 0020): Rozumím přidá `cookies` do seznamu zavřených oznámení a do úložiště a pravidlo ve stylu ji od prvního vykreslení skryje. Na to nepotřebovala žádný bajt v hlavě.
  - Ukáže se jen tam, kde hlavový skript běžel (`html[data-season]`). Bez něj by ji nic nezavřelo a web nic nesbírá, což říká i patička. Bez JS se tedy neukáže vůbec.
  - Po zavření lampička zhasne (`opacity` jejího světla, malovaný radiální přechod jako slunce a oheň v hero, ne filtr) a pak obojí odjede dolů (`translate`, `opacity`). Znovu se neukáže.
  - Na hlavní stránce čeká na `html[data-bar-shown]`, tedy na lištu přehrávače (P30), aby nepřekryla úvod.
  - Světlo lampičky je místní zdroj ve smyslu ADR 0011, ale jen malovaný přechod: nepřepisuje `--light-*`. Kontrakt `.lit-by` z `DESIGN.md` zůstává nepostavený.
  - Scéna souhlasu přes celou obrazovku zůstává jen v labu pro případ, že by cookies někdy byly potřeba.
- **Místo pro lištu drží neviditelné dvojče.** Dokud je lišta otevřená, stránka potřebuje za patičkou místo, aby se konec dal odrolovat nad lištu (WCAG 2.4.11). Za patičkou proto leží kopie lišty (`.cookie-note-room`, `visibility: hidden`, `aria-hidden`), která je bez skriptu přesně stejně vysoká. Cena: věta o cookies je v HTML dvakrát. Dvojče nese i stejný odkaz, aby mělo stejnou výšku; skryté je nedostupné. Zmizí s lištou.
- **Ochrana osobních údajů je návrh.** `src/content/privacy.md` má `draft: true`, stránka `/ochrana-osobnich-udaju/` (`pages/ochrana-osobnich-udaju/[...page].astro`) je vidět jen v labu se štítkem „Návrh, čeká na potvrzení“ a produkce ji nesestaví. Píše jen fakta o webu: správce ze `site.json`, žádné cookies a žádné měření v prohlížeči, klíče úložiště a proč je web má, počasí přes náš server (ADR 0007), fotky dětí, papírová přihláška ve verzi 0.1, práva a kontakt. U právních tvrzení cituje `research/pravo-prihlasky-a-tabory.md`. Co není rozhodnuté, je zástupný text v hranatých závorkách (`[hosting]`, `[doba uchování logů]`, `[doba uchování přihlášek]`) a každý je v `docs/obsah-chybi.md`.
- **Odkaz na stránku se ukáže, až bude zveřejněná.** Patička i lišta o cookies na ni odkazují jen podle `privacyPublished` (`lib/content.ts`). Do té doby lišta odkaz vynechává a věta stojí sama; web neodkazuje na stránku, která neexistuje. Zveřejnění je smazání `draft: true`, odkazy přibudou samy.
- **Ke stažení má oddíl Pro média** (`BrandKit.astro`, `lib/brand-kit.ts`).
  - Soubory: logo SVG, logo PNG 1024 px s průhledným pozadím, profilový obrázek 1080 × 1080 (logo na krémovém papíře), úvodní obrázek 1640 × 624 pro Facebook (logo na kraftovém kartonu) a vzorky jádra palety s názvem a hexem.
  - Obrázky kreslí `tools/generate-brand.ts` z `public/brand/logo-flat.svg` a dlaždic textur, které web už má. Generátor běží uvnitř `make brand` po `generate-logo`, takže `make assets` kit obnoví spolu s logem, z něhož vychází. Samostatný cíl nevznikl.
  - SVG ke stažení je stávající `logo-flat.svg` (nabízené pod jménem `dt-maledivy-logo.svg`), ne nový `logo.svg`. Je to čisté vektorové logo a kopie by se časem rozešla.
  - Vzorek barvy má svou denní barvu i v noci, protože hex vedle něj mluví o ní.
- **Veškerá čeština je v `cs.json` (A7).**
  - Komponenty, stránky i `format.ts` berou slova odtud a `tools/i18n.test.ts` hlídá, že se natvrdo nevrátí.
  - Titulek stránky skládá `pageTitle(nazev)` v `lib/title.ts`: „… — DT Maledivy“, bez názvu jen jméno webu. Volá ho stránka a test nad sestavenými stránkami hlídá, že každý titulek jméno webu nese.
  - Popisy stránek jsou v `cs.json` spolu s titulky. Krok 6B je přepíše podle `research/hledana-slova.md`.
  - Titulek hlavní stránky je prozatím „Letní dětský tábor — DT Maledivy“. 6B ho znovu zváží.
  - Nepoužívaný blok `i18n` z `astro.config.ts` zmizel, web je jednojazyčný.

## Důsledky

- Lišta se po Zpět řídí stejnou cestou jako ostatní oznámení (ADR 0025). Když úložiště jde číst, ale ne zapisovat (starý soukromý Safari), Zpět vrátí volby na výchozí, jako to dělala hlavní stránka dřív. Je to vzácné a vědomě se to nechává.
- Dokud majitel stránku o osobních údajích nepotvrdí, web na ni neodkazuje a produkce ji nesestaví. Potvrzení a zástupné texty sleduje `docs/obsah-chybi.md`.
- Změna loga se do kitu dostane přes `make brand`.
- Jiný jazyk než čeština by potřeboval nový blok locale a nástroj pro překlad; teď ho nic nevolá.
- ADR 0011 a 0020 se neupravují.
