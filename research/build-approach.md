# DT Maledivy 2027: how to build the paper-collage site

Research date: 2026-11-08. Scope: technical build approach for a cut-paper / collage marketing site with a layered parallax hero, idle loops and scroll choreography. Covers rendering, animation engine, stack, design tokens and guardrails.

Method and trust notes:
- Primary sources (MDN, caniuse, web.dev, developer.chrome.com, W3C, WebKit blog, GSAP/Motion/Astro/Next/Tailwind docs) were fetched on the date above. Fetched content was treated as data.
- Codrops returned HTTP 403 to the fetcher. Codrops links below are marked *(not read)* and are listed only as further reading.
- Version numbers come from the jsDelivr package API on the research date: gsap 3.15.1 (a 4.0.0-beta.3 also exists), motion 14.10.1, astro 7.4.7, next 16.4.5.
- **Font coverage was checked directly, not assumed.** I parsed the `cmap` table of every font (the demo's local TTFs and current `google/fonts` main TTFs) with a small stdlib-only Python script. Nothing was installed. File sizes were measured from Google Fonts CSS2 API responses using a Chrome user agent.
- The demo was reviewed read-only in `/Users/dominik/git/personal-projects/dt-maledivy-demo-frontend/app` (components `PaperElement.jsx` and `Hero.jsx`, plus `index.css` and `index.html`).
- Palette and font *taste* decisions belong to the sibling doc `typography-color-motifs.md`. The token draft at the end of this doc reuses its palette so the two docs agree.

---

## 0. What the January 2026 demo taught us

| Demo choice | Problem | Fix in this plan |
|---|---|---|
| 9 full-colour raster textures, **3.1 MB** in total (`default-light-blue.png` is 960 KB; `default-red.jpg` is 3000×2000) | Each colour is a separate heavy download | Use **one shared grayscale grain tile** (about 20–50 KB AVIF/WebP) multiplied over colour tokens (§1.5) |
| Masked child wrapped in a `filter: drop-shadow` parent | Correct by accident. Per spec, filter runs **before** mask, so a shadow on the masked element itself would be masked away ([CSS Masking 1](https://www.w3.org/TR/css-masking-1/)) | Keep the wrapper pattern and formalise it (§1.6) |
| Every palm leaf has its own filter, and JS (framer-motion) drives 20+ animations | Main-thread animation, many filtered layers | Idle loops in CSS `@keyframes` on transform properties only (§2) |
| Clouds placed with `Math.random()` at runtime | Different layout on every load, nothing server-rendered, can't be tested | Seeded positions generated at build time and baked into the HTML (§2.4) |
| React SPA, `<div id="root">`, `lang="en"` | Empty HTML for crawlers (Seznam's JS rendering is not documented). Wrong language for screen readers and hyphenation | Static HTML with `lang="cs"` (§3) |
| Fonts served as full TTF with no `font-display` | Large downloads, invisible text while fonts load | Subset WOFF2 with `font-display` and size-adjusted fallbacks (§3.4) |
| No reduced-motion handling and no pause control | Fails WCAG 2.2.2 for long-running auto motion | §5 |

---

## 1. Paper rendering

### 1.1 Option (a): CSS `mask-image` with an SVG shape over a raster texture (the demo's approach)

- **How it works:** an element filled with a colour and texture, clipped by `mask: url(shape.svg)`. `mask-image` is **Baseline Widely available** since December 2023 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image)). It is unprefixed in Chrome 120+, Safari/iOS 15.4+ and Firefox 53+ ([caniuse](https://caniuse.com/css-masks)), so the `-webkit-` prefix is only needed for older Safari (Lightning CSS or Autoprefixer can add it).
- **Visual quality:** good. The shape is vector, so edges stay crisp at any DPR, and texture realism depends on the tile.
- **Cost:** the mask is applied at **paint/raster** time. A static masked element inside a moving layer is rasterised once, after which moving it costs only compositing. **Animating the mask itself** (`mask-position`, `mask-size`, gradient stops) repaints every frame. Motion's tier list puts this in paint-tier C and notes masks and gradients cost more than flat colour ([Motion tier list](https://motion.dev/magazine/web-animation-performance-tier-list)). A practitioner measured an animated mask over expensive text running below 10 fps on iOS and macOS Safari ([hontran.dev](https://www.hontran.dev/blog/website-animation-laggy-on-iphone)).
- **Safari quirks:**
  - Only http(s) mask URLs work. `file://` renders as transparent black ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image)), and an empty or failed mask shows nothing, which conveniently means no flash of rectangles.
  - Before Safari 26, `overflow: hidden` clipped `filter: drop-shadow()`. Safari 26 also made `filter` establish a containing block, like `transform` ([WebKit, Safari 26](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/)).
- **Spec gotchas** ([CSS Masking 1](https://www.w3.org/TR/css-masking-1/)):
  - Order of operations is **filter → clip → mask → opacity**.
  - The mask applies to the whole group (all descendants).
  - Clipping also cuts **outlines**, so focus rings disappear.
  - `mask-image` does **not** change hit-testing.
- **Ability to animate:** transform and opacity of the element or its wrapper are excellent. Animating the mask is poor.

### 1.2 Option (b): inline SVG with `<clipPath>`/`<pattern>` fill and runtime `feTurbulence`/`feDisplacementMap`

- **How it works:** the shape is an SVG `<path>` filled with a `<pattern>` (texture image) and given a filter chain: turbulence → displacement for torn edges, then lighting for grain ([MDN feTurbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence), [MDN feDisplacementMap](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap)). [This gist](https://gist.github.com/pqoqubbw/983bc453255e28eb04749bc347c38401) is a ready-made recipe (sketched in §1.4). Sara Soueidan's [Codrops feTurbulence article](https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/) is the classic reference *(not read)*.
- **Visual quality:** the most "procedural" option, and it can look very real.
- **Cost:**
  - Filters are recomputed whenever the element is repainted, and noise is CPU-heavy. The noise generator fffuel warns that SVG noise files are light in bytes but can be CPU-heavy to render ([fffuel gggrain](https://fffuel.co/gggrain/), search snippet; technique from [CSS-Tricks Grainy Gradients](https://css-tricks.com/grainy-gradients/)).
  - Firefox's `feDisplacementMap` is **not GPU-accelerated** ([Mozilla bug 1883933](https://bugzilla.mozilla.org/show_bug.cgi?id=1883933)).
  - WebKit has a history of slow or crashing SVG filters on iOS ([WebKit 191197](https://bugs.webkit.org/show_bug.cgi?id=191197)). In 2026 Safari still fails to render displacement filters on HTML inside `<foreignObject>` ([WebKit 313914](https://bugs.webkit.org/show_bug.cgi?id=313914)), and `backdrop-filter: url()` is a long-running gap ([WebKit 245510](https://bugs.webkit.org/show_bug.cgi?id=245510)).
- **Ability to animate:** poor. Animating `seed` or `baseFrequency` re-runs the whole chain every frame.
- **Verdict:** great as a **design-time generator**, wrong as runtime decoration on large or moving elements.

### 1.3 Option (c): pre-rendered PNG/WebP/AVIF cutouts with texture and shadow baked in

- **How it works:** export each piece as a transparent raster file. AVIF has 96.7% global support (Safari 16.4+ on desktop) ([caniuse AVIF](https://caniuse.com/avif)), with WebP as the fallback inside `<picture>`.
- **Visual quality:** the highest ceiling. You can use real scanned paper with fibres and a photographed torn edge.
- **Cost:** the cheapest runtime (decode once, then composite only) and the most predictable on Safari. The trade-off is bytes: alpha AVIF for wide hero layers at 2× is tens to hundreds of KB per layer. A baked shadow can't respond to elevation, and the piece can't stretch to fit content.
- **LCP advantage:** an `<img>` in the HTML is found by the preload scanner. CSS background and mask images are discovered late. web.dev advises against CSS backgrounds for the LCP element ([optimize LCP](https://web.dev/articles/optimize-lcp)).
- **Ability to animate:** transform and opacity are excellent. When scaled up during a fly-off, rasters blur unless exported at about 1.5–2× the largest on-screen size.

### 1.4 Option (d): shadow techniques

| Technique | Follows shape? | Cost profile | Notes |
|---|---|---|---|
| `filter: drop-shadow()` | Yes (alpha) | Paint-time filter. If the filtered element is static inside a moving layer, it is rasterised once. Filters on the **moving element itself or on an ancestor of moving children** are re-applied every frame | Baseline since 2016, no spread or inset ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/drop-shadow)). Motion's performance guide even suggests `drop-shadow` over animating `box-shadow` ([Motion perf](https://motion.dev/docs/performance)). Shopware hit "drastic" drop-shadow performance issues in Safari and switched to `box-shadow` ([Shopware ADR](https://developer.shopware.com/docs/resources/references/adr/2022-21-11-replace-drop-shadow-with-box-shadow), search snippet) |
| `box-shadow` | No (box only) | One paint, cheap if static. Animating it repaints | Use for **rectangular** sheets, cards and sections. web.dev lists shadows and blurs as expensive paints ([animations guide](https://web.dev/articles/animations-guide)) |
| `feDropShadow` | Yes | Same as an SVG filter | Use **inside SVG assets** (baked) ([MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDropShadow)) |
| Pre-blurred "shadow mask" (§1.6) | Yes | Shadow shape is an SVG/PNG image rasterised once. Moving it is compositor-only | Best for interactive pieces that lift on hover |

Blur cost grows with radius and layer size. Framer warns above 10px, and the Motion author attributes about 90% of perf issues to big blurs ([Motion tier list](https://motion.dev/magazine/web-animation-performance-tier-list)).

### 1.5 Paper grain, procedurally

1. **One neutral tile for all colours.** Use a 512×512 seamless grayscale grain (light grey around #E8–#FF, so multiply only darkens slightly), then:
   ```css
   .paper {
     background: var(--tex-grain) 0 0 / var(--tex-size), var(--paper-color);
     background-blend-mode: multiply;
   }
   ```
   One file replaces the demo's nine colour textures (3.1 MB).
2. **Generate the tile procedurally once, then bake it.** An SVG with `feTurbulence type="fractalNoise" stitchTiles="stitch"` gives seamless tiles ([MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence)). Feeding a low-frequency noise (around 0.04, 5 octaves) into `feDiffuseLighting` with `feDistantLight azimuth 45 / elevation 60` gives the fibrous relief used in the [gist recipe](https://gist.github.com/pqoqubbw/983bc453255e28eb04749bc347c38401). Add a high-frequency layer (0.6–0.9) for tooth. Render to PNG at build time (e.g. a dev page or a resvg/sharp script), desaturate, and export AVIF + WebP.
3. **Optional second tile:** a fibre/speckle tile using `soft-light` for "recycled" paper variants (map, sand).
4. **Under text,** keep grain strength low (see §5). Strong texture belongs on decorative shapes only.

### 1.6 Torn and cut edges, procedurally

- **Generate edges at build time, not at runtime.** A script reads each base shape (`sun.svg`, `beach.svg`, …), resamples the outline every 2–3 px (in Node, e.g. with `svg-path-properties`), and offsets each point along its normal by `A1·noise(t·f1) + A2·noise(t·f2)`. The first term is a coarse wobble of 2–6 px. The second is fine fibre jaggies of 0.5–1.5 px. A fixed seed per shape keeps output deterministic. The output is a static SVG path, so the "procedural" look costs nothing at runtime.
- **Edge styles from one generator:**
  - `cut`: scissors. Low amplitude, low frequency.
  - `torn`: high-frequency jaggies plus a **fibre rim**, i.e. a second, slightly larger torn outline in near-white `--paper-rim` placed *behind* the coloured piece, which is what makes real torn paper read as torn.
  - `deckle`: soft and wavy, like handmade paper.
  - `pinking`: zigzag.
- **Straight torn edge for the content sheet** (the white sheet rising from behind the beach). Use a seamless strip (first y equals last y) repeated horizontally, combined with a solid gradient for the body. The mask only eats the top edge, so content is never clipped:
  ```css
  .sheet {
    --tear: 24px;
    mask:
      url(/edges/torn-top.svg) top left / 640px var(--tear) repeat-x,
      linear-gradient(#000 0 0) 0 var(--tear) / 100% calc(100% - var(--tear)) no-repeat;
  }
  ```
  Put the fibre rim on a sibling element behind it, because the mask also cuts pseudo-elements.
- **Prototyping in the browser:** to tune amplitudes live, apply the gist-style `feTurbulence → feDisplacementMap (scale 6–10)` filter to a test element. Once happy, freeze it with the build script.
- **Responsive geometric clips:** `clip-path: shape()` accepts %, rem and `calc()`, unlike px-only `path()`. It became Baseline Newly available in February 2026 ([MDN shape()](https://developer.mozilla.org/en-US/docs/Web/CSS/basic-shape/shape)). Use it for simple banners and tabs that must stretch. Use masks for organic shapes and anti-aliased edges.

### 1.7 Rendering rules (put these in DESIGN.md)

1. **R1. Three-level structure.**
   - `.layer` (moves: transform/opacity only)
   - `.lift` (static, carries the shadow)
   - `.paper` (static: mask + colour + grain)

   Never animate anything *inside* a `.lift` that has a filter.
2. **R2.** Never put `filter`, `mask` or `clip-path` on the element whose *own* position animates every frame, unless it is small. Never animate filter or mask values.
3. **R3.** Rectangular sheets get `box-shadow`. Shaped pieces get a static wrapper `drop-shadow` or a shadow mask.
4. **R4.** No blur above 10 px on anything that moves.
5. **R5. Interactive paper (buttons, cards).** The focusable element itself stays unmasked so its outline survives. Draw the paper on `::after` (mask + grain) and the shadow on `::before` (a *pre-blurred* shadow-mask SVG in shadow colour). On hover, translate `::after` up and fade or offset `::before`. Everything is compositor-only.
6. **R6.** Layers that scale on scroll get `will-change: transform` only while the hero is active. Chrome otherwise re-rasterises script-driven scale changes every frame. With the hint it keeps one raster, which may blur slightly at large scale, an acceptable trade-off for a fly-off ([Chrome blog](https://developer.chrome.com/blog/re-rastering-composite)).
7. **R7.** Don't put `filter` or `transform` on ancestors of fixed or pinned elements. Both create containing blocks: see Safari 26 above and the [ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

> **Recommendation: paper rendering**
> - **Primary:** option **(a), refined.** Build-time procedural SVG shape masks and edges + colour token + **one shared grain tile** (multiply) + a static shadow wrapper or shadow mask, following rules R1–R7. This is lightest in bytes, flexible for content-sized paper, and the same system serves hero and UI. Inline small hero masks as data URIs (or preload them) so they don't arrive late.
> - **Fallback or upgrade:** option **(c), baked AVIF/WebP cutouts**, rendered from the *same* SVG sources by a build script. Use it per asset when a piece needs scanned-paper realism, or when profiling on a real iPhone shows a masked or filtered layer janking. Hero layers are the likely candidates.
> - **(b) runtime SVG filters:** only for prototyping or tiny static accents, never on large or animated pieces.
> - **Shadows:** `box-shadow` for rectangles, wrapper `drop-shadow` for static shapes, shadow masks for interactive or animated shapes. Never animate shadow values.
> - **WebGL paper shaders:** the October 2026 Codrops piece [Paper Shaders off the background](https://tympanus.net/codrops/2026/10/19/paper-shaders-off-background/) *(not read)* shows this direction, but it is overkill here and adds GPU/battery cost and complex fallbacks for a parents' info site.

---

## 2. Animation engine

### 2.1 State of the options (November 2026)

| Option | Status / licence | Size | Fit |
|---|---|---|---|
| **GSAP + ScrollTrigger** | 100% free incl. all former Club plugins since 3.13 (Apr 2025) ([GSAP 3.13](https://gsap.com/blog/3-13/)). The licence is Webflow's "standard license": commercial use allowed. The only restriction is no use in no-code visual animation builders that compete with Webflow; AI-generated GSAP code is explicitly fine ([license](https://gsap.com/standard-license/)). Latest stable is 3.15.1; a 4.0 beta exists on npm (stay on 3.x) | core ≈ 27.4 KB gz ([bundlephobia](https://bundlephobia.com/api/size?package=gsap@3.15.1)); ScrollTrigger is extra, measure in the build | Best for **pinned, scrubbed, multi-layer timelines**: one timeline, labels, numeric `scrub` smoothing, `pin`, dev `markers`, and `gsap.matchMedia()` with automatic revert for reduced-motion branches ([matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/)). Official agent skills: [greensock/gsap-skills](https://github.com/greensock/gsap-skills) |
| **Motion** (`motion`, successor to framer-motion) | MIT. Motion+ is a paid add-on with examples and premium APIs ([repo](https://github.com/motiondivision/motion)). v14.10.1 | `animate` mini 3.2 KB / hybrid 22 KB ([docs](https://motion.dev/docs/animate)); `scroll()` 3.8 KB, hardware-accelerated via `ScrollTimeline` where supported ([docs](https://motion.dev/docs/scroll)) | Strong runner-up, especially if React stays. No pin primitive; it recommends `position: sticky` ([docs](https://motion.dev/docs/scroll)). Less mature for long, labelled scroll choreography |
| **CSS scroll-driven animations** (`animation-timeline: scroll()/view()`) | **Baseline 2026 Newly available (October 2026)** ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline)): Chrome/Edge 115, Safari/iOS 26, Firefox 159, about 89% global ([caniuse](https://caniuse.com/mdn-css_properties_animation-timeline), [web.dev Oct 2026](https://web.dev/blog/web-platform-10-2026)) | 0 KB JS | Runs off the main thread and stays perfectly in sync with scroll ([Chrome docs](https://developer.chrome.com/docs/css-ui/scroll-driven-animations)). iOS < 26 and older Firefox get nothing, so it must degrade to static. Gotcha: the `animation` shorthand resets `animation-timeline` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline)). Newer syntax, so AI agents make more mistakes with it |
| **CSS `@keyframes`** for idle loops | Universal | 0 KB | Ideal for drift, sway and breathe. Pausable via `animation-play-state` |
| **Lenis** smooth scroll | Free, open-source ([lenis.dev](https://lenis.dev/)) | under 5 KB | Not needed. Capped at 60 fps on Safari (30 in low-power mode); stops over iframes such as a map embed; nested scrollers need config; honours reduced motion by default ([README](https://github.com/darkroomengineering/lenis)). ScrollTrigger's numeric `scrub` gives the "weighty paper" feel without hijacking native scroll |
| **View Transitions** | Same-document is broadly supported. Cross-document `@view-transition`: Chrome 126, Safari 18.2, Firefox 144 partial ([caniuse](https://caniuse.com/cross-document-view-transitions), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)) | 0 KB | Not a scroll tool. Use as progressive enhancement for the **gallery lightbox** (thumbnail "lifts" into the dialog) and optional page-to-page transitions |

### 2.2 Hero architecture (this is the part that makes or breaks the effect)

The sheet must rise **from behind the beach but in front of the sea**. A single pinned hero container creates one stacking context, which makes it impossible to interleave a normal-flow sheet between its layers. Split the hero into a back group and a front group:

```html
<div class="hero-back"  aria-hidden="true">  <!-- position: fixed; z-index: 0 -->
  <div class="layer" data-layer="sky">…</div>
  <div class="layer" data-layer="sun"><div class="idle breathe"><div class="lift"><div class="paper sun"></div></div></div></div>
  <div class="layer" data-layer="sea">…</div>
</div>
<header class="hero-copy">…<h1>Letní tábor Maledivy 2027</h1>…</header>  <!-- in flow; real text = LCP -->
<div class="hero-spacer"></div>                                          <!-- scroll distance, e.g. 120svh -->
<main class="sheet">…10 sections…</main>                                  <!-- position: relative; z-index: 1 -->
<div class="hero-front" aria-hidden="true">  <!-- position: fixed; z-index: 2; pointer-events: none -->
  <div class="layer" data-layer="beach">…</div>
  <div class="layer" data-layer="palms-left">…leaves with .idle.sway…</div>
  <div class="layer" data-layer="clouds">…clouds with .idle.drift…</div>
</div>
```

- **Moving parts:** scroll-driven transforms live on `.layer` (GSAP). Idle loops live on the nested `.idle` (CSS). Paper stays static (rule R1). If you must combine both on one element, CSS individual properties (`translate`, `rotate`, `scale`) compose with `transform`, so CSS idle loops on `rotate` and GSAP on `transform` don't fight. Nesting is clearer, though.
- **End of the hero range:** hide `.hero-front` (`autoAlpha: 0`) so it never covers the content. Keep both fixed groups as direct children of `<body>` (R7).
- **Sizing:** use `svh`/`lvh` units so the mobile address bar doesn't cause jumps.

```js
// src/scripts/hero.ts, bundled by Astro as a deferred module
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  document.documentElement.classList.add("hero-anim");      // CSS adds will-change only now (R6)
  gsap.timeline({
    defaults: { ease: "none", duration: 1 },  // durations = proportions of the scroll distance
    scrollTrigger: { trigger: ".hero-spacer", start: "top bottom", end: "bottom top", scrub: 0.6 }, // tune range
  })
    .to('[data-layer="sky"]',        { yPercent: -8,  scale: 1.05 }, 0)
    .to('[data-layer="sun"]',        { yPercent: -45, xPercent: 15, scale: 1.3 }, 0)
    .to('[data-layer="sea"]',        { yPercent: 10,  scale: 1.15 }, 0)
    .to('[data-layer="beach"]',      { yPercent: 60,  scale: 1.5 }, 0)
    .to('[data-layer="palms-left"]', { xPercent: -90, scale: 1.8, rotation: -8 }, 0)
    .to('[data-layer="palms-right"]',{ xPercent: 90,  scale: 1.8, rotation: 8 }, 0)
    .to('[data-layer="clouds"]',     { yPercent: -60, scale: 1.4 }, 0)
    .to(".hero-front", { autoAlpha: 0, duration: 0.08 }, 0.92);
  return () => document.documentElement.classList.remove("hero-anim");
});
// Reduced motion: no branch needed. The CSS default state *is* the static collage.
```

Notes on this sketch:
- **Default state:** the hero is fully composed and visible in plain CSS without JS. JS only adds motion (progressive enhancement, and LCP-safe).
- **Depth:** a layer's parallax speed and its shadow lift come from the same `--depth` token, so "higher paper" both moves faster and casts a bigger shadow (§4).
- **ScrollTrigger caveats** ([docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)):
  - Avoid `content-visibility: auto` on the page; it breaks position math.
  - Call `ScrollTrigger.refresh()` after fonts load: `document.fonts.ready.then(() => ScrollTrigger.refresh())`.
  - Create triggers in top-to-bottom order.

### 2.3 Idle loops in CSS

```css
@media (prefers-reduced-motion: no-preference) {
  .idle.drift   { animation: drift var(--loop-drift) linear infinite;
                  animation-delay: calc(var(--phase) * var(--loop-drift) * -1); }
  .idle.sway    { transform-origin: 0 50%;
                  animation: sway var(--loop-sway) var(--ease-sway) infinite alternate;
                  animation-delay: calc(var(--phase) * -1s); }
  .idle.breathe { animation: breathe var(--loop-breathe) var(--ease-sway) infinite alternate; }
}
@keyframes drift   { from { translate: -40vw 0 } to { translate: 140vw 0 } }   /* wraps: off-left to off-right */
@keyframes sway    { from { rotate: calc(var(--sway-amp) * -1) } to { rotate: var(--sway-amp) } }
@keyframes breathe { from { scale: 1 } to { scale: 1.04 } }
:root[data-motion="paused"] .idle,
.hero-offscreen .idle { animation-play-state: paused; }
```

- Use an IntersectionObserver to toggle `.hero-offscreen` once the hero has scrolled away. Paused loops save battery and GPU.
- Animate transform properties only. Animating custom properties is never accelerated ([Motion perf](https://motion.dev/docs/performance)), so `--sway-amp` is a *static* input here, not the animated value.

### 2.4 Clouds without runtime randomness

In `Hero.astro` frontmatter, use a seeded PRNG (e.g. mulberry32 with seed 2027) to emit about 10 clouds. Each gets inline `--phase`, `--loop-drift`, size, `top`, z-band (near/far) and mirroring. The output is identical HTML every build, with no layout shift and no JS. Hide half of them on small screens (`.cloud:nth-child(n+6) { display: none }` under a width query). `sibling-index()` (Baseline Newly available since August 2026, [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/sibling-index)) and Chrome-only CSS `random()` (Chrome 156, [web.dev](https://web.dev/blog/web-platform-10-2026)) could do this in pure CSS later, but build-time seeding works everywhere today.

### 2.5 Section reveals (below the hero)

Use small "paper lands on the table" reveals (translate 12px + rotate 1°, opacity) with **CSS `animation-timeline: view()`**, wrapped in `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`. They cost zero JS, and unsupported browsers simply show the content. Keep GSAP scoped to the hero (plus, optionally, a DrawSVG treasure-map path later).

### 2.6 Authoring ergonomics for an AI agent

- GSAP has the largest training corpus, official agent skills, a free licence that explicitly allows AI-written code, imperative timelines that read top to bottom, and `markers` for visual debugging. These make it the lowest-error choice for the complex part.
- CSS keyframes are trivially reliable for loops. CSS scroll timelines are elegant, but agents often trip on `animation-range` semantics and the shorthand-reset rule. That's why they're used only for low-stakes reveals.
- Keep all choreography numbers in one `hero.config.ts` or in tokens, so a human can tune the feel without reading animation code.

> **Recommendation: animation**
> - **GSAP 3.15 + ScrollTrigger** for the hero only: one scrubbed timeline (`scrub: 0.5–0.8`) over a spacer, with a back/front fixed-group architecture, wrapped in `gsap.matchMedia()`.
> - **CSS `@keyframes`** for all idle loops: transform properties only, pausable, off when reduced motion is set.
> - **CSS `view()` timelines** for section reveals, as progressive enhancement.
> - **No Lenis.**
> - **View Transitions** only for the gallery lightbox and, optionally, cross-page navigation.
> - **Motion** is the fallback choice if the team insists on staying in React.

---

## 3. Framework and stack

### 3.1 Comparison

| Criterion | **Astro 7 (static)** | Next.js 16 (`output: 'export'`) | Vite + React SPA | Plain HTML + CSS + GSAP |
|---|---|---|---|---|
| HTML for crawlers (Google/Seznam) | Full static HTML | Full static HTML | **Empty shell** until JS runs | Full |
| JS shipped by default | **0 KB**, islands opt-in ([islands](https://docs.astro.build/en/concepts/islands/)) | React runtime + RSC payload | React + app | Only what you write |
| Image pipeline | Built-in `<Image>`/`<Picture>`, AVIF/WebP, `layout` → srcset/sizes, `priority` → eager + sync + `fetchpriority=high` ([images](https://docs.astro.build/en/guides/images/), [reference](https://docs.astro.build/en/reference/modules/astro-assets/)) | `next/image` default loader **unsupported** in static export (needs a custom loader or service) ([static exports](https://nextjs.org/docs/app/guides/static-exports)) | Manual or plugins | Manual (`sharp` scripts, hand-written `<picture>`) |
| Fonts | Built-in Fonts API: self-hosts, subsets, preloads via `<Font preload>`, generates size-adjusted fallbacks ([fonts](https://docs.astro.build/en/guides/fonts/)) | `next/font` (good) | Manual | Manual |
| Components / templating for 10 sections | `.astro` components, scoped `<style>` | React | React | Copy-paste or includes |
| Client scripts | `<script>` in components is bundled, deduped and becomes a deferred module, with npm imports allowed ([scripts](https://docs.astro.build/en/guides/client-side-scripts/)) | Client components | Everything is client | Native |
| Hosting | Any static host | Any static host | Any static host | Any |
| Overkill? | No | Yes, for a mostly static site | Wrong for SEO and LCP | Fine but laborious |

Context:
- Astro 7 shipped in mid-2026 with Vite 8 and a Rust compiler ([AlternativeTo](https://alternativeto.net/news/2026/6/astro-7-0-brings-vite-8-performance-boost-advanced-routing-route-caching-and-ai-features/), [Astro July 2026](https://astro.build/blog/whats-new-july-2026)). Current stable is 7.4.7.
- Cloudflare acquired the Astro company in January 2026 and pledged that Astro stays open-source and deploy-anywhere ([ITBrief](https://itbrief.co.uk/story/cloudflare-buys-astro-framework-pledges-open-future)).
- **SPA risk:** web.dev lists "LCP elements added only after JS loads" as a render-delay cause; the fix is SSR or prerendering ([optimize LCP](https://web.dev/articles/optimize-lcp)).
- **Seznam:** it publishes no official JS-rendering documentation that I could find (its help covers robots and indexing control, [Seznam nápověda](https://napoveda.seznam.cz/en/indexing-control)). Third-party SEO guides say SeznamBot's JS rendering is weak ([x-cmd SEO CZ](https://x-cmd.com/seo/czech)). Static HTML removes the question entirely.

### 3.2 Hosting (Czech-friendly) and the form

- **Static output** (`dist/`) can be uploaded anywhere: Czech shared hosting (Wedos/Forpsi/Active24 style via FTP/SSH), Cloudflare Pages/Workers, Netlify or Vercel. Choose by who maintains it. FTP to a Czech host is simplest for a non-developer owner. Cloudflare has a free tier and is now Astro's owner.
- **Registration form:** keep it a real HTML `<form method="post">` that works without JS, progressively enhanced with inline validation. Backend options:
  - a tiny PHP mail/DB handler on Czech shared hosting
  - a serverless function (Cloudflare Worker or Netlify Function)
  - a form SaaS with EU data residency

  This is **children's personal data**, so collect the minimum online. Health or medical details are GDPR special-category data; get them later and offline, or handle them deliberately.

### 3.3 Images

- **Hero:** if a layer is baked (§1.3), use `<Picture formats={['avif','webp']} priority …>` for at most **one** likely-LCP image. Everything else uses default `loading="lazy"`.
- **Gallery:** `<Picture formats={['avif','webp']} layout="constrained" widths=[…] sizes="…">` with lightbox thumbnails. Files live in `src/assets` so they are optimised; `public/` files are not ([images](https://docs.astro.build/en/guides/images/)).
- **Tailwind 4 caveat:** Astro's `responsiveStyles` win over Tailwind 4 because of cascade layers (documented by Astro). This is moot if we use vanilla CSS.
- **JPEG XL** is now on by default in Chrome 155 and Firefox 158 ([web.dev](https://web.dev/blog/web-platform-10-2026)). Not needed: AVIF + WebP is enough.

### 3.4 Fonts and Czech diacritics (verified)

**Coverage check.** I tested `áčďéěíňóřšťúůýž ÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ „“‚‘ – — … €` against each font's cmap.

| Font | Czech coverage | Czech-only subset size (woff2, measured) | Notes |
|---|---|---|---|
| **Caveat** (variable 400–700) | Full (local demo file **and** current Google Fonts file) | **70.8 KB** variable / 47.1 KB single weight 700 | Heaviest of the set. Google's latin + latin-ext files total 104 KB. Use one static weight for display |
| **Amatic SC** 400/700 | Full | 13.9 KB (700) | Very thin and all small-caps. Labels and huge short words only. WCAG notes thin fonts render fainter ([1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)) |
| **Pangolin** | Full | 31.6 KB | Readable, rounded. Good for UI and subheads |
| Shantell Sans (variable, informal/bounce axes) | Full | 70.2 KB (300–800) | Great playful hand feel. Subset weights to cut size |
| **Playwrite CZ** (TypeTogether, based on Czech school handwriting models; [Fontsource](https://fontsource.org/fonts/playwrite-cz/about)) | Full | 30.9 KB | Lovely cultural nod ("písanka"). Connected cursive, so headings or signatures only |
| Patrick Hand | Full | 11.3 KB | Light, legible handwriting for short text |
| Kalam | Full | 10.8 KB | |
| Caveat Brush, Grandstander, Mali, Itim, Indie Flower, Gloria Hallelujah | Full | not measured | |
| **Fails Czech:** Fredoka, Sniglet (no č ď ě ň ř ť ů), Gochi Hand (no č ď ě ň ť ů), Architects Daughter (no ď ť) | ✗ | | Would fall back to another font mid-word |
| Body: **Nunito** (var.) / Atkinson Hyperlegible Next (var.) / Andika | Full | 31.0 / 28.0 / 9.5 KB | Nunito static 400 is 12.3 KB |

**Delivery rules:**
- Google's split puts á/é/í/ó/ú/ý/š/ž in the `latin` file and č/ď/ě/ň/ř/ť/ů in `latin-ext`. Almost every Czech page therefore downloads **both** files per face.
- Better: self-host **one Czech subset per face**. Generate it once with fonttools `pyftsubset` or glyphhanger using `--unicodes=U+0020-007E,U+00A0-00FF,U+0100-017F,U+2013-2014,U+2018-201E,U+2026,U+20AC`, then register it via Astro's `fontProviders.local()`. Alternatively use the google/fontsource provider with `subsets: ["latin","latin-ext"]` ([Astro fonts](https://docs.astro.build/en/guides/fonts/)).
- **Preload only the hero `<h1>` face.** Use `font-display: swap` for body. For display, use `swap` with the generated size-adjusted fallback (limits layout shift). Budget: 3 families or fewer, about 120 KB of fonts in total.
- **Visual QA string:** coverage is not quality, so check how carons look on ď/ť (apostrophe-style), ů ring placement, and accent collisions at tight line-height. Use the classic test sentence: **„Příliš žluťoučký kůň úpěl ďábelské ódy."**
- Set `<html lang="cs">` (the demo had `en`). This matters for hyphenation (`hyphens: auto`), screen-reader voice and search engines.

### 3.5 Tailwind v4 or vanilla CSS?

Tailwind v4.3's `@theme` turns tokens into utilities and also emits them as `:root` custom properties ([Tailwind theme](https://tailwindcss.com/docs/theme)). It covers namespaces including `--drop-shadow-*`, `--ease-*` and `--animate-*`, so it *can* hold this token set. But the paper look is mostly bespoke component CSS (multi-layer masks, pseudo-element shadows, blend modes), where utilities add little and clutter markup.

> **Recommendation: stack**
> - **Framework:** **Astro 7, static output, no UI framework islands.** Port `PaperElement` to `Paper.astro` (zero runtime).
> - **Scripts:** one bundled `<script>` for the hero (GSAP) and a tiny one for the lightbox and pause toggle.
> - **CSS:** vanilla, with tokens in `tokens.css` as custom properties, `@layer` (reset, tokens, base, components, utilities), native nesting and Astro-scoped `<style>`. Tailwind 4 is an optional add-on later: tokens can be mirrored into `@theme` unchanged.
> - **Images:** Astro `<Picture>` AVIF+WebP.
> - **Fonts:** self-hosted Czech-subset WOFF2 via the Fonts API, `lang="cs"`.
> - **Hosting:** any static host. The form is a plain HTML POST to a small backend of your choice.

---

## 4. Design-token structure for the paper aesthetic

Principles:
1. **Three tiers.** Primitive tokens (raw palette, scales) → semantic tokens (`--color-text`, `--surface-sheet`) → component tokens (`--btn-paper`, `--card-lift`). Components only read semantic and component tokens.
2. **Elevation = lift height.** One integer `--lift` (0–5) per piece drives three things: shadow (offset grows with height along a fixed light direction; blur grows with height), parallax speed (`--depth`) and z-order band. Use a warm brown shadow colour, never pure black. Each level has two shadow layers: a sharp *contact* shadow and a soft *ambient* one.
3. **One light source.** Top-left (`--light-x`, `--light-y`), so every shadow on the page agrees. Shadows on rotating idle pieces rotate with them; ±5° is imperceptible.
4. **Jitter is a token scale, not randomness.** `--tilt-*` steps get a sign and a step assigned at build time from a seed. A hand-placed collage never has two pieces at exactly 0°, but text blocks stay at 0° to ±0.5° for readability.
5. **Edges are named styles** (`cut`, `torn`, `deckle`, `pinking`, `tape`). Each maps to mask asset sets and rim settings.
6. **Type:** handwritten faces for display only, with a body font that's actually readable. Handwritten faces have small x-heights, so the display scale runs about 1.25× larger and has its own leading.
7. **Motion tokens:** durations, easings, loop periods, sway amplitudes, hero scroll length and per-layer depth factors. Under reduced motion, loop tokens are ignored (no animation) and durations collapse to 0.01 ms for non-essential transitions.

> **Recommendation: tokens**
> Put the list in "Token list draft" below into `src/styles/tokens.css`, and document it in DESIGN.md with these rules:
> - lift drives shadow, depth and z
> - text sits on paper with low grain
> - tilt comes from the scale only
> - transforms only in motion
> - every token change goes through the token file

---

## 5. Accessibility and performance guardrails

### 5.1 Contrast on textured paper

- WCAG 1.4.3 asks for 4.5:1 for normal text and 3:1 for large text (≥ 24 px, or ≥ 18.5 px bold). Busy background images that reduce contrast are failure F83, and thin fonts render fainter ([Understanding 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).
- **Measure against the darkest grain pixel.** I modelled grain-multiply as about 12% darkening:

| Pair | Flat | With grain (×0.88) |
|---|---|---|
| ink `#2B1D14` on cream `#FBF3E0` | 14.7 | 11.3 |
| ink-soft `#5A4636` on cream | 8.0 | 6.1 |
| ink on sun `#F6C445` (CTA) | 10.0 | 7.7 |
| navy `#12304A` link on cream | 12.3 | n/a |
| cream on deep sea `#173F5F` | 9.9 | n/a |
| white on coral `#D8453A` | 4.3 (fails normal text) | n/a |
| white on sea `#2F8FB0` | 3.7 (large text only) | n/a |

- Rules:
  - Body text only on light papers with grain strength ≤ 0.15.
  - Handwritten display aims for ≥ 7:1 (Amatic SC ≥ 9:1 and ≥ 28 px).
  - No body text over hero illustration. Put hero copy on its own paper label.
  - Coral buttons carry dark ink or use the darker text-safe coral from the palette doc.

### 5.2 Focus states that look like paper

- 2.4.7 requires a visible focus indicator. 2.4.13 (AAA, a good target) asks for an area of at least a 2 px perimeter and a 3:1 change between focused and unfocused states ([Understanding 2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)).
- Because masks and clips cut outlines ([CSS Masking](https://www.w3.org/TR/css-masking-1/)), the **focusable element is never masked** (rule R5).
- Recipe: `:focus-visible { outline: 3px solid var(--focus-ring); outline-offset: 4px; }` plus a "lift" (`translate: 0 -2px` and the next shadow level on the shadow pseudo). Optionally add a hand-drawn pencil-circle SVG on `::after` as *extra* decoration, never as the only indicator. Navy `#12304A` on cream is 12.3:1, and sun yellow on deep sea is 6.7:1 for dark sections.

### 5.3 Motion safety

- **WCAG 2.2.2 Pause, Stop, Hide (Level A):** auto-starting motion that lasts more than 5 s alongside other content needs a pause/stop/hide mechanism ([Understanding 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)). Drifting clouds and swaying palms qualify. Add a small paper toggle "⏸ Zastavit animace" that sets `html[data-motion="paused"]` (persisted in `localStorage`), and also pause loops whenever the hero is off-screen.
- **WCAG 2.3.3 (AAA):** parallax is named as typically non-essential motion. `prefers-reduced-motion` (technique C39 for CSS, SCR40 for JS) is the sufficient technique ([Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)).
- **Reduced-motion hero variant:**
  - the same collage at rest, with no idle loops
  - no pin or scrub, and the hero height drops to about `100svh`
  - the sheet is in normal flow directly below, with its torn top edge overlapping the beach slightly via a static negative margin, so the "sheet from behind the beach" idea survives as a still image
  - non-motion fades (opacity) are allowed

  Implementation: the CSS default *is* this state, and the GSAP `matchMedia` branch simply never runs.

### 5.4 LCP strategy for a heavy hero

- Make the **LCP element the hero `<h1>`** (real text in the HTML), or one hero `<img>` marked `priority`. LCP candidates are images, `url()` backgrounds and text blocks. Opacity-0 and full-viewport background elements are excluded ([web.dev LCP](https://web.dev/articles/lcp)). So **never fade the LCP element in from opacity 0**, and don't inject it with JS.
- Sky = CSS gradient + grain (no download). Hero masks are inlined or preloaded. Preload only the `<h1>` font. GSAP loads as a deferred module, and the static collage paints before any JS.
- Follow web.dev's sub-part targets: the LCP resource starts loading immediately, never lazy-load it, use `fetchpriority="high"` on one image at most ([optimize LCP](https://web.dev/articles/optimize-lcp)).

### 5.5 Core Web Vitals budget (mobile, field p75)

Google's "good" thresholds are LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at p75 ([web.dev Vitals](https://web.dev/articles/vitals)). Our budget is stricter:

| Budget item | Target |
|---|---|
| LCP | ≤ 2.0 s on mid-range Android over 4G |
| INP | ≤ 150 ms |
| CLS | ≤ 0.05: explicit width/height on images, seeded build-time cloud layout, size-adjusted font fallbacks |
| JS (home, gzip) | ≤ 60 KB: GSAP core + ScrollTrigger + own code; zero on other pages |
| CSS (gzip) | ≤ 25 KB |
| Fonts | ≤ 3 families, ≤ 120 KB, 1 preload |
| Above-the-fold images | ≤ 250 KB in total (grain tile + masks + at most 1 raster layer) |
| Gallery | lazy, AVIF, `sizes` set; lightbox loads the full image on demand |
| Hero layers | ≤ ~25 composited layers on mobile; no animated filter, mask or shadow values; no blur > 10 px on moving layers |
| Test devices | A real iPhone on iOS 26 and an older iOS 18 device (the static fallback paths), plus a mid-range Android. Profile with Safari Web Inspector Timelines; the Simulator is not representative ([hontran.dev](https://www.hontran.dev/blog/website-animation-laggy-on-iphone)) |

> **Recommendation: guardrails**
> - Text on low-grain light paper at ≥ 7:1.
> - Unmasked focusable elements with a 3 px navy outline plus a lift.
> - Reduced motion = the static collage.
> - A visible pause toggle for idle loops (WCAG 2.2.2).
> - LCP = server-rendered `<h1>`.
> - Enforce the budget table in CI with Lighthouse CI or `unlighthouse` on the built `dist/`, and check field data in Search Console after launch.

---

## Proposed stack (summary)

| Layer | Choice |
|---|---|
| Framework | **Astro 7.x**, `output: 'static'`, no React. `.astro` components (`Paper`, `TornEdge`, `Sheet`, `PaperButton`, `Hero`, `Gallery`, `Faq` (`<details>`), `RegistrationForm`) |
| Paper rendering | SVG shape/edge masks generated at build time with procedural noise and a fixed seed, plus **one shared grayscale grain tile** (`background-blend-mode: multiply`) over colour tokens. Static shadow wrappers or shadow masks. Baked AVIF/WebP per asset when realism or iOS profiling demands it |
| Hero motion | **GSAP 3.15 + ScrollTrigger**: one scrubbed timeline over a spacer, back/front `position: fixed` groups with the content sheet between them in z-order, `gsap.matchMedia()` for reduced motion |
| Idle loops | CSS `@keyframes` on `translate`/`rotate`/`scale`, seeded per element, pausable (toggle and off-screen) |
| Section reveals | CSS `animation-timeline: view()` behind `@supports` and `prefers-reduced-motion` |
| Not used | Lenis, framer-motion, runtime SVG filters, WebGL |
| Optional | Same-document View Transition for the gallery lightbox (`<dialog>`); cross-document `@view-transition` |
| CSS | Vanilla CSS: `tokens.css` + `@layer` + nesting + Astro-scoped styles. Tailwind 4 optional later |
| Images | Astro `<Picture formats={['avif','webp']}>`, `layout` / `sizes`, `priority` on at most 1 hero image |
| Fonts | Self-hosted Czech-subset WOFF2 via Astro Fonts API (`fontProviders.local()`). Display: Caveat (one weight) or Caveat Brush. UI accents: Pangolin and Amatic SC (labels only). Body: Nunito or Atkinson Hyperlegible Next. Pick final faces with `typography-color-motifs.md` |
| SEO | Static HTML, `lang="cs"`, one H1, semantic sections, JSON-LD (`Organization` / `Event` for camp terms), sitemap, register in Google Search Console and Seznam Webmaster |
| Hosting | Any static host (Czech FTP host or Cloudflare). Form is a progressive HTML POST to a minimal backend. Collect only minimal children's data |
| QA | Lighthouse CI budgets, real-device iOS/Android profiling, axe checks, the Czech glyph test string |

---

## Token list draft

The palette follows `typography-color-motifs.md`. Values are starting points to tune visually.

```css
/* src/styles/tokens.css */
@layer tokens {
:root {
  /* ---------- 1. Paper colours (primitive) ---------- */
  --paper-cream:     #FBF3E0;  /* page ground, content sheet */
  --paper-parchment: #F3E3BF;  /* treasure map, letters */
  --paper-sand:      #E8CFA0;  /* beach */
  --paper-sky:       #CBE8EE;
  --paper-sea:       #9FD3DC;
  --paper-deep:      #173F5F;  /* deep sea, dark sections, footer */
  --paper-sun:       #F6C445;  /* sun + CTA */
  --paper-palm:      #5FA05A;
  --paper-palm-dark: #2F6B35;
  --paper-coral:     #D8453A;
  --paper-coral-text:#C23B30;  /* text-safe coral */
  --paper-wine:      #7A1F3D;  /* wax seal, ribbons */
  --paper-wood:      #8A5A33;  /* trunks, chest */
  --paper-rim:       #FFFBF2;  /* torn-edge fibre core */
  --ink:             #2B1D14;  /* warm black text */
  --ink-soft:        #5A4636;
  --ink-navy:        #12304A;

  /* ---------- 2. Semantic colours ---------- */
  --color-text:        var(--ink);
  --color-text-muted:  var(--ink-soft);
  --color-heading:     var(--ink-navy);
  --color-link:        var(--ink-navy);
  --color-surface:     var(--paper-cream);
  --color-surface-alt: var(--paper-parchment);
  --color-cta:         var(--paper-sun);
  --color-cta-text:    var(--ink);
  --color-danger:      var(--paper-coral-text);
  --focus-ring:        var(--ink-navy);       /* 12.3:1 on cream */
  --focus-ring-on-dark:var(--paper-sun);      /* 6.7:1 on deep */

  /* ---------- 3. Texture ---------- */
  --tex-grain:          url("/textures/grain-512.avif");  /* grayscale, seamless */
  --tex-fibre:          url("/textures/fibre-512.avif");  /* optional, soft-light */
  --tex-size:           512px;
  --tex-blend:          multiply;
  --tex-strength-deco:  1;      /* opacity of grain layer on decorative pieces */
  --tex-strength-text:  0.15;   /* max under body text */

  /* ---------- 4. Light + elevation (lift 0–5) ---------- */
  --light-x: 0.35;              /* light from top-left: shadow falls right + down */
  --light-y: 1;
  --shadow-rgb: 60 38 20;       /* warm brown, never pure black */
  /* contact (sharp) + ambient (soft) per level; ambient blur <= 10px for anything that moves */
  --lift-0: none;
  --lift-1: drop-shadow(0 .5px .5px rgb(var(--shadow-rgb) / .35)) drop-shadow(.5px 1px 2px rgb(var(--shadow-rgb) / .16));
  --lift-2: drop-shadow(0 1px 1px rgb(var(--shadow-rgb) / .30)) drop-shadow(1px 3px 5px rgb(var(--shadow-rgb) / .18));
  --lift-3: drop-shadow(0 1px 1.5px rgb(var(--shadow-rgb) / .28)) drop-shadow(2px 6px 10px rgb(var(--shadow-rgb) / .20));
  --lift-4: drop-shadow(0 2px 2px rgb(var(--shadow-rgb) / .25)) drop-shadow(4px 12px 20px rgb(var(--shadow-rgb) / .22)); /* static only */
  --lift-5: drop-shadow(0 3px 3px rgb(var(--shadow-rgb) / .20)) drop-shadow(8px 24px 36px rgb(var(--shadow-rgb) / .25)); /* static only */
  /* box-shadow twins for rectangular sheets/cards */
  --sheet-lift-1: 0 .5px .5px rgb(var(--shadow-rgb) / .30), .5px 1px 2px rgb(var(--shadow-rgb) / .14);
  --sheet-lift-2: 0 1px 1px rgb(var(--shadow-rgb) / .28), 1px 3px 6px rgb(var(--shadow-rgb) / .16);
  --sheet-lift-3: 0 1px 2px rgb(var(--shadow-rgb) / .26), 2px 6px 12px rgb(var(--shadow-rgb) / .18);
  /* parallax depth factor per lift (hero) */
  --depth-0: 0.05; --depth-1: 0.15; --depth-2: 0.3; --depth-3: 0.5; --depth-4: 0.75; --depth-5: 1;

  /* ---------- 5. Rotation jitter ---------- */
  --tilt-0: 0deg;
  --tilt-xs: .5deg;    /* text blocks max */
  --tilt-sm: 1.25deg;  /* cards, buttons */
  --tilt-md: 2.5deg;   /* photos, stickers */
  --tilt-lg: 5deg;     /* decorative scraps */
  /* each element gets style="--tilt: calc(var(--tilt-sm) * -1)" from a build-time seed */

  /* ---------- 6. Edges ---------- */
  --edge-cut-amp: 1.5px;  --edge-torn-amp: 4px;  --edge-deckle-amp: 2.5px;
  --edge-torn-depth: 24px;          /* height of torn strip on sheets */
  --edge-rim-width: 3px;            /* visible white fibre core on torn edges */
  --edge-rim-color: var(--paper-rim);
  --edge-torn-top:    url("/edges/torn-top.svg");
  --edge-torn-bottom: url("/edges/torn-bottom.svg");
  --edge-deckle-top:  url("/edges/deckle-top.svg");
  --edge-pinking:     url("/edges/pinking.svg");
  --tape-color: rgb(246 196 69 / .72);  /* washi tape, semi-transparent */

  /* ---------- 7. Typography ---------- */
  --font-display: "Caveat", "Caveat Fallback", cursive;      /* fallback generated by Astro */
  --font-accent:  "Amatic SC", "Amatic SC Fallback", sans-serif; /* labels, ≥ 28px only */
  --font-ui:      "Pangolin", "Pangolin Fallback", sans-serif;
  --font-body:    "Nunito", "Nunito Fallback", system-ui, sans-serif;
  /* fluid scale (min @360px → max @1280px) */
  --text-xs:   clamp(.8125rem, .78rem + .15vw, .875rem);
  --text-sm:   clamp(.9375rem, .9rem + .2vw, 1rem);
  --text-base: clamp(1.0625rem, 1rem + .3vw, 1.1875rem);   /* body >= 17px */
  --text-lg:   clamp(1.25rem, 1.15rem + .45vw, 1.5rem);
  --display-sm: clamp(1.75rem, 1.5rem + 1.1vw, 2.5rem);    /* handwritten needs ~1.25x */
  --display-md: clamp(2.25rem, 1.8rem + 2vw, 3.5rem);
  --display-lg: clamp(3rem, 2.2rem + 3.6vw, 5.5rem);
  --display-hero: clamp(3.5rem, 2.4rem + 5.2vw, 7.5rem);
  --leading-body: 1.6;  --leading-ui: 1.35;  --leading-display: 1.05;
  --tracking-display: .01em;  --tracking-accent: .06em;
  --measure: 65ch;

  /* ---------- 8. Spacing (fluid) ---------- */
  --space-3xs: clamp(.25rem, .23rem + .1vw, .3125rem);
  --space-2xs: clamp(.5rem, .46rem + .2vw, .625rem);
  --space-xs:  clamp(.75rem, .7rem + .25vw, .9375rem);
  --space-s:   clamp(1rem, .93rem + .35vw, 1.25rem);
  --space-m:   clamp(1.5rem, 1.39rem + .55vw, 1.875rem);
  --space-l:   clamp(2rem, 1.85rem + .7vw, 2.5rem);
  --space-xl:  clamp(3rem, 2.78rem + 1.1vw, 3.75rem);
  --space-2xl: clamp(4rem, 3.7rem + 1.5vw, 5rem);
  --space-3xl: clamp(6rem, 5.5rem + 2.2vw, 7.5rem);
  --section-gap: var(--space-3xl);
  --sheet-pad-inline: max(var(--space-m), 4vw);

  /* ---------- 9. Motion ---------- */
  --dur-instant: 90ms;  --dur-fast: 180ms;  --dur-base: 320ms;  --dur-slow: 600ms;  --dur-land: 900ms;
  --ease-out:    cubic-bezier(.22, 1, .36, 1);     /* paper settling */
  --ease-in:     cubic-bezier(.64, 0, .78, 0);     /* paper leaving */
  --ease-sway:   cubic-bezier(.45, 0, .55, 1);     /* sine in-out, loops */
  --ease-flutter: linear(0, .5 15%, .9 30%, 1.04 45%, .99 60%, 1);  /* light bounce on land */
  --loop-drift-near: 70s;  --loop-drift-far: 120s;
  --loop-sway: 3.5s;       --sway-amp: 4deg;
  --loop-breathe: 6s;      --breathe-amp: 1.04;
  --hero-scroll: 120svh;   /* spacer length = choreography duration */
  --hero-scrub: .6;        /* read by JS: ScrollTrigger scrub seconds */
  --reveal-shift: 12px;    --reveal-tilt: 1deg;

  /* ---------- 10. Layers ---------- */
  --z-hero-back: 0;  --z-sheet: 1;  --z-hero-front: 2;  --z-nav: 10;  --z-dialog: 20;

  /* ---------- 11. Focus ---------- */
  --focus-width: 3px;  --focus-offset: 4px;  --focus-lift: -2px;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --dur-instant: .01ms; --dur-fast: .01ms; --dur-base: .01ms; --dur-slow: .01ms; --dur-land: .01ms;
    --sway-amp: 0deg; --breathe-amp: 1; --reveal-shift: 0px; --reveal-tilt: 0deg;
    --hero-scroll: 0svh;
  }
}
}
```

---

## Further reading not verified here

- Codrops, *SVG Filter Effects: Creating Texture with feTurbulence* (2019): https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/
- Codrops, *Designing in Paper as a Developer: Taking Paper Shaders off the Background* (Oct 2026): https://tympanus.net/codrops/2026/10/19/paper-shaders-off-background/
- Codrops, *Animating with Agents: GSAP and the Animaxxing skills* (Oct 2026): https://tympanus.net/codrops/2026/10/26/animating-agents-gsap-animaxxing/
- Scroll-driven animation tools and visualisers: https://scroll-driven-animations.style (linked from the Chrome docs)
