# styles

Pořadí CSS vrstev (`@layer`): `tokens, base, components, utilities, lab`.

- `tokens.generated.css` — generuje `npm run tokens` z `../../DESIGN.md`. Neupravovat ručně.
- `edges.generated.css` — generuje `npm run edges` (`tools/generate-edges.ts`): URL a rozměry okrajových pásků a konců pásky. Neupravovat ručně.
- `tokens.css` — ručně psané tokeny, které spec design.md neumí (elevace, světlo, pohyb, okraje, textura, z, fokus).
- `base.css` — reset, typografické role, fokus. (Komponenta `Sheet` přijde s `lab/sheet`.)
- Komponenty mají styly u sebe (`<style>` v `.astro` nebo `materials.css`).

Stylelint hlídá barvy a radii přes tokeny (včetně zkratek `background`, `border`, `outline`) a zákaz animace `filter`/`mask`/`clip-path`/`box-shadow` i `transition: all`. Co lint neumí: `@keyframes` animující `filter`, a pravidlo „blur nad 10 px jen na statických prvcích“; každý `blur()` nad 10 px smí být jen v prvku s třídou `.static` a prochází review.
