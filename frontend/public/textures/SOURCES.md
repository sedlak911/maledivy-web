# Textury — původ

Všechny dlaždice jsou šedé, bezešvé, 1024 × 1024 (zobrazené na 512 px, tedy ostré na 2× displejích), centrované na střední šedou 0x80 (spread ≈ 12) a míchané přes `hard-light` nad barevným tokenem — průměrná barva papíru tak zůstává přesně barvou tokenu. Vznikají deterministicky přes `npm run textures`; výstupy se commitují. Formát per dlaždice podle měření: náhodné zrno přežívá lépe ve WebP (q80 ≈ 53 kB, 83 % σ) než v AVIF, fotografický karton je nejmenší jako AVIF q60 (≈ 85 kB). PNG je referenční výstup pro testy, stránka načítá jen ten lossy soubor.

| Dlaždice | Vznik | Zdroj | Licence |
|---|---|---|---|
| `grain-1024` | generovaná (`tools/generate-textures.ts`, seed 2027): formace papíru (2-D value noise 48 px ±5, 12 px ±4) + zrno (gauss σ 18, jednou rozmazané) + ~480 vláken | — | — |
| `fibre-1024` | totéž s trojnásobkem tmavších vláken (recyklovaný papír: parchment, sand) | — | — |
| `cardboard-1024` | fotografie převedená na šedou, high-pass (box blur r 48 px, 3 průchody, s přesahem přes okraj) a normalizace na sd 7 (`tools/import-texture.ts`) | [ambientCG Cardboard002](https://ambientcg.com/view?id=Cardboard002), 1K Color, uložena šedá v `tools/sources/cardboard002-ambientcg-1k.jpg` | CC0 1.0 |

Přidání další fotografické textury: stáhnout Color mapu pod CC0, uložit do `tools/sources/` (šedá, ≤ 1K, JPEG), přidat záznam do `TEXTURE_SOURCES` a řádek sem.
- `plastic-1024.webp` — generovaná (`tools/generate-textures.ts`): jen zrno (gauss σ 18), bez formace a vláken; dron a GoPro na 25 % opacity.
