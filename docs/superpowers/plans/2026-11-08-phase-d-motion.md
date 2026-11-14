# Fáze D — Pohyb Implementation Plan

**Stav:** hotovo (main 378b238)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Interaktivní prvky odpovídají na akci jako papír: kus se zvedne ke světlu, přilepená fotka se pohne kolem svého upevnění, fotka na šňůře se tlumeně zhoupne a dosedne, a to celé jen přes `translate`, `rotate`, `scale`, `opacity` a jednou `block-size`, bez skriptu.

**Architecture:** Skutečné komponenty (`PaperButton`, `Instax`, odkazy) dostanou pohyb přímo. Prvky, které vzniknou až ve fázi 2 (FAQ, mobilní menu, šňůra, pole), se staví jako dočasné ukázky v `src/lab/motion.astro` a `src/lab/motion.css` s třídami pojmenovanými jako budoucí komponenty; do produkce nejdou. Nové tokeny jsou v `tokens.css`, generovaný `--ease-swing` v `src/styles/motion.generated.css`. Stín se přepíná, nebo prolíná dvěma statickými vrstvami; nikdy se neanimuje.

**Tech Stack:** Astro 7, vanilla CSS (`linear()`, `@starting-style`, `allow-discrete`, `interpolate-size`, `::details-content`, popover API), Vitest, Playwright, Stylelint/ESLint/Prettier, `@google/design.md`.

**Spec:** `docs/superpowers/specs/2026-11-08-collage-depth-design.md` § 4.8, § 6 řádek D, § 8 odpověď 8. Rozhodnutí: `docs/adr/0002-gsap-hero-only.md`.

**Mimo tuto fázi (spec § 6, řádek D je nevyjmenovává a stránky ještě neexistují):** kód lightboxu přes View Transition a notifikačního pruhu včetně inline skriptu přijde ve fázi 2; idle smyčky a hero také. V `DESIGN.md` se jejich popis opraví v Task 9, aby fáze 2 stavěla podle spec.

## Global Constraints

- Animovat se smí jen `translate`, `rotate`, `scale`, `opacity` a na FAQ `block-size`. Diskrétní `display`, `overlay` a `content-visibility` s `allow-discrete` jsou povolené, nic nekreslí. Nikdy `transition`/`animation` na `filter`, `mask*`, `clip-path`, `box-shadow`.
- Bez klientského JS mimo hero (ADR 0002): menu jen přes `popovertarget`, žádný `<script>` na `lab/motion`.
- `.m` se hýbe, `.m__lift` a vše v něm je statické (pravidlo R1). Stínové vrstvy prolínání proto leží na `.m`, ne v `.m__lift`.
- Interaktivní kusy leží na liftu ≤ 2 a na hover jdou na ≤ 3. Dekorativní fotky zůstávají na 3 a jsou netečné. Hardware se vůči listu nehýbe.
- Hover posouvá **ke světlu** (`--lift-shift`), stisk od světla; všechno čte tokeny `--light-*`, fixture s obráceným světlem otáčí i pohyb.
- Hover jen pod `@media (hover: hover) and (pointer: fine)`; na dotyku jen `:active`, bez zhoupnutí.
- Přechodný pohyb nejvýš 2° a 3 px od klidu. Nenarovnávat náklon přilepené fotky. Okraj se na hover nemění, bez squashe, bez změny barvy.
- Reduced motion: všechny `--dur-*` a `--dur-swing` 0,01 ms, `--stagger` 0; koncové stavy platí, pohyb zmizí.
- Barvy a radii jen přes tokeny, `motion.generated.css` a `edges.generated.css` se neupravují ručně, generované assety jsou deterministické a commitují se. Próza v `.md` česky, kód a commity anglicky, commit končí `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`. Bez pushe.

## Review Focus

1. **Ovládání klávesnicí:** Tab na tlačítko i na odkazovou fotku pohne papírem jako hover a kroužek fokusu je vidět celý. Test v Task 2 a Task 4.
2. **Dotyk bez hoveru:** po klepnutí nezůstane tlačítko ani fotka „zvednuté“ a na šňůře se nic nehoupe. Test v Task 2 a Task 5.
3. **Přerušení v půlce pohybu:** odjezd kurzoru uprostřed zhoupnutí nesmí cvaknout, krok mezi snímky ≤ 1°. Test v Task 5.
4. **Prohlížeč bez `interpolate-size` a `::details-content` (Safari):** otevřené FAQ ukáže odpověď hned, zavřené nezůstane rozbité. Test v Task 6.
5. **`forced-colors`:** pero pole je `background-color`, které režim přemaže; fokus musí zůstat vidět. Test v Task 8.

---

### Task 1: Základ: tokeny, `--ease-swing`, audit, `lab/motion`

**Files:**

- Create: `frontend/tools/generate-motion.ts`, `frontend/tools/generate-motion.test.ts`, `frontend/tools/motion-audit.test.ts`, `frontend/src/styles/motion.generated.css`, `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/tests/shots/motion.spec.ts`
- Modify: `frontend/src/styles/tokens.css`, `frontend/src/layouts/Layout.astro`, `frontend/src/lab/index.ts`, `frontend/package.json`, `Makefile`, `DESIGN.md` § Motion

**Interfaces:**

- Produces: `swingEasing(): string` a `swingSamples(): number[]` v `generate-motion.ts`; CSS `--ease-swing`, `--dur-swing: 2s`, `--swing-delta: 0.6deg`, `--stagger: 60ms`, `--press-shift` (`calc(var(--light-dx) * 1px) calc(var(--light-dy) * 1px)`, deklarovaný na `*` vedle `--lift-shift`); v `motion.spec.ts` pomocné `open(page)`, `slowMotion(page)` (přes `addStyleTag` nastaví `--dur-instant`, `--dur-fast`, `--dur-base` na 2 s, aby šlo číst běžící přechody) a `animatedProps(page, selector?)` (názvy `CSSTransition.transitionProperty` z `getAnimations({ subtree: true })`; jakákoli `CSSAnimation` je chyba).

- [ ] **Step 1: Napiš padající testy křivky**

```ts
describe('swingEasing (spec § 4.8, princip 5)', () => {
  const s = swingSamples();
  it('has 24 points from 0 to 1', () => {
    expect(s).toHaveLength(24);
    expect(s[0]).toBe(0);
    expect(s.at(-1)).toBe(1);
  });
  it('peaks at 3.33, so Δ .6° reaches 2° and no further', () => {
    expect(Math.max(...s)).toBeCloseTo(3.33, 2);
    expect(Math.max(...s) * 0.6).toBeLessThanOrEqual(2.001);
  });
  it('swings back past the start and settles', () => {
    expect(Math.min(...s)).toBeLessThan(0);
    expect(Math.abs(s[21] - 1)).toBeLessThan(0.2);
  });
  it('is a linear() of those points, written to the generated sheet', () => {
    expect(swingEasing()).toMatch(/^linear\(0, .*, 1\)$/);
    expect(generatedCss).toContain(`--ease-swing: ${swingEasing()};`);
  });
});
```

- [ ] **Step 2: Spusť** `npx vitest run tools/generate-motion.test.ts`. Expected: FAIL, modul neexistuje.

- [ ] **Step 3: Napiš `generate-motion.ts`**. Křivka je tlumený kosinus s oknem, aby skončila přesně v 1; `A` se dohledá půlením tak, aby maximum **vzorků** bylo 3,33 (vychází ≈ 2,889; průběh ve stupních nad Δ 0,6°: 0 → 2,0 → −0,35 → 1,2 → 0,28 → 0,7 → 0,6). Hodnoty zaokrouhli na 3 místa. Výstup `src/styles/motion.generated.css` v `@layer tokens { :root { … } }` s hlavičkou jako `edges.generated.css`. Skript `"motion": "tsx tools/generate-motion.ts"`, cíl `motion` v `Makefile`, přidat do `assets`, import v `Layout.astro` hned za `edges.generated.css`.

```ts
const f = (t: number, A: number) =>
  1 - Math.exp(-2 * t) * (1 - t ** 4) * (Math.cos(5 * Math.PI * t) - A * Math.sin(5 * Math.PI * t));
```

- [ ] **Step 4: Spusť** `npm run -s motion && npx vitest run tools/generate-motion.test.ts`. Expected: PASS.

- [ ] **Step 5: Tokeny.** Do `tokens.css` přidej `--dur-swing`, `--swing-delta`, `--stagger` k pohybu, do bloku `prefers-reduced-motion` `--dur-swing: 0.01ms` a `--stagger: 0ms`, `--press-shift` k `--lift-shift`.

- [ ] **Step 6: Audit a kostra labu.** `motion-audit.test.ts` projde `src/**/*.{css,astro}` (komentáře pryč, jako `light-audit.test.ts`), rozdělí `transition` a `transition-property` podle čárek mimo závorky a první slovo každé položky musí být v `translate rotate scale opacity block-size display overlay content-visibility`; `@keyframes` smí měnit jen první čtyři z nich. Přidej `motion: () => import('./motion.astro')` do `labPages` a stránku s hlavičkou a jednou sekcí `#button` s `PaperButton`.

- [ ] **Step 7: Dokaž, že audit umí selhat.** Dočasně přidej `.x { transition: color 1s; }` do `lab/motion.css`, spusť `npx vitest run tools/motion-audit.test.ts`. Expected: FAIL s `color`. Řádek smaž, Expected: PASS.

- [ ] **Step 8: Doplň `DESIGN.md` § Motion:** tokeny `--dur-instant`, `--dur-swing`, `--ease-swing`, `--swing-delta`, `--stagger`, `--press-shift`; „zhoupnutí 2 s tlumené“ je transition s `--ease-swing`; pravidlo o prolínání a přepínání stínu (spec § 4.8, princip 4).

- [ ] **Step 9: Ověř a commitni.** `npm run -s lint && npm test && npx playwright test tests/shots/lab.spec.ts -g 'lab/motion'`. Expected: vše projde, `lab/motion` bez chyb konzole. Commit `feat: add motion tokens, the swing easing and lab/motion`.

### Task 2: Tlačítko

**Files:**

- Modify: `frontend/src/components/PaperButton.astro`, `frontend/src/lab/motion.astro`, `frontend/tests/shots/motion.spec.ts`, `DESIGN.md` § Components (Tlačítko), § Motion

**Interfaces:**

- Consumes: `slowMotion`, `animatedProps`, `--lift-shift`, `--press-shift`.
- Produces: prop `popovertarget?: string` na `PaperButton` (předá se na `<button>`), používá ho Task 7.

- [ ] **Step 1: Napiš padající testy** v `motion.spec.ts`. Do `#button` přidej tlačítko, vedle něj odstavec a sekci `#flip-button` s fixturou `lab-light-flip` (`--light-dx: -0.55; --light-dy: 0.85`).

```ts
test('hover lifts the button toward the light, flat, without moving its neighbours', async ({ page }) => {
  // translate -1.1px -1.7px, rotate 0deg, __lift filter = lift 3, next sibling's box unchanged
});
test('the flipped light moves it the other way', async ({ page }) => {
  // translate 1.1px -1.7px in #flip-button
});
test('keyboard focus moves the paper as hover does and keeps the ring', async ({ page }) => {
  // Tab until the button has focus: same translate, rotate 0deg, lift 3, outline-style solid
});
test('a press goes away from the light, on lift 1, in dur-instant', async ({ page }) => {
  // mouse.down: translate .55px .85px, transition-duration 0.09s, __lift filter = lift 1
});
test('only translate and rotate animate; the shadow is switched', async ({ page }) => {
  // slowMotion, hover: animatedProps ⊂ {translate, rotate}; __lift.getAnimations() is empty
});
test.describe('on touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('a tap leaves nothing lifted', async ({ page }) => {
    // tap, then translate back at rest, rotate at the tilt, __lift filter = lift 2
  });
});
```

- [ ] **Step 2: Spusť** `npx playwright test tests/shots/motion.spec.ts --project=desktop-1440 -g button`. Expected: FAIL, hover dává `0 -2px`.

- [ ] **Step 3: Uprav `PaperButton.astro`:** media query `(hover: hover) and (pointer: fine)`; hover `translate: var(--lift-shift)`, `rotate: 0deg`; `:focus-visible` totéž přes `calc(var(--light-dx) * var(--focus-lift)) calc(var(--light-dy) * var(--focus-lift))`; `:active` `translate: var(--press-shift)` a `transition-duration: var(--dur-instant)`. Přidej prop `popovertarget`. Uprav hlavičkový komentář.

- [ ] **Step 4: Spusť** totéž. Expected: PASS. Pak `npm run -s shots`; test v `lab.spec.ts` s čísly starého hoveru oprav na nová.

- [ ] **Step 5: Doplň `DESIGN.md`** (hover `0 -2px` → `--lift-shift`, stisk, fokus) a commitni `feat: lift the button toward the light`.

### Task 3: Odkazy: vlnka v textu a v rozhraní

**Files:**

- Modify: `frontend/tools/generate-edges.ts`, `frontend/tools/generate-edges.test.ts`, `frontend/tools/edges-css.test.ts`, `frontend/src/styles/base.css`, `frontend/src/lab/motion.astro`, `frontend/tests/shots/motion.spec.ts`, `DESIGN.md` § Components
- Create (generované): `frontend/public/edges/underline-{1,2,3}.svg`, `frontend/public/edges/underline-on-dark-{1,2,3}.svg`

**Interfaces:**

- Produces: `generateUnderline(seed: number, ink: string): string`, `UNDERLINE_TILE = { width: 96, height: 6 }`; CSS `--edge-underline-{1,2,3}`, `--edge-underline-on-dark-{1,2,3}`, `--edge-underline-size`; třída `.ui-link`, kterou používá Task 7. Prostý `<a>` v textu je „odkaz v textu“; `.paper-button`, `.ui-link` a `.m__link` z toho pravidla vypadají.

- [ ] **Step 1: Napiš padající testy** generátoru: tah 1,5 px s kulatými konci, bezešvý (`y(0) === y(96)`), obsah v dlaždici 96 × 6, deterministický podle seedu, různý mezi seedy, barva je `colors.link` nebo `colors.on-dark` z `DESIGN.md` (stejná cesta jako `headingRgb` v `generate-textures.ts`), všech šest tokenů v `edges.generated.css`.

- [ ] **Step 2: Spusť** `npx vitest run tools/generate-edges.test.ts tools/edges-css.test.ts`. Expected: FAIL, funkce chybí.

- [ ] **Step 3: Implementuj `generateUnderline`** jako součet dvou sinů s celým počtem period přes 96 px a seedovanou fází, amplituda ≤ 1,2 px. Zapiš tokeny a spusť `npm run -s edges`. Expected: testy PASS.

- [ ] **Step 4: Napiš padající testy** v `motion.spec.ts`. V `#links` je odstavec se třemi odkazy, jeden dlouhý přes dva řádky na 390 px, a varianta na `Paper color="deep" class="on-dark"`; v `#ui-links` tři `.ui-link`.

```ts
test('a text link swaps its underline for the wave at once, and nothing moves', async ({ page }) => {
  // hover: text-decoration none, background-image has underline-1, transition-duration 0s,
  // getAnimations empty, link width and the next block's box unchanged
});
test('focus and active show the wave too; the three variants take turns', async ({ page }) => {});
test('a link on dark paper takes the on-dark tile, on a light piece in dark paper the navy one', async ({ page }) => {});
test('a link over two lines keeps the wave on both', async ({ page }) => {
  // box-decoration-break clone, getClientRects().length stays 2
});
test('a UI link fades in its wave and only that', async ({ page }) => {
  // slowMotion, hover: animatedProps equals ['opacity'], ::after box does not change its layout
});
```

- [ ] **Step 5: Spusť** `npx playwright test tests/shots/motion.spec.ts --project=desktop-1440 -g 'link'`. Expected: FAIL.

- [ ] **Step 6: Implementuj v `base.css`.** Varianty přes `:nth-of-type` (`3n+1`, `3n+2`, `3n`), takže fungují i pro odkazy z Markdownu bez komponenty, přes proměnnou `--wave`; `.on-dark a` bere on-dark sadu a `.on-dark .m:not(.on-dark, .rip__under) a` zase navy. Stav hover (pod media query), `:focus-visible`, `:active`: `text-decoration: none`, `background: var(--wave) repeat-x 0 100% / var(--edge-underline-size)`, `padding-block-end: 4px`, `box-decoration-break: clone`. `.ui-link`: `position: relative`, bez podtržení, `::after` absolutně pod textem s `--wave`, `opacity` 0 → 1, `dur-fast ease-out`.

- [ ] **Step 7: Spusť** totéž a `npm run -s lint`. Expected: PASS. Doplň `DESIGN.md` a commitni `feat: draw a wave under links on hover`.

### Task 4: Fotka jako odkaz

**Files:**

- Modify: `frontend/src/components/materials/Instax.astro`, `frontend/src/components/materials/types.ts`, `frontend/src/components/materials/materials.css`, `frontend/src/components/materials/materials.test.ts`, `frontend/src/lab/motion.astro`, `frontend/tests/shots/motion.spec.ts`, `frontend/tests/shots/hardware.spec.ts`, `DESIGN.md` § Components (Fotka), § Hardware

**Interfaces:**

- Consumes: `pinStyle`, `clipStyle` z `hardware.ts`.
- Produces: `PhotoProps.href?: string`; na figuře třída `is-link` a `<a class="m__link" href aria-label={alt}>` jako přímé dítě `.m`, přes celou plochu. Task 5 na tom staví.

- [ ] **Step 1: Napiš padající testy.**

```ts
// materials.test.ts
it('a linked print lies on lift 2 and refuses more', async () => {
  const html = await render(Instax, { src: '/m.jpg', alt: 'Západ', href: '/galerie/1' });
  expect(html).toMatch(/class="[^"]*\blift-2\b[^"]*\bis-link\b/);
  expect(html).toContain('class="m__link" href="/galerie/1" aria-label="Západ"');
  await expect(render(Instax, { src: '/m.jpg', alt: 'x', href: '/a', lift: 3 })).rejects.toThrow(/lift ≤ 2/);
});
it('a print without href stays inert: lift 3, no link', async () => {});
```

```ts
// motion.spec.ts; #link-tape: tape, washi a pin, #link-clip: clip (strop 2 druhy na sekci)
for (const fastener of ['tape', 'washi', 'pin', 'clip']) {
  test(`hover keeps the ${fastener} where it is and leaves the tilt alone`, async ({ page }) => {
    // scale 1.015; rotate unchanged; fastener centre moves ≤ .5 px; far bottom corner ≥ 1 px
  });
}
test('the shadow swaps two static layers, opacity only', async ({ page }) => {
  // rest: frame box-shadow none, ::before opacity 1, ::after opacity 0 and casts lift 3
  // slowMotion, hover: animatedProps ⊂ {scale, opacity}, contains both
});
test('hardware over the link is inert: its centre belongs to the link', async ({ page }) => {
  // document.elementFromPoint(fastener centre).matches('.m__link')
});
test('keyboard focus does what hover does, with a whole ring', async ({ page }) => {
  // Tab to .m__link: outline-style solid, scale 1.015, ::after opacity 1
});
```

V `hardware.spec.ts` uprav test odstupu 12 px: vlastní odkaz figury není cizí ovládací prvek (`if (control.matches('.m__link') && control.parentElement!.contains(piece)) continue`).

- [ ] **Step 2: Spusť** `npx vitest run src/components/materials/materials.test.ts` a `npx playwright test tests/shots/motion.spec.ts --project=desktop-1440 -g 'hover keeps|shadow swaps|over the link|ring'`. Expected: FAIL.

- [ ] **Step 3: Implementuj `Instax.astro`:** výchozí `lift = href ? 2 : 3`; `href && lift > 2` hází `Instax: a linked print lies at lift ≤ 2 (DESIGN.md § Motion)`; u `pin`/`clip` přidej `pinStyle`/`clipStyle` i do `style` figury, aby `--hw-left` znala i osa.

- [ ] **Step 4: Implementuj `materials.css`.** Figura `.m.is-link` má `isolation: isolate`, `transition: scale var(--dur-fast) var(--ease-out)` a `transform-origin` podle upevnění: `fastener-tape` a `fastener-washi` `var(--tape-left, 50%) 0`, `fastener-pin` a `fastener-clip` `var(--hw-left, 50%) 0`, ostatní `50% 0`. Rámeček bez `box-shadow`; `.m.is-link::before` nese `--sheet-lift-N`, `::after` `--sheet-lift-N+1` s `opacity: 0`, obě `inset: 0`, `z-index: -1`, `--rounded-print`, `transition: opacity var(--dur-fast) var(--ease-out)`, N jde přes třídy `cast-0` až `cast-2`. Hover (pod media query) a `:has(> .m__link:focus-visible)`: `scale: 1.015`, vrstvy si prohodí opacity. `.m__link`: `position: absolute`, `inset: 0`, kroužek přes `--focus-width` a `--focus-offset`.

- [ ] **Step 5: Spusť** totéž a `npx playwright test tests/shots/hardware.spec.ts`. Expected: PASS. Doplň `DESIGN.md` („lift 3 dekorativní, lift 2 interaktivní“, osa upevnění) a commitni `feat: let a print be a link that lifts around its fastener`.

### Task 5: Fotka na šňůře

**Files:**

- Modify: `frontend/src/components/materials/materials.css`, `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/tests/shots/motion.spec.ts`, `DESIGN.md` § Components

**Interfaces:**

- Consumes: `is-link`, `.m__link`, `--ease-swing`, `--dur-swing`, `--swing-delta`.

- [ ] **Step 1: Napiš padající testy.** Sekce `#clothesline`: dočasná prohnutá SVG linka v `.clothesline` a tři `Instax fastener="peg" href`. Pomocná funkce `seek(locator, ms)` pozastaví přechod `rotate` a nastaví `currentTime`, takže test je deterministický.

```ts
test('a photo on the line swings about its peg: 2° and back, settling at Δ .6°', async ({ page }) => {
  // hover; at 261 ms (vzorek 3 z 23) rotate = klid + 2° × sign (± .05); on finish klid + .6° × sign
  // animatedProps ⊂ {rotate, opacity}; scale stays none
});
test('the peg stays put while the photo swings', async ({ page }) => {
  // at the peak the peg's centre moved ≤ 1 px, the far corner ≥ 3 px
});
test('leaving in mid swing does not snap', async ({ page }) => {
  // hover, 250 ms, mouse away; rotate read each frame for 400 ms; largest step ≤ 1°
});
test('under the flipped light the swing is the same and the shadow turns', async ({ page }) => {
  // in #flip: peak rotate as by day, ::after shadow offset x negative
});
test.describe('on touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('a tap does not swing it', async ({ page }) => {
    // tap with preventDefault on the link: getAnimations has no rotate
  });
});
```

- [ ] **Step 2: Spusť** `npx playwright test tests/shots/motion.spec.ts --project=desktop-1440 -g 'line|peg|mid swing|swing'`. Expected: FAIL.

- [ ] **Step 3: Implementuj.** `.m.is-link.fastener-peg`: `transition: rotate var(--dur-swing) var(--ease-swing)`, na hoveru (pod media query) a `:has(> .m__link:focus-visible)` `scale: none` a `rotate: calc((var(--tilt, 0deg) + var(--swing-delta)) * var(--tilt-sign, 1))`. Prolnutí stínu z Task 4 zůstává.

- [ ] **Step 4: Spusť** totéž. Expected: PASS. Doplň `DESIGN.md` a commitni `feat: swing a photo on the line about its peg`.

### Task 6: FAQ

**Files:**

- Modify: `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/tests/shots/motion.spec.ts`, `frontend/tools/motion-audit.test.ts`, `DESIGN.md` § Components (FAQ), § Motion

**Interfaces:**

- Produces: `.faq`, `.faq__tab`, `.faq__answer` jako předloha pro fázi 2.

- [ ] **Step 1: Napiš padající testy.** Sekce `#faq`: tři `<details class="faq" name="lab-faq">` se `<summary class="faq__tab">` a česky psanou odpovědí v `.faq__answer`.

```ts
test('opening unfolds by block-size and the answer settles in', async ({ page }) => {
  // slowMotion, click: animatedProps ⊂ {block-size, content-visibility, opacity, translate},
  // contains block-size, opacity, translate; filter and box-shadow never among them
});
test('open it holds its full height; closed it takes none and the page below moves back', async ({ page }) => {});
test('the tab lifts toward the light; the card shadow is switched', async ({ page }) => {
  // hover .faq__tab: translate -.55px -.85px; .faq box-shadow = lift 2 at once
});
test('the card is a rectangle with a soft radius and a box-shadow', async ({ page }) => {
  // clip-path none, filter none, border-radius = rounded.soft, box-shadow set
});
test('it works from the keyboard', async ({ page }) => {
  // focus summary, Enter opens, Enter closes; a visible ring
});
```

```ts
// motion-audit.test.ts
it('the height animation hides behind @supports, so Safari just opens at once', () => {
  // v lab/motion.css je každé `::details-content` a `interpolate-size` uvnitř
  // @supports (interpolate-size: allow-keywords)
});
```

- [ ] **Step 2: Spusť** `npx vitest run tools/motion-audit.test.ts` a `npx playwright test tests/shots/motion.spec.ts --project=desktop-1440 -g 'unfolds|holds|tab lifts|rectangle|keyboard'`. Expected: FAIL.

- [ ] **Step 3: Implementuj v `lab/motion.css`.** Pod `@supports (interpolate-size: allow-keywords)`: `.faq { interpolate-size: allow-keywords }`, `::details-content { block-size: 0; overflow: clip; transition: block-size var(--dur-base) var(--ease-out), content-visibility var(--dur-base) allow-discrete }`, `[open]::details-content { block-size: auto }`. Odpověď: `[open] .faq__answer` s `transition: opacity, translate` a `@starting-style { opacity: 0; translate: 0 -6px }`, `:not([open]) .faq__answer` s týmiž hodnotami pro zavírání. Karta: `--rounded-soft`, `box-shadow: var(--sheet-lift-1)`, přepnutí na `--sheet-lift-2` přes `:has(> .faq__tab:hover)`.

- [ ] **Step 4: Spusť** totéž. Expected: PASS. Doplň `DESIGN.md` (FAQ jako jediná layoutová výjimka, proto obdélník s `box-shadow`) a commitni `feat: unfold the FAQ card by block-size`.

### Task 7: Mobilní menu bez skriptu

**Files:**

- Modify: `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/tests/shots/motion.spec.ts`, `DESIGN.md` § Components (Navigace)

**Interfaces:**

- Consumes: `PaperButton` s `popovertarget`, `.ui-link`, `--ease-swing`, `--dur-swing`, `--stagger`.

- [ ] **Step 1: Napiš padající testy.** Sekce `#menu`: `<PaperButton popovertarget="lab-menu">`, `<nav id="lab-menu" popover class="paper-menu" aria-label="Ukázkové menu">`, statické dítě `.paper-menu__lift` (`filter`) s `.paper-menu__sheet` (utržená maska), seznam `.paper-menu__item` se `style="--i: n; --swing-sign: ±1"`.

```ts
test('the sheet drops in and each item swings once, 60 ms after the last', async ({ page }) => {
  // slowMotion, click: animatedProps ⊂ {translate, opacity, display, overlay, rotate};
  // item rotate transition-delay = 0s, .06s, .12s; __lift and __sheet have no animations
});
test('it opens with JavaScript off', async ({ browser }) => {
  // newContext({ javaScriptEnabled: false }): click, then expect(nav).toBeVisible()
});
test('Escape closes it, returns the focus and leaves nothing to click', async ({ page }) => {
  // focus on the toggle; after dur-base nav display none
});
test('a click outside closes it', async ({ page }) => {});
test('swinging items make no scrollbars at 390 px', async ({ page }) => {
  // during the swing nav.scrollWidth ≤ clientWidth, page does not scroll sideways
});
```

- [ ] **Step 2: Spusť** `npx playwright test tests/shots/motion.spec.ts --project=desktop-1440 -g 'sheet drops|JavaScript off|Escape|click outside|scrollbars'`. Expected: FAIL.

- [ ] **Step 3: Implementuj v `lab/motion.css`.** `.paper-menu`: `overflow: visible`, `transition: translate var(--dur-base) var(--ease-out), opacity var(--dur-base) var(--ease-out), display var(--dur-base) allow-discrete, overlay var(--dur-base) allow-discrete`; zavřený stav i `@starting-style` otevřeného `translate: 0 -8px; opacity: 0`. Položka: `transform-origin` v kolíčku (`50% 0`, kolíček je `::before` v `--paper-wood`, není to `.hw`), `transition: rotate var(--dur-swing) var(--ease-swing) calc(var(--i) * var(--stagger))`, `@starting-style { rotate: calc(var(--swing-delta) * var(--swing-sign)) }`.

- [ ] **Step 4: Spusť** totéž. Expected: PASS. Doplň `DESIGN.md` a commitni `feat: open the mobile menu as a popover with swinging items`.

### Task 8: Pole formuláře

**Files:**

- Modify: `frontend/src/lab/motion.astro`, `frontend/src/lab/motion.css`, `frontend/tests/shots/motion.spec.ts`, `DESIGN.md` § Components

- [ ] **Step 1: Napiš padající testy.** Sekce `#fields`: `<label class="field">` se štítkem, `<input class="field__control" required>`, `<span class="field__line">`, `<span class="field__pen">`.

```ts
test('focus draws the pen from the left and the line stays', async ({ page }) => {
  // slowMotion, focus: animatedProps equals ['scale']; pen scale ends '1 1', origin 0 50%;
  // line 2px in ink-soft and unchanged, pen 3px in ink-navy
});
test('an invalid field turns danger at once and does not shake', async ({ page }) => {
  // type, clear, blur: line background = --color-danger; getAnimations empty; translate none
});
test('in forced colours the focus still shows', async ({ page }) => {
  // emulateMedia({ forcedColors: 'active' }), focus: outline-style solid
});
test('the control does not zoom the page on iOS', async ({ page }) => {
  // font-size ≥ 16px
});
```

- [ ] **Step 2: Spusť** `npx playwright test tests/shots/motion.spec.ts --project=desktop-1440 -g 'pen|invalid|forced|zoom'`. Expected: FAIL.

- [ ] **Step 3: Implementuj v `lab/motion.css`.** Pero `scale: 0 1`, `transform-origin: 0 50%`, `transition: scale var(--dur-base) var(--ease-out)`; `:focus-visible ~ .field__pen { scale: 1 1 }`; `outline: none` na poli jen mimo `forced-colors`, v něm `outline: 2px solid CanvasText`; `:user-invalid ~ .field__line` a `~ .field__pen` v `--color-danger`.

- [ ] **Step 4: Spusť** totéž. Expected: PASS. Doplň `DESIGN.md` a commitni `feat: draw a pen under a focused field`.

### Task 9: Celá stránka, reduced motion, filmové pásy, dokumentace

**Files:**

- Modify: `frontend/tests/shots/motion.spec.ts`, `frontend/tests/shots/hardware.spec.ts`, `DESIGN.md` § Motion, § Components, `CLAUDE.md`, `CHANGELOG.md`, `frontend/src/lab/motion.astro`

- [ ] **Step 1: Napiš testy měřitelného „hotovo“** (spec § 6, řádek D).

```ts
test('every control on lab/motion animates only what the spec allows', async ({ page }) => {
  // slowMotion; pro každé a, button, summary, input na stránce: hover, focus, stisk;
  // animatedProps ⊂ ALLOWED; žádná CSSAnimation
});
test('apart from the FAQ, no control moves its neighbours', async ({ page }) => {
  // box dalšího sourozence před a po hoveru každého ovládacího prvku mimo #faq je stejný
});
test('reduced motion: everything lands at once', async ({ page }) => {
  // emulateMedia({ reducedMotion: 'reduce' }); pro tlačítko, odkaz, fotku, šňůru, FAQ, menu, pole:
  // po akci a dvou snímcích žádná běžící animace a platí koncový stav
});
test('lab/motion runs without a script of its own', async ({ page }) => {
  // po buildu žádné script[src] ani inline script v dokumentu
});
```

Na závěr sekce `#flip` s tlačítkem, fotkou a FAQ ve fixtuře obráceného světla: `--lift-shift` zrcadlí směr.

- [ ] **Step 2: Spusť** `npx playwright test tests/shots/motion.spec.ts`. Expected: co padá, je skutečná chyba předchozích úkolů; oprav ji tam, kde vznikla, a znovu spusť.

- [ ] **Step 3: Filmové pásy pro vizuální revizi.** V `motion.spec.ts` projekt `desktop-1440` uloží do `lab-shots/motion/` snímky přes `seek`: šňůra v 0, 130, 261, 600 a 1200 ms, FAQ v 0, 80, 160 a 320 ms, menu v 0, 100, 300 a 900 ms. Bez nich nemá revize pohyb jak posoudit.

- [ ] **Step 4: Dokumentace.** `DESIGN.md` § Motion a § Components podle spec § 4.8: lightbox jako stránky s cross-document View Transition (kód ve fázi 2), notifikace přes posvěcený inline skript (fáze 2), paprsky slunce kývání ±3° / 12 s místo rotace 0,5°/s. `CLAUDE.md`: pravidla hoveru, osa upevnění, seznam povolených vlastností, `make motion`. `CHANGELOG.md`: záznam fáze D s odchylkami.

- [ ] **Step 5: Celé ověření.** Z `frontend/`: `npm run -s lint`, `npm test`, `npm run -s shots`, `npx @google/design.md lint ../DESIGN.md`, `npm run -s build && find dist -name '*.css' | xargs cat | gzip -c | wc -c`. Expected: vše projde, CSS pod 25 kB gzip a o labové styly bez nárůstu v produkci. Prohlédni `lab-shots/sections/motion-*` a `lab-shots/motion/` v 1440 a 390.

- [ ] **Step 6: Commitni** `feat: finish phase D, the motion catalogue` a podle pravidla projektu po závěrečné revizi fast-forward do `main`, bez pushe.

### Task 10: Dodatek majitele: `DslrShot`, zrcadlovka zezadu

Přání majitele z 8. 11. 2026, referenční fotka `research/refs/dslr-back.png` (cizí produktová fotka, mimo git, nic se z ní nekopíruje). Bez slov a značek: žádné MENU, INFO, SET, ON/OFF, žádné logo. Bez pohybu, přístroje jsou těžké a statické.

**Files:**

- Create: `frontend/src/components/materials/DslrShot.astro`
- Modify: `frontend/src/components/materials/materials.css`, `frontend/src/components/materials/materials.test.ts`, `frontend/src/lab/hardware.astro`, `frontend/tests/shots/devices.spec.ts`, `DESIGN.md` § Materials, `CHANGELOG.md`

**Interfaces:**

- Consumes: `DeviceProps`, `assertLift`, `castLift`, recept `.m__plastic`, `.m__glass`, `.m__hud`, fazety přes `--device-hull` a `--device-mitre`, `--rounded-device*`.
- Produces: `DslrShot` s výchozím `lift = 4`, `static = true`, `tilt = 'xs'`; helper `sweptHull(path: string, width: number, height: number, dx: number, dy: number): string` v `types.ts`, který vrátí `url("data:image/svg+xml,…")`.

**Geometrie v `cqi` figury:** figura 100 × 72 (2 horní přesah pro sáňky + čelo 68 + tloušťka 2), čelo 98 široké s levým okrajem na x 2, silueta čela ve `viewBox 0 0 98 68`:

```
M7 12H27Q30 12 30 9V4A4 4 0 0 1 34 0H59A4 4 0 0 1 63 4L64.5 9Q65.4 12 68 12H88A10 10 0 0 1 98 22V56A12 12 0 0 1 86 68H8A8 8 0 0 1 0 60V19A7 7 0 0 1 7 12Z
```

Rozměry v souřadnicích čela: panel skla 64 × 44 na (3, 19), obrazovka 60 × 40 (3 : 2) v něm, očnice 25 × 14 na (34, 2,5) s okénkem hledáčku 10 × 7, guma úchopu od x 74 až do pravého kraje a od y 13 dolů, kolečko Ø 23 se středem (82, 46) s vroubkovaným lemem, vnitřní kruh Ø 14, tlačítko Ø 7; dvě klávesy 7 × 5 na (68,5; 20) a (68,5; 27), tři malé Ø 3,4 se středy (72, 16), (79, 15), (86, 16), tečka `paper-coral` Ø 1,4 na (63, 15,5). Nad čelem: volič 15 × 5,6 na (10, 7,4) se svislými vroubky, zasunutý pod ramenem, a kovové sáňky 17 × 2 na (40, −2) v `metal-steel-dark`.

Tloušťka je `sweptHull`: tatáž cesta 17× po 0,125 cqi od (2, 0) do (0, 2), `viewBox 0 0 100 70`, `--device-mitre: 70cqi`. Zkosení kopíruje siluetu: inline SVG s toutéž cestou, tah 1,2 px `rgb(var(--light-rgb) / 0.16)` posunutý o `calc(var(--light-dx) * 0.6px) calc(var(--light-dy) * 0.6px)`, uvnitř masky těla. HUD ve `viewBox 0 0 60 40`: zaostřovací závorky `M26 17v-2h2M32 15h2v2M34 23v2h-2M28 25h-2v-2` s podtahem a spodní pruh `rect` 60 × 5 v `--ink` α 0,55 s piktogramem baterie.

- [ ] **Step 1: Napiš padající testy.** V `materials.test.ts`: výchozí `lift-4`, `cast-4`, `static`; `lift: 5, static: false` hází `/static/`; `m__edge-bottom` před `m__edge-left`; žádný textový uzel ani slovo mimo `alt`, stejně jako u ostatních přístrojů. `sweptHull` vrátí 17× `<use` a je deterministický. V `devices.spec.ts` rozšiř smyčky `.m-drone`, `.m-gopro` o `.m-dslr` (jeden blok, zlomená fotka) a přidej:

```ts
test('the DSLR keeps its geometry at any width', async ({ page }) => {
  // při 160, 320, 640 px: výška figury 72 % šířky (± 1,5 %), obrazovka 60 % a poměr 3 : 2,
  // panel 64 %, kolečko 23 %, fotka zabírá 33 % figury (± 2 %), containerType inline-size
});
test('the DSLR shadow follows the hump, the dial and the shoe', async ({ page }) => {
  // .m__lift filter obsahuje drop-shadow, .m__frame box-shadow none
});
test('its bevel, glass and wheel turn with the light', async ({ page }) => {
  // #devices proti #flip-devices: posun zkosení, hotspot skla a stín kolečka mění stranu
});
```

- [ ] **Step 2: Spusť** `npx vitest run src/components/materials/materials.test.ts` a `npx playwright test tests/shots/devices.spec.ts --project=desktop-1440 -g 'DSLR|m-dslr'`. Expected: FAIL.

- [ ] **Step 3: Implementuj** `sweptHull`, `DslrShot.astro` a pravidla. Rozšiř `:is(.m-drone, .m-gopro)` na `.m-dslr` a přidej ho do pravidel `cast-N` (`drop-shadow` na `.m__lift`, ne `box-shadow`). Do `lab/hardware.astro` přidej přístroj do `#devices` a `#flip-devices`.

- [ ] **Step 4: Spusť** totéž a `npm run -s lint`. Expected: PASS. Prohlédni `lab-shots/sections/hardware-devices-*` vedle reference.

- [ ] **Step 5: Doplň** řádek do tabulky Materials a `CHANGELOG.md`; commitni `feat: add a DSLR back for photos taken with a camera`.

### Task 11: Dodatek majitele: `FilmStrip`, pruh 35mm filmu

Bez značek: okraj nese jen číslo políčka a trojúhelník jako SVG cesty. Pozitiv na černém podkladu, díry perforace jsou skutečné díry, prosvítá jimi stůl.

**Files:**

- Create: `frontend/src/components/materials/FilmStrip.astro`
- Modify: `frontend/src/components/materials/materials.css`, `frontend/src/components/materials/materials.test.ts`, `frontend/src/lab/hardware.astro`, `frontend/tests/shots/devices.spec.ts`, `DESIGN.md` (YAML `film-base`, komponenta `film-strip`, § Materials), `frontend/src/styles/tokens.generated.css` přes `npm run tokens`, `CHANGELOG.md`

**Interfaces:**

- Produces: `FilmStrip` s props `frames: { src: ImageMetadata | string; alt: string }[]` (1 až 4, jinak výjimka), `lift = 2`, `onLift = 0`, `tilt = 'sm'`, `tiltSign`, `seed = pageSeed(Astro)`, `static`, `class`.

**Geometrie podle skutečného 35mm filmu, jednotka `--film-u: calc(100cqi / (38 * var(--frames)))`:** výška pruhu 35 u, rozteč políčka 38 u, fotka 36 × 24 u na středu, 8 děr na políčko po 4,75 u, díra 2,8 × 1,98 u s rohem 0,5 u, 1 u od okraje. Maska je jedna cesta přes celý pruh (`evenodd`, `viewBox 0 0 38n 35`), ne opakovaná dlaždice: zlomková šířka dlaždice dělá na spojích vlásečnice. Barva `film-base` `#1A1613`. Číslo políčka začíná na `1 + seed % 30`, kreslí se v pruhu mezi fotkou a děrami cestami v `--paper-sand` α 0,8. Přes pruh jeden hotspot jako `.m__glass` a na osvětlené hraně linka `inset` z `--light-dx/dy`. Stín `filter: var(--lift-N)` na `.m__lift`, takže sleduje i díry.

- [ ] **Step 1: Napiš padající testy.** V `materials.test.ts`: 0 a 5 políček hází výjimku; 3 políčka dávají 3 `<img>` s vlastními `alt`; maska má `1 + 16 × 3` podcest; stejný seed dává stejná čísla; žádný textový uzel. V `devices.spec.ts`:

```ts
test('the film keeps real proportions at any width and frame count', async ({ page }) => {
  // při 160, 320, 640 px: výška 35/(38 n) šířky, fotka 3 : 2 a 36/38 šířky políčka
});
test('the perforations are holes: the table shows through them', async ({ page }) => {
  // pixel ve středu díry má jas stolu (≥ 200), pixel vedle díry je tmavý (≤ 40)
});
test('the shadow is a drop-shadow, the hotspot turns with the light', async ({ page }) => {});
test('a broken frame keeps its size and shows its alt', async ({ page }) => {});
```

- [ ] **Step 2: Spusť** `npx vitest run src/components/materials/materials.test.ts` a `npx playwright test tests/shots/devices.spec.ts --project=desktop-1440 -g 'film|perforations|broken frame'`. Expected: FAIL.

- [ ] **Step 3: Implementuj** token v `DESIGN.md` (`npm run -s tokens`), `FilmStrip.astro` a pravidla; přidej `.m-film` do `cast-N` pro `drop-shadow`. Do `lab/hardware.astro` přidej sekci `#film` se třemi políčky a jedním políčkem a sekci ve fixtuře obráceného světla.

- [ ] **Step 4: Spusť** totéž, `npm run -s lint` a `npx @google/design.md lint ../DESIGN.md`. Expected: PASS, lint 0 chyb. Prohlédni `lab-shots/sections/hardware-film-*` v 1440 a 390.

- [ ] **Step 5: Doplň** řádek do tabulky Materials a `CHANGELOG.md`; commitni `feat: add a 35 mm film strip as a photo material`.
