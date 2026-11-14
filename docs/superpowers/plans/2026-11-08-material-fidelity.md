# Material Fidelity Implementation Plan

**Stav:** hotovo (main ea2fdb2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Lab/paper přestane číst jako „CSS boxy s šumem“: každý list má nůžkový obrys, okraje jsou fBm místo sinusů, textura nemění barvu tokenu, stíny vycházejí z `--light-*`, karton má dvě zkosené hrany, páska je matná washi, fotografické objekty mají správné materiály.

**Architecture:** Vše zůstává CSS + build-time SVG. Generátory v `frontend/tools/` dostanou fBm a nůžkový řez; Paper/Cardboard nesou stín jen jako `drop-shadow` na `.m__lift` (clip-path ruší box-shadow), box-shadow dvojčata zůstávají pro rámečky fotek. Texturová dlaždice je centrovaná na 0x80 a míchá se `soft-light`, takže průměrná barva = token.

**Tech Stack:** Astro 7, Vitest, Playwright, sharp, TypeScript.

**Spec:** `DESIGN.md` (sekce Paper & Texture, Elevation & Depth, Materials, Components) + review 2026-11-08 (vizuální, Opus) — nálezy 1–25 níže odkazované jako R1…R25.

## Global Constraints

- Barvy jen z tokenů, radius jen `--rounded-*`; nikdy transition na filter/mask/clip-path/box-shadow.
- Lift 4–5 statický. Text jen na Paper, grain pod textem ≤ 0,15 (nově: luminance σ ≤ 2 %).
- Vše generované deterministické podle seedu a commitované.
- Próza česky, kód anglicky.

## Rulings (rozpory ve spec, rozhodnuto zde)

- Stůl je **krémový papír** (Layout vyhrává nad Overview); Overview se přeformuluje.
- Páska je **matná washi** `rgb(244 238 222 / .62)`, ne žlutá — jediná žlutá je CTA.
- Instax smí mít `rounded-soft` (3 px) — skutečný instant print má zaoblené rohy; výjimka zapsaná v § Shapes.
- Hero tvary (slunce s paprsky, list s zářezy, pláž) a reálné fotky řeší `lab/hero` a obsah; tady ne (R24, část R25).

## Review Focus

1. Vnořené materiály po přechodu na clip-path + drop-shadow (test z foundation zůstává zelený).
2. Mean-preserving textura: průměrná barva CTA ±ΔE 2 od `#F6C445` (Playwright pixel test).
3. Dvojčata stínů drop-shadow/box-shadow mají stejné offsety, blur a alfy (vitest nad tokens.css).
4. Torn profil: peak-to-peak 6–10 px, žádná dominantní perioda (autokorelace), STEP 1.
5. Nůžkový polygon: 8–12 bodů, odchylky ≤ 1,4 px, deterministický podle seedu.

---

### Task 1: fBm okraje, nůžkový řez, rim strips (R2, R11, R14, R15, R20, R21)

**Files:** `frontend/tools/lib/noise.ts` (+`fbm1d`), `frontend/tools/generate-edges.ts`, `frontend/tools/generate-edges.test.ts`, `frontend/src/styles/tokens.css` (depth tokens, strip vars), `frontend/public/edges/*`.

- fBm oktávy 256/128/64/32/16/8/4 px, amplituda ∝ period^0.75, normalizace na ~8 px p-p, oktávy ≤ 8 px ≤ 1,5 px; 2–4 „bites“ na 640 px (3–5 px hluboké, asymetrické). `--edge-torn-depth: 12px`.
- Deckle: fBm 48/24/12/6/3, 4 px p-p, druhá cesta 1,5 px ven s `fill-opacity=".45"`; strip výška 6 px, `--edge-deckle-depth: 6px`. Bez rimu.
- Pinking: perioda 8 px, hloubka 4 px, `--edge-pinking-depth: 5px`.
- Rim strips `torn-rim-{top,bottom}-{1,2,3}.svg`: rim = paper − (1 + 3·fbm_slow) − 0,8·|slope|, vlákna 0,4 px.
- Taper amplitudy na 30 % v posledních 12 px každého stripu.
- Shapes: `designWidthPx` per shape; cut = rovné úseky 18–48 px s kinky ±0,5 px; torn = fBm + `<name>.torn-rim.svg`.
- Export `cutPolygon(seed, w?, h?): string` (CSS polygon s px/% souřadnicemi, rohy 0,4–1,4 px, jeden lom na stranu v 30–70 %).
- Tests: p-p amplitude v rozsahu; autokorelace při lagu 107 px < 0,3; STEP 1 (počet bodů = width+1); pinking úhel ~90°; cutPolygon deterministický, ≤ 1,4 px.

### Task 2: Textura a světlo jako jeden systém (R3, R6, R9, R13, R17)

**Files:** `frontend/tools/generate-textures.ts` (+test), `frontend/tools/import-texture.ts` (high-pass), `frontend/src/styles/tokens.css`, `frontend/src/styles/base.css`, `frontend/tools/tokens-css.test.ts` (nový: dvojčata stínů), `DESIGN.md` (§ Paper & Texture, § Elevation).

- Grain: formation (2-D value noise 48 px ±4, 12 px ±3) + tooth (σ 4) + ~120 vláken; centrováno na 0x80; `--tex-blend: soft-light`; 1024 px dlaždice při `background-size: 512px`.
- `--tex-strength-table: .25`, `--tex-strength-deco: .6`, text .15 zůstává (σ ≤ 2 %).
- Cardboard tile: high-pass (σ 48) → mean 0x80 (soft-light), sd 7.
- Světlo: `--light-dx: .55; --light-dy: .85`; ambient offset D = 1.5/3/5.5/10/18 px, blur 2/4/9/16/30, α .20/.22/.22/.22/.24; kontakt `0 0 .5px α.30` … `0 1px 3px α.20`; lift 0 `0 0 0 .5px α.10`. Drop-shadow i box-shadow z týchž čísel (test).
- `--measure: 28em`.
- Tokens: `paper-kraft #C49A6C`, `plastic-graphite #3B3D40`, `plastic-graphite-dark #26282A` v DESIGN.md.

### Task 3: Paper/Cardboard s clip-path a zkosenou hranou (R1, R4, R5)

**Files:** `frontend/src/components/materials/{Paper,Cardboard}.astro`, `materials.css`, `materials.test.ts`, `frontend/src/lab/paper.astro`.

- Paper sheet `edge-cut`: `--cut: polygon(...)` ze `cutPolygon(seed)`; `clip-path: var(--cut)` na `.m__paper`; stín všech Paper/Cardboard na `.m__lift` přes `--lift-N`.
- Cardboard: `.m__edge` → dvě plochy `.m__edge-left` (`brightness(.9)`, svislé linky) a `.m__edge-bottom` (`brightness(.62)`, flute tile SVG 6×5 px mezi dvěma linery), mitred polygony; výchozí barva `kraft`.
- Lab: text na kartonu jen jako Paper štítek; střídat tiltSign.

### Task 4: PaperButton a páska (R7, R8, R16)

**Files:** `frontend/src/components/PaperButton.astro`, `materials.css` (tape), `frontend/public/edges/tape-{left,right}-1.svg`, `DESIGN.md` (§ Components Tlačítko, tabulka okrajů — páska).

- `span.paper-button__lift` statický s `filter: var(--lift-2)`, hover `--lift-3`, active `--lift-1` (bez transition); hover `translate` na `.paper-button`.
- `--btn-cut` polygon jednou; `::before` pryč.
- Stitch: SVG rect inset 6 px, `stroke-dasharray 5 3.5`, width 1.5, round caps, barva `color-mix(in oklab, var(--btn-paper), var(--ink) 40%)`.
- Páska: washi barva, rovné dlouhé hrany, utržené krátké konce (masky left/right), `top: 0; translate: -50% -50%`, stín přes `filter: var(--lift-1)` na statickém wrapperu.

### Task 5: Fotografické objekty (R10, R12, R19)

**Files:** `materials.css`, `Instax.astro` (figcaption jako dítě figure, `<Picture>` avif+webp, lift check), `GoProShot.astro`, `DroneShot.astro`, `DESIGN.md` (§ Shapes výjimka, Materials řádky).

- Instax: gloss radial u světla (.16), shade .035, foto `inset 0 0 0 .5px shadow/.22`, rám `rounded-soft`.
- GoPro: graphite case, lens 34 % výšky v hranatém pouzdru radius 6 px (`--rounded-gopro`), bevel.
- Drone: graphite bezel 3 %/9 % brada, screen border 2 px, HUD kompasové značky `plastic`-světlé; bez textu.

### Task 6: Lab, typografie, DESIGN rozpory (R18, R22, R23, R25 část)

**Files:** `frontend/src/lab/paper.astro`, `lab.css`, `base.css`, `DESIGN.md`.

- `hyphens` jen na `.body/.body-sm` + `hyphenate-limit-chars: 8 4 4; text-wrap: pretty`.
- Swatch popisky pod vzorkem (`.note`, nowrap); labely bez „·“ řetězců.
- Koláž buňka: deep torn sheet > cream card > instax s páskou přes oba > CTA. Deep panel jako `Paper color="deep" edge="torn"`. Type specimen gap `--space-l`, display-lg přidán.
- DESIGN.md: Overview stůl = krémový papír; páska washi; Instax radius výjimka.

### Task 7: Snímky + druhé review

- `make lint && make test && make shots`, prohlédnout výřezy; nový Opus review stejnou osnovou; nálezy `must/should` → další pass.

---

## Druhé kolo (review 2 → nálezy B1–B14 + zbytky 1, 10, 12, 20)

### Task 8: Viditelná textura (B1)
- `--tex-blend: hard-light`; dlaždice se spreadem ≈ 12 (formace ±14, zrno σ 18); síly table .12, text .25, deco .6. Probe tolerance ±4 zůstává. DESIGN/CLAUDE: „hard-light, průměr = token“.

### Task 9: Stíny, páska, deckle, instax, GoPro (B6, B2, B10, B11, 10, 12)
- drop-shadow blur = box-shadow blur / 2 (Chromium σ vs. box); test v `tokens-css.test.ts`.
- Páska bez filtru, `rgb(236 241 236 / .82)`, fibre dlaždice, inset linky na dlouhých hranách, konce 8 px / 3 varianty.
- Deckle: opaque, amplituda 2,5 px + vlasy 1–1,5 px; světlé „peří“ jako rim vrstva (deckle-rim) tónovaná papírem.
- Instax: foto bg `paper-gloss`, hairline na `::after`, diagonální pruh .12, catch-light rámu, radius 8 px (výjimka v DESIGN). GoPro sklo grafitové.

### Task 10: Okraje (B7, B3, B4, B8, 1, 20)
- `generate-edges.ts` emituje `src/styles/edges.generated.css` se všemi `--edge-*` url tokeny; vitest: každá proměnná z `materialStyle` existuje.
- Stripy 1920 px, `mask-repeat: round`; taper na obou koncích.
- Rim: mezera `max(0, 4·wander − 1.3) + .8·slope` (≈ 40 % hrany bez jádra), barva `color-mix(paper 30 %, paper-rim)`.
- Flute `M0 2.5 Q1.5 .7 3 2.5 T6 2.5`, linery 0,5 / 4,5.
- `cutOutline(seed)` v % strany (0,5–1 %), 3 tahy na stranu, nicky 0,5–1 px; vrací rohy pro `--face-left/--face-bottom`. Coconut designWidth 118.

### Task 11: Seedy a 404 (B13, B9, B12)
- Seed = hash(cesta stránky) + index v `Astro.locals`; výchozí `tiltSign` střídavý ze seedu; test sousedů.
- 404: kraft, padding 0, list přesahuje roh, mezera pod nadpisem.

### Task 12: Sazba a drift (B5, B14)
- Integrace `astro:build:done`: nezlomitelné mezery za jednopísmennými předložkami a mezi číslem a jednotkou (jen v textových uzlech).
- DESIGN.md: smazat žlutou řádku pásky, názvy souborů, hodnoty okrajů/odlesků podle kódu.

### Task 13: Snímky + třetí review

---

## Třetí kolo (review 3 → nálezy C1–C17)

Verdikt review 3: v běžné velikosti už fyzické objekty; při zoomu se prozradí opakování (stejný grain na každém kusu, neprůhledná páska, lem jako obrys, vlákna v řadě).

### Task 14: Grain po kusech, plast, méně skvrn (C1, C5, C13)
- `materialStyle`/`tapeStyle`/tlačítko emitují `--tex-offset: Xpx Ypx` ze seedu (0–511); všechny texturové vrstvy čtou `background-position: var(--tex-offset, 0 0)`.
- Dlaždice grain/fibre: formace ±5/±4 (skvrny ≤ 1,5 SD), zrno σ 20; nová dlaždice `plastic-1024.webp` (jen zrno, bez formace a vláken); dron i GoPro: `::before` s plastem na opacity .25 + spád světla 135° (bílá .04 → stín .07).

### Task 15: Páska jako jeden tvar (C2)
- `tape-{1,2,3}.svg` = celá maska (rovné dlouhé hrany, utržené konce 6–9 zubů 0,8–2 px, sklon 8–20°), `mask-size: 100% 100%`; barva `rgb(236 241 236 / .55)`; vlákna na `::before` s `mix-blend-mode: hard-light; opacity: .12`.

### Task 16: Utržené tvary a vlákna (C3, C4, C14, C15)
- `tornSamples`: stejný recept jako proužky (hrubá 5,5 + jemná 2,5 px p-p, 2–4 kousnutí), lem jen v úsecích (`max(0, 4·wander − 1,3) + 0,8·slope`).
- Vlákna lemu: úhel ±40°, délka lognormální 0,4–2,5 px, rozestup ~4 px, 70 % uvnitř úseků lemu.
- `roughenPath('cut')`: segmenty 8–24 px prohnuté 0,3–0,6 px; zlomy listu `min(P% + Qpx, 2px)`.

### Task 17: Světlo a stín (C6, C7, C8)
- Stůl: radiální spád od světla (`rgb(var(--shadow-rgb)/0)` → `/.06`) v `body`.
- Alfa stínů `calc(α * var(--shadow-gain, 1))`; `.on-dark { --shadow-gain: 1.6 }`.
- Lift 3/4/5: box blur 6/12/22, drop 3/6/11, α +.02; DESIGN tabulka.

### Task 18: Detaily objektů (C9, C10, C11, C12)
- Flute jako stínované oblouky (generovaný `flute.svg`, perioda ±8 %, 1 z 15 zmáčknutý), linery světlé 0,5 px; levá plocha s nepravidelnými linkami.
- GoPro sklo ploché: tmavnutí ke středu, kroužky 55/78 %, srpkový catch-light + tečka.
- Instax: pruh 35–40° s jednou ostrou hranou přes rám i fotku; okno s ostrou linkou 0,5 px.
- Nit sekundárního tlačítka k `wood`; světlý 0,4 px odlesk nitě.

### Task 19: 404, sazba, lab, čtvrté review (C16, C17, lab)
- 404: list vsazený (karton padding `space-m`, list lift 2, posun 8/−6 px).
- `nbsp`: „roku 2026“, „let 2026“ váže číslo k předchozímu slovu.
- Lab: `nowrap` na rozsazích, žádný přetok na desktopu.
- `make lint && make test && make shots`, čtvrté Opus review.

---

## Čtvrté kolo (review 4 → nálezy D1–D12)

### Task 20: Rekvizity (D1, D2, D5, D7)
- `flute.svg` s `width`/`height` (intrinsic size), bez `preserveAspectRatio`; perioda 6 px na každé šířce.
- Páska `rgb(252 251 246 / .5)`, vlákna 35 %, světlá linka na osvětlené dlouhé hraně.
- Plast: `::before` jen dlaždice; spád světla jako normální vrstva rámu.
- Sklo GoPro `circle closest-side`; bevel pouzdra .25.

### Task 21: Variace (D3, D4, D6, D8, D9)
- Proužky: `repeat-x` 1920 px + seedovaný `--strip-x` (0–1919) na pásku i lem.
- Páska: `tapeStyle` dává rotaci (−7…+5°, ne ±1°), left 38–62 %, šířku 28–40 %.
- Nůžkové tahy 6–14 px, zlom 0,25 px (kokos na mobilu bez facet).
- 404: rovnoměrné vsazení (posun 2/−2 px). Nit primárního tlačítka k `wood` 50 %.

### Task 22: Spec a lab (D11, D12, lab)
- DESIGN: pravidlo blur (σ drop ≤ 0,6 × D), `rounded.soft` pro obrazovky zařízení, nit k wood.
- Lab: výřezy sekcí s okrajem 24 px, kokosy ve 3 sloupcích, koláž na mobilu s přesahem fotky, label tlačítka `text-wrap: balance`.

### Task 23: Snímky + páté review (potvrzení)
