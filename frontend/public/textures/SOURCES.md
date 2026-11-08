# Textury — původ

Všechny dlaždice jsou šedé, bezešvé, 512 × 512, násobí se (`multiply`) přes barevný token. Vznikají deterministicky přes `npm run textures`; výstupy se commitují.

| Dlaždice | Vznik | Zdroj | Licence |
|---|---|---|---|
| `grain-512` | generovaná (`tools/generate-textures.ts`, seed 2027) | — | — |
| `fibre-512` | generovaná (`tools/generate-textures.ts`, seed 2027) | — | — |
| `cardboard-512` | fotografie převedená na šedou a normalizovaná (`tools/import-texture.ts`, cíl mean 0xD8, sd 11) | [ambientCG Cardboard002](https://ambientcg.com/view?id=Cardboard002), 1K Color, uložena šedá v `tools/sources/cardboard002-ambientcg-1k.jpg` | CC0 1.0 |

Přidání další fotografické textury: stáhnout Color mapu pod CC0, uložit do `tools/sources/` (šedá, ≤ 1K, JPEG), přidat záznam do `TEXTURE_SOURCES` a řádek sem.
