# Foundation + `lab/paper` Implementation Plan

**Stav:** hotovo (main 222ad1c)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the `maledivy-web` monorepo foundation (Astro frontend, tokens generated from `DESIGN.md`, build-time textures and edges, lint that enforces the design language, Docker + docs) and ship the first laboratory page `lab/paper` showing all five materials, edge styles, lift ladder and tilt scale, with Playwright snapshots at 390 / 1024 / 1440.

**Architecture:** Astro 7 static site in `frontend/`, zero client JS in this phase. `DESIGN.md` YAML front matter is the single source of truth for colour / type / rounded / spacing tokens: a Node script regenerates `tokens.generated.css`; elevation, light, motion and edge tokens are hand-written in `tokens.css`. Materials are five Astro components with one shared props type. Lab pages live in `src/lab/` and are routed by one dynamic route that emits nothing when `LAB_ENABLED` is unset.

**Tech Stack:** Node 24 LTS (Docker) / Node ≥ 22 locally, Astro 7.4.x, TypeScript strict, vanilla CSS with `@layer`, sharp (textures), svg-path-properties (edges), Vitest 5, Playwright 1.65 (chromium), ESLint 9 + eslint-plugin-astro, Prettier + prettier-plugin-astro, Stylelint 18 + stylelint-declaration-strict-value, Docker (nginx:1.27-alpine), Make.

**Spec:** `DESIGN.md` (sections Colors, Typography, Elevation & Depth, Paper & Texture, Materials, Shapes, Components → Tlačítko, Accessibility & Performance, Build Rules), `PRODUCT.md` (Fáze 1, Provoz).

## Global Constraints

- Prose in `.md` files is Czech; code identifiers, code comments, commit messages are English.
- Astro `output: 'static'`; no UI framework islands; no client JS in this plan.
- `<html lang="cs" data-lighting="day">` on every page.
- Fonts: Caveat Brush 400, Caveat 600, Nunito 400 + 700, subsets `latin` + `latin-ext`, self-hosted by Astro Fonts API, `font-display: swap`, exactly one preload (Caveat Brush).
- Colours only via `var(--…)`; `border-radius` only via `var(--rounded-*)`; never `transition`/`animation` on `filter`, `mask*`, `clip-path`, `box-shadow`; blur > 10 px only in `.static`.
- Shadow colour `rgb(60 38 20 / α)`, never black. Light from top-left.
- Lift 4–5 pieces are static (no `.layer` wrapper may animate them); enforced by the `static` prop rule in Task 7.
- Text only on `Paper` with `--tex-strength-text: .15` max.
- Versioned templates: `docker-compose.yaml.dist`, `.env.dist`; live `docker-compose.yaml` and `.env` are git-ignored.
- Commit after every task with the attribution line `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Review Focus

1. A `shape` name that has no SVG file must fail the **build**, not render an invisible element (CSS `mask-image` with a 404 renders nothing). Test in Task 7.
2. A material given neither `shape` nor `cutout` must fall back to a rectangular sheet, not throw. Test in Task 7.
3. Czech glyphs `ěščřžýáíéůúďťňó ĚŠČŘŽÝÁÍÉÚŮĎŤŇÓ` must render in all three families without fallback font; the lab page shows the test sentence in each face and the Playwright shot is reviewed by eye. Task 9.
4. Every text/paper pair exported as a semantic token must keep ≥ 7 : 1 contrast before texture; the generator fails otherwise. Test in Task 3.
5. Torn/deckle/pinking strips must be seamless when repeated (`repeat-x`): first and last sample share the same y. Test in Task 5.

---

### Task 1: Repo skeleton, Make, docs scaffolding

**Files:**
- Create: `Makefile`, `.nvmrc` (`24`), `.editorconfig`, `CLAUDE.md`, `AGENTS.md`, `CHANGELOG.md`
- Create: `backend/README.md`, `docs/api/registration.yaml` (OpenAPI 3.1 stub: `info`, empty `paths`, comment pointing to PRODUCT.md § Registrace)
- Create: `docs/adr/0001-astro-static.md`, `docs/adr/0002-gsap-hero-only.md`, `docs/adr/0003-no-backend-until-phase-3.md`, `docs/adr/0004-tokens-generated-from-design-md.md` (format: Kontext / Rozhodnutí / Důsledky, Czech)
- Create: `docs/ops/deploy.md`, `docs/ops/security.md`, `docs/ops/observability.md`, `docs/ops/backup.md` (Czech; headings + the decisions already made in PRODUCT.md § Provoz; mark unknowns `TODO`)

**Interfaces:**
- Produces: Make targets `dev`, `build`, `lint`, `test`, `shots`, `tokens`, `assets`, `up`, `down`, each delegating to `frontend/` npm scripts or `docker compose`. Later tasks add the scripts these call.

- [ ] **Step 1: Write `Makefile`** with the targets above; `dev` runs `npm --prefix frontend run dev -- --host 0.0.0.0`; `assets` runs `tokens`, `textures`, `edges` npm scripts in that order.
- [ ] **Step 2: Write `CLAUDE.md`** (Czech): what the repo is, pointers to `DESIGN.md`, `PRODUCT.md`, `docs/`, the Global Constraints list above verbatim, how to run `make dev|lint|test|shots`, rule "DESIGN.md front matter is the token source; never edit `tokens.generated.css` by hand".
- [ ] **Step 3: Write `AGENTS.md`** (Czech, short): same pointers for non-Claude agents.
- [ ] **Step 4: Write ADRs 0001–0004 and the four `docs/ops/*.md`.**
- [ ] **Step 5: Verify** `make -n lint` prints the delegated command without error.
- [ ] **Step 6: Commit** `chore: repo skeleton, Makefile, ADRs and ops docs`

---

### Task 2: Astro scaffold with lint, format, test harness

**Files:**
- Create: `frontend/package.json`, `frontend/astro.config.ts`, `frontend/tsconfig.json` (extends `astro/tsconfigs/strict`), `frontend/eslint.config.js`, `frontend/.prettierrc`, `frontend/stylelint.config.js`, `frontend/vitest.config.ts`, `frontend/src/env.d.ts`
- Create: `frontend/src/pages/index.astro` (placeholder: `<h1>Maledivy</h1>` inside the Layout from Task 6 once it exists; until then plain)
- Create: `frontend/src/styles/README.md` (3 lines: layer order `tokens, base, components, utilities, lab`)

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `preview`, `lint` (= `eslint . && stylelint "src/**/*.{css,astro}" && prettier --check . && astro check`), `format`, `test` (= `vitest run`), `tokens`, `textures`, `edges`, `shots` (the last four are filled by Tasks 3, 4, 5, 9).

- [ ] **Step 1: Scaffold** `cd frontend && npm create astro@latest . -- --template minimal --typescript strict --no-install --no-git`; then `npm i astro@^7.4.7` and dev deps: `typescript @astrojs/check eslint @eslint/js typescript-eslint eslint-plugin-astro prettier prettier-plugin-astro stylelint stylelint-config-standard stylelint-declaration-strict-value vitest @vitest/coverage-v8`.
- [ ] **Step 2: `astro.config.ts`**: `output: 'static'`, `site: 'https://dt-maledivy.cz'`, `i18n: { defaultLocale: 'cs', locales: ['cs'], routing: { prefixDefaultLocale: false } }`, `build.inlineStylesheets: 'auto'`, `vite.css.transformer: 'lightningcss'`.
- [ ] **Step 3: `stylelint.config.js`** extends `stylelint-config-standard` and adds:
  - `scale-unlimited/declaration-strict-value`: `[['/color$/', 'fill', 'stroke', 'background-color', 'border-radius'], { ignoreValues: ['currentColor', 'transparent', 'inherit', 'none', '0'] }]`
  - `declaration-property-value-disallowed-list`: `{ 'transition': ['/filter|mask|clip-path|box-shadow/'], 'transition-property': ['/filter|mask|clip-path|box-shadow/'], 'animation-name': [] }` plus a `plugin/…`-free check: `'function-disallowed-list': []`; blur guard is a `/* stylelint-disable-next-line */` convention documented in `styles/README.md` (no plugin exists; Review Focus notes it).
  - `selector-class-pattern: '^[a-z][a-z0-9-]*(__[a-z0-9-]+)?$'`, `custom-property-pattern: '^(paper|ink|color|tex|light|shadow|lift|sheet-lift|depth|tilt|edge|tape|font|text|display|leading|tracking|measure|space|section|sheet|dur|ease|loop|sway|breathe|hero|reveal|z|focus|rounded)-'`.
- [ ] **Step 4: `vitest.config.ts`** with `include: ['tools/**/*.test.ts', 'src/**/*.test.ts']`, `environment: 'node'`.
- [ ] **Step 5: Verify** `npm run lint` exits 0 and `npm run test` reports "no test files" without error; `npm run build` emits `dist/index.html`.
- [ ] **Step 6: Commit** `feat(frontend): astro 7 scaffold with eslint, stylelint, prettier, vitest`

---

### Task 3: Tokens generated from `DESIGN.md`

**Files:**
- Create: `frontend/tools/tokens-from-design.ts`, `frontend/tools/tokens-from-design.test.ts`, `frontend/tools/lib/contrast.ts`, `frontend/tools/lib/contrast.test.ts`
- Create: `frontend/src/styles/tokens.generated.css` (output; committed), `frontend/src/styles/tokens.css` (hand-written: imports nothing, lives in `@layer tokens` next to generated; see Step 5)
- Modify: `frontend/package.json` script `tokens`: `tsx tools/tokens-from-design.ts ../DESIGN.md src/styles/tokens.generated.css`

**Interfaces:**
- Produces: `parseDesignMd(md: string): DesignTokens` (`{ colors: Record<string,string>; typography: Record<string, Typography>; rounded: Record<string,string>; spacing: Record<string,string>; components: Record<string, Record<string,string>> }`), `resolveRef(tokens, '{colors.ink}'): string`, `renderCss(tokens: DesignTokens): string`, `contrastRatio(hexA: string, hexB: string): number`.
- CSS names: `--paper-*`, `--ink*`, `--color-<semantic>` (from colour tokens that are references), `--font-<role>`, `--text-<role>` / `--display-<role>` sizes (from the fluid table in DESIGN.md § Typography, not the YAML desktop value), `--leading-<role>`, `--rounded-<name>`, `--space-<name>`.

- [ ] **Step 1: Test `contrastRatio`**: `contrastRatio('#2B1D14','#FBF3E0')` ≈ 14.7 (±0.1); `contrastRatio('#FFFFFF','#D8453A')` ≈ 4.3.
- [ ] **Step 2: Run** `npm run test -- contrast` → FAIL (module missing).
- [ ] **Step 3: Implement `contrast.ts`** (WCAG 2.x relative luminance).
- [ ] **Step 4: Test `parseDesignMd` + `renderCss`** on the real `../DESIGN.md`: output contains `--paper-cream: #FBF3E0;`, `--color-text: var(--ink);`, `--font-body: "Nunito"`, `--display-hero: clamp(3.5rem, 2.4rem + 5.2vw, 7.5rem);`, `--rounded-soft: 3px;`, `--space-m: 24px;`; and `renderCss` **throws** `ContrastError` if any pair in the fixed list `[['text','surface'],['text','surface-alt'],['heading','surface'],['on-cta','cta'],['on-dark','paper-deep']]` is below 7.0.
- [ ] **Step 5: Implement `tokens-from-design.ts`**: parse front matter with `yaml`; read the fluid table under `## Typography` by regex on rows `| token | \`clamp(...)\` |`; write `@layer tokens { :root { … } }` with a `/* generated from DESIGN.md — do not edit */` header. Hand-written `tokens.css` holds the rest of DESIGN.md "Token list" content that is not in YAML: `--tex-*`, `--light-*` under `html[data-lighting="day"]`, `--shadow-rgb`, `--lift-0..5`, `--sheet-lift-1..3`, `--depth-0..5`, `--tilt-*`, `--edge-*`, `--tape-color`, `--leading-*`, `--tracking-*`, `--measure`, `--section-gap`, `--sheet-pad-inline`, `--dur-*`, `--ease-*`, `--loop-*`, `--sway-amp`, `--breathe-amp`, `--hero-*`, `--reveal-*`, `--z-*`, `--focus-*`, and the `prefers-reduced-motion` override block, values exactly as in `research/build-approach.md` § Token list draft.
- [ ] **Step 6: Run** `npm run tokens && npm run test` → PASS; `git diff --stat` shows `tokens.generated.css` created.
- [ ] **Step 7: Commit** `feat(tokens): generate CSS tokens from DESIGN.md front matter`

---

### Task 4: Procedural textures

**Files:**
- Create: `frontend/tools/generate-textures.ts`, `frontend/tools/generate-textures.test.ts`
- Create (output, committed): `frontend/public/textures/{grain,fibre,cardboard}-512.{avif,webp,png}`
- Modify: `frontend/package.json` script `textures`: `tsx tools/generate-textures.ts public/textures`; dev dep `sharp`

**Interfaces:**
- Produces: `generateTexture(kind: 'grain'|'fibre'|'cardboard', size = 512, seed = 2027): Promise<Buffer>` (PNG, 1 channel + no alpha, seamless).

- [ ] **Step 1: Test**: for each kind the PNG is 512×512, single channel, mean luminance in `[0xE0, 0xFA]` for `grain`, `[0xD8, 0xF4]` for `fibre`, `[0xC8, 0xE8]` for `cardboard`; `cardboard` has horizontal autocorrelation > vertical (corrugation runs horizontally); two calls with the same seed are byte-identical.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement**: build pixels in JS from a seeded PRNG (`mulberry32`) so output is deterministic (sharp's `noise` is not seedable): `grain` = gaussian value noise σ≈6 around 0xF0 blurred 0.6 px; `fibre` = grain + 400 short random strokes 1 px, length 6–20 px, darker by 6–12; `cardboard` = grain around 0xD8 + sinusoidal horizontal stripes period 7 px amplitude 10. Make seamless by wrapping coordinates. Encode PNG via sharp, then `.avif({ quality: 50 })` and `.webp({ quality: 70 })`.
- [ ] **Step 4: Run** `npm run textures && npm run test` → PASS; `ls -la public/textures` shows 9 files, each avif ≤ 60 kB.
- [ ] **Step 5: Commit** `feat(assets): seeded procedural paper, fibre and cardboard textures`

---

### Task 5: Edge generator (strips + shapes)

**Files:**
- Create: `frontend/tools/generate-edges.ts`, `frontend/tools/generate-edges.test.ts`, `frontend/tools/lib/noise.ts` (`mulberry32(seed): () => number`, `valueNoise1d(seed): (t: number) => number` in `[-1,1]`), `frontend/tools/lib/noise.test.ts`
- Create: `frontend/src/assets/shapes/{cloud,sun,palm-leaf,palm-tree-trunk,beach,sea,coconut}.svg` — copied from `../dt-maledivy-demo-frontend/images/landing-page/` (same author, no licence issue); normalise to `viewBox` only, single `<path>`.
- Create (output, committed): `frontend/public/edges/{torn,deckle,pinking}-{top,bottom}-{1,2,3}.svg`, `frontend/src/assets/shapes/generated/<name>.<edge>.svg` for each shape × `cut|torn`
- Modify: `frontend/package.json` script `edges`: `tsx tools/generate-edges.ts`; dev dep `svg-path-properties`

**Interfaces:**
- Produces: `generateStrip(style: 'torn'|'deckle'|'pinking', side: 'top'|'bottom', seed: number, width = 640, depth = 24): string` (SVG markup, black fill, viewBox `0 0 640 24`); `roughenPath(d: string, style: 'cut'|'torn'|'deckle', seed: number): string` (new `d`); amplitudes from DESIGN.md: cut 1.5 px, torn 4 px, deckle 2.5 px.

- [ ] **Step 1: Test strips**: parsed polyline's first and last point have equal `y` (seamless); for `torn` max deviation ≤ depth and ≥ 0.5·depth; same seed → identical string; different seed → different string.
- [ ] **Step 2: Test `roughenPath`**: output path has ≥ 100 points for the cloud; bounding box grows by at most 2× amplitude; deterministic by seed.
- [ ] **Step 3: Run** → FAIL.
- [ ] **Step 4: Implement**: strips via sum of 3 sines with integer multiples of `2π/width` (guarantees seamlessness) plus `valueNoise1d` jaggies scaled by style; `pinking` is a pure triangle wave period 16 px. Shapes: sample the path every 2 px with `svg-path-properties`, offset along the normal by `A1·noise(t·f1) + A2·noise(t·f2)`, emit `M … Z` with 2-decimal coordinates.
- [ ] **Step 5: Run** `npm run edges && npm run test` → PASS; `public/edges` has 18 files.
- [ ] **Step 6: Commit** `feat(assets): seeded torn/deckle/pinking strips and roughened hero shapes`

---

### Task 6: Fonts, base styles, Layout

**Files:**
- Create: `frontend/src/styles/base.css` (`@layer base`: reset, `body` cream + grain multiply, `html { color-scheme: light }`, typography roles `.display-hero … .body-sm`, `:focus-visible` recipe from DESIGN.md § Accessibility, `.measure`), `frontend/src/layouts/Layout.astro`
- Modify: `frontend/astro.config.ts` (fonts), `frontend/src/pages/index.astro` (use Layout)

**Interfaces:**
- Produces: `Layout.astro` props `{ title: string; description?: string; lab?: boolean }`; renders `<html lang="cs" data-lighting="day">`, `<Font>` tags, imports `tokens.generated.css`, `tokens.css`, `base.css` in that order; `<slot />` inside `<main>`.

- [ ] **Step 1: Configure fonts** per current Astro 7 docs (`fonts: [{ provider: fontProviders.google(), name: 'Caveat Brush', cssVariable: '--font-display', weights: [400], subsets: ['latin','latin-ext'] }, { …'Caveat', '--font-note', [600] }, { …'Nunito', '--font-body', [400, 700] }]`); in `Layout.astro` `<Font cssVariable="--font-display" preload />` and the other two without preload. Verify the exact API in `node_modules/astro/dist/assets/fonts` or docs before writing; record any deviation in the task commit body.
- [ ] **Step 2: Write `base.css`**, mapping `--font-display|note|body` tokens onto the generated `--font-*` names (generated file keeps DESIGN names; base aliases them to Astro's cssVariables).
- [ ] **Step 3: Verify** `npm run build` outputs `dist/_astro/*.woff2` for 3 families with `latin-ext` present (check `unicode-range` in the emitted CSS includes `U+0100-024F`) and exactly one `<link rel="preload" as="font">` in `dist/index.html`.
- [ ] **Step 4: Run** `npm run lint` → PASS.
- [ ] **Step 5: Commit** `feat(frontend): self-hosted Czech-subset fonts, base layer, Layout`

---

### Task 7: Materials

**Files:**
- Create: `frontend/src/components/materials/types.ts`, `frontend/src/components/materials/shapes.ts`, `frontend/src/components/materials/Paper.astro`, `Cardboard.astro`, `Instax.astro`, `DroneShot.astro`, `GoProShot.astro`, `materials.css` (`@layer components`)
- Create: `frontend/src/components/materials/materials.test.ts` (Astro Container API renders)
- Create: `frontend/src/components/PaperButton.astro`

**Interfaces:**
- Produces (`types.ts`):
  ```ts
  export type PaperColor = 'cream'|'parchment'|'sand'|'sky'|'sea'|'deep'|'sun'|'palm'|'palm-dark'|'coral'|'wine'|'wood';
  export type Lift = 0|1|2|3|4|5;
  export type Tilt = 'none'|'xs'|'sm'|'md'|'lg';
  export type Edge = 'cut'|'torn'|'deckle'|'pinking';
  export type ShapeName = keyof typeof shapes; // from shapes.ts: cloud, sun, palm-leaf, palm-tree-trunk, beach, sea, coconut
  export interface MaterialProps { shape?: ShapeName; cutout?: string; color?: PaperColor; lift?: Lift; tilt?: Tilt; tiltSign?: 1|-1; edge?: Edge; static?: boolean; as?: 'div'|'section'|'article'|'figure'; class?: string }
  export interface PhotoProps { src: ImageMetadata | string; alt: string; caption?: string; fastener?: 'tape'|'peg'|'none'; lift?: Lift; tilt?: Tilt; tiltSign?: 1|-1; class?: string }
  ```
  `shapes.ts` imports every `src/assets/shapes/generated/<name>.cut.svg` and `.torn.svg` as `?raw` and exports `shapes: Record<ShapeName, { cut: string; torn: string }>` and `shapeDataUri(name, edge): string`.
- DOM contract: `<{as} class="m m-paper lift-{n} tilt-{t} edge-{e} {class}" style="--tilt-sign: ±1; --paper-color: var(--paper-{color})">` → `.m__lift` (shadow) → `.m__paper` (mask + colour + grain) → `<slot/>`. `lift >= 4` without `static` → build-time `throw new Error('lift 4–5 must be static')`.
- `Cardboard` adds `.m__edge` (left + bottom 5 px, `cardboard` texture + stripe pattern).
- `Instax`: `<figure class="m m-instax">` → frame → `<img>` via `astro:assets` `<Picture>` when `src` is `ImageMetadata` → `<figcaption class="note">`; fastener as `::before` tape or an inline peg SVG.
- `PaperButton`: `<a|button class="paper-button">` unmasked focusable; `::before` shadow mask, `::after` paper per DESIGN.md § Components → Tlačítko; props `{ href?: string; variant?: 'primary'|'secondary'|'on-dark'; type?: 'button'|'submit' }`.

- [ ] **Step 1: Tests (Container API)**: `Paper` with `shape: 'cloud', color: 'sky', lift: 2, tilt: 'sm'` renders classes `m-paper lift-2 tilt-sm edge-cut` and a `mask-image: url("data:image/svg+xml…")` style; `Paper` without `shape`/`cutout` renders class `m-paper--sheet` and no mask; `Paper` with `shape: 'nope'` **rejects** (type error at compile; runtime `throw` in frontmatter when name not in `shapes`); `Paper` with `lift: 4` and no `static` throws; `Cardboard` renders `.m__edge`; `Instax` renders `<figcaption>` when `caption` set and `alt` on `<img>`; `PaperButton` root is `<a>` when `href` given and has no `mask`/`clip-path` inline style.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement components + `materials.css`** following DESIGN.md: three-level structure (R1), `box-shadow` for `--sheet` variant, wrapper `filter: var(--lift-n)` for shaped pieces, grain via `background: var(--tex-grain) 0 0 / var(--tex-size), var(--paper-color); background-blend-mode: multiply;`, `.tilt-*` → `rotate: calc(var(--tilt-*) * var(--tilt-sign, 1))`; Instax gloss: `linear-gradient(135deg, rgb(255 255 255 / 0) 55%, rgb(255 255 255 / .08) 70%, rgb(255 255 255 / 0) 80%)` static; DroneShot HUD corners as inline SVG 1 px `--ink-soft`; GoProShot `border-radius: var(--rounded-gopro)` (add `--rounded-gopro: 8px` to `tokens.css`, hand-written, documented as the only radius > 3 px).
- [ ] **Step 4: Run** `npm run test && npm run lint` → PASS (stylelint confirms no hard-coded colours or radii).
- [ ] **Step 5: Commit** `feat(materials): Paper, Cardboard, Instax, DroneShot, GoProShot and PaperButton`

---

### Task 8: Lab router and `lab/paper` page

**Files:**
- Create: `frontend/src/pages/lab/[page].astro`, `frontend/src/lab/index.ts` (registry `labPages: Record<string, () => Promise<AstroComponentFactory>>`), `frontend/src/lab/paper.astro`, `frontend/src/lab/lab.css` (`@layer lab`: grid helpers only)
- Create: `frontend/src/assets/lab/sample-{instax,drone,gopro}.jpg` — three photos **you** choose from `../dt-maledivy-demo-frontend/images/` or neutral landscape placeholders generated with sharp (solid gradient + label); no children's faces.
- Modify: `frontend/.env.dist` (`LAB_ENABLED=1`), `.env.dist` at root mirrors it; `frontend/astro.config.ts` reads `process.env.LAB_ENABLED`.

**Interfaces:**
- `/lab/paper` exists when `LAB_ENABLED=1`; `getStaticPaths()` returns `[]` otherwise, so production builds contain no `/lab/*`.
- Sections on `lab/paper` (each `<section>` with `id` and a Caveat heading): `materials` (five components side by side with the same sample photo where applicable), `edges` (Paper × cut/torn/deckle/pinking, plus the three torn strip variants on a sheet), `lift` (six Paper sheets lift 0–5, 4–5 marked `static`), `tilt` (five rows tilt none…lg alternating sign), `colors` (12 paper swatches with ink text showing the computed contrast from Task 3 as a `data-contrast` attribute), `type` (test sentence „Příliš žluťoučký kůň úpěl ďábelské ódy.“ in display-hero, display-md, note, body, ui, theme-word fallback), `buttons` (primary / secondary / on-dark on cream and on deep, with focused state forced by `:focus-visible` simulation class `.is-focus`).

- [ ] **Step 1: Test** (`src/lab/lab.test.ts`): with `LAB_ENABLED` unset, `getStaticPaths()` returns `[]`; with `1`, returns `[{ params: { page: 'paper' } }]`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement router + page.**
- [ ] **Step 4: Verify** `LAB_ENABLED=1 npm run build` emits `dist/lab/paper/index.html`; `npm run build` (unset) does not; `npm run lint` PASS; `npm run dev -- --host` then open `http://localhost:4321/lab/paper` renders without console errors.
- [ ] **Step 5: Commit** `feat(lab): lab router and lab/paper materials page`

---

### Task 9: Playwright snapshots

**Files:**
- Create: `frontend/playwright.config.ts` (chromium only, `webServer: { command: 'LAB_ENABLED=1 npm run dev -- --port 4321', url: 'http://localhost:4321/lab/paper' }`, projects `mobile-390`, `tablet-1024`, `desktop-1440` with `viewport` and `deviceScaleFactor: 2`), `frontend/tests/shots/lab.spec.ts`
- Modify: `frontend/package.json` script `shots`: `playwright test tests/shots`; dev dep `@playwright/test`; `npx playwright install chromium` documented in `CLAUDE.md`.

**Interfaces:**
- `lab.spec.ts` iterates over `labPages` keys from `src/lab/index.ts`, visits `/lab/<page>`, waits for `document.fonts.ready`, saves `lab-shots/<page>-<project>.png` full page, and asserts there were **no** console errors and no 404 network responses (catches missing mask/texture files, Review Focus 1).

- [ ] **Step 1: Write spec** with the assertions above.
- [ ] **Step 2: Run** `npx playwright install chromium && npm run shots` → PASS, three PNGs in `lab-shots/`.
- [ ] **Step 3: Review the three screenshots yourself** (Read tool) against DESIGN.md § Materials and § Typography; fix obvious defects (missing diacritics, black shadows, wrong lift order) before the human sees them. Note what you changed in the commit body.
- [ ] **Step 4: Commit** `test(lab): playwright snapshots of lab pages at 390/1024/1440`

---

### Task 10: Docker, nginx, compose templates, env

**Files:**
- Create: `frontend/Dockerfile` (stage 1 `node:24-alpine` `npm ci && npm run build`; stage 2 `nginx:1.27-alpine` copies `dist/` and `ops/nginx/*.conf`), `frontend/.dockerignore`
- Create: `ops/nginx/nginx.conf` (gzip + brotli off, `try_files $uri $uri/ /404.html`, cache headers: `/_astro/*` immutable 1y, HTML `no-cache`), `ops/nginx/security-headers.conf` (`Strict-Transport-Security max-age=63072000; includeSubDomains`, `X-Content-Type-Options nosniff`, `Referrer-Policy strict-origin-when-cross-origin`, `Permissions-Policy camera=(), microphone=(), geolocation=()`, `Content-Security-Policy` as emitted by Astro if it supports CSP hashing in 7.4 — otherwise `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` and a `TODO` in `docs/ops/security.md`), `ops/redirects.map` (the six paths from PRODUCT.md § Provoz → `/`, `/pro-rodice`, `/#o-tabore`, `/kontakt`, `/clanky`, `/rss.xml`), `ops/otel/collector.yaml` (receivers otlp http; exporter otlphttp to `${CLICKSTACK_OTLP_ENDPOINT}`; placeholder, not wired to the page in this plan)
- Create: `docker-compose.yaml.dist` (services: `web` build `frontend/`, port `${WEB_PORT:-8080}:80`; profile `dev`: `dev` node:24-alpine with `./frontend` volume, `npm run dev -- --host`, port 4321, and `mailpit`; profile `observability`: `otel-collector`, `umami`, `umami-db` postgres:16 with `volumes`), `.env.dist` (every `${VAR}` used, with comments, dummy values)
- Create: `frontend/src/pages/404.astro` (minimal cardboard sheet with the DESIGN.md copy „Tady ostrov není“; polished in a later plan)

- [ ] **Step 1: Verify compose template is valid**: `cp docker-compose.yaml.dist docker-compose.yaml && cp .env.dist .env && docker compose config -q` → exit 0.
- [ ] **Step 2: Build and run** `docker compose up -d --build web` then `curl -sI http://localhost:8080/` shows `200`, `strict-transport-security`, `content-security-policy`; `curl -sI http://localhost:8080/lab/paper` → `404`; `curl -sI http://localhost:8080/prihlaska/` → `301`.
- [ ] **Step 3: `docker compose down`**; update `docs/ops/deploy.md` with the exact commands used.
- [ ] **Step 4: Commit** `feat(ops): nginx image, compose templates, security headers, redirects`

---

### Task 11: Changelog, final verification, checkpoint

- [ ] **Step 1:** `make lint && make test && make shots` all PASS from the repo root.
- [ ] **Step 2:** Write `CHANGELOG.md` `## [Unreleased]` → `### Added` bullets per task (Czech).
- [ ] **Step 3:** Commit `docs: changelog for foundation and lab/paper`.
- [ ] **Step 4: Checkpoint for the human**: show the three `lab-shots/paper-*.png`, list what to judge (materials read as paper/cardboard/instax? shadow direction consistent? Czech glyphs in all faces? CTA yellow unique?), and stop. The next plan (`lab/hero`) starts only after feedback.
