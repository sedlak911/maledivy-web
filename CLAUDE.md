# CLAUDE.md — maledivy-web

Nový web dětského tábora DT Maledivy. Papírová koláž, Astro, statika. Tento soubor říká, kde co je a jaká pravidla platí pro každou změnu.

## Kde co je

| Soubor / složka | K čemu |
|---|---|
| `DESIGN.md` | Designový jazyk. YAML front matter = **zdroj tokenů** (barvy, typografie, rounded, spacing, komponenty). Próza = pravidla. Formát google-labs `design.md`, lint: `npx @google/design.md lint DESIGN.md`. |
| `PRODUCT.md` | Pro koho web je, co má udělat, struktura stránky, fáze, obsah, provoz. |
| `docs/adr/` | Rozhodnutí (Kontext / Rozhodnutí / Důsledky). Nové rozhodnutí = nový ADR, staré se neupravují. |
| `docs/ops/` | Nasazení, bezpečnost, telemetrie, zálohy. Náhled na GitHub Pages: `docs/ops/preview.md` (laboratorní sestavení s noindex pod `/maledivy-web/`, jen s `PREVIEW_SITE`; `frontend/integrations/preview.ts`, `.github/workflows/preview.yml`, ADR 0036). |
| `docs/api/registration.yaml` | Kontrakt registrace pro backend (verze 0.2). |
| `docs/superpowers/plans/` | Implementační plány. |
| `docs/review/` | Code review a připomínky majitele (uživatelské review), navázané na kroky v `PRODUCT.md` § Pořadí prací; před krokem se podívej, co k němu patří, a hotové odškrtni. |
| `research/` | Podklady z průzkumu; čtou se, neupravují. |
| `frontend/` | Astro 7, statický výstup. Viz `frontend/src/styles/README.md` pro pořadí vrstev CSS. |
| `frontend/src/content/` | Obsah webu: kolekce (schémata v `frontend/src/lib/schemas.ts`). |
| `frontend/src/lib/` | Načtení obsahu a pravidla zobrazení (`load.ts`, `content.ts`), adresy stránek (`routes.ts`, jinde se adresa ručně nepíše), formátování (`format.ts`), titulek stránky (`title.ts`, `pageTitle`), fotky, RSS. |
| `frontend/src/lib/descriptions.ts`, `frontend/src/lib/structured-data.ts` | Popisy, které visí na obsahu (`campDescription`, `yearDescription`, `downloadsDescription`), a strukturovaná data (`Organization`, `Event`, `BreadcrumbList`). Popis jmenuje jen to, co produkční stránka ukáže; titulek pevné stránky má i s příponou nejvýš 60 znaků, popis 70 až 160, žádný popis přes 160 (hlídá `checkPageHeads` v `tools/site-check.ts` při každém produkčním sestavení, tedy i v `make check`). Layout píše jediný datový blok na stránku z props `structured` a `crumbs`; skryté stránky ho nemají (ADR 0027). |
| `frontend/src/i18n/cs.json` | Všechna čeština komponent, stránek a `format.ts`; v `.astro` se česky nepíše (test `tools/i18n.test.ts`, který měří i `frontend/src/pages/*.ts`; výjimky s důvodem v něm). Věty s místy (`{rok}`) plní `fill` z `format.ts`. |
| `frontend/src/components/sections/` | Sekce stránek. Které sekce leží na které stránce, říká `PRODUCT.md` § Struktura webu; stránky jsou v `frontend/src/pages/` (`/`, `/tabor/<rok>/`, `/aktuality/`, `/galerie/`, `/o-nas/`, `/kontakty/`, `/ke-stazeni/`, `/pro-rodice/`, `/prihlaska/`). |
| `frontend/src/components/Note.astro`, `frontend/src/lib/notes.ts` | Lísteček na velkém listu: barevný tón, páska z barevného papíru, náklon. Čtyři tóny papíru (`NOTE_PAPER`) a výběr tónu pásky jsou v `lib/notes.ts`. |
| `frontend/src/components/sections/Letter.astro` | Obálka s adresou pro dopisy, otevírá se (ADR 0018). Vykreslí se jen s `site.behemTabora.adresa`. |
| `frontend/src/components/board/`, `frontend/src/lib/board.ts` | Nástěnka na `/aktuality/`: co na kartonu visí a čím je přichycené (špendlík, páska), rozpočet 8 sousedů u každého kousku; pravidlo je v `lib/board.ts` (ADR 0021). |
| `frontend/src/components/album/` | Galerie: police (Shelf), soubory alba (Files: náhledy se jménem souboru a stažením, ADR 0034), stránka fotky (PhotoPage) a štítky dvou režimů, Soubory a Kino (ModeTabs). Stahovaný soubor dělá `frontend/src/lib/download.ts`, celé album jako ZIP `frontend/src/lib/album-zip.ts` (adresa `/galerie/<album>/stahnout.zip`). Štítek Kino vede rovnou do promítání (`routes.show`, kotva `SHOW_ANCHOR`). Album jako kniha (Album, AlbumPage, `lib/album.ts`, ADR 0022) zůstalo jen jako prototyp v `lab/album`. |
| `frontend/src/components/album/Cinema.astro`, `cinema.css` | Kino: papírový sál, plátno, závěsy a sedačky (tvar `seat`); bez JS řada fotek (ADR 0024). Při promítání na širokém okně má sál hlediště: tři řady sedaček, diváci, kteří přijdou a sednou si, a kužel projektoru (ADR 0034). Promítání má titulek, konec a světlo fotek (ADR 0046); převažující odstín fotky počítá při sestavení `frontend/src/lib/photo-light.ts`. Pohyb v `cinema.css` hlídá pojmenovaný test v `tools/motion-audit.test.ts`: cestovat smí jen závěsy a diváci, `scale` má jen promítaná fotka a `rotate` jen ručička titulku. |
| `frontend/src/lib/kino.ts`, `frontend/src/scripts/kino.ts` | Kino: čistý reduktor promítání `step` (stavy, události, rychlosti) a skript, který ho napojí na DOM: celá obrazovka, světla, závěsy, klávesy, `inert`. Skript má jen stránka kina. Zvuk projektoru (`frontend/src/scripts/kino-sound.ts`) je vypnutý, dokud si ho návštěvník nezapne, a nemá žádný soubor. |
| `frontend/src/lib/album.ts` | `albumPages`: rozložení alba při sestavení (stránky, rámečky, filtry, pásky). |
| `frontend/src/lib/shelf.ts` | Police: pořadí alb, policová místa, papír obálky. |
| `frontend/src/lib/photo-id.ts` | `photoId` (jméno souboru → stabilní adresa) a `photoTransitionName`; `ALBUM_MODES`, jediné místo vyhrazených jmen režimů alba (`kino`, `stahnout`): odtud je bere schéma (fotka se tak jmenovat nesmí), `routes.mode` i mapa webu. |
| `frontend/src/components/paper-tag.css` | Jeden styl papírového štítku pro filtr nástěnky i štítky režimů alba. |
| `frontend/src/components/sections/FramedPhoto.astro` | Obraz v O nás: rám se svislou fotkou. Vykreslí se jen s `landing.obraz`. |
| `frontend/src/components/sections/Moments.astro`, `frontend/src/components/materials/PhoneShot.astro` | Momentky v O nás: nejvýš šest fotek z `landing.momentky`, každá v rámečku podle původu (`instax`, `classic`, `film`, `phone`, `gopro`, `dslr`, `drone`; seznam je `MOMENT_FRAMES` v `lib/schemas.ts`). Telefon je nový přístroj vedle dronu, GoPro a zrcadlovky. |
| `frontend/src/components/sections/BrandKit.astro`, `frontend/src/lib/brand-kit.ts` | Ke stažení → Pro média: lístečky se soubory kitu (kreslí je `tools/generate-brand.ts`) a vzorky jádra palety z `DESIGN.md`. |
| `frontend/src/components/sections/Wallpapers.astro`, `frontend/tools/shoot-wallpapers.mjs` | Ke stažení → Tapety: scenérie hlavní stránky bez slov na počítač a na telefon. Jsou to fotky hera z prohlížeče (`make wallpapers`, potřebuje lab sestavení na portu 4398), leží v `frontend/src/assets/wallpapers/` a commitují se; do `make assets` nepatří. |
| `frontend/src/components/props/`, `frontend/src/lib/props.ts` | Rekvizity na listu (ADR 0035): pastelky, nůžky, lepidlo a další, složené z výstřižků `Paper`. `PropRow` položí hrst mezi dvě části stránky; co v ní je, určuje `seed` (`handful`). Nejsou hardware a nic nedrží. Katalog je `lab/rekvizity`. Papírové scenérie mezi částmi stránek (moře s loďkou, pláž se stanem) kreslí `frontend/src/components/props/Scene.astro` podle `frontend/src/lib/scenes.ts`. |
| `frontend/src/components/drawings/` | Kreslené instaxy pro hromádku bez fotek (nikdy skutečná fotka). |
| `frontend/src/scripts/bar-arrived.ts` | Lišta hlavní stránky se chová jako ovládání videopřehrávače (review P30). Při prvním otevření a po obnovení hraje úvod: scenérie, nápis, lísteček a nakonec lišta, do té doby stránka nescrolluje (ADR 0035). |
| `frontend/src/pages/_landing.astro` | Tělo hlavní stránky (lísteček za lístečkem); sdílí ho `/` a `lab/behem-tabora`. |
| `frontend/src/scripts/camp-days.ts`, `frontend/src/scripts/letter.ts` | Ukáže blok Během tábora (a obálku) jen od prvního do posledního dne tábora; srdíčko a Escape u obálky. |
| `frontend/src/assets/lab/` | Ukázkové fotky přírody pod CC0 pro album 2026 a lab; původ, autor a licence každé v `frontend/src/assets/lab/SOURCES.md`. Nikdy fotky dětí ani vedoucích; v obsahu mají vždy `draft: true`. |
| `frontend/src/assets/textures/` | Mezivýstupy textur (`*-1024.png`), z nichž `tools/generate-brand.ts` čte; do sestavení nejdou, nikdo je neimportuje. Zapisují je `tools/generate-textures.ts` a `tools/import-texture.ts`. V `frontend/public/` zůstává jen to, co web načítá, a rozpočet 6 000 000 B hlídá `tools/public-budget.test.ts`. |
| `frontend/tools/lib/css-walk.ts`, `frontend/tools/lib/page-file.ts` | `css-walk`: jeden průchod deklaracemi všech stylů webu (postcss, pro `.astro` postcss-html) se zdrojovým řádkem a selektorem; stojí na něm audity CSS v `tools/`. `pageFile`: jediný převod adresy stránky na soubor v sestavení (`czech-typography.ts`, `site-check.ts`, `sitemap.ts`). |
| `frontend/src/components/sections/ThemeWorkshop.astro`, `frontend/src/theme/2027/Film.astro` | Stránka ročníku (ADR 0033): dílna před odhalením tématu a po odhalení film, který přehrává scroll. Stav stránky určuje `yearStage` v `lib/content.ts`. Rám filmu (jestli běží, přišpendlené jeviště, časová osa na scrollu) je `frontend/src/scripts/film.ts`, pohyb za prstem a kolečkem, zastávky u vět a přehrávání `frontend/src/scripts/film-scroll.ts` (ADR 0045); obrázky, záběry a slova nese téma (`frontend/src/theme/2027/film-art.ts`, `frontend/src/theme/2027/film.ts`, `frontend/src/theme/2027/story.ts`). Film nečte denní ani roční dobu stránky; slova leží přímo v obraze, lišta během přehrávání zmizí a stránka končí posledním záběrem bez patičky. |
| `frontend/src/components/hero/` | Kusy koláže v hero: slunce a měsíc, mraky, moře, palmy, tábor, loďka, počasí. Choreografie je `frontend/src/scripts/hero.ts`, slabý prohlížeč `frontend/src/scripts/perf.ts`. |
| `frontend/src/components/SiteSettings.astro` | Ozubené kolečko v liště (na telefonu v menu) a lístek Nastavení: Vzhled (podle slunce, den, noc) a Animace (zapnuté, vypnuté). Dvě kopie ukazují stejný stav; volbu obsluhuje hlavový skript (ADR 0020). |
| `frontend/src/components/CookieNote.astro` | Lišta o cookies (ADR 0026): kartonový pruh dole s papírovou lampičkou a lístkem s větou a tlačítkem Rozumím; je to další oznámení hlavového skriptu. Neviditelné dvojče za patičkou drží místo. Odkaz na ochranu údajů má jen po zveřejnění. |
| `frontend/src/content/privacy.md`, `frontend/src/pages/ochrana-osobnich-udaju/` | Ochrana osobních údajů: návrh s `draft: true`, produkce ho nesestaví; odkazy v patičce a liště dává `privacyPublished` (`lib/content.ts`). Zástupné texty v `docs/obsah-chybi.md`. |
| `frontend/src/scripts/head.source.ts` | Čitelný zdroj hlavového skriptu: režim, fáze, roční doba, uložená volba, úvod, nastavení. `make head` z něj generuje `head.inline.js` a hash v CSP; limit 2 304 B (ADR 0025). |
| `frontend/src/scripts/lighting.ts` | Jedno pravidlo pro den a noc: čtení uložené volby, `resolveLighting`, `setLighting` (poslední zápis vyhrává). Používá ho `weather.ts`, a ten má i sluneční tabulku (`SUNRISE`, `SUNSET`); shoda s hlavou je v testu. |
| `frontend/src/scripts/run.ts` | `run([...])` spustí moduly hera po jednom, chyba jednoho nezastaví další ani `loadWeather`. |
| `frontend/src/dev/` | Panel Scéna ve vývojové liště Astra (`integrations/dev-panel.ts`): světlo, fáze dne, roční doba, počasí, slabý prohlížeč. Jen na `astro dev`, do sestavení se nedostane. Samotný přepínač scény je `src/scripts/scene.ts` a `scene-dom.ts`, sdílený s `lab/hero?pocasi=…` (a s `?debug`, `frontend/src/scripts/debug.ts`). |
| `frontend/src/theme/` | Tematická vrstva ročníku. Výměna tématu je složka `theme/<rok>/`, řádek v `theme/year.ts` (data pro `astro.config.ts` a kontrolu sestavení) a řádky v `theme/current.ts` (kusy `.astro`), drží je u sebe `current.test.ts`; dokud `draft`, web téma neukazuje. |
| `docs/obsah-chybi.md` | Co musí dodat nebo potvrdit majitel. |
| `backend/` | FastAPI, až ve verzi 0.2 (ADR 0010). Do té doby jen README a kontrakt. |
| `ops/` | nginx, redirecty, otel collector (rclone zálohy přijdou ve fázi 2, viz `docs/ops/backup.md`). |
| `media/` | Originály fotek mimo git, jen u majitele; na server nejdou (ADR 0010), web dostane výběr zmenšený při sestavení. |

## Příkazy

```
make install   # npm ci ve frontend/
make dev       # Astro dev na 0.0.0.0:4321 (otevři z iPhonu přes IP Macu)
make lint      # eslint + stylelint + prettier --check + astro check
make test      # vitest
make shots     # Playwright snapshoty lab a skutečných stránek do frontend/lab-shots/ (390 / 1024 / 1440), pak panel Scéna proti astro dev
make check     # lint + lint DESIGN.md + vitest + produkční sestavení s kontrolou webu; to musí projít main
make perf      # rozpočet výkonu na produkčním sestavení v Playwrightu (port 4396, asi 3 min, ADR 0028); zpráva v test-results-perf/report.md
make merge     # odmítne neuložené změny a větev, které main utekl, dřív než pustí kontroly; pak make check a make perf, pak fast-forward main na aktuální větev (nikdy nepushuje; fast-forward nespustí žádný git hook)
make hooks     # .githooks/: make check před pushem a merge commitem
make brand     # logo: nav, hero, logo-flat.svg, metadata (tools/generate-logo.ts), pak z něj kit pro média na /ke-stazeni/ (tools/generate-brand.ts)
make motion    # křivka zhoupnutí --ease-swing (tools/generate-motion.ts)
make head      # hlavový skript: head.inline.js a jeho hash v CSP ze head.source.ts (tools/generate-head.ts, ADR 0020)
make wallpapers # tapety na /ke-stazeni/: fotky hera z lab sestavení na portu 4398 (tools/shoot-wallpapers.mjs), ne v assets
make assets    # tokens + textures + edges + motion + brand + head (vše generované, deterministické)
make up/down   # docker compose (šablona docker-compose.yaml.dist → docker-compose.yaml)
```

Před prvním `make shots`: `cd frontend && npx playwright install chromium`.

## Pravidla, která platí vždy

- Próza v `.md` česky; identifikátory, komentáře v kódu a commit messages anglicky.
- Astro `output: 'static'`, bez UI frameworků; klientský JS jen na stránkách, které ho potřebují (ADR 0009: vlastní modul na stránku, GSAP pro pohyb se scrollem, bez JS i s omezeným pohybem je stránka celá), (z galerie ho má kino, `scripts/kino.ts`, ADR 0024, a stránka fotky kvůli šipkám, `scripts/photo-keys.ts`, ADR 0034; stránka ročníku s filmem, `scripts/film.ts`, ADR 0033), a jeden inline skript v `<head>` povolený hashem v CSP (ADR 0005, 0008). Neupravuje se ručně: píše se čitelně v `frontend/src/scripts/head.source.ts`, `make head` z něj vyrobí `head.inline.js` (≤ 2 304 B, ADR 0025) i hash (ADR 0020).
- `<html lang="cs" data-lighting="day">` na každé stránce; hlavní skript před vykreslením nastaví skutečný režim, fázi dne a roční dobu (ADR 0008). Nové barvy mají i noční hodnotu `night-*` v `DESIGN.md`.
- Fonty: Caveat Brush 400, Caveat 600, Nunito 400 + 700; subsety `latin` + `latin-ext`; self-hosted přes Astro Fonts API; `font-display: swap`; preload jen Caveat Brush.
- Barvy jen přes `var(--…)`; `border-radius` jen přes `var(--rounded-*)`; nikdy `transition`/`animation` na `filter`, `mask*`, `clip-path`, `box-shadow`; blur nad 10 px jen na `.static`. Stylelint to kontroluje.
- Stín je `rgb(60 38 20 / α)`, nikdy černý (dvě výjimky: `--shadow-on-dark-rgb` na tmavém papíru a přes tmavý průtrh, `--plastic-shade-rgb` jen na grafitu uvnitř přístroje), vždy dvě vrstvy (kontaktní + ambientní) z tokenů `--lift-N` / `--sheet-lift-N`; ambientní posun jde přes `--light-dx/--light-dy`. Vše o světle jde přes tokeny `--light-*`: **nic nečte světlo napevno** — úhly spádů přes `--light-angle` / `--light-angle-local` (nikdy `135deg`), odlesky přes `--spec-x`/`--spec-y`, zkosení přes `--light-dx/dy`, barva světla přes `--light-rgb` (nikdy `255 255 255`), jas fazet přes `--face-*-light`; test `tools/light-audit.test.ts` to hlídá. Jediná výjimka jsou dlaždice zapečené pro denní světlo (reliéf papíru, pásy průtrhu). Papír, karton a přístroje nesou stín na `.m__lift` (`drop-shadow`), rámeček instaxu `box-shadow`. Stín vybírá třída `cast-N` = `lift − onLift` (kus na kartě vrhá stín jen o rozdíl výšek); `lift-N` řídí z-pořadí a depth.
- Lift 4–5 je vždy statický (`static` prop), nikdy ve vrstvě, která se hýbe.
- Pohyb (`DESIGN.md` § Motion, test `tools/motion-audit.test.ts`): `transition` smí jen `translate`, `rotate`, `scale`, `opacity`, na FAQ `block-size` a diskrétní `display`, `overlay`, `content-visibility`; přechodný pohyb nejvýš 2° a 3 px od klidu (jediná výjimka je obálka s adresou `.letter`, ADR 0018, i se svým pravidlem pro omezený pohyb). Stín se neanimuje: na malých kusech se přepíná, na velkých se prolínají dvě statické vrstvy. Hover jen pod `@media (hover: hover) and (pointer: fine)` a vždy ke světlu (`--lift-shift`), stisk od světla (`--press-shift`); klávesnicový fokus dělá totéž co hover (kromě pečeti obálky, ADR 0018). Interaktivní kus leží na liftu ≤ 2 a na hover jde na ≤ 3. Upevnění je osa otáčení (`transform-origin`), hardware se vůči papíru nehýbe. Zhoupnutí je `transition` s `--ease-swing`, nikdy keyframes. Reduced motion jde přes tokeny `--dur-*`, ne přes zvláštní pravidla (kromě obálky, ADR 0018).
- Nadpisy `display-*` jsou fixové (`background-clip: text`, dlaždice `marker-1024`, viz `DESIGN.md` § Typography): bez `text-shadow` a filtrů; kde nemá být textura, patří `.flat-ink` (na `.on-dark` je to automaticky); vnější odsazení nadpisu přes `gap` rodiče, ne `margin`. Logo je jen `Logo.astro` (`variant="nav"|"hero"`), nikdy ruční obrázek; prototyp v `lab/brand`.
- Hardware (`src/components/hardware/`: `Pin`, `Clip`, washi přes `fastener`) není materiál: nejvýš 2 druhy a 6 kusů na obrazovku, ≥ 12 px od ovládacích prvků, netečné, nikdy `sun`; test `tests/shots/hardware.spec.ts` to hlídá na všech lab stránkách, viz `DESIGN.md` § Hardware. Sponka přímo na listu patří do slotu `hardware` u `Paper`. Stůl už není: stránka je jeden velký list (ADR 0016); rekvizity na něm leží mezi částmi stránky (ADR 0035) a do rozpočtu hardwaru se nepočítají, `body` a obal `.page-sheet` v `Layout`, a `.sheet` je jen sloupec obsahu na něm. Přístroje (`DroneShot`, `GoProShot`, `DslrShot`) jsou celé v `cqi` a bez slov a značek, výchozí mají lift 4 a `static`, do vrstvy, která se hýbe, jdou jen s `lift={3} static={false}`; referenční fotky v `research/refs/` se necommitují.
- Text jen na `Paper` (na karton se pokládá papírový štítek), grain pod textem ≤ 0,15. Nejvýš tři materiály na obrazovku. Textury jsou centrované na 0x80 a míchají se `hard-light` (`--tex-blend`), nikdy `multiply` (ztmavuje) ani `soft-light` (na světlém papíru neviditelné): průměrná barva musí zůstat barvou tokenu. Výjimka: reliéf papíru (list s `relief`) je stín, ne barva — `multiply`. Druhá výjimka: `marker-1024` je neprůhledná, už smíchaná s barvou nadpisu, bez blend módu (WebKit ho pod `background-clip: text` ignoroval); změna `ink-navy` = `make textures`.
- `frontend/src/styles/tokens.generated.css` **neupravuj ručně**: `make tokens` ho přegeneruje z `DESIGN.md`. Chceš jinou barvu? Změň `DESIGN.md`.
- Všechny generované assety (textury, okraje, tokeny) jsou deterministické podle seedu a commitují se. Pixely textur hlídají testy proti PNG v `frontend/src/assets/textures/`. Bajty WebP a AVIF závisí na verzi `sharp`, postup po povýšení je v `frontend/public/textures/SOURCES.md`. Listy dostávají `seed` automaticky (`pageSeed(Astro)`: hash cesty stránky + pořadí na stránce, takže nezávisí na pořadí buildu); výchozí `tiltSign` se z něj střídá; dva kusy, které mají vypadat stejně, dostanou stejný `seed` ručně. Fotografické textury jen pod CC0, původ v `frontend/public/textures/SOURCES.md`.
- Mezera mezi textem a inline elementem nesmí viset na zlomu řádku ve zdrojovém `.astro`: kompresor HTML ji smaže a „s sebou“ se slepí s odkazem. Před zlomem patří `{' '}`.
- Česká sazba (nezlomitelné mezery za k/s/v/z/o/u/i/a a mezi číslem a jednotkou) se dělá **po buildu** integrací `frontend/integrations/czech-typography.ts` (`tools/nbsp.ts`), jen v textových uzlech. V kódu `&nbsp;` ručně nepiš; dev server ji nemá.
- Obsah se nevymýšlí: citace, jména, čísla, data a ceny jen ze starého webu nebo od majitele. Co chybí, jde do `docs/obsah-chybi.md` a nezobrazí se; nepotvrzený text má `draft: true` (vidět jen s `LAB_ENABLED`, s poznámkou „Návrh, čeká na potvrzení“). Citace rodičů se nenavrhují nikdy.
- `docker-compose.yaml` a `.env` jsou živé a v `.gitignore`; verzují se jen `*.dist`.
- Commit messages konvenční (`feat:`, `fix:`, `docs:`, `chore:`, `test:`), s řádkem `Co-Authored-By` se **skutečným modelem, který commit udělal** (třeba `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Podle tohoto řádku se vybírá, co projde review silnějším modelem.

## Ladění na telefonu (`?debug`)

- Funguje na hlavní stránce a v kině (`/galerie/<album>/kino/`), tedy tam, kde už běží skriptový modul. Ostatní stránky skript nemají (ADR 0009). Na produkci i na vývojovém serveru.
- `?debug` načte panel dynamickým `import()`, takže návštěva bez něj panel nestáhne. Zaplatí jen sběr chyb a pomocníka, kterým Vite každý `import()` obalí: hlavní stránka asi 1,4 kB gzip navíc, kino asi 1,1 kB (Z102). Ukáže panel se stavem stránky (atributy `<html>` a hera, stav a stáří počasí, signály prohlížeče, poslední chyby) a tlačítko Kopírovat, které dá JSON do schránky, nebo do pole k ruční kopii.
- Přepínače se kombinují: `faze` (`morning`, `day`, `evening`, `night`), `svetlo` (`day`, `night`), `sezona` (`spring`, `summer`, `autumn`, `winter`), `pocasi` (`jasno`, `polojasno`, `zatazeno`, `dest`, `snih`, `bourka`), `cas` (`HH:MM`: fáze a světlo podle tabulky hlavy v ten čas dnes, `faze` má přednost), `pohyb` (`0` zastaví smyčky, `1` je pustí, nic se neukládá) a `slaby=1` (slabý prohlížeč). Příklad: `/?debug&faze=night&pocasi=snih&slaby=1`.
- `?debug=0` ladění vypne.
- Není tu hlášení chyb na server (před 1.0). Chyby hlavového skriptu panel nevidí. Víc v `docs/review/2026-11-09-code-review.md` § 17.

## Když `make merge` spadne na LCP

`make perf` měří LCP s rezervou jen 1,6 až 1,8×. Spadne-li `make merge` jen na LCP, pusť `make perf` jednou znovu. Spadne-li i podruhé, je za tím příčina: hledej ji (nová textura nebo obrázek nad ohybem, větší HTML, pomalejší skript), nepouštěj to potřetí. Ostatní pády (CLS, bajty) znovu nepouštěj vůbec.

## Co hlídá nástroj

Co se rozjede se zdrojem, shodí `make check`. Nový hlídač píše `soubor:řádek` a hodnotu, kterou odmítl; výjimky jsou jen v seznamu v testu, každá s důvodem, nikdy se nepřeskakuje celý soubor.

- `tools/generated-files.test.ts`: `tokens.generated.css`, `edges.generated.css`, `motion.generated.css`, `head.inline.js` a hash v CSP jsou bajt po bajtu to, co dnes vyrobí generátor. Rozchod říká: `make assets`. Binární soubory (kit pro média) hlídají vlastní testy.
- `tools/public-budget.test.ts`: `frontend/public/` má nejvýš 6 000 000 B.
- Audity CSS nad `css-walk` (`tools/light-audit.test.ts`, `motion-audit.test.ts`, `marker-css.test.ts`, `paper-reach.test.ts`): čtou deklarace, ne text zdroje, takže změna hodnoty, která pravidlo neporušuje, projde. `light-audit` odmítne i pevný stín `brightness(<1)` a `drop-shadow` bez světla.
- `tools/layers.test.ts`: každé pravidlo leží ve vrstvě `@layer` a `!important` se nepíše. `tools/dead-tokens.test.ts`: každý token někdo čte; výjimky jen pro formát `design.md`. `tools/tokens-css.test.ts` čte rampu stínů z tabulky v `DESIGN.md` a každou URL `--tex-*` proti souborům generátorů. Prefixy vlastních vlastností jsou `TOKEN_GROUPS` ve `frontend/stylelint.config.js` a každý někdo používá.
- `tools/site-check.ts` (`checkPageHeads`, `checkInlineScripts`) běží při každém produkčním sestavení, tedy i v `make check` a `make merge`: titulky, popisy, `canonical`, datové bloky, zdvojené `id` a to, že jediný inline skript stránky je hlavový. Čte hodnoty v každých uvozovkách, `imagesrcset` a `url()` ve `style` a odmítne `javascript:` v kterémkoli atributu. `tools/integrations-order.test.ts` hlídá pořadí integrací v `astro.config.ts` (jedna čte, co udělala předchozí).
- `frontend/tools/docker-context.test.ts`: žádný import ani glob sestavení nesahá mimo `frontend/`, jediná výjimka je `media/` s důvodem v testu (Docker kopíruje jen `frontend/`). Čte i CSS `@import`, cesty `fs` a `config.root`; druhá výjimka je `ops/redirects.map`, kterou sestavení čte jen když existuje.
- `tools/i18n.test.ts`: čeština jen v `cs.json`, i ve `frontend/src/lib/` a `frontend/src/scripts/`; `tools/client-json.test.ts`: klientské skripty berou z `cs.json` klíče jménem (`import { weather } from …`), ne celý soubor. Tábor s termínem musí mít `adresa` (schéma).
- `frontend/tests/shots/site.spec.ts` drží náhradní písmo za Nunito (ručně v `frontend/src/styles/base.css`) do 1 % od šířky Nunito v češtině, aby se řádky po načtení písma nepřelomily.
- `tools/lib/budget.ts` je jediné místo s čísly rozpočtu výkonu a se seznamem výjimek (`OVER_BUDGET`); `tools/budget.test.ts` je drží u tabulky v `DESIGN.md`. `make perf` (`frontend/playwright.perf.config.ts`, testy v `frontend/tests/perf/`) je měří na produkčním sestavení, které servíruje `tools/serve-dist.mjs` s gzipem jako nginx, na portu 4396 (nic jiného tam nesmí běžet; bez argumentu poslouchá právě tam, nikdy na 4321). Zpráva o běhu je `test-results-perf/report.md` ve `frontend/` (mimo `test-results`, které jiné běhy Playwrightu mažou). Rozpočet HTML hlídá `checkPageWeight` v `tools/site-check.ts` při sestavení.
- `tools/docs-paths.test.ts`: každá cesta v backtickách v `CLAUDE.md` a `AGENTS.md` (začíná `frontend/`, `docs/`, `research/`, `ops/`, `backend/`, `media/`) existuje, i krátká cesta od `frontend/` (kořeny `tools/`, `src/`, `integrations/`, `tests/`) nebo od `frontend/src/` (`lib/`, `scripts/`, `styles/`, `theme/`); číslo řádku (`soubor:12`, `soubor:12-40`) nesmí přesáhnout délku souboru. Vzor s `<…>` nebo `*` musí najít aspoň jeden soubor. Každý plán v `docs/superpowers/plans/` má pod nadpisem `**Stav:** hotovo (main <hash>)`, `**Stav:** nahrazeno: <čím>` nebo `**Stav:** rozpracováno`. `media/` je mimo git, v čerstvém klonu chybí, proto je výjimkou.
- `tools/nginx-conf.test.ts`: každá složka v `public/` má týdenní mezipaměť, nebo důvod, proč ji nemá.
- `frontend/tools/lib/production-build.ts`: test Playwrightu, který čte `dist-prod`, se zastaví na chybějícím nebo starém sestavení.
- `frontend/tests/shots/a11y.spec.ts` v `make shots` měří přístupnost přes axe na 16 stránkách v obou režimech světla na všech třech šířkách. `frontend/tests/perf/interaction.spec.ts` v `make perf` měří odezvu tří dotyků na telefonu (ADR 0031).
- eslint: v `tests/**` platí `no-floating-promises`.

## Jak pracovat

1. Nejdřív test (Vitest / Playwright), pak kód. Generátory v `frontend/tools/` mají testy vedle sebe.
2. Nová komponenta materiálu = nový soubor v `frontend/src/components/materials/` + řádek v tabulce Materials v `DESIGN.md`.
3. Prototypy patří do `frontend/src/lab/` a zapisují se do `frontend/src/lab/index.ts`; produkční build je neobsahuje (`LAB_ENABLED` není nastaveno).
4. Před odevzdáním: `make check` (lint, testy a produkční sestavení s kontrolou webu) a `make shots`, screenshoty si prohlédni. Do `main` přes `make merge`, který `make check` spustí sám. Rychlý běh Playwrightu na 4398 má `frontend/playwright.fast.config.ts`; postup je v jeho hlavičce.
5. Nový plán v `docs/superpowers/plans/` dostane pod nadpis řádek `**Stav:**`; po sloučení do `main` se přepíše na `hotovo (main <hash>)`.
