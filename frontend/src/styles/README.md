# styles

Pořadí CSS vrstev (`@layer`): `tokens, base, components, utilities, lab`.

- `tokens.generated.css` — generuje `npm run tokens` z `../../DESIGN.md`. Neupravovat ručně.
- `edges.generated.css` — generuje `npm run edges` (`tools/generate-edges.ts`): URL a rozměry okrajových pásků a konců pásky. Neupravovat ručně.
- `motion.generated.css` — generuje `npm run motion` (`tools/generate-motion.ts`): křivka zhoupnutí `--ease-swing`. Neupravovat ručně.
- `tokens.css` — ručně psané tokeny, které spec design.md neumí (elevace, světlo, pohyb, okraje, textura, z, fokus).
- `base.css` — reset, typografické role, fokus a **stůl** (ADR 0012, 0013): `html` i `body` mají `background-color: var(--paper-table)` (bez barvy na kořeni by se barva `body` propagovala na plátno a pseudoelementy by neměly co míchat). `body` a obal `.desk` (`components/Desk.astro`) sdílí jedno pravidlo: radiální spád světla a dlaždici desky (`--tex-table`, formace kreslicího papíru `formation-1024`, `--tex-table-size`, `hard-light` na síle `--tex-table-strength`). `::before` reliéf-stín (`multiply`) a `::after` reliéf-světlo (`screen`) mají neprůhlednost násobenou `--table-relief` (u papírového stolu 1), takže deska s vlastním povrchem je vypne jedním tokenem; obojí pod obsahem (`isolation: isolate`, `z-index: -1`). Celá deska jsou čtyři řádky v `tokens.css` a barva `paper-table` v `DESIGN.md`. (Komponenta `Sheet` přijde s `lab/sheet`.)
- `base.css` dále nese fixové nadpisy: blok `@supports (background-clip: text) and (paint-order: stroke fill)` + `@media screen and (forced-colors: none)` (průhledný `color` jen tam, jinde platí plná barva z typografických rolí; hlídá `tools/marker-css.test.ts`).
- `view-transitions.css` — přechod mezi galerií a fotkou (`@view-transition`, jen bez reduced motion). Importují ho jen kusy, které vedou na fotku, a stránka fotky, ať ho úvodní stránka nenese zbytečně.
- Komponenty mají styly u sebe (`<style>` v `.astro` nebo `materials.css`). Přístroje mají vlastní `components/materials/devices.css`, který importují jen `DroneShot`, `GoProShot` a `DslrShot`: úvodní stránka žádný přístroj nemá a jejich styly by jí jen ukrajovaly z rozpočtu CSS.

Stylelint hlídá barvy a radii přes tokeny (včetně zkratek `background`, `border`, `outline`) a zákaz animace `filter`/`mask`/`clip-path`/`box-shadow` i `transition: all`. Co lint neumí: `@keyframes` animující `filter`, a pravidlo „blur nad 10 px jen na statických prvcích“; každý `blur()` nad 10 px smí být jen v prvku s třídou `.static` a prochází review.

## Tokeny hero

`--hero-*` patří jen koláži na první obrazovce (`src/components/hero/`, `Hero.astro`): délka trasy, perioda moře, rychlosti a stav smyček. `--z-hero-content` a `--z-hero-logo` řadí kusy uvnitř hero; `--z-desk` je stůl, který vyjede mezi zadní a přední skupinou (ADR 0012). Noc, fáze dne a roční doby je přepisují přes `html[data-lighting]`, `html[data-phase]` a `html[data-season]` (ADR 0008).
