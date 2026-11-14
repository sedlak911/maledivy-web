# Fáze C — Identita (logo a fixové nadpisy) Implementation Plan

**Stav:** hotovo (main ab6c4cb)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Logo MALEDIVY jako sprej na bílém štítku vystřiženém nůžkami a nalepeném na karton (varianta A, v labu i varianta D), generované při buildu z vyčištěného zdrojového SVG; nadpisy Caveat Brush s texturou fixy přes `background-clip: text`; nová lab stránka `lab/brand`.

**Architecture:** Dva build-time generátory ve stylu `generate-edges`/`generate-relief` (sharp, deterministický seed, výstupy v gitu): `tools/generate-logo.ts` rasterizuje zdrojové SVG, vyčistí ho (ostrůvky, otevření), spočítá SDF a z něj sprejové pole a siluetu štítku (dilatace + uzavření + marching squares + Douglas–Peucker + nůžkový `roughenPath`), složí inkoust nad grainovaný `paper-rim` a zapíše AVIF/WebP ve třech šířkách pro nav a hero + `logo.generated.json` + `logo-flat.svg`. Nový druh dlaždice `marker` v `generate-textures` jen zesvětluje (0x80–0x90) a leží nad plnou navy výplní nadpisů ořezanou glyfy; plný navy lem `-webkit-text-stroke` + `paint-order`. Komponenta `Logo.astro` je `Cardboard` deska se štítkem `<picture>`; žádné světlo zapečené do obrázku kromě vlastní siluety štítku (stín štítku a fazety desky čtou tokeny).

**Tech Stack:** Astro 7 (Container API testy), sharp (raster SVG, composite, resize, AVIF/WebP), vlastní `tools/lib` (EDT, morfologie, marching squares, DP), Vitest, Playwright, Stylelint/ESLint/Prettier, `@google/design.md` lint.

**Spec:** `docs/superpowers/specs/2026-11-08-collage-depth-design.md` § 4.7 (+ § 5 řádek „přestřik, fixové tahy“, § 8 odpovědi 1, 2, 7).

## Global Constraints

- Próza `.md` česky; identifikátory, komentáře, commit messages anglicky; commity konvenční s `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>` (CLAUDE.md).
- Barvy jen přes `var(--…)`; žádná `transition`/`animation` na `filter`, `mask*`, `clip-path`, `box-shadow`; žádný runtime SVG filtr (`feTurbulence`) ani na statických nadpisech; žádný `text-shadow` na nadpisech (spec § 4.7).
- Nic nečte světlo napevno (`tools/light-audit.test.ts`); stín jen z `--lift-N`/`--sheet-lift-N`, barva `rgb(60 38 20 / α)`; `cast-N` = lift − onLift.
- Text jen na papíru: inkoust loga leží na štítku `paper-rim`, nikdy přímo na kraftu (kontrast na kraftu 6,35 : 1, na štítku 15,8 : 1).
- Generované assety deterministické podle seedu, commitované; původ zdrojů dokumentovaný. Zdrojové logo je vlastní asset majitele (`../dt-maledivy-demo-frontend/images/logo.svg`), kopie v `src/assets/brand/logo-source.svg`; nikdy nic z `git/contracts-service/`.
- Rozpočty: nav ≤ 10 kB AVIF / 16 kB WebP; hero ≤ 40 kB AVIF / 65 kB WebP; `marker-1024.webp` ≤ 28 kB; CSS fixových nadpisů ≈ 0,8 kB gzip.
- Kontrast: nejhorší pixel nadpisu ≥ 7 : 1 (vázaný případ parchment s grainem −3 a dlaždicí +16 → 7,09 : 1); inkoust/štítek loga ≥ 15 : 1.
- Nav: deska ≈ 236 × 58 px v 72 px pruhu, štítek 46 px, `--edge-cardboard: 3px`, deska lift 3 `tilt-sm` +1,25°, štítek lift 4 na desce (cast Δ1) `tilt-xs` opačné znaménko. Hero: deska `clamp(18.75rem, 62vw, 52rem)`, padding 3,5 %, lift 4 statický. Navigace ukazuje jen MALEDIVY, hero celý lockup.
- Klientský JS: žádný (ADR 0002); fallback bez `@supports` = plný `color`.
- Dev server běží na 4321 (nespouštět znovu); Playwright staví dist na 4399; `prettier` spouštět z `frontend/`.

## Review Focus

1. **Vnořené inline prvky v nadpisu** (`<small>`, `<a>`, `<em>`, lab `h2 > small`): `color: transparent` se dědí, dítě bez vlastní výplně zmizí. Očekávání: potomci nadpisu dostanou zpět čitelnou barvu. Test v Tasku 6 (CSS test + Playwright sonda na `small`).
2. **Tisk a `forced-colors`**: průhledný text s `background-clip` se v tisku nebo v režimu vysokého kontrastu nevykreslí. Očekávání: `@media print` i `forced-colors: active` vrací plný `color`. Test v Tasku 6 (Playwright `emulateMedia`).
3. **Hero LCP a CLS**: `<img>` bez rozměrů skáče, lazy loading zpozdí LCP. Očekávání: `width`/`height` z `logo.generated.json`, `fetchpriority="high"`, `loading="eager"` u hero; nav `loading="eager"` (nad ohybem). Test v Tasku 5.
4. **Prohlížeč bez AVIF**: `<picture>` musí nabídnout WebP a `<img src>` WebP. Očekávání: žádný prázdný obrázek. Test v Tasku 5 (Container: pořadí `<source>`, `img src` končí `.webp`).
5. **Štítek na nakloněné desce**: štítek je rastr s průhlednými rohy; deska pod ním musí být krytá a stín štítku (`--lift-1`) musí sledovat polygon štítku, ne jeho obdélník. Očekávání: `drop-shadow` na statickém wrapperu, ne `box-shadow`. Test v Tasku 7 (Playwright: 12 bodů těsně za polygonem světlejší než deska, filtr obsahuje `drop-shadow`).

---

### Task 1: Rastrové primitivy (`tools/lib/raster.ts`)

**Files:**

- Create: `tools/lib/raster.ts`, `tools/lib/raster.test.ts`

**Interfaces:**

- Produces: `export interface Mask { data: Uint8Array; width: number; height: number }` (1 = popředí); `export function labelComponents(m: Mask): { labels: Int32Array; count: number; areas: number[] }` (4-sousednost); `export function removeIslands(m: Mask, minShare: number): Mask` (odstraní komponenty s plochou < minShare × plocha popředí); `export function countHoles(m: Mask): number` (komponenty pozadí nedotýkající se okraje); `export function distanceTransform(m: Mask): Float32Array` (Felzenszwalb–Huttenlocher euklidovská vzdálenost k nejbližšímu pixelu popředí, 0 uvnitř); `export function signedDistance(m: Mask): Float32Array` (kladná vně, záporná uvnitř: `dt(m) − dt(invert(m))`); `export function dilate(m: Mask, r: number): Mask`, `erode`, `open`, `close` (přes `distanceTransform`, prah `≤ r`); `export function fillHoles(m: Mask): Mask`.

- [ ] **Step 1: Failing tests** (`raster.test.ts`): maska 64×64 s obdélníkem 20×10, kruhem r 6 a dvěma ostrůvky 1 px:

```ts
it('labels components with areas; removeIslands drops the two 1 px specks and keeps 2 shapes', ...)
// expect(labelComponents(m).count).toBe(4); removeIslands(m, 0.0005) → count 2, area equals rect + circle ± 0
it('distance transform is euclidean: the centre of the 20×10 rectangle is 5 px from the edge, corners outside grow as hypot', ...)
// expect(dt[cy*w+cx]).toBe(0) inside; outside point (x0−3, y0−4) → toBeCloseTo(5, 5)
it('signedDistance is negative inside, zero on the boundary pixel, positive outside', ...)
it('open with r 1 removes 1 px protrusions but keeps a 3 px bar; close with r 2 bridges a 3 px gap', ...)
it('fillHoles fills a ring; countHoles reports 1 before and 0 after', ...)
```

- [ ] **Step 2: Run** `npx vitest run tools/lib/raster.test.ts` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `raster.ts` (EDT po řádcích a sloupcích s parabolami — Felzenszwalb; `labelComponents` dvouprůchodový nebo zásobníkový flood fill).
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `feat(tools): raster primitives — components, islands, EDT, morphology, holes`.

---

### Task 2: Kontury (`tools/lib/contour.ts`)

**Files:**

- Create: `tools/lib/contour.ts`, `tools/lib/contour.test.ts`

**Interfaces:**

- Consumes: `Mask` z Tasku 1.
- Produces: `export type Pt = [number, number]`; `export function marchingSquares(m: Mask): Pt[][]` (uzavřené obrysy v pixelových souřadnicích, vnější i vnitřní, orientace vnější proti směru hodinových ručiček); `export function polygonArea(p: Pt[]): number` (se znaménkem); `export function largestOutline(m: Mask): Pt[]` (obrys s největší |plochou|); `export function douglasPeucker(p: Pt[], epsilon: number): Pt[]` (uzavřený polygon); `export function toPathD(p: Pt[], scale = 1, decimals = 2): string` (`M… L… Z`).

- [ ] **Step 1: Failing tests**: čtverec 10×10 → `largestOutline` plocha 100 ± 0; kruh r 20 → obvod bodů ≈ 2πr ± 10 % a po `douglasPeucker(…, 1)` ≤ 40 bodů, plocha ±3 %; prstenec → `marchingSquares` vrátí 2 obrysy opačné orientace; `toPathD` začíná `M` a končí `Z`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(tools): marching squares and Douglas–Peucker for build-time outlines`.

---

### Task 3: Logo pipeline — čištění, SDF, sprej, štítek (`tools/generate-logo.ts`)

**Files:**

- Create: `src/assets/brand/logo-source.svg` (kopie `../../dt-maledivy-demo-frontend/images/logo.svg`, viewBox `0 0 4000 800`, fill `#211E20`), `tools/generate-logo.ts`, `tools/generate-logo.test.ts`
- Modify: `tools/lib/noise.ts` (nic nového, jen import `mulberry32`, `gaussian`)

**Interfaces:**

- Consumes: Task 1 (`Mask`, `removeIslands`, `open`, `close`, `fillHoles`, `signedDistance`, `countHoles`, `labelComponents`), Task 2 (`largestOutline`, `douglasPeucker`, `toPathD`), `roughenPath(d, 'cut', seed, designWidthPx, viewBoxWidth)` z `tools/generate-edges.ts`, `generateTexture('grain')` z `tools/generate-textures.ts`, `parseDesignMd`/`resolveRef` z `tools/tokens-from-design.ts` (barvy `ink` a `paper-rim`), `contrastRatio` z `tools/lib/contrast.ts`.
- Produces:
  - `export const LOGO_SEED = 2027`; `export const RASTER_WIDTH = 3600`;
  - `export const LOGO_SPEC = { islandShare: 0.0005, openRadius: 0.004, edge: 0.006, fillMin: 0.93, blotch: 0.4, holeShare: 0.015, mistAlpha: 0.10, mistFalloff: 0.4, speckleAlpha: 0.35, lambda: 0.025, speckleCutoff: 4, dotRadius: [0.003, 0.009], dotAlpha: [0.55, 1], margin: { hero: 0.14, nav: 0.20 }, cleanBand: 0.10, closeRadius: 0.22, simplify: 0.03, labelGrain: 0.35 } as const` (vše v násobcích H = výška verzálek řádku MALEDIVY);
  - `export type LogoVariant = 'nav' | 'hero'`;
  - `export async function loadMaster(svg: Buffer, width = RASTER_WIDTH): Promise<{ raw: Mask; clean: Mask; rows: Array<{ y0: number; y1: number; x0: number; x1: number }>; capHeight: number }>` (rasterizace sharp na šířku `width`, prah 128, `removeIslands(islandShare)`, `open(openRadius · H)`; řádky = pásy s inkoustem; `capHeight` = výška spodního řádku);
  - `export function sprayField(glyphs: Mask, sdf: Float32Array, H: number, rand: () => number): Float32Array` (α inkoustu 0–1 na pixel: hrana smoothstep ±`edge·H`, výplň `fillMin`–1 se skvrnami `blotch·H` a `holeShare` dírek, mlha `mistAlpha·exp(−d/(mistFalloff·λ))`, speckle `speckleAlpha·exp(−d/λ)`, λ = `lambda·H`, useknutý ve `speckleCutoff·λ`; tečky r `dotRadius`·H, α `dotAlpha`);
  - `export function labelOutline(glyphs: Mask, H: number, variant: LogoVariant, seed: number): { polygon: Pt[]; mask: Mask; d: string }` (dilatace o `margin[variant]·H` → `close(closeRadius·H)` → `fillHoles` → `largestOutline` → `douglasPeucker(simplify·H)` → `roughenPath(d, 'cut', seed, designWidthPx = šířka štítku v CSS px cílové velikosti (nav 240, hero 600), viewBoxWidth = šířka rastru)` → rasterizace zpět na masku);
  - `export async function renderLogo(variant: LogoVariant, seed = LOGO_SEED): Promise<{ rgba: Buffer; width: number; height: number; polygon: Pt[]; capHeight: number; inkArea: number }>` (ořez na řádek(y) + okraj, sprej × (1 − step(d > margin − cleanBand)) uvnitř štítku, kompozice: štítek `paper-rim` + grain `hard-light` na síle `labelGrain` (dlaždice `generateTexture('grain')` přemíchaná k 0x80 na 65 % a složená `blend: 'hard-light'`), inkoust `ink` s α = sprej, mimo štítek průhledné).

- [ ] **Step 1: Failing tests** (`generate-logo.test.ts`, všechny nad `loadMaster(source)` a `renderLogo('nav')`/`('hero')` cachované v `beforeAll`):

```ts
it('cleaning changes the glyph area by < 1 % and keeps every hole (palm leaves, A, D, R)', () => {
  expect(Math.abs(area(clean) - area(raw)) / area(raw)).toBeLessThan(0.01);
  expect(countHoles(clean)).toBeGreaterThanOrEqual(countHoles(raw) - islandsRemoved); // islands may be holes' neighbours, never fewer real holes
});
it('finds two rows: DĚTSKÝ TÁBOR above MALEDIVY, cap height = the lower row', () => {
  expect(rows.length).toBe(2); expect(rows[1].y1 - rows[1].y0).toBeGreaterThan(rows[0].y1 - rows[0].y0);
});
it('ink alpha inside glyphs averages ≥ 0.92; the outer 0.03 H band of the label is ≥ 95 % paper-rim', ...);
it('mist density falls with distance and is zero beyond 0.10 H from any glyph', ...); // bins of d: mean α monotone non-increasing; bin d > 0.10H → 0 (within the clean band)
it('no ink below the glyph box + 0.12 H (the board under the label stays clean)', ...);
it('the label mean is within ±2 levels of paper-rim where there is no ink; ink/label contrast ≥ 15', () => {
  expect(contrastRatio(ink, paperRim)).toBeGreaterThanOrEqual(15);
});
it('nav renders only MALEDIVY, hero the whole lockup; both are deterministic', ...); // nav height ≈ H·(1+2·0.20) ±2 %, hero height ≥ 2 rows; renderLogo twice → equal buffers
```

- [ ] **Step 2: Run** `npx vitest run tools/generate-logo.test.ts` — FAIL.
- [ ] **Step 3: Implement** `generate-logo.ts` po částech (`loadMaster` → `sprayField` → `labelOutline` → `renderLogo`); sharp: `sharp(svg).resize(RASTER_WIDTH).flatten({ background: '#fff' }).greyscale().raw()`; kompozice přes `sharp(labelRgba).composite([{ input: inkRgba, blend: 'over' }])`.
- [ ] **Step 4: Run** — PASS. Uložit si náhled `renderLogo('hero')` jako PNG do `/private/tmp/…/scratchpad/` a prohlédnout (ostrá šablonová hrana, mlha jen uvnitř štítku, bez kapek).
- [ ] **Step 5: Commit** `feat(brand): logo pipeline — cleaned master, SDF spray field, scissor-cut label`.

---

### Task 4: Výstupy loga, rozpočty, skript

**Files:**

- Modify: `tools/generate-logo.ts` (`encodeLogo`, `writeAll`), `tools/generate-logo.test.ts`, `package.json` (`"brand": "tsx tools/generate-logo.ts public/brand"`), `../Makefile` (`assets` volá i `brand`), `.gitignore` nic
- Generated: `public/brand/logo-nav-{240,480,720}.{avif,webp}`, `public/brand/logo-hero-{600,1200,1760}.{avif,webp}`, `public/brand/logo-flat.svg`, `src/assets/brand/logo.generated.json`

**Interfaces:**

- Consumes: Task 3 `renderLogo`, `loadMaster`, Task 2 `marchingSquares`, `douglasPeucker`, `toPathD`.
- Produces: `export const LOGO_SIZES: Record<LogoVariant, readonly number[]> = { nav: [240, 480, 720], hero: [600, 1200, 1760] }`; `export const LOGO_BUDGET = { nav: { avif: 10_000, webp: 16_000 }, hero: { avif: 40_000, webp: 65_000 } }` (platí pro největší šířku); `export async function encodeLogo(rgba, width, height, targetWidth): Promise<{ avif: Buffer; webp: Buffer }>` (lanczos3, AVIF q55 4:4:4, WebP q70 s alfou); `export interface LogoMeta { variant: LogoVariant; sizes: number[]; aspect: number; polygon: Array<[number, number]> /* % šířky/výšky štítku, ≤ 40 bodů */; capHeightShare: number }`; JSON `{ nav: LogoMeta; hero: LogoMeta; seed: number }`; `logo-flat.svg` = vyčištěný master jako jedna `<path fill="#2B1D14">` (`marchingSquares` → `douglasPeucker(0.5 px)`), viewBox v jednotkách zdroje.

- [ ] **Step 1: Failing tests**: po `writeAll` do dočasné složky (`mkdtempSync`): existence 12 rastrů + svg + json; `statSync(...).size` největších ≤ `LOGO_BUDGET`; json `polygon` 6–40 bodů v rozsahu 0–100; `aspect` nav ≈ šířka/výška rastru ±1 %; `logo-flat.svg` obsahuje jedinou `<path` a `viewBox="0 0 4000 800"`; druhý běh → shodné bajty.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** + `npm run brand`. **Step 4: Run** — PASS; `ls -la public/brand`.
- [ ] **Step 5: Commit** `feat(brand): logo assets — nav and hero sizes, flat SVG, generated metadata`.

---

### Task 5: Komponenta `Logo.astro`

**Files:**

- Create: `src/components/brand/Logo.astro`, `src/components/brand/brand.css`
- Modify: `src/components/materials/materials.test.ts` nebo nový `src/components/brand/brand.test.ts` (Container), `tools/light-audit.test.ts` (přidat `src/components/brand/brand.css`), `stylelint.config.js` (prefix `logo|marker`)

**Interfaces:**

- Consumes: `logo.generated.json` (Task 4), `Cardboard` (`color="kraft"`, `lift`, `static`, `tilt`, `tiltSign`, `edge="cut"`), tokeny `--lift-1`, `--edge-cardboard`, `--tilt-xs`.
- Produces: `Logo.astro` props `{ variant: 'nav' | 'hero'; alt?: string /* 'Maledivy' | 'Dětský tábor Maledivy' */; priority?: boolean /* hero: fetchpriority high */; seed?: number; class?: string }`. DOM: `<Cardboard color="kraft" edge="cut" lift={variant === 'nav' ? 3 : 4} static tilt="sm" tiltSign={1} class="logo logo--{variant}" style="--edge-cardboard: 3px (nav only)"> <span class="logo__label tilt-xs" style="--tilt-sign: -1"> <span class="logo__lift"> <picture> <source type="image/avif" srcset="/brand/logo-{v}-{w}.avif {w}w, …" sizes> <source type="image/webp" …> <img src="/brand/logo-{v}-{largest}.webp" width height alt loading="eager" decoding="async" fetchpriority={priority ? 'high' : undefined}> </picture> </span> </span> </Cardboard>`. CSS (`brand.css`, `@layer components`): `.logo--nav { block-size: 58px; inline-size: 236px; padding: 6px 10px }` (štítek 46 px), `.logo--hero { inline-size: clamp(18.75rem, 62vw, 52rem); padding: 3.5% }`, `.logo__label { display: block; rotate: calc(var(--tilt-xs) * var(--tilt-sign)) }`, `.logo__lift { display: block; filter: var(--lift-1) }` (štítek lift 4 na desce lift 3 → Δ1; v hero deska 4, štítek 5 → Δ1), `img { display: block; inline-size: 100%; block-size: auto }`.

- [ ] **Step 1: Failing Container tests**: `render(Logo, { variant: 'nav' })` → `m-cardboard`, `lift-3`, `cast-3`, `static`, `--edge-cardboard: 3px`, `<source type="image/avif"` před `image/webp`, `img` má `alt="Maledivy"`, `width`/`height` z JSON, `src` končí `logo-nav-720.webp`, `loading="eager"`, žádný `fetchpriority`; `{ variant: 'hero', priority: true }` → `lift-4`, `alt="Dětský tábor Maledivy"`, `fetchpriority="high"`, žádný `--edge-cardboard`; žádný textový uzel uvnitř `picture` (jen `alt`).
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS; `npm run lint` (light-audit zelený s novým souborem).
- [ ] **Step 5: Commit** `feat(brand): Logo component — spray label on a cardboard plate, nav and hero`.

---

### Task 6: Fixové nadpisy — dlaždice `marker` + CSS

**Files:**

- Modify: `tools/generate-textures.ts` (`TextureKind` + `'marker'`, `TEXTURE_OUTPUT.marker = { format: 'webp', quality: 60 }`, `markerStrokes()`), `tools/generate-textures.test.ts`, `src/styles/tokens.css` (`--tex-marker`, `--marker-size: 8em`, `--heading-rgb: 18 48 74`, `--marker-veil-md: 0.2`, `--marker-veil-sm: 0.5` — závoj = 1 − síla ze spec: hero/lg 1,0 → žádný závoj, md 0,8 → 0,2, sm 0,5 → 0,5), `src/styles/base.css` (blok `@supports`), `stylelint.config.js` (`declaration-strict-value` ignoreValues + `/^rgb\(var\(--heading-rgb\) \/ /`; prefix `marker|heading`), `public/textures/SOURCES.md` (řádek `marker-1024`)
- Create: `src/components/brand/marker.ts` (`markerStyle(seed)`), `src/components/brand/marker.test.ts`, `tools/marker-css.test.ts`
- Generated: `public/textures/marker-1024.webp` (+ `.png` jako u ostatních generovaných)

**Interfaces:**

- Consumes: `mulberry32`, `gaussian` z `tools/lib/noise.ts`; `TEXTURE_CENTRE` 0x80; `contrastRatio`.
- Produces: `export const MARKER = { em: 128 /* px per em in the 1024 tile = 8 em */, strokes: 900, bundle: [3, 6], gap: [0.02, 0.03], length: [0.3, 0.9], width: [0.012, 0.03], angle: 82, angleSpread: 12, lift: 16, dryShare: 0.15, dryLift: [2, 5] } as const`; `generateTexture('marker')` → šedá dlaždice: základ 0x80, tahy jen přidávají (max 0x90), gaussovský průřez, bezešvá (souřadnice wrap); `export function markerStyle(seed: number): string` → `--marker-offset: <0–8>em <0–8>em` (dvě desetinná místa). CSS v `base.css`:

```css
@supports (background-clip: text) and (paint-order: stroke fill) {
  :is(.display-hero, .display-lg, .display-md, .display-sm):not(.flat-ink) {
    padding: 0.25em 0.1em;
    margin: -0.25em -0.1em;
    color: transparent;
    -webkit-text-stroke: 0.012em var(--color-heading);
    paint-order: stroke fill;
    background-image:
      linear-gradient(rgb(var(--heading-rgb) / var(--marker-veil, 0)) 0 0),
      var(--tex-marker),
      linear-gradient(var(--color-heading) 0 0);
    background-size: auto, var(--marker-size), auto;
    background-position: 0 0, var(--marker-offset, 0 0), 0 0;
    background-blend-mode: normal, var(--tex-blend), normal;
    -webkit-background-clip: text;
    background-clip: text;
  }
  .display-md:not(.flat-ink) { --marker-veil: var(--marker-veil-md); }
  .display-sm:not(.flat-ink) { --marker-veil: var(--marker-veil-sm); }
  /* children keep a readable colour (Review Focus 1) */
  :is(.display-hero, .display-lg, .display-md, .display-sm):not(.flat-ink) > * { color: var(--color-text-muted); -webkit-text-stroke: 0; background: none; }
  :is(.display-hero, .display-lg, .display-md, .display-sm)::selection { color: var(--paper-cream); -webkit-text-fill-color: var(--paper-cream); background: var(--color-heading); }
}
@media (forced-colors: active), print {
  :is(.display-hero, .display-lg, .display-md, .display-sm) { color: var(--color-heading); -webkit-text-stroke: 0; background: none; }
}
```

(`--heading-rgb` přidat do `tokens.css` jako `18 48 74` vedle `--color-heading`, nebo číst z generovaných tokenů, pokud `tokens-from-design.ts` umí RGB triplety — rozhodne implementátor, test hlídá hodnotu.)

- [ ] **Step 1: Failing tests**
  - `generate-textures.test.ts` `describe('marker')`: `min ≥ 0x7F`, `p99 ≤ 0x90`, průměr 0x83–0x86, `≥ 70 %` pixelů ≤ 0x82, bezešvost (okrajové sloupce vs. vnitřní, jako u ostatních), směrová autokorelace podél 82° ≥ 3× autokorelace napříč (lag 6 px), determinismus, WebP q60 ≤ 28 kB, kontrast nejhoršího případu: `contrastRatio(navy, parchment − 3)` s dlaždicí +16 v `hard-light` na navy ≥ 7,0 (výpočet přes `relativeLuminance`).
  - `marker.test.ts`: `markerStyle(1)` odpovídá `/^--marker-offset: [0-7]\.\d{2}em [0-7]\.\d{2}em$/`, deterministický, dvě různá semínka ≠.
  - `tools/marker-css.test.ts`: `base.css` obsahuje `color: transparent` jen uvnitř `@supports (background-clip: text) and (paint-order: stroke fill)`; žádný `text-shadow` ani `filter` na `.display-*`; `forced-colors: active` i `print` vrací `color: var(--color-heading)`; `tokens.css` definuje `--tex-marker`, `--marker-size: 8em`.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** + `npm run textures`. **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(type): marker-textured display headings — lightening tile over a navy fill, clipped by the glyphs`.

---

### Task 7: Lab `brand` + Playwright

**Files:**

- Create: `src/lab/brand.astro`, `tests/shots/brand.spec.ts`
- Modify: `src/lab/index.ts` (`brand: () => import('./brand.astro')`), `src/lab/lab.css` (třídy `.lab-brand-*`), `src/lab/lab.test.ts` (route `brand`)

**Interfaces:**

- Consumes: `Logo` (Task 5), `markerStyle` (Task 6), `Paper`, `Cardboard`, `Rip` ne; `logo.generated.json` polygon (test).
- Sekce (`section.lab__section[id]`, snímky dělá `lab.spec.ts` automaticky): `#logo` — 72 px cream pruh (`Paper color="cream" lift={2} edge="torn"` jako nav) s `<Logo variant="nav">` vlevo; hero deska `<h1><Logo variant="hero" priority /></h1>` na `sky` listu; nav logo na `deep` listu (`.on-dark`); vedle varianta **D**: inline `logo-flat.svg` s `stroke: var(--paper-rim); stroke-width: 0.06 H; paint-order: stroke; fill: var(--ink)` přímo na kraftové desce (popisek „D: vektorový obrys — plotrový vinyl, pro porovnání“); `#master` — originál `logo-source.svg` a `logo-flat.svg` vedle sebe (popisek „auto-čištění: ostrůvky < 0,05 %, otevření 0,004 H“); `#type` — nadpisy display-hero/lg/md/sm s `TEST_SENTENCE` a glyfy „Ř ď ť ů ý“ na cream a parchment, `display-md.flat-ink` na deep, `h2` sekce se `<small>` (Review Focus 1), poznámka `.note` bez textury vedle.

- [ ] **Step 1: Failing tests** (`brand.spec.ts`, 3 projekty):

```ts
test('nav logo: board fits the 72 px strip, label has alt and loaded, label shadow follows the polygon', ...)
// board height ≤ 72 − 8; img.naturalWidth > 0, alt 'Maledivy'; getComputedStyle(.logo__lift).filter contains 'drop-shadow';
// 12 sample points 2 px outside the label polygon (from logo.generated.json, scaled to the img box) are lighter than the board colour sampled at the board's bottom-right 6×6 (ΔL ≥ 8)
test('hero logo is the H1 image with fetchpriority high and intrinsic size', ...) // h1 > .logo img[fetchpriority=high][width][height]
test('display headings carry the marker texture, children stay readable, forced-colors and print fall back', ...)
// getComputedStyle(h).webkitTextStrokeWidth > 0, backgroundClip 'text', backgroundImage contains 'marker-1024'; small's color ≠ transparent;
// page.emulateMedia({ forcedColors: 'active' }) → backgroundImage 'none', color not transparent; emulateMedia({ media: 'print' }) likewise
test('heading pixels: Ř, ď, ů, ý at display-hero are navy-ish with visible stroke variation, never lighter than the 7:1 floor', ...)
// crop each glyph box via Range.getBoundingClientRect on a span; ink pixels (L < 120): min contrast vs parchment ≥ 7.0 via relativeLuminance; sd of ink L ≥ 2 (texture visible)
test('selection keeps the text legible', ...) // select heading via JS, screenshot: selected glyph pixels light on navy (mean L of light pixels > 200)
```

- [ ] **Step 2: Run** `npx playwright test tests/shots/brand.spec.ts` — FAIL (page missing).
- [ ] **Step 3: Implement** `brand.astro`, registrace, CSS; `npx vitest run src/lab`.
- [ ] **Step 4: Run** `npx playwright test tests/shots` — PASS ve 3 projektech; prohlédnout `lab-shots/sections/brand-*-desktop-1440.png` a `-mobile-390.png` (štítek ostrý, mlha uvnitř, bez kapek; nadpisy jako fix, ne vzorová výplň).
- [ ] **Step 5: Commit** `feat(lab): brand page — logo A and D, cleaned master, marker headings`.

---

### Task 8: Dokumentace a závěrečné ověření

**Files:**

- Modify: `../DESIGN.md` (nová podsekce **Logo** v Components nebo samostatná `## Logo` za Typography: varianta A, čísla LOGO_SPEC, umístění nav/hero, přístupnost, rozpočty; § Typography odstavec „Fixové nadpisy“ s pravidly `.flat-ink`; řádek Cardboard „lift 3–5“; **Navigace**: „Logo vlevo jako černý papír“ → štítek na kartonové desce; hero H1 = obrázek loga s preloadem; soubory: `public/brand/…`, `tools/generate-logo.ts`, `marker-1024`), `../CHANGELOG.md` (Unreleased/Added: fáze C), `../CLAUDE.md` (příkaz `brand`, lab/brand, pravidlo `.flat-ink`), `public/textures/SOURCES.md` (marker už v Tasku 6), `src/styles/README.md` (blok `@supports` v base.css)

- [ ] **Step 1:** Zapsat; `npx @google/design.md lint ../DESIGN.md` → 0/0.
- [ ] **Step 2:** `npm run lint && npm test && npm run shots` — vše zelené; prohlédnout `lab-shots/brand-*.png`.
- [ ] **Step 3: Commit** `docs: phase C — logo on a cardboard plate, marker headings, lab/brand`.
