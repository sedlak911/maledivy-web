# styles

Pořadí CSS vrstev (`@layer`): `tokens, base, components, utilities, lab`, deklarované v `Layout.astro`.

- Každé pravidlo leží v jedné z těchto vrstev, i v `<style is:global>`; mimo ně smí jen `@font-face`, `@property`, `@keyframes` a výjimky se zdůvodněním v `tools/layers.test.ts` (dnes `@view-transition`).
- `!important` se nepíše: co má vyhrát, jde do pozdější vrstvy nebo vyhraje selektorem (tentýž test).
- Každý token z `tokens*.css`, `edges.generated.css` a `motion.generated.css` někdo čte (`tools/dead-tokens.test.ts`). Nečtené smí zůstat jen tokeny, které si žádá formát `design.md`, se zdůvodněním v testu.

- `tokens.generated.css` — generuje `npm run tokens` z `../../DESIGN.md`. Neupravovat ručně.
- `edges.generated.css` — generuje `npm run edges` (`tools/generate-edges.ts`): URL a rozměry okrajových pásků a konců pásky. Neupravovat ručně.
- `motion.generated.css` — generuje `npm run motion` (`tools/generate-motion.ts`): křivka zhoupnutí `--ease-swing`. Neupravovat ručně.
- `tokens.css` — ručně psané tokeny, které spec design.md neumí (elevace, světlo, pohyb, okraje, textura, z, fokus).
- `base.css` — reset, typografické role, fokus a **velký list** (ADR 0016): `html`, `body` a obal `.page-sheet` v `Layout` mají barvu `paper-cream` a dlaždici `--tex-page` (tečkovaný recyklovaný papír `speckle-1024`) přes `hard-light` na síle `--tex-strength-page`. `.page-sheet` je `flow-root` se spodní mezerou nad patičkou a `overflow-x: clip` (konce průtrhu mimo stránku). Nad scénou mu natržený horní okraj dává `Hero.astro` (`::before` lem, `::after` papír). Celý povrch jsou tři řádky v `tokens.css` a barva `paper-cream` v `DESIGN.md`. Komponenta `Sheet` je jen sloupec obsahu bez vlastního papíru.
- `base.css` končí vrstvou `utilities`: pomocné třídy, které přebijí každé pravidlo komponenty bez ohledu na selektor (`.visually-hidden`).
- `base.css` dále nese fixové nadpisy: blok `@supports (background-clip: text) and (paint-order: stroke fill)` + `@media screen and (forced-colors: none)` (průhledný `color` jen tam, jinde platí plná barva z typografických rolí; hlídá `tools/marker-css.test.ts`).
- `print.css` — celý web na papíře (ADR 0052), ve vrstvě `utilities`. Říká, co na list nepatří a jak vypadá lísteček; jak na papíře leží jedna komponenta, píše se k ní do jejího vlastního `@media print`: pevný počet sloupců mřížkou, nikdy `columns`, `vw` ani media query na šířku. Safari měří okno, ne list, a mřížku přes hranu listu rozřízne.
- `view-transitions.css` — přechod mezi galerií a fotkou (`@view-transition`, jen bez reduced motion). Importují ho jen kusy, které vedou na fotku, a stránka fotky, ať ho úvodní stránka nenese zbytečně.
- Komponenty mají styly u sebe (`<style>` v `.astro` nebo `materials.css`). Přístroje mají vlastní `components/materials/devices.css`, který importují jen `DroneShot`, `GoProShot` a `DslrShot`: úvodní stránka žádný přístroj nemá a jejich styly by jí jen ukrajovaly z rozpočtu CSS.

Stylelint hlídá barvy a radii přes tokeny (včetně zkratek `background`, `border`, `outline`) a zákaz animace `filter`/`mask`/`clip-path`/`box-shadow` i `transition: all`. Co lint neumí: `@keyframes` animující `filter`, a pravidlo „blur nad 10 px jen na statických prvcích“; každý `blur()` nad 10 px smí být jen v prvku s třídou `.static` a prochází review.

## Tokeny hero

`--hero-*` patří jen koláži na první obrazovce (`src/components/hero/`, `Hero.astro`): délka trasy, perioda moře, rychlosti a stav smyček. `--z-hero-content` a `--z-hero-logo` řadí kusy uvnitř hero; `--z-page` je velký list, který vyjede mezi zadní a přední skupinou (ADR 0012, 0016). Noc, fáze dne a roční doby je přepisují přes `html[data-lighting]`, `html[data-phase]` a `html[data-season]` (ADR 0008).
