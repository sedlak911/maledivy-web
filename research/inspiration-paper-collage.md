# Inspiration: paper collage / cut-paper / scrapbook websites

Research date: 2026-11-08. Method: Awwwards tag searches ("paper", "papercraft", "collage"), then every site was opened in a real browser (Chrome) and screenshotted; for some, page source / CSS / JS globals were inspected. WebFetch/curl were used for HTTP status and listings.

Verification legend:
- **LIVE-SEEN** = loaded in a browser, screenshot taken (hero at least; some scrolled/clicked).
- "Observed" = I saw it in screenshots or read it from the DOM/CSS. "Inferred" = deduced from tech tags or markup, not seen in motion. I could not record video, so motion descriptions are limited to what screenshots, scroll tests and source revealed; items marked *(inferred)* need a human look.

Honest caveat up front: true cut-paper kids sites are rare. The best matches are 3D/WebGL papercraft showcases (Andrew Woan), which are far heavier than what a camp site should ship. The directly reusable ideas are CSS/SVG ones (IGIN torn masks, paper grain backgrounds, clothesline layout, stacked tilted panels).

## Table of sites

| # | Site | URL | What it is | Status | Paper relevance |
|---|------|-----|-----------|--------|-----------------|
| 1 | Aimee's Papercraft World | https://aimees-papercraft-world.com/ | Awwwards SOTD 2026-05-24; 3D papercraft diorama portfolio (Three.js + Blender + React), built for a Codrops tutorial | LIVE-SEEN, entered and scrolled | Very high (look), heavy (tech) |
| 2 | Mr. Panda's "Psychologically Safe" Portfolio | https://www.mr-pandas-psychologically-safe-portfolio.com/ | Awwwards SOTD 2026-03-11; notebook-paper world with hand-drawn cutouts, WebGL | LIVE-SEEN | Very high |
| 3 | Moooi - Paper Play | https://moooi.com/paper-play | Awwwards SOTD 2021; furniture brand campaign made of folded/paper elements | LIVE-SEEN (loader + hero) | High (hero, loader) |
| 4 | Traveler's Collage | https://travelers-collage.netlify.app/ | Awwwards HM 2023; personal travel collection on paper-grain background with hand-lettered logo | LIVE-SEEN | High (scrapbook, cheap tech) |
| 5 | Niccolo Miranda - "The Paper Portfolio" | https://www.niccolomiranda.com | Awwwards SOTM Nov 2021; editorial paper-grain portfolio, horizontal drag navigation (Webflow, GSAP, Locomotive Scroll, WebGL) | LIVE-SEEN | Medium (grain, layout) |
| 6 | IGIN USA | https://iginusa.com | Awwwards HM 2026-10; Shopify cider store with doodles, clothesline, torn-edge tiles | LIVE-SEEN + CSS read | High for CSS ideas |
| 7 | Aralesk - Collages & Motion | https://www.aralesk.es | Awwwards HM 2026-08; collage artist; stacked, tilted wooden/paper panels, grid of tinted collage faces | LIVE-SEEN | Medium (layered panels) |
| 8 | Zim & Zou | https://zimandzou.fr | Paper-cut art studio portfolio (hand-cut paper sculpture photographed) | LIVE-SEEN (hero only) | Reference imagery, not interaction |
| 9 | Studio Loop | https://www.studioloop.com.br | Awwwards HM 2026-09; agency; cut-out objects floating with soft shadows over dark ground | LIVE-SEEN (hero) | Low-medium (sticker/cut-out objects) |
| 10 | Hotel Frida am Wald | https://www.hotel-frida.com | Awwwards HM 2018; fairy-tale hotel with illustrated collage creatures, speckle texture | LIVE-SEEN (hero) | Medium (whimsy for kids/families) |
| 11 | Hey Duggee | https://www.heyduggee.com | Kids TV brand; flat vector meadow hero with characters standing on grass band; character sprites peeking at section edges | LIVE-SEEN | Structure reference (hero scene + bands), not paper |
| 12 | Tinybop | https://tinybop.com | Kids app studio; hero built as grid of flat cut-block tiles with silhouettes | LIVE-SEEN | Colour/shape reference |
| 13 | History of Collage | https://historyofcollage.site/ | Awwwards HM 2022; Webflow; mid-century collage as offset image panels on grey card | LIVE-SEEN (hero) | Low-medium |
| 14 | Play Magic Reef | https://www.playmagicreef.com | Kids "colour a fish" aquarium; layered underwater scene with wavy foreground band | LIVE-SEEN (hero) | Structure reference (sea layers), not paper |

Not usable / unverified (do not rely on):
- Google Santa Tracker https://santatracker.google.com - responds, but in my browser it stayed on a green loading screen; paper style **unverified**.
- Codrops articles by Andrew Woan (tympanus.net) - HTTP 403 to my fetcher; content **unverified** (only search snippets: a Codrops-hosted "Hand-drawn Papercraft Portfolio" demo, Dec 2025, Three.js/WebGL; Aimee's site's own credits say it was built for a Codrops article + YouTube tutorial with Blender files on GitHub).
- Failed to connect from my environment (possibly dead): dictionaryoffemalefeelings.com, hadi.marketing, sprockethouse.com, noeldesign.net, eikoojala.com, hattienewman.com. Old 2010s "paper texture" roundups (Line25, Designmodo) mostly point to such stale sites; skipped.
- Looked at and rejected as not paper: Paper Tiger (papertiger.com), Wildy Riftian, Extrafazant, Collage Department, Collage Crafting (product shop), Karst Stone Paper (country gate only), Flying Papers (age gate), Bear & Wolf.

## Details per site

### 1. Aimee's Papercraft World - https://aimees-papercraft-world.com/
- **What it is:** a walk-around 3D diorama of four paper "seasons" (red autumn/moon-festival, blue winter cabin, green spring pond, etc.). Awwwards: Three.js, React, Blender; Dev award score 7.24; accessibility scored lowest (6.8).
- **Paper effect (observed):** rough-grain paper texture on every surface (visible fibres on the intro screen too); the intro is four coloured paper quadrants separated by a **torn white strip** with a fibrous edge; objects are low-poly Blender models with paper texture, thickness and soft contact shadows; layered hills like stacked cardboard. Handwritten-ish rounded font ("Slime Box") for titles; "About me" label looks like a taped paper tag.
- **Motion:** landing says "Swipe/Scroll to navigate" then "Enter!"; entering drops you into an orbiting 3D camera; mouse/scroll rotates the room and a zoom slider appears bottom-centre. Single `<canvas>`, one JS bundle, zero `<img>` tags (all in WebGL). Idle loops *(inferred)* from the nature of the scene.
- **Ideas to steal:** the intro screen: coloured paper quadrants + torn strip + "Enter!" is a great loading/entry gate and is pure 2D. Camera-orbit scene as a gimmick for a "map of the camp" page if budget allows.
- **Borrow / avoid:** borrow the texture-on-everything discipline and the torn-strip divider. Avoid full WebGL for the main site (heavy, weak a11y/SEO, mobile cost); the author himself says "3D papercraft worlds need a lot of optimization" (UV packing, texture atlases, compressed textures).

### 2. Mr. Panda's Portfolio - https://www.mr-pandas-psychologically-safe-portfolio.com/
- **What it is:** a child-doodle scene on lined notebook paper: cutout panda on a bicycle, paper airplane hanging from a thread, "About me" sticky square, cherry tree made of cut card, grass tufts, pavement of paper strips. Same author as #1.
- **Paper effect (observed):** notebook-paper background with blue ruled lines and red margin line; cutouts have hand-drawn black outlines, thin white paper border and soft drop shadows with slight parallax depth; handwritten text for copy; objects hang from visible strings/pins. WebGL canvas (single bundle, Plus Jakarta Sans for UI).
- **Motion:** page does not scroll vertically (scrollHeight = viewport); navigation is by mouse/drag/camera *(inferred)*; scene is 3D so shadows shift with camera.
- **Ideas:** "hanging on a string" elements for nav items; lined-paper section for the daily programme; hand-drawn outline + white border = instant cut-out sticker look (can be done with PNG + `drop-shadow` filter).
- **Borrow / avoid:** borrow the notebook-page metaphor for forms/FAQ. Avoid text inside WebGL (non-selectable, not accessible).

### 3. Moooi - Paper Play - https://moooi.com/paper-play
- **What it is:** brand experience around a paper fan/accordion. 
- **Paper effect (observed):** radial pleated-paper sunburst background in beige with fine grain noise; a zig-zag scalloped (accordion-fold) edge of a half-disc rising from the bottom; floating folded paper scraps with gradient shading; thin elegant serif title. Loader is a spinning pleated rosette with copy "Hold on tight... Paper Play is loading".
- **Motion:** the background darkens/lightens on load (the loading state is a brown version of the sunburst, then it brightens to cream); scraps drift *(inferred)*; sound toggle ("Unmute") bottom-left.
- **Ideas:** sunburst rays = perfect **sun** layer for Maledivy (rotate slowly, 60-90 s loop); pleated/zig-zag edge for a "palm leaf" or "wave" divider; a paper loader.
- **Borrow / avoid:** borrow the rays + grain. Avoid autoplay sound.

### 4. Traveler's Collage - https://travelers-collage.netlify.app/
- **What it is:** a 13-year travel diary as a hand-made digital collage: map of the world drawn with a thick wobbly marker, photo cut-outs pinned on cities, collection filter (Colors / Document / Sense selects + black Submit button), city pages.
- **Paper effect (observed, from DOM):** body `background-image: map/main-parts/paperbg.jpg` (a single tileable-looking cold-press paper photo); logo and nav in hand-drawn marker lettering delivered as PNG (`title_long.png`); each photo is a **pre-cut transparent PNG** (`ny9.png`, `tky5.png`, ...) with its torn/scissor silhouette baked in; photos are semi-transparent on the map so paper shows through. Very small page (~5 KB HTML + `scripts.js`; blob scripts for transitions).
- **Motion:** page transitions and horizontal menu (Awwwards tags: Transitions, Menu-Horizontal, Storytelling) *(not individually observed)*.
- **Ideas:** cheapest viable recipe: **one paper JPG + pre-cut PNG photos**. Hand-drawn map is directly relevant to the 2027 pirate-map theme (camp programme as a map with pins).
- **Borrow / avoid:** borrow everything about the asset pipeline. Avoid low-contrast grey-on-grey text.

### 5. Niccolo Miranda "The Paper Portfolio" - https://www.niccolomiranda.com
- **Paper effect (observed):** warm beige background with fine paper grain, thin black rules between columns (newspaper/book columns), high-contrast condensed serif, dark display type blocks. Stack: Webflow + GSAP + Locomotive Scroll + WebGL (from source).
- **Motion:** "TIP! Drag sideways to navigate" - horizontal drag slider inspired by book shelves; mix-blend-mode used (2 occurrences) *(effects inferred)*.
- **Ideas:** column rules + grain = quick "paper sheet" content section; a horizontal drag shelf for the gallery or camp turnus cards.
- **Borrow / avoid:** too grown-up/editorial for kids; take only grain + rules + horizontal drag pattern.

### 6. IGIN USA - https://iginusa.com
- **Paper effect (observed + CSS read):** doodle line-art stickers faintly scattered on white; **products hung on clotheslines with red pegs** (SVG curved lines + peg elements, photos with small rotation and shadow); torn edges implemented in pure CSS: `.tear-top / .tear-bottom / .tear-both` use `mask-image` with a repeated 140x26px torn-edge SVG (`--tear`, `--tear-b`) plus a solid gradient filling the rest (`mask-size: 140px 26px, 100% calc(100% - 25px)`, `mask-repeat: repeat-x`); photo tiles have class `tile--torn`; another variant uses `clip-path: url(#clipTorn)` (an inline SVG clipPath) on product images; Awwwards lists it under "paper".
- **Motion:** "Doodle Pop" mini-game: swipe through doodles to slice them; scroll reveal of tiles *(inferred)*.
- **Ideas:** the **tear mask recipe is exactly what we need for section dividers** (works on any background image or colour, no extra images per section). Clothesline = lovely way to present camp photos/team (pegs + slight rotation + swing animation on hover).
- **Borrow / avoid:** borrow tear masks and clothesline. Avoid age-gate/promo-modal overlays (obviously), and watch `mask-image` performance on large elements.

### 7. Aralesk - https://www.aralesk.es
- **Paper effect (observed):** 3x3 grid of the same collage portrait in different duotone colours with scanline/halftone overlay; after scroll, a stack of **tilted wooden/cardboard panels** with wavy grain lines and tiny nail dots, each with edge highlight and soft shadow, revealing framed collage pieces behind; gradient sunset sky behind with a teal wave band at the bottom.
- **Stack (from source):** Lottie (very heavy use), GSAP, Three.js, SVG `feTurbulence` (11 occurrences, used for grain/distortion), `mix-blend-mode`, `drop-shadow`, rotations of +/-5deg.
- **Motion:** pointer-follow reaction on the grid ("pasa el cursor para reproducir" = hover to play); scroll-driven panels that open like shutters *(partly observed)*; custom loader (shutter with film strip).
- **Ideas:** stacked tilted panels that open on scroll = "layers fly apart" idea; scanline texture; feTurbulence grain.
- **Borrow / avoid:** borrow layered panels with +/-3-5deg rotation and rim highlights. Avoid Lottie everywhere (415 KB HTML, long loader).

### 8. Zim & Zou - https://zimandzou.fr
- **What it is:** French duo making huge hand-cut paper installations for brands; site is a clean white portfolio (Behance/Facebook links) with full-width photographs.
- **Paper effect (observed):** all paper is in the photography: layered cut paper with colour-blocked sheets (pink, blue, green, purple) and sharp cut edges, cutting-mat grid visible under; underwater scene with multiple shaded layers. UI is neutral white; the images carry the style.
- **Motion:** none observed (static grid).
- **Ideas:** colour palette and real **layer thickness shadows** (dark gap under each layer) are the quality bar for our SVG-cut layers: each layer has a hard, small, directional shadow, not a blurry one.
- **Borrow / avoid:** use as a reference board for the sea/palm illustration look. Avoid white-clinical UI around the art.

### 9. Studio Loop - https://www.studioloop.com.br
- **Paper effect (observed):** objects (booklets, stickers, key-ring tags, loops) rendered as flat cut-outs with soft drop shadow over dark brown; many are rotated at different angles and overlap, 12 `clip-path` + 13 `drop-shadow` uses in source. Looks like a pile of stickers on a desk.
- **Motion:** pile drifts / reacts to pointer *(inferred)*.
- **Ideas:** sticker-pile hero for a "what is in your camp bag" or merch section; overlapping with varied rotation.
- **Borrow / avoid:** borrow overlap + rotation jitter. Avoid dark brown palette (wrong mood for a sunny camp).

### 10. Hotel Frida am Wald - https://www.hotel-frida.com
- **Paper effect (observed):** white page with **illustrated mixed-media creatures** (a unicorn-rabbit hybrid wearing leaf and fruit, drawn in engraving style then collaged), spray-paint speckles and teal watercolour blobs at left edge; italic serif headline; pinecone logo.
- **Motion:** parallax on hero art, `mix-blend-mode` once in CSS *(inferred)*.
- **Ideas:** "fairy-tale creature made of unrelated cut parts" = mascot style for a camp (e.g. pirate-parrot made of palm leaf + shell). Speckle texture as cheap PNG overlay.
- **Borrow / avoid:** the whimsy; avoid heavy white space + small serif for a kids audience.

### 11. Hey Duggee - https://www.heyduggee.com
- **Not paper**, but a good structural benchmark for a kids brand: hero is a **sky + clouds + meadow band** with characters standing in a line on the grass, floating nav pill in white with rounded corners; further down, a lime green section with chunky purple display type ("WELCOME TO THE CLUBHOUSE") and character sprites peeking in from the page edge; white cards with soft shadow.
- **Motion:** clouds present at top; characters at edge appear on scroll *(inferred)*; cookie banner is large and blue (avoid copying).
- **Ideas:** hero composition (layered horizon + characters on a ground line); peeking character at the page edge as a section transition accent.
- **Borrow / avoid:** composition only. Do not copy flat-vector look; ours must be paper.

### 12. Tinybop - https://tinybop.com
- Hero is a frame of flat colour tiles (yellow, teal, pink, red) with black silhouettes (volcano, turtle, elephant, robot) around a cream centre. 
- **Ideas:** tile/collage grid with saturated paper colours and silhouettes works as a **programme overview** (each tile = activity). Plain flat, no texture.
- **Borrow / avoid:** colour blocking only; add paper grain and shadow to make it ours.

### 13. History of Collage - https://historyofcollage.site/
- Grey card on dark frame, hero image printed as **offset overlapping panels** (a second slightly larger panel behind the first, offset up/right) with serif+italic title ("HISTORY of COLLAGE") and thin-outline button. Webflow.
- **Ideas:** "double-sheet" offset behind images = easy two-layer photo mount.
- **Borrow / avoid:** layout trick only.

### 14. Play Magic Reef - https://www.playmagicreef.com
- Kids "colour a fish, watch it swim" site. Hero is a blue underwater scene with light rays and rising bubbles, wavy edge band at the bottom cutting the scene; cookie card overlay.
- **Ideas:** wavy bottom edge as hero-to-content cut (we would use a paper wave with shadow); bubbles as idle loop; interactive "colour your own" pattern could become a Maledivy "design your own camp badge" toy.
- **Borrow / avoid:** idea of an interactive kids toy; style is CG, not paper.

## Patterns that recur

1. **One real paper photo as the page background** (Traveler's Collage `paperbg.jpg`, Miranda grain, Moooi grain, Aimee texture) instead of flat colour. Cheap, single request.
2. **Cut-out silhouettes as pre-cut transparent PNG/SVG** with white border + drop shadow (Traveler's Collage, Mr. Panda, Studio Loop).
3. **Shadows tell depth:** small, directional, tight shadow close to the layer, bigger softer one for higher layers (Zim & Zou photography, Aralesk panels, Studio Loop).
4. **Torn edges as a mask, not as images:** CSS `mask-image` repeating torn SVG tile or `clip-path: url(#id)` (IGIN) and SVG `feTurbulence` displacement (Aralesk grain).
5. **Rotation jitter:** every item rotated by roughly -5..+5 degrees (Aralesk, IGIN rotate(-3deg), Studio Loop).
6. **Hand-lettered type for logo/labels/notes** paired with a plain readable UI font (Traveler's Collage marker logo, Mr. Panda handwriting, Aimee "Slime Box" display, but body in clean sans).
7. **Hanging/pinned metaphors:** string, clothesline with pegs, sticky tags, nails (Mr. Panda, IGIN, Aralesk).
8. **Colour-blocked paper sheets** meeting at hard edges, often 4-5 saturated flat colours (Aimee intro quadrants, Zim & Zou, Tinybop).
9. **Entry/loader gate that teaches the metaphor:** "Enter!" over paper quadrants (Aimee), pleated rosette loader (Moooi), shutter loader (Aralesk).
10. **Scroll as camera or layer separation** (Aralesk panels opening, Aimee orbit, Miranda horizontal drag) rather than plain scrolling.
11. **Doodle/line-art stickers scattered faintly in the background** (IGIN) for texture without clutter.
12. **Heavy tech is optional:** the most polished ones use WebGL/Lottie (heavy; poor a11y), while the most reusable ones are simple PNG + CSS (Traveler's Collage, IGIN).

## Ideas for Maledivy

1. **Torn dividers via CSS mask:** copy the IGIN pattern (`mask-image: url(tear.svg) repeat-x` at 140x26 + solid gradient for the body) for every section edge, with 3 tear variants alternating so edges do not repeat visibly.
2. **White "page sheet" rising from behind the beach:** make the sheet a single element with `tear-top` mask plus a tight shadow above; layer it on a paper-grain JPG so the sheet itself feels like cartridge paper.
3. **Paper-grain base layer:** one 1200 px tileable paper JPG/WebP (~60-100 KB) as the body background (Traveler's Collage) with `background-blend-mode: multiply` on coloured sheets to avoid needing a texture per layer.
4. **Sun with rays:** use Moooi's pleated sunburst as the sun; rotate the ray layer at 0.5-1 deg/s (idle), breathe the core with `scale(1 -> 1.04)`.
5. **Layered shadows by height:** define 4 shadow tokens (layer 1 sky = none, layer 2 sea = 1-2 px, layer 3 beach = 4 px, layer 4 palms = 8 px blur 6 px) and always offset down-right at the same angle; this matches Zim & Zou's real-paper look.
6. **Paper-edge stroke on SVG shapes:** add a 1.5-2 px lighter inner-edge (like a cut paper rim) using a duplicate path with `stroke: rgba(255,255,255,.5)` plus a slightly rough edge with an SVG `feTurbulence + feDisplacementMap` (scale 2-3) on static layers only (not animated, to save CPU).
7. **Clothesline for the photo gallery and team:** pegs on SVG curved line, each photo rotated -4..+4 deg, sway on hover (IGIN). Polaroid-style frames with tape on the rest.
8. **Hanging nav items on strings:** after the hero, show nav as 4-5 paper tags on strings (Mr. Panda), swing with a damped 2 s animation when scrolled into view.
9. **Entry gate / loader:** four coloured paper quadrants (sky, sea, sand, palm) with a torn strip and "Pojed!" (Enter) like Aimee, which doubles as the preloader while hero layers load; then quadrants slide off.
10. **Programme as a pirate map (2027 flavour):** hand-drawn map background (Traveler's Collage approach) with pre-cut photo PNG pins per activity; click to open a taped note with details; alt text/list fallback for accessibility.
11. **Stacked tilted sheets for the layers-fly-apart scroll:** take Aralesk's panels idea: each hero layer rotates 3-5 deg and translates away with different speeds while the white sheet comes up; keep to transform/opacity only.
12. **Idle loops (cheap):** clouds drift via CSS `translateX` 90-140 s linear infinite with different speeds; palm leaves sway with `rotate(+/-2deg)` ease-in-out 5-7 s with transform-origin at the leaf base; wrap in `prefers-reduced-motion: reduce`.
13. **Handwritten type rules:** headings and notes in Amatic SC / Caveat / Pangolin; body, forms, prices and dates in a clean sans at 18 px+ (following Mr. Panda's handwriting-for-notes and plain UI split). Keep contrast at AA on every paper tone (avoid Traveler's Collage's grey-on-grey).
14. **Buttons as paper labels / stickers:** torn-edge mask or clip-path polygon, white 2 px outline, shadow; hover = lift 2 px and rotate 1 deg; press = flatten. Sticker-style badges (age, turnus, "last places") with rotation jitter.
15. **Forms as notebook paper:** lined paper background with margin line (Mr. Panda) for the registration form; handwritten labels, inputs with a pen-underline; errors as red-pencil notes.
16. **Offset double-mount for photos:** a second sheet behind each photo shifted up-right (History of Collage) in a contrasting paper colour; optionally washi tape strip (PNG) on top corner.
17. **Doodle background:** faint line-art doodles (shell, anchor, parrot, star) scattered on the white sheet at 8-10% opacity (IGIN) for texture; cheap SVG sprite.
18. **Peeking mascot at the section edge** (Hey Duggee): pirate parrot or crab peeking from the right edge with a small wiggle on scroll-in.
19. **Interactive toy for 2027:** "design your own pirate flag/camp badge" (inspired by Play Magic Reef's colour-and-release concept), saved as image for sharing.
20. **Performance guardrails:** no WebGL for main pages; pre-rendered WebP/AVIF layers sized per breakpoint, `will-change` only during scroll scenes, lazy-load below-the-fold textures, and a still-image fallback for reduced motion (Aimee scored lowest on accessibility; do not repeat that).
21. **Avoid kitsch:** one paper texture, one shadow system, one rotation range, one wiggle amplitude across the site; the old scrapbook-site clutter (Designmodo's warning: poorly organised multi-layer design looks "messy and heavy") is the main risk.
