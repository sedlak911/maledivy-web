# Changelog

Formát podle [Keep a Changelog](https://keepachangelog.com/cs/1.1.0/).

## [Unreleased]

### Added

- Třetí kolo věrnosti materiálů (2026-11-08, review 3): každý kus posouvá sdílenou texturu o vlastní `--tex-offset` (žádný „orazítkovaný“ grain), slabší formace papíru, nová dlaždice `plastic` pro dron a GoPro (společný recept se spádem světla); páska jako jeden průsvitný tvar (α .55) se šikmými zuby; utržené tvary podle receptu proužků s lemem jen v úsecích a vlákny různé délky a sklonu; nůžkové tahy 8–24 px prohnuté podél křivky; stůl se spádem světla, `--shadow-gain` 1,6 uvnitř tmavého papíru (lift tokeny na `*, ::before, ::after`), kratší ambientní blur od liftu 3; vlna kartonu jako stínované oblouky (`flute.svg`), ploché sklo GoPro s kroužky a srpkem, jeden pruh lesku přes rám i fotku instaxu, teplá nit sekundárního tlačítka; 404 vsazená na karton; `nbsp` váže „roku 2026“.
- Druhé kolo věrnosti materiálů (2026-11-08, review 2): grain přes `hard-light` (na světlém papíru konečně vidět, průměr = token; WebP q55); `drop-shadow` dvojčata s polovičním blurem; washi páska bez stínu, s vlákny a utrženými konci 8 px ve třech variantách; deckle s vlásky a světlým peřím (`deckle-rim-*`); instax s rohy `rounded.print` 8 px, lesklým oknem, vlasovou linkou nad fotkou a diagonálním odleskem; sklo GoPro grafitové; nůžkový řez `cutOutline(seed)` s rohy 0,6–2 px, zlomy v % strany a zářezem, z jehož rohů jsou zkosené plochy kartonu; proužky okrajů 1920 px položené jednou (`max(1920px, 100%)`); lem utrženého okraje jen na části hrany, tónovaný papírem; `src/styles/edges.generated.css` ze generátoru s testem, že každá proměnná existuje; seedy z cesty stránky + pořadí (`pageSeed`) se střídavým náklonem; 404 na holém kraftu s přesahujícím listem; nezlomitelné mezery po buildu (`integrations/czech-typography.ts`).
- Věrnost materiálů po vizuálním review (2026-11-08): listy ořezané nůžkovým polygonem (`cutPolygon`), fBm utržené okraje s vlákny a lemem (`torn-rim-*`), deckle s průsvitným peřím, pinking 8/4 px; textury 1024 px centrované na střední šedou (nejdřív `soft-light`, viz výše) (barva tokenu zůstává); stíny z `--light-dx/dy` s čitelnou rampou lift 0–5; karton se dvěma zkosenými hranami a kraft odstínem; tlačítko stavěné jako materiál; washi páska; instax s filmovými rohy; grafitové pouzdro GoPro a bezel dronu; `--measure: 28em`; dělení slov jen v body textu; lab s koláží a vzorníkem čteným z `DESIGN.md`.
- Instax jako lesklý křídový tisk: bílý rámeček `paper-gloss` bez grainu, odlesk umístěný podle `--light-x`/`--light-y`; grain stolu zeslaben závojem (`--tex-strength-table` 0,45).
- `DESIGN.md` (formát google-labs design.md, lint čistý), `PRODUCT.md`, podklady v `research/`, ADR 0001–0004 a `docs/ops/*`.
- Monorepo: `frontend/` (Astro 7, statika), `backend/` (zatím README + kontrakt `docs/api/registration.yaml`), `ops/`, `Makefile`, `CLAUDE.md`, `AGENTS.md`.
- Tokeny generované z front matter `DESIGN.md` (`npm run tokens`), kontrola kontrastu ≥ 7 : 1 pro textové páry; ručně psané tokeny elevace, světla, pohybu a okrajů v `tokens.css`.
- Deterministické textury (grain a fibre generované; karton z fotografie CC0 ambientCG Cardboard002 přes `tools/import-texture.ts`, původ v `public/textures/SOURCES.md`; AVIF/WebP/PNG) a okraje (torn/deckle/pinking proužky, zdrsněné hero tvary z lednového dema).
- Fonty Caveat Brush, Caveat a Nunito self-hostované přes Astro Fonts API s českým subsetem; `Layout.astro` s `lang="cs"` a `data-lighting="day"`.
- Materiály `Paper`, `Cardboard`, `Instax`, `DroneShot`, `GoProShot` se společným rozhraním a `PaperButton`; testy přes Astro Container API.
- Laboratoř `/lab/*` (jen s `LAB_ENABLED=1`) a stránka `lab/paper`; Playwright snímky v šířkách 390 / 1024 / 1440 do `frontend/lab-shots/`.
- Lint vymáhající DESIGN.md (Stylelint: barvy a radii jen přes tokeny, zákaz animace filter/mask/clip-path/box-shadow), ESLint, Prettier, Vitest.
- Docker: multi-stage image `web` (nginx + bezpečnostní hlavičky + redirecty starých URL), `docker-compose.yaml.dist` s profily `dev` a `observability`, `.env.dist`, papírová 404.
