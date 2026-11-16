# Textury — původ

Dlaždice jsou (až na reliéf stolu, viz níže) šedé, bezešvé, 1024 × 1024 (zobrazené na 512 px, tedy ostré na 2× displejích), centrované na střední šedou 0x80 (spread ≈ 12) a míchané přes `hard-light` nad barevným tokenem — průměrná barva papíru tak zůstává přesně barvou tokenu. Vznikají deterministicky přes `npm run textures`; výstupy se commitují. Formát per dlaždice podle měření: náhodné zrno přežívá lépe ve WebP než v AVIF, fotografický karton je nejmenší jako AVIF. Kvalita jde dolů jen po laťku zrna z testů (≥ 80 % σ, karton ≥ 95 %): grain, fibre a plastic WebP q40 (72, 73 a 72 kB, 83,0 / 83,5 / 82,2 % σ), karton AVIF q45 (63 kB, 101,5 % σ), speckle q60 a marker q70 beze změny (plán 7B, rozhodnutí 5). PNG je referenční mezistupeň (leží v `src/assets/textures/`, ne v `public/`, aby se nenasazoval), stránka načítá jen ten lossy soubor.

| Dlaždice | Vznik | Zdroj | Licence |
|---|---|---|---|
| `grain-1024` | generovaná (`tools/generate-textures.ts`, seed 2027): formace papíru (2-D value noise 48 px ±5, 12 px ±4) + zrno (gauss σ 18, jednou rozmazané) + ~480 vláken | — | — |
| `fibre-1024` | totéž s trojnásobkem tmavších vláken (recyklovaný papír: parchment, sand) | — | — |
| `speckle-1024` | generovaná (`tools/generate-textures.ts`, seed 2027): **velký list** (ADR 0016), recyklovaný papír podle starého návrhu: mráčkování 100 px ±7 a 25 px ±3, zrno σ ≈ 4, ~1100 tmavých zrníček (0,4–2 px, −40…−100), ~880 světlých (0,5–2,3 px, +30…+80) a ~320 zatočených vláken 4–18 px, nakonec vycentrovaná na 0x80. WebP q60, PNG se nezapisuje (nic ho nečte). Textury starého návrhu (`../maledivy/demo-frontend/app/public/images/paper-elements/`) mají neznámý původ a nepoužívají se | — | — |
| `cardboard-1024` | fotografie převedená na šedou, high-pass (box blur r 48 px, 3 průchody, s přesahem přes okraj) a normalizace na sd 7 (`tools/import-texture.ts`) | [ambientCG Cardboard002](https://ambientcg.com/view?id=Cardboard002), 1K Color, uložena šedá v `tools/sources/cardboard002-ambientcg-1k.jpg` | CC0 1.0 |
| `marker-1024` | **výjimka z pravidla šedé dlaždice na 0x80**, generovaná (`tools/generate-textures.ts`, seed 2027): vlasy opotřebené fixy pro nadpisy, ~1100 tahů ve svazcích 3–6 s nerovnými rozestupy, 0,6–1,6 em dlouhé, 0,008–0,02 em tenké, plochý průřez, zúžené konce, směr 82° ± 12°, strop +10 úrovní, suché pruhy +2…5 na 15 % plochy; `hard-light` nad `ink-navy` z `DESIGN.md` je **zapečený**, dlaždice je neprůhledná. WebP q70, zobrazená na 8 em. Nejhorší pixel souboru ≥ 7 : 1 na parchmentu se zrnem −3 hlídá test. PNG se nezapisuje | — | — |
| `relief-shade-1024`, `relief-light-1024` | **výjimka z pravidla šedé dlaždice na 0x80**: výšková (Displacement) mapa téhož papíru → Lambertovo stínování pro denní světlo (`--light-dx/dy` 0,55/0,85, z 0,7) → dolní propust σ 2 → high-pass r 24 → normalizace → rozdělení znaménka do dvou RGB dlaždic v plné amplitudě: stín bílá → `rgb(60 38 20)`, světlo černá → `rgb(253 252 247)`; na stránce přes `mix-blend-mode: multiply` / `screen` s opacitou 0,02 / 0,22 (`tools/generate-relief.ts`). 1024 texelů na 512 css px = 2 texely/px, ostré na 2× displejích, zrnitost 2–4 px. Jen WebP q12 (plná amplituda přežije, 98 % modulace; PNG 1 MB se nezapisuje, testy dlaždice staví samy). **Zapečené pro denní světlo**: jiný směr světla = zrcadlená sada | tamtéž, 1K Displacement, šedá v `tools/sources/paper001-ambientcg-1k-displacement.jpg` | CC0 1.0 |

Vlastní sken místo ambientCG (spec § 4.1, otázka 3): naskenovat papír na stolním skeneru při 300 dpi (lampa skeneru dává boční světlo), uložit šedou ≤ 1024 px jako `tools/sources/<name>-scan-1k.jpg`; pro reliéf buď druhý sken se světlem z jiné strany převedený na výšku, nebo přímo sken jako výšková mapa (světlé = vysoké). Zdroj reliéfu se přepne v `RELIEF.height`; testy drží kalibraci.

Přidání další fotografické textury: stáhnout Color mapu pod CC0, uložit do `tools/sources/` (šedá, ≤ 1K, JPEG), přidat záznam do `TEXTURE_SOURCES` a řádek sem.
- `plastic-1024.webp` — generovaná (`tools/generate-textures.ts`): jen zrno (gauss σ 18), bez formace a vláken; dron a GoPro na 25 % opacity.

Po povýšení `sharp`, v tomto pořadí:

1. `cd frontend && npx vitest run tools/generate-textures.test.ts tools/import-texture.test.ts` nad commitnutými PNG. Porovnávají se dekódované pixely, ne bajty: grain, fibre a plastic přesně (kreslí je JS, PNG je bezztrátové), lepenka z JPEG s tolerancí na zaokrouhlení dekodéru.
2. Projde-li, pixely dlaždic jsou stejné; až pak `npm run textures`. Generátor přepisuje i PNG, takže po něm by test srovnal dlaždici sama se sebou a prošel vždy.
3. Změněné WebP a AVIF jdou do commitu s verzí `sharp` ve zprávě.
4. Spadne-li test pixelů, změnila se dlaždice: prohlédni ji v labu, než ji přepíšeš.

Logo a reliéf test pixelů nemají (rastrují se uvnitř `sharp`), jejich změnu ukáže `git diff` a lab.
