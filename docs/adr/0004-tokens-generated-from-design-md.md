# ADR 0004: Tokeny se generují z front matter `DESIGN.md`

Datum: 2026-11-08. Stav: přijato.

## Kontext

`DESIGN.md` je ve formátu google-labs `design.md`: YAML front matter s tokeny (colors, typography, rounded, spacing, components) a próza s pravidly. Pokud by CSS tokeny žily zvlášť, rozešly by se s dokumentem, který čtou agenti i lidé.

## Rozhodnutí

- `frontend/tools/tokens-from-design.ts` čte `../DESIGN.md`, kontroluje kontrast povinných párů (≥ 7 : 1) a zapisuje `frontend/src/styles/tokens.generated.css`. Soubor se commituje a nikdy neupravuje ručně.
- Tokeny, které spec `design.md` neumí (elevace, světlo, pohyb, okraje, textura, z-pásma, fokus), jsou ručně v `frontend/src/styles/tokens.css` a jejich hodnoty vychází z `research/build-approach.md` § Token list draft.
- Fluidní velikosti písma (`clamp()`) jsou v tabulce v sekci Typography, protože spec přijímá jen pevné dimenze; generátor je čte odtud.

## Důsledky

- Změna barvy = úprava `DESIGN.md` + `make tokens`. Lint spec (`npx @google/design.md lint`) a kontrast test hlídají, že změna je přípustná.
- Generátor je testovaný (Vitest) a deterministický.
