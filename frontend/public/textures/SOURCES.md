# Textury — původ

Dlaždice jsou (až na reliéf stolu, viz níže) šedé, bezešvé, 1024 × 1024 (zobrazené na 512 px, tedy ostré na 2× displejích), centrované na střední šedou 0x80 (spread ≈ 12) a míchané přes `hard-light` nad barevným tokenem — průměrná barva papíru tak zůstává přesně barvou tokenu. Vznikají deterministicky přes `npm run textures`; výstupy se commitují. Formát per dlaždice podle měření: náhodné zrno přežívá lépe ve WebP (q80 ≈ 53 kB, 83 % σ) než v AVIF, fotografický karton je nejmenší jako AVIF q60 (≈ 85 kB). PNG je referenční výstup pro testy, stránka načítá jen ten lossy soubor.

| Dlaždice | Vznik | Zdroj | Licence |
|---|---|---|---|
| `grain-1024` | generovaná (`tools/generate-textures.ts`, seed 2027): formace papíru (2-D value noise 48 px ±5, 12 px ±4) + zrno (gauss σ 18, jednou rozmazané) + ~480 vláken | — | — |
| `fibre-1024` | totéž s trojnásobkem tmavších vláken (recyklovaný papír: parchment, sand) | — | — |
| `cardboard-1024` | fotografie převedená na šedou, high-pass (box blur r 48 px, 3 průchody, s přesahem přes okraj) a normalizace na sd 7 (`tools/import-texture.ts`) | [ambientCG Cardboard002](https://ambientcg.com/view?id=Cardboard002), 1K Color, uložena šedá v `tools/sources/cardboard002-ambientcg-1k.jpg` | CC0 1.0 |
| `formation-1024` | fotografie (Color mapa) převedená na šedou, high-pass r 48, SD 6 (`tools/import-texture.ts`), AVIF q50; **formace stolu**, zobrazená na 701 px, aby perioda nebyla násobkem 512 px reliéfu | [ambientCG Paper001](https://ambientcg.com/view?id=Paper001), 1K Color, šedá v `tools/sources/paper001-ambientcg-1k.jpg` | CC0 1.0 |
| `relief-shade-1024`, `relief-light-1024` | **výjimka z pravidla šedé dlaždice na 0x80**: výšková (Displacement) mapa téhož papíru → Lambertovo stínování pro denní světlo (`--light-dx/dy` 0,55/0,85, z 0,7) → dolní propust σ 2 → high-pass r 24 → normalizace → rozdělení znaménka do dvou RGB dlaždic v plné amplitudě: stín bílá → `rgb(60 38 20)`, světlo černá → `rgb(253 252 247)`; na stránce přes `mix-blend-mode: multiply` / `screen` s opacitou 0,03 / 0,35 (`tools/generate-relief.ts`). 1024 texelů na 512 css px = 2 texely/px, ostré na 2× displejích, zrnitost 2–4 px. Jen WebP q12 (plná amplituda přežije, 98 % modulace; PNG 1 MB se nezapisuje, testy dlaždice staví samy). **Zapečené pro denní světlo**: jiný směr světla = zrcadlená sada | tamtéž, 1K Displacement, šedá v `tools/sources/paper001-ambientcg-1k-displacement.jpg` | CC0 1.0 |

Vlastní sken místo ambientCG (spec § 4.1, otázka 3): naskenovat papír na stolním skeneru při 300 dpi (lampa skeneru dává boční světlo), uložit šedou ≤ 1024 px jako `tools/sources/<name>-scan-1k.jpg`; pro reliéf buď druhý sken se světlem z jiné strany převedený na výšku, nebo přímo sken jako výšková mapa (světlé = vysoké). Zdroj se přepne v `TEXTURE_SOURCES.formation.file` a `RELIEF.height`; testy drží kalibraci.

Přidání další fotografické textury: stáhnout Color mapu pod CC0, uložit do `tools/sources/` (šedá, ≤ 1K, JPEG), přidat záznam do `TEXTURE_SOURCES` a řádek sem.
- `plastic-1024.webp` — generovaná (`tools/generate-textures.ts`): jen zrno (gauss σ 18), bez formace a vláken; dron a GoPro na 25 % opacity.
