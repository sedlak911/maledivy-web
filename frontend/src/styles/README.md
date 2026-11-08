# styles

Pořadí CSS vrstev (`@layer`): `tokens, base, components, utilities, lab`.

- `tokens.generated.css` — generuje `npm run tokens` z `../../DESIGN.md`. Neupravovat ručně.
- `tokens.css` — ručně psané tokeny, které spec design.md neumí (elevace, světlo, pohyb, okraje, textura, z, fokus).
- `base.css` — reset, typografické role, `.sheet`, fokus.
- Komponenty mají styly u sebe (`<style>` v `.astro` nebo `materials.css`).

Stylelint hlídá barvy a radii přes tokeny a zákaz animace `filter`/`mask`/`clip-path`/`box-shadow`. Pravidlo „blur nad 10 px jen na statických prvcích“ nelze zapsat jako lint; každý `blur()` nad 10 px musí být ve třídě s příponou `--static` a prochází review.
