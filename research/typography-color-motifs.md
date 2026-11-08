# DT Maledivy 2027 – typography, colour, motifs, handmade UI

Method note: Czech coverage was **verified by me**, not assumed. I downloaded each font's `latin-ext` + `latin` WOFF subset from the Fontsource CDN (jsDelivr), parsed the `cmap` table and checked all of `ěščřžýáíéůúďťňó ĚŠČŘŽÝÁÍÉÚŮĎŤŇÓ`. (Google serves áéíóúý/Š/š/Ž/ž in the `latin` subset and ěčřůďťň etc. in `latin-ext`, so a font passes when latin-ext contains the rest and Fontsource lists `latin-ext`.) Variable/weight info comes from the Fontsource API. Always load both `latin` and `latin-ext` subsets (Google Fonts CSS does this automatically; with self-hosted Fontsource import both).

## 1. Typography

### 1.1 Current fonts – all three OK for Czech

| Font | Czech glyphs | Weights | Variable | Licence |
|---|---|---|---|---|
| Caveat | full (verified) | 400–700 | yes (wght) | OFL |
| Amatic SC | full (verified; caps only look, tall/narrow, small x-height) | 400, 700 | no | OFL |
| Pangolin | full (verified) | 400 only | no | OFL |

Caveat caveat: at small sizes (<20 px) it is tiring; Amatic SC is display-only (>=32 px). Pangolin is OK for short UI text.

### 1.2 Display / handwritten alternatives (all verified full Czech)

| Font | Look | Weights | Variable | Use for |
|---|---|---|---|---|
| **Caveat Brush** | Caveat's bold brush sibling, marker feel | 400 | no | H2/H3 on paper, stamps |
| **Shantell Sans** | Marker, "Comic-ish but nicer"; has Bounce/Informal/Spacing axes | 300–800 | yes (wght, BNCE, INFM, SPAC) | friendly headings, kid-facing blurbs; also readable body |
| **Delicious Handrawn** | Quirky hand-lettered, slightly irregular | 400 | no | tag lines, labels on tabs |
| **Covered By Your Grace** | Thin felt-pen scrawl | 400 | no | annotations, margin notes, arrows' captions |
| **Kalam** | Real-pen handwriting, very legible | 300, 400, 700 | no | short paragraphs, captions, notes |
| **Patrick Hand** | Clean marker-print hand | 400 | no | UI labels, buttons, timetable cells |
| **Mynerve** | Loose rounded pen | 400 | no | postcard / letter blocks |
| **Marck Script** | Brush-pen cursive | 400 | no | signatures ("Vedení tábora") |
| **Pirata One** | Blackletter-lite pirate/medieval | 400 | no | H1 of the 2027 theme only, big |
| **Sancreek** | Western/wanted-poster slab | 400 | no | "WANTED", poster bits |
| **Almendra** | Calligraphic old-style, parchment | 400, 700 | no | treasure-map labels, quotes |
| **Luckiest Guy** | Chunky cut-out/sticker caps | 400 | no | sticker badges, big numbers (dates) |
| **Bangers** | Comic caps | 400 | no | explosive badges ("NOVINKA!") |
| **Grandstander** | Playful rounded, variable | 100–900 | yes (wght) | rounded cut-out heading option |
| **Cinzel** | Roman inscription caps | 400–900 | yes | optional "royal/crown" side of the story |

Rejected (fail my Czech check or no latin-ext): Permanent Marker, Rock Salt, Gochi Hand, Londrina family, Chewy, Neucha (Cyrillic only), Reenie Beanie, Handlee, Short Stack, Gaegu, Cabin Sketch, IM Fell English, Schoolbell, Fontdiner Swanky (no latin-ext); Rye, Jolly Lodger, Fredericka the Great, Lilita One, Sniglet, Bubblegum Sans, Caprasimo, Fredoka (latin-ext subset missing č/ě/ř/ů etc. in my test – Rye and Jolly Lodger are tempting "pirate" fonts but would fall back to a system font on Czech words).

Tip: Pirata One / Sancreek / Almendra have no bold/italic – never apply `font-weight:bold` (faux bold is ugly).

### 1.3 Body fonts (warm, very readable, full Czech)

| Font | Character | Weights | Variable |
|---|---|---|---|
| **Nunito** | Rounded humanist sans, warm, the safe default | 200–900 | yes |
| **Nunito Sans** | Same family, non-rounded terminals, a bit more serious | 200–900 | yes |
| **Quicksand** | Rounded geometric, light and airy (use >=500 weight for body) | 300–700 | yes |
| **Atkinson Hyperlegible** | Designed for max legibility, a bit plain | 400, 700 | no |
| **Andika** | Literacy font, single-storey a/g, kid-friendly | 400, 700 | no |
| **Lexend** | Reading-fluency design, wide | 100–900 | yes |
| **Baloo 2** | Friendly rounded, heavier | 400–800 | yes |
| **Mali** | Handwriting-ish rounded, with italics | 200–700 | no |

Recommendation: Nunito (or Nunito Sans) for body at 17–18 px / line-height 1.6, weight 400, colour = ink brown.

### 1.4 Pairings

1. **"Camp first, pirate seasoning" (recommended)** – Caveat Brush (H1–H3) + Caveat (annotations) + **Nunito** (body). Stays continuous with the existing site; the brush weight gives more cut-out punch; Nunito removes the reading strain of Caveat. Add Pirata One only for the single hero word / year badge.
2. **Playful sticker** – **Luckiest Guy** (badges, dates, buttons) + **Shantell Sans** (headings & short text, variable so one file) + Nunito Sans (long text). Most kid-energetic; risk: slightly cartoony vs. treasure-map mood.
3. **Treasure-map mood** – **Pirata One** (hero) + **Almendra** (map labels, quotes) + **Kalam** (captions/handwritten notes) + Nunito (body). Most thematic; use sparingly on one "mapa" section so it doesn't turn into a pirate theme park.

Performance: limit to 3 families, `font-display: swap`, subset to latin+latin-ext, prefer variable (Caveat, Shantell Sans, Nunito) to cut requests.

## 2. Colour

### 2.1 Research notes
- Paper-cut illustration usually relies on 5–8 flat, slightly desaturated colours with *tonal steps of the same hue* for layers (darker back, lighter front) and soft shadows creating depth; e.g. Line25 roundup of paper in web design: https://line25.com/?p=117 ; a warm gold/olive craft palette example (#F2AA22, #878732 …): https://colorswall.com/palette/10652 . (Search tools returned few Dribbble/Behance pages; I did not scrape them – treat "kids' book publisher" palettes as general knowledge: warm cream ground, teal/turquoise sea, coral/tomato red, mustard yellow, leaf green, navy for contrast.)
- Pirate / treasure-map convention: parchment (#F0DFB6-ish), sepia/iron-gall ink (dark brown, not black), sea teal-blue, gold, oxblood red wax-seal.

### 2.2 Proposed palette (maps to existing texture files)

| Token | Hex | Existing texture | Role |
|---|---|---|---|
| paper-cream | #FBF3E0 | white | page ground, cards |
| paper-parchment | #F3E3BF | (new/yellowed white) | map, "letter" sections |
| paper-sand | #E8CFA0 | sand | beaches, footer, tabs |
| paper-sky | #CBE8EE | light blue | sky bands, clouds |
| paper-sea | #9FD3DC | light blue (darker) | waves, secondary blocks |
| paper-deep | #173F5F | dark blue | night/section header, footer |
| paper-palm | #5FA05A | green | palms, success, bullets |
| paper-coral | #D8453A (text-safe variant #C23B30) | red | flags, sale/urgent, accents |
| paper-wine | #7A1F3D | wine | wax seal, ribbon, dark cards |
| paper-wood | #8A5A33 | brown | chest, rope, signposts |
| cta-sun | #F6C445 | yellow | **CTA buttons** (keep yellow) |
| ink | #2B1D14 | black (warm) | body text |
| ink-navy | #12304A | – | headings on light paper, alt ink |
| ink-black | #1E1B18 | black | outlines, stamps |

Use 6–8 on a given page; pick cream + sand + sky + deep + coral + sun yellow as the core, the rest for illustration.

### 2.3 WCAG contrast (calculated, WCAG 2.x relative luminance)

| Paper | Hex | Ink brown #2B1D14 | Navy #12304A | White |
|---|---|---|---|---|
| cream | #FBF3E0 | 14.7 | 12.3 | 1.1 |
| parchment | #F3E3BF | 12.8 | 10.7 | 1.3 |
| sand | #E8CFA0 | 10.8 | 9.0 | 1.5 |
| sky | #CBE8EE | 12.7 | 10.5 | 1.3 |
| sea | #9FD3DC | 10.0 | 8.3 | 1.6 |
| sun yellow (CTA) | #F6C445 | 10.0 | 8.3 | 1.6 |
| palm green | #5FA05A | 5.2 | 4.3 | 3.2 |
| coral | #D8453A | 3.8 | 3.1 | 4.3 |
| deep sea | #173F5F | 1.5 | 1.2 | 11.0 |
| wine | #7A1F3D | 1.6 | 1.4 | 10.0 |
| wood | #8A5A33 | 2.8 | 2.3 | 5.8 |

Other pairs: cream text on deep sea 9.9; cream on wine 9.1; cream on wood 5.3; cream on #C23B30 4.8 (white on #D8453A only 4.3, so use the darker coral for text-bearing buttons/flags).

Rules: dark ink on cream/parchment/sand/sky/sea/yellow = AAA. On green, ink brown only (5.2, AA) – no navy. On coral and wood, use cream/white text, not ink. On deep sea and wine always cream.

### 2.4 Texture effect on contrast
Paper textures (grain, fibres, stains, darker multiply overlays) shift the local background luminance by roughly 3–10 %, and busy fibre texture also adds visual noise at thin strokes. Effective contrast drops by approx 10–25 % (e.g. 5.2 → ~4.0–4.6). Mitigation: body text never directly on strong texture – put it on a cream/parchment "label" with low-contrast texture or `background-blend` at <=15 % opacity; keep body >=7:1 on paper (all light papers above give that); thin handwritten fonts (Covered By Your Grace, Amatic SC) need >=9:1 and larger sizes; avoid text on green/coral/wood below 20 px; test with texture applied (screenshot + contrast checker on the darkest sampled pixel).

## 3. Motifs & elements (cut-paper)

| # | Element | Where on the site |
|---|---|---|
| 1 | Cloud (layered, 2–3 tones) | hero background, parallax; section top edge |
| 2 | Sun with paper rays | hero corner; "Termín" section; weather info |
| 3 | Palm tree (leaf fan cut shapes) | hero sides; footer silhouette |
| 4 | Waves (stacked scalloped strips) | section divider (sea -> sand), footer top |
| 5 | Sandy beach strip with pebbles | divider; footer base |
| 6 | Ship "Černá perla" (black hull, torn sail) | hero centerpiece; page-loader; "O příběhu" |
| 7 | Small sailboat / paper boat | scroll-progress marker; bullets |
| 8 | Compass rose | map section, nav logo accent, "Kontakt" |
| 9 | Treasure chest (open, gold coins) | CTA "Přihlásit", gallery teaser, 404 |
| 10 | Treasure map with dotted route and X | program / daily-schedule section, timeline of the turnus |
| 11 | Dotted route with footprints/arrows | connect sections vertically (scroll path) |
| 12 | Red X mark | list bullets, "kde nás najdete", map pin |
| 13 | Parrot | mascot in FAQ and tooltips; hero side |
| 14 | Anchor | nav icon, bullets, footer |
| 15 | Rope (twisted brown strip) | section border, frame around photos, mobile menu pull |
| 16 | Message in bottle (rolled note) | contact form / newsletter signup |
| 17 | Flag / pennant (Jolly Roger lite + crown flag) | "Pirates vs. crown" story teams, pennant bunting under header |
| 18 | Bunting garland | below nav; event banners |
| 19 | Washi/masking tape strips | holding photos, notes, headings; corners of cards |
| 20 | Push pins / thumbtacks | pinned news, schedule cards |
| 21 | Polaroid frames | gallery, leaders (vedoucí) portraits |
| 22 | Stamps / postmarks (round, "PŘIHLÁŠKA 2027") | badges: price, "poslední místa", confirmations |
| 23 | Stickers (die-cut with white border) | highlights, USPs ("Zdravotník 24/7"), icons list |
| 24 | Paper tabs (index-card tabs) | navigation, turnus switcher, FAQ categories |
| 25 | Wax seal (wine) | form submit success, "Důležité" notes |
| 26 | Torn parchment sheet | text blocks, rules, packing list |
| 27 | Spyglass / telescope | "Zobrazit více" links, search, scroll hint |
| 28 | Coins / gold doubloons | price list bullets, numbers |
| 29 | Shells and starfish | footer, bullets, gallery corners |
| 30 | Crown (paper, gold) | the "other side" of the story; royal cards |
| 31 | Folded corner / dog-ear | cards, form step cards |
| 32 | Seagull silhouette | hero sky, decorative flights |

## 4. Handmade UI references

Verified reachable (HTTP 200) unless marked.

| Need | URL | Description |
|---|---|---|
| Hand-drawn underline | https://css-tip.com/hand-drawn-underline/ | Temani Afif: wavy hand-drawn underline in pure CSS (`border-shape`; newer browsers, fall back to SVG) |
| Hand-drawn link underline | https://codemyui.com/hand-drawn-underline-effect-for-links/ | multi-line scribble underline on hover |
| Hand-drawn borders on buttons | https://codemyui.com/?p=24888 | wobbly hand-drawn-border buttons via border-radius tricks (not re-verified) |
| Hand-drawn annotation (underline, circle, arrow, box, highlight) | https://roughnotation.com/ | Rough Notation: animated sketchy annotations; ideal for circles around prices/dates |
| Sketchy shapes in SVG | https://roughjs.com/ | Rough.js: hand-drawn rectangles, arrows, circles for wobbly borders and frames |
| Torn / wavy / zigzag dividers | https://www.shapedivider.app/ | generates SVG section dividers (waves, curves, tilts) |
| Blob/wave/layered backgrounds | https://haikei.app/ | layered waves, stacked "paper" steps as SVG – good template for stacked cut-paper sea |
| CSS shape generators | https://css-generators.com/ | Temani Afif: wavy, scalloped, zigzag, ribbon, notch, corner-cut shapes in CSS (also see https://css-shape.com/) |
| Clip-path polygon editor | https://bennettfeely.com/clippy/ | Clippy: for hand-built torn-edge `polygon()`; for torn look generate many random points along the edge or use an SVG mask |
| Decorative SVG tools | https://www.fffuel.co/ | blobs, waves, doodles, patterns, textures (SVG) |
| Border effects incl. dashed/stitched | https://speckyboy.com/css-border-effects/ | roundup incl. dashed/stitched border treatments |
| Paper in web design inspiration | https://line25.com/?p=117 | roundup of sites using paper textures / cut-and-paste look |
| Stitch via box-shadow/dashed outline | (technique) `outline: 2px dashed; outline-offset:-6px` on a paper button, plus `box-shadow` for stitch inset | no single link verified (Paulund tutorial 404'd) |
| Tape / sticker / folded corner / paper tab / flip card FAQ | (technique, no verified link) | Search CodePen for "washi tape css", "folded corner css", "flip card css", "envelope accordion css"; Codrops (https://tympanus.net/codrops/ – blocked to my fetch, 403 but exists) has "fold-out corner", "stacked cards" and "accordion" tutorials. SVG `feTurbulence` + `feDisplacementMap` filter gives torn/rough paper edges to any element (and `filter: drop-shadow` for the lifted shadow). |
| Sticker die-cut look | (technique) | `filter: drop-shadow(0 0 0 #fff) ` stacked 4x with offset ±3px, or `-webkit-text-stroke`/`paint-order: stroke` for white outline on text |

Honest gap: the search tool returned almost nothing from Dribbble / Behance / CodePen (403 for direct fetches). Before building, hand-pick 5–8 visual references by browsing those sites manually with queries such as "paper cut website", "papercraft UI", "collage web design", "kids camp website".

## Quick recommendations
- Fonts: Caveat Brush + Caveat + Nunito; Pirata One only for the 2027 hero word.
- CTA: sun yellow #F6C445 with ink text (10:1), 2 px dashed stitch inside, slight rotation (-1.5 deg), tape on hover.
- Dividers: stacked wave strips (sea -> sand -> cream) and one torn parchment edge for the story section.
- Keep text on flat cream/parchment labels; textures on decoration only.
