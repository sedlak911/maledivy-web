# Fáze A: stůl a světlo — implementační plán

**Stav:** hotovo (main c54d4cb)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stůl čte jako papír (reliéf místo zrna), každé světlo na stránce vychází z tokenů `--light-*`, stín závisí na rozdílu výšek, a v labu je průtrh ve stole s vnitřním stínem, ohnutý roh a páska překlenující hranu fotky.

**Architecture:** Reliéf stolu jsou dvě předbarvené RGBA dlaždice (stín v `--shadow-rgb`, světlo v `--light-rgb`) spočítané při buildu Lambertovým stínováním výškové mapy pro denní světlo a položené na `body::before/::after`; formace papíru je fotografická dlaždice přes `hard-light`. Světelný kontrakt přidává tokeny `--light-rgb/--light-gloss/--light-length` a odvozené hodnoty na `*` (`--light-angle`, `--spec-x/y`, `--lift-shift`, `--face-*-light`), kterými se nahradí všechny úhly zapsané napevno. Stín kusu volí nová třída `cast-N` (Δ = lift − onLift). Průtrh je komponenta `Rip` nad existujícími utrženými proužky: pod dírou leží `Paper` bez stínu, nad ním tři pásové masky (blízký a vzdálený srpek stínu u horní hrany, lem u spodní) generované stejným generátorem jako proužky.

**Tech Stack:** Astro 7 (Container API testy), TypeScript, sharp, vitest, Playwright, Stylelint; generátory v `frontend/tools/`.

**Spec:** `docs/superpowers/specs/2026-11-08-collage-depth-design.md` (§ 4.1, § 4.2, § 4.3, § 5, § 6 řádek A).

Všechny cesty níže jsou relativní k `frontend/`, pokud nezačínají `../`.

## Global Constraints

- Próza v `.md` česky; identifikátory, komentáře v kódu a commit messages anglicky; commit s řádkem `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.
- Barvy jen přes `var(--…)`, nové barevné tokeny nejdřív do YAML `DESIGN.md` a `npm run tokens`; `tokens.generated.css` se needituje ručně.
- Nikdy `transition`/`animation` na `filter`, `mask*`, `clip-path`, `box-shadow`; blur > 10 px jen na statickém.
- Stín vždy `rgb(var(--shadow-rgb) / α)` ve dvou vrstvách z tokenů `--lift-N` / `--sheet-lift-N`; ambientní posun přes `--light-dx/--light-dy`.
- Textury šedé, centrované na 0x80, `hard-light`, CC0 s původem v `public/textures/SOURCES.md`; reliéfní dlaždice jsou výjimka (RGBA, předbarvené, zapečené pro denní světlo) a `SOURCES.md` to říká.
- Žádný runtime SVG filtr; vše generované deterministické ze seedu a commitované.
- Custom property prefixy musí projít `stylelint.config.js` (`custom-property-pattern`); nové prefixy `relief`, `rip`, `spec`, `cast` se tam přidávají v Tasku 1.
- `make lint && make test && make shots` zelené před každým commitem úkolu; screenshoty prohlédnout.

## Review Focus

1. **Obrácené světlo** (`--light-dx: -.55`) na wrapperu: `atan2()` vrátí záporný úhel; gradient se zápornými stupni je platný, ale `--face-left-light` musí vyjít < `--face-bottom-light`. Test v Tasku 1 (fixture).
2. **Kus uvnitř průtrhu na deep** musí dál dostávat `--shadow-gain: 1.6` (`.on-dark`) a přitom `.rip__under` sám stín nemá. Test v Tasku 5.
3. **Mobil 390 px při 2× DPR**: srpek 3,5 px a lem 2,5 px musí zůstat viditelné, ne rozmazané antialiasingem proužku. Pixelový test v Tasku 5 běží ve všech třech projektech.
4. **Chybějící dlaždice**: nová URL v `tokens.css` bez souboru vykreslí neviditelnou vrstvu. Existující test „renders without console errors or missing assets“ hlídá 404; Task 3 ho spouští po přidání URL.
5. **`cast-N` výchozí = lift**: komponenta bez `onLift` musí vypadat přesně jako dřív (stejný filter na `.m__lift`). Test v Tasku 4 porovnává computed filter s hodnotou tokenu.

---

### Task 1: Světelný kontrakt a audit napevno zapsaného světla

**Files:**

- Modify: `src/styles/tokens.css` (blok `html[data-lighting='day']`, blok `*, ::before, ::after`, lift tokeny)
- Modify: `src/components/materials/materials.css` (plasty, sklo, zkosení, instax stín, objektiv, fazety kartonu, všechna `255 255 255`)
- Modify: `src/components/PaperButton.astro` (světlý steh)
- Modify: `stylelint.config.js` (prefixy)
- Modify: `src/lab/paper.astro`, `src/lab/lab.css` (sekce `#light-flip`)
- Test: `tools/tokens-css.test.ts`, nový `tools/light-audit.test.ts`, `tests/shots/lab.spec.ts`

**Interfaces:**

- Produces (CSS tokeny, čtou je všechny další úkoly): na `html[data-lighting='day']` `--light-rgb: 253 252 247`, `--light-gloss: 1`, `--light-length: 1`; na `*, ::before, ::after` `--light-angle: atan2(var(--light-dx), calc(-1 * var(--light-dy)))`, `--spec-x: calc(50% - var(--light-dx) * 22%)`, `--spec-y: calc(50% - var(--light-dy) * 22%)`, `--lift-shift: calc(var(--light-dx) * -2px) calc(var(--light-dy) * -2px)`, `--face-left-light: calc(0.78 + 0.2 * var(--light-dx))`, `--face-bottom-light: calc(0.78 - 0.2 * var(--light-dy))`; na `.m` `--light-angle-local: calc(var(--light-angle) - var(--tilt, 0deg) * var(--tilt-sign, 1))`. Každé ambientní D v `--lift-N`/`--sheet-lift-N` je `calc(var(--light-dx) * D px * var(--light-length, 1))`.
- Produces (lab): sekce `<section id="light-flip" class="lab__section lab-light-flip" style="--light-dx: -0.55; --light-dy: 0.85; --light-x: 0.65">` s `Paper` lift 2, `Cardboard` lift 4 static, `Instax`, `GoProShot`.

- [ ] **Step 1: Failing test — tokeny světla a délka stínu**

Do `tools/tokens-css.test.ts` přidat:

```ts
describe("light contract (spec § 4.2)", () => {
  it("declares the light colour, gloss and length on the day lighting", () => {
    const day = css.match(/html\[data-lighting='day'\] \{([^}]*)\}/)![1];
    expect(day).toContain("--light-rgb: 253 252 247;");
    expect(day).toContain("--light-gloss: 1;");
    expect(day).toContain("--light-length: 1;");
  });
  it("derives angle, specular point, hover shift and face brightness on every element", () => {
    const universal = css.slice(css.search(/\*,\s*::before,\s*::after \{/));
    expect(universal).toContain(
      "--light-angle: atan2(var(--light-dx), calc(-1 * var(--light-dy)));",
    );
    expect(universal).toContain("--spec-x: calc(50% - var(--light-dx) * 22%);");
    expect(universal).toContain("--spec-y: calc(50% - var(--light-dy) * 22%);");
    expect(universal).toContain(
      "--lift-shift: calc(var(--light-dx) * -2px) calc(var(--light-dy) * -2px);",
    );
    expect(universal).toContain(
      "--face-left-light: calc(0.78 + 0.2 * var(--light-dx));",
    );
    expect(universal).toContain(
      "--face-bottom-light: calc(0.78 - 0.2 * var(--light-dy));",
    );
  });
  it("every ambient offset is scaled by --light-length", () => {
    for (const n of [1, 2, 3, 4, 5])
      for (const name of [`--lift-${n}`, `--sheet-lift-${n}`])
        expect(token(name)).toMatch(
          /calc\(var\(--light-dx\) \* [\d.]+px \* var\(--light-length, 1\)\)/,
        );
  });
});
```

Upravit `shadowNumbers` a regexy existujících testů tak, aby braly tvar `calc(var(--light-dx) * 1.5px * var(--light-length, 1))` (regex `calc\(var\(--light-d[xy]\) \* ([\d.]+)px \* var\(--light-length, 1\)\)`); test „the ramp is readable“ čte `distance(n)` stejným regexem.

- [ ] **Step 2: Run** `npx vitest run tools/tokens-css.test.ts` — Expected: FAIL (`--light-rgb` missing, `--light-length` not in lift tokens).

- [ ] **Step 3: Failing test — audit literálů**

Nový `tools/light-audit.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const files = [
  "src/components/materials/materials.css",
  "src/components/PaperButton.astro",
  "src/styles/base.css",
].map((f) => [f, readFileSync(resolve(__dirname, "..", f), "utf8")] as const);

describe("no hard-coded light (spec § 4.2 audit)", () => {
  it.each(files)(
    "%s has no fixed light angle, bevel offset or white literal",
    (_f, css) => {
      expect(css).not.toMatch(/135deg/);
      expect(css).not.toMatch(/inset 1px 1px/);
      expect(css).not.toMatch(/to bottom right/);
      expect(css).not.toMatch(/255 255 255/);
      expect(css).not.toMatch(/translate: -0\.4px -0\.4px/);
      expect(css).not.toMatch(/brightness\(0\.(9|62)\)/);
    },
  );
});
```

- [ ] **Step 4: Run** `npx vitest run tools/light-audit.test.ts` — Expected: FAIL na `materials.css` (135deg, inset 1px 1px, 255 255 255, to bottom right, brightness) a `PaperButton.astro` (translate).

- [ ] **Step 5: Implement tokens**

V `tokens.css` přidat tři tokeny do `html[data-lighting='day']`, odvozené hodnoty na začátek bloku `*, ::before, ::after` (komentář: derived where declared so a `.lit-by` scope can re-aim them), `--light-angle-local` do `.m` v `materials.css`, a do každého ambientního `calc(var(--light-dx) * D px)` / `dy` doplnit `* var(--light-length, 1)`. Do `stylelint.config.js` přidat prefixy `relief|rip|spec|cast` (prefix `light` a `face` už existují).

- [ ] **Step 6: Implement audit replacements**

V `materials.css`: plastový spád `linear-gradient(var(--light-angle-local), rgb(var(--light-rgb) / 0.07), rgb(var(--shadow-rgb) / 0.2))`; zkosení `inset calc(var(--light-dx) * 1.2px) calc(var(--light-dy) * 1.2px) 0 rgb(var(--light-rgb) / 0.12)`; odlesk skla `linear-gradient(var(--light-angle-local), rgb(var(--light-rgb) / 0.08), rgb(var(--light-rgb) / 0) 42%)` a stín lemu `inset calc(var(--light-dx) * 1px) calc(var(--light-dy) * 1px) 1.5px …`; instax stín odvrácené strany `linear-gradient(var(--light-angle-local), rgb(var(--shadow-rgb) / 0) 55%, rgb(var(--shadow-rgb) / 0.035))`; catch-light objektivu `circle 1px at var(--spec-x) var(--spec-y)` (bez `+ 30%`); instax catch-light `inset calc(var(--light-dx) * 0.5px) calc(var(--light-dy) * 0.5px) 0 rgb(var(--light-rgb) / 0.7)` a protilehlý `inset calc(var(--light-dx) * -0.5px) …`; fazety kartonu `filter: brightness(var(--face-left-light))` / `brightness(var(--face-bottom-light))`; všechna `rgb(255 255 255 / x)` → `rgb(var(--light-rgb) / x)` (liners flute, catch-light, HUD zůstává `--paper-gloss`). V `PaperButton.astro` steh: `translate: calc(var(--light-dx) * -0.4px) calc(var(--light-dy) * -0.4px)`.

- [ ] **Step 7: Run** `npx vitest run tools/tokens-css.test.ts tools/light-audit.test.ts` — Expected: PASS. Pak `npm run lint` — Expected: 0 chyb (stylelint může hlásit `rgb(var(--light-rgb) / …)` u `/color$/` pravidla: přidat do `ignoreValues` vzor `'/^rgb\\(var\\(--light-rgb\\) \\/ /'`).

- [ ] **Step 8: Lab fixture + Playwright test**

Do `src/lab/paper.astro` za sekci `#tilt` přidat sekci `#light-flip` (viz Interfaces) s popiskem „světlo zprava: každý stín, zkosení a odlesk se otočí“; do `lab.css` `.lab-light-flip { padding: var(--space-m); }`. Do `tests/shots/lab.spec.ts`:

```ts
test("a scope that moves the light flips every shadow, face and glare", async ({
  page,
}) => {
  await page.goto("/lab/paper", { waitUntil: "networkidle" });
  const r = await page.evaluate(() => {
    const flip = document.querySelector("#light-flip")!;
    const cb = flip.querySelector(".m-cardboard > .m__lift")!;
    const left = getComputedStyle(cb.querySelector(".m__edge-left")!).filter;
    const bottom = getComputedStyle(
      cb.querySelector(".m__edge-bottom")!,
    ).filter;
    const lift = getComputedStyle(
      flip.querySelector(".m-paper > .m__lift")!,
    ).filter;
    const glare = getComputedStyle(
      flip.querySelector(".m-gopro .m__photo")!,
      "::after",
    ).backgroundImage;
    return { left, bottom, lift, glare };
  });
  expect(+r.left.match(/brightness\(([\d.]+)\)/)![1]).toBeLessThan(
    +r.bottom.match(/brightness\(([\d.]+)\)/)![1],
  );
  expect(r.lift, "ambient shadow thrown to the left").toMatch(
    /drop-shadow\(rgba\(60, 38, 20, [\d.]+\) -[\d.]+px [\d.]+px/,
  );
  expect(r.glare).toMatch(/-?\d+(\.\d+)?deg/);
});
```

Spustit `npx playwright test tests/shots -g "flips every shadow"` — Expected: PASS ve 3 projektech (před Step 5–6 by selhal na brightness).

- [ ] **Step 9: `npm run lint && npm test && npm run shots`** — Expected: vše zelené; prohlédnout `lab-shots/sections/paper-light-flip-*.png` (stíny vlevo dole, levá fazeta tmavší).

- [ ] **Step 10: Commit** `feat(light): light contract tokens, derived angle and specular point, no hard-coded light`.

---

### Task 2: Reliéfní dlaždice stolu a formace (generátor + zdroj)

**Files:**

- Create: `tools/generate-relief.ts`, `tools/generate-relief.test.ts`
- Create: `tools/sources/paper001-ambientcg-1k-displacement.jpg`, `tools/sources/paper001-ambientcg-1k.jpg` (šedá, ≤ 1024 px)
- Modify: `tools/import-texture.ts` (`TEXTURE_SOURCES.formation`), `tools/import-texture.test.ts`
- Modify: `package.json` (`textures` skript), `public/textures/SOURCES.md`
- Generated: `public/textures/relief-shade-1024.{png,webp}`, `relief-light-1024.{png,webp}`, `formation-1024.{png,webp}`

**Interfaces:**

- Produces: `export const LIGHT_DAY = { dx: 0.55, dy: 0.85, z: 0.7 }` (normalizuje se v kódu; vektor _ke_ světlu je `(-dx, -dy, z)`); `export interface ReliefSpec { height: string; highPass: number; sd: number; size: number; shadeGain: number; lightGain: number; shadeRgb: [number, number, number]; lightRgb: [number, number, number] }`; `export const RELIEF: ReliefSpec` (`highPass: 24`, `sd: 10`, `size: 1024`, `shadeRgb: [60, 38, 20]`, `lightRgb: [253, 252, 247]`, gainy kalibrované testem); `export async function generateRelief(height: Buffer, spec: ReliefSpec): Promise<{ shade: Buffer; light: Buffer }>` (dvě RGBA PNG 1024², RGB konstantní = spec barva, alfa = `min(255, |high| / spec.sd * gain * 255)` zvlášť pro zápornou (shade) a kladnou (light) část); `export function compositeStats(shade: Buffer, light: Buffer, base: [number, number, number]): Promise<{ sd: number; max: number; min: number }>` (luminance Rec. 709 výsledku `base ⊕ shade ⊕ light` normal blending, pro testy).
- Produces: URL dlaždic `/textures/relief-shade-1024.webp`, `/textures/relief-light-1024.webp`, `/textures/formation-1024.webp` (Task 3 je zapíše do tokenů).

- [ ] **Step 1: Stáhnout zdroj**

```bash
cd frontend && mkdir -p /tmp/paper001 && curl -L -o /tmp/paper001/p.zip 'https://ambientcg.com/get?file=Paper001_1K-JPG.zip' && unzip -o /tmp/paper001/p.zip -d /tmp/paper001
```

Z rozbalených map vzít `*_Color.jpg` a `*_Displacement.jpg`, převést na šedou 1024² JPEG q85 (`npx sharp-cli` není v repu: použít jednorázový `node -e` se sharp) do `tools/sources/paper001-ambientcg-1k.jpg` a `…-displacement.jpg`. Prohlédnout dlaždicový náhled (2 × 2 opakování přes sharp `extend`/`tile`): bez viditelného švu a bez potisku. Pokud sedí špatně, stejný postup s `Paper006_1K-JPG.zip` a názvy `paper006-…`.

- [ ] **Step 2: Failing test — generátor reliéfu**

`tools/generate-relief.test.ts`:

```ts
describe("generateRelief (height map → two pre-tinted alpha tiles)", () => {
  const height = readFileSync(new URL(`./${RELIEF.height}`, import.meta.url));
  it("writes two 1024² RGBA tiles with constant RGB and alpha carrying the relief", async () => {
    const { shade, light } = await generateRelief(height, RELIEF);
    for (const [buf, rgb] of [
      [shade, RELIEF.shadeRgb],
      [light, RELIEF.lightRgb],
    ] as const) {
      const { data, info } = await sharp(buf)
        .raw()
        .toBuffer({ resolveWithObject: true });
      expect([info.width, info.height, info.channels]).toEqual([1024, 1024, 4]);
      expect([data[0], data[1], data[2]]).toEqual(rgb);
    }
  });
  it("shade and light never overlap: a pixel is lit or shaded, not both", async () => {
    /* alpha(shade)·alpha(light) == 0 for ≥ 99.9 % of pixels */
  });
  it("is seamless: edge columns differ no more than interior neighbours", async () => {
    /* as import-texture.test.ts */
  });
  it("on the table colour it reads as paper: luminance SD 2–3 levels, peaks within ±6", async () => {
    const { shade, light } = await generateRelief(height, RELIEF);
    const s = await compositeStats(shade, light, [0xf8, 0xee, 0xd6]);
    expect(s.sd).toBeGreaterThanOrEqual(2);
    expect(s.sd).toBeLessThanOrEqual(3);
    expect(s.max).toBeLessThanOrEqual(6);
    expect(s.min).toBeGreaterThanOrEqual(-6);
  });
  it("the lit flank faces the light: shade alpha is heavier on down-right slopes", async () => {
    /* correlate shade alpha with (∂h/∂x·dx + ∂h/∂y·dy) > 0 → mean shade alpha on those pixels ≥ 2× the mean elsewhere */
  });
  it("is deterministic and the webp stays under 40 kB each", async () => {
    /* encodeTexture-like webp q60 with alpha, byteLength < 40_000 */
  });
});
```

- [ ] **Step 3: Run** `npx vitest run tools/generate-relief.test.ts` — Expected: FAIL (module not found).

- [ ] **Step 4: Implement `tools/generate-relief.ts`**

Výška: šedá → `Float32Array` → normály konečnými diferencemi s wrapem (`wrap` jako v `generate-textures.ts`), měřítko výšky `heightScale` 24 (konstanta ve spec objektu `RELIEF`, výchozí 24; ladí se tak, aby prošel test SD) → `shade = N · L` → odečíst `boxBlurWrap(shade, size, highPass)` → normalizace na `sd` → rozdělení znaménka do dvou alfa kanálů s gainy → RGBA přes `sharp(raw, { channels: 4 })`. WebP: `sharp(png).webp({ quality: 60, alphaQuality: 90, effort: 6 })`. `writeAll(outDir)` + `isMain` blok jako v ostatních generátorech. Kalibrace `shadeGain`/`lightGain`: začít 0.09 a 0.55 a dotáhnout, až projde test SD 2–3 / ±6.

- [ ] **Step 5: Formace z albeda**

Do `TEXTURE_SOURCES` v `import-texture.ts` přidat `formation: { file: 'sources/paper001-ambientcg-1k.jpg', sd: 6, highPass: 48, size: 1024, output: { format: 'webp', quality: 50 }, license: 'CC0 1.0', url: 'https://ambientcg.com/view?id=Paper001' }` (typ `Record<'cardboard' | 'formation', TextureSource>`). Do `import-texture.test.ts` přidat stejný trojtest (centrování, blokový SD < 1.2, bezešvost) pro `formation` přes `describe.each`.

- [ ] **Step 6: Run** `npx vitest run tools/generate-relief.test.ts tools/import-texture.test.ts` — Expected: PASS.

- [ ] **Step 7: Skript a výstupy**

`package.json`: `"textures": "tsx tools/generate-textures.ts public/textures && tsx tools/import-texture.ts public/textures && tsx tools/generate-relief.ts public/textures"`. Spustit `npm run textures`; ověřit, že vznikly `relief-shade-1024.{png,webp}`, `relief-light-1024.{png,webp}`, `formation-1024.{png,webp}` a stávající dlaždice jsou bajtově beze změny (`git status` ukáže jen nové soubory). Do `SOURCES.md` přidat řádky pro `formation-1024` (Paper001, Color) a `relief-*-1024` (Paper001, Displacement; **výjimka**: RGBA předbarvené v `--shadow-rgb`/`--light-rgb`, zapečené pro denní světlo, viz spec § 4.1) a postup pro budoucí vlastní sken (300 dpi, lampa skeneru zleva shora, uložit jako `sources/<name>-scan-1k.jpg` + `-displacement` z druhého skenu s bočním světlem, nebo jen výška z jednoho skenu převedená na šedou).

- [ ] **Step 8: Commit** `feat(textures): relief tiles from a CC0 displacement map and a photographic formation tile`.

---

### Task 3: Stůl a list s reliéfem

**Files:**

- Modify: `../DESIGN.md` (YAML `paper-table: "#F8EED6"`; próza § Paper & Texture, § Colors)
- Modify: `src/styles/tokens.generated.css` (jen přes `npm run tokens`)
- Modify: `src/styles/tokens.css` (`--tex-formation`, `--tex-formation-size: 701px`, `--tex-relief-shade`, `--tex-relief-light`, `--tex-strength-table`)
- Modify: `src/styles/base.css` (body), `src/components/materials/materials.css` (`.m-paper--relief`), `src/components/materials/Paper.astro` + `types.ts` (prop `relief`)
- Modify: `src/lab/paper.astro` (sekce Písmo: `relief`), `tests/shots/lab.spec.ts`, `src/components/materials/materials.test.ts`, `tools/tokens-from-design.test.ts` (pokud testuje počet barev)

**Interfaces:**

- Produces: token `--paper-table` (z YAML); `MaterialProps.relief?: boolean` (jen sheet; třída `m-paper--relief`); CSS vrstvy `body::before` (shade) / `body::after` (light).

- [ ] **Step 1: Failing test — Paper s reliéfem**

Do `materials.test.ts`:

```ts
it("a relief sheet gets the relief modifier and keeps text-safe grain", async () => {
  const html = await render(Paper, { color: "cream", lift: 1, relief: true });
  expect(html).toContain("m-paper--relief");
});
it("relief is refused on shapes and cutouts (spec § 4.1: only the table and the sheet)", async () => {
  await expect(render(Paper, { shape: "cloud", relief: true })).rejects.toThrow(
    /relief/,
  );
});
```

- [ ] **Step 2: Run** `npx vitest run src/components/materials/materials.test.ts -t relief` — Expected: FAIL.

- [ ] **Step 3: Implement prop** v `types.ts` (`relief?: boolean` v `MaterialProps` s komentářem) a `Paper.astro` (třída, `throw new Error('Paper: relief is for rectangular sheets only')` při shape/cutout).

- [ ] **Step 4: Run** — Expected: PASS.

- [ ] **Step 5: Token a próza**

Do YAML `DESIGN.md` za `paper-kraft` přidat `paper-table: "#F8EED6"` s komentářem `# stůl: 85 % cream + 15 % sand, o 3 % tmavší než list`; `npm run tokens`; ověřit `--paper-table: #F8EED6` v `tokens.generated.css`. Do § Colors odstavec o stolu (stůl je `paper-table`, list `paper-cream`; dva krémové se oddělují tónem a hrubostí). `npx @google/design.md lint ../DESIGN.md` → 0 chyb.

- [ ] **Step 6: Failing Playwright test — stůl**

```ts
test("the table is relief, not grain: paper-table colour, ≈2.5 levels of modulation, no speckle", async ({
  page,
}) => {
  await page.goto("/lab/paper", { waitUntil: "networkidle" });
  const bg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(bg).toBe("rgb(248, 238, 214)");
  const layers = await page.evaluate(() => ({
    before: getComputedStyle(document.body, "::before").backgroundImage,
    after: getComputedStyle(document.body, "::after").backgroundImage,
    body: getComputedStyle(document.body).backgroundImage,
  }));
  expect(layers.before).toContain("relief-shade-1024.webp");
  expect(layers.after).toContain("relief-light-1024.webp");
  expect(layers.body).toContain("formation-1024.webp");
  expect(layers.body).not.toContain("grain-1024");
  // a bare 64×64 patch of table in the top-right corner (the header is left-aligned; no sheet, no label)
  const vw = page.viewportSize()!.width;
  const shot = await page.screenshot({
    clip: { x: vw - 72, y: 8, width: 64, height: 64 },
  });
  const { data } = await sharp(shot)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const L: number[] = [];
  for (let i = 0; i < data.length; i += 3)
    L.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
  const mean = L.reduce((a, b) => a + b) / L.length;
  const sd = Math.sqrt(L.reduce((a, v) => a + (v - mean) ** 2, 0) / L.length);
  expect(sd).toBeGreaterThanOrEqual(1.5);
  expect(sd).toBeLessThanOrEqual(3.5);
  // speckle test: neighbour differences are small relative to the patch SD (relief is smooth)
  let nd = 0;
  for (let i = 1; i < L.length; i++) nd += Math.abs(L[i] - L[i - 1]);
  expect(nd / (L.length - 1)).toBeLessThan(sd);
});
```

Upravit test „the table has a light falloff…“: `s.table` dál obsahuje `radial-gradient`.

- [ ] **Step 7: Run** `npx playwright test tests/shots -g "the table is relief"` — Expected: FAIL (barva stolu cream, žádné relief vrstvy).

- [ ] **Step 8: Implement body a list**

`tokens.css`: `--tex-formation: url('/textures/formation-1024.webp'); --tex-formation-size: 701px; --tex-relief-shade: url('/textures/relief-shade-1024.webp'); --tex-relief-light: url('/textures/relief-light-1024.webp');` a `--tex-strength-table: 0.35` (síla formace). `base.css` body: `background-color: var(--paper-table)`; obrázky: radiální spád (beze změny), závoj `color-mix(in srgb, var(--paper-table) calc(100% - var(--tex-strength-table) * 100%), transparent)`, `var(--tex-formation)`; `background-size: auto, auto, var(--tex-formation-size)`; `position: relative; isolation: isolate;` plus

```css
body::before,
body::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-size: var(--tex-size);
  background-repeat: repeat;
}
body::before {
  background-image: var(--tex-relief-shade);
}
body::after {
  background-image: var(--tex-relief-light);
}
```

`materials.css`: `.m-paper--relief { --tex-strength: 0.2; }` a `.m-paper--relief > .m__lift > .m__paper::after { content: ''; position: absolute; inset: 0; background-image: var(--tex-relief-light), var(--tex-relief-shade); background-size: var(--tex-size); background-position: var(--tex-offset, 0 0); opacity: 0.5; pointer-events: none; }` (obsah `.m__paper > *` je `position: relative`, pseudo zůstává pod ním). V labu dát `relief` na `Paper` v sekci Písmo a na `.lab__dark`? ne — jen Písmo (cream). Popisek sekce: „list s reliéfem na poloviční síle“.

- [ ] **Step 9: Run** `npx playwright test tests/shots` — Expected: PASS včetně 404 hlídače; `npm test`; `npm run lint`.

- [ ] **Step 10: Prohlédnout** `lab-shots/paper-desktop-1440.png` při 100 %: stůl má vidět hrbolky se světlou a stinnou stranou, žádné zrno; list v sekci Písmo je hladší než stůl; text čitelný.

- [ ] **Step 11: Commit** `feat(table): relief and formation on a paper-table token, relief sheet modifier`.

---

### Task 4: Relativní lift (`onLift` → `cast-N`)

**Files:**

- Modify: `src/components/materials/types.ts` (`onLift`, `castLift()`), `Paper.astro`, `Cardboard.astro`, `Instax.astro`, `DroneShot.astro`, `GoProShot.astro`, `materials.css` (selektory stínů), `src/lab/paper.astro` (koláž: fotka `onLift={2}`), `../DESIGN.md` § Elevation
- Test: `materials.test.ts`, `tests/shots/lab.spec.ts`

**Interfaces:**

- Produces: `MaterialProps.onLift?: Lift`, `PhotoProps.onLift?: Lift`; `export const castLift = (lift: Lift, onLift: Lift = 0): Lift => Math.max(0, lift - onLift) as Lift`; třída `cast-${castLift(lift, onLift)}` na každém `.m`; CSS stíny volí `.cast-N` místo `.lift-N` (`.lift-N` zůstává pro z-order/depth).

- [ ] **Step 1: Failing tests**

```ts
describe("relative lift (spec § 4.3)", () => {
  it("casts by the difference to the piece it lies on", async () => {
    expect(
      await render(Instax, { src: "/x.jpg", alt: "a", lift: 3, onLift: 2 }),
    ).toMatch(/\bcast-1\b/);
    expect(await render(Paper, { lift: 2 })).toMatch(/\bcast-2\b/);
    expect(
      await render(Cardboard, { lift: 4, static: true, onLift: 4 }),
    ).toMatch(/\bcast-0\b/);
  });
  it("castLift never goes below the table", () => {
    expect(castLift(1, 3)).toBe(0);
  });
});
```

- [ ] **Step 2: Run** `npx vitest run src/components/materials -t "relative lift"` — Expected: FAIL.

- [ ] **Step 3: Implement** typy + všech pět komponent (`class:list` dostává `` `cast-${castLift(lift, onLift)}` ``), v `materials.css` přepsat 12 selektorů `.lift-N > .m__lift` / `.lift-N > .m__lift > .m__frame` na `.cast-N`; `PaperButton` beze změny (má vlastní lift).

- [ ] **Step 4: Run** vitest — PASS. Playwright: přidat

```ts
test("a photo on a card casts a one-step shadow, a piece on the table casts its full lift", async ({
  page,
}) => {
  await page.goto("/lab/paper", { waitUntil: "networkidle" });
  const f = await page.evaluate(() => ({
    photo: getComputedStyle(
      document.querySelector(".lab-collage__photo > .m__lift > .m__frame")!,
    ).boxShadow,
    card: getComputedStyle(
      document.querySelector(".lab-collage__card > .m__lift")!,
    ).filter,
  }));
  expect(f.photo, "Δ1 over the card: 1.5 px throw").toMatch(
    /0\.825px 1\.275px/,
  ); // 1.5 × (.55, .85)
  expect(f.card).toMatch(/drop-shadow/);
});
```

Existující testy, které čtou filter přes `.lift-N` selektory, přepnout na `.cast-N`. Spustit `npx playwright test tests/shots` — PASS.

- [ ] **Step 5: DESIGN.md** § Elevation: odstavec „Stín je relativní: `onLift` …“ + řádek do pravidel Materials. `design.md lint` 0.

- [ ] **Step 6: Commit** `feat(materials): relative lift — shadows cast by the difference to the piece beneath`.

---

### Task 5: Průtrh (`Rip`) s vnitřním stínem a lemem

**Files:**

- Modify: `tools/generate-edges.ts` (`generateRipBand`, `writeAll`, `edgeTokensCss`), `tools/generate-edges.test.ts`, `tools/edges-css.test.ts`
- Generated: `public/edges/rip-shade-near-top-{1,2,3}.svg`, `rip-shade-far-top-{1,2,3}.svg`, `rip-rim-bottom-{1,2,3}.svg`, `src/styles/edges.generated.css`
- Create: `src/components/materials/Rip.astro`
- Modify: `materials.css`, `types.ts` (`ripStyle`), `src/lab/paper.astro` + `lab.css` (koláž → průtrh), `tests/shots/lab.spec.ts`, `materials.test.ts`, `../DESIGN.md` (Materials pravidla, Components „Průtrh“)

**Interfaces:**

- Consumes: `stripProfile('torn', seed, width)`, `stripPath`, `svgWrap`, `STRIP_WIDTH`, `STRIP_DEPTH.torn`, `stripPhase(seed)`, varianta `1 + (|seed| % 3)` (shodně s `materialStyle`), `LIGHT_DAY` není třeba: posun je `(0.55·D, 0.85·D)` zapsaný jako konstanta `LIGHT_THROW = { dx: 0.55, dy: 0.85 }` v `generate-edges.ts`.
- Produces: `export function generateRipBand(kind: 'shade-near' | 'shade-far' | 'rim', seed: number, width = STRIP_WIDTH): string` — SVG maska `width × STRIP_DEPTH.torn + 8` px: pro `shade-near` vyplněná oblast mezi profilem horní trhliny `p(x)` a `p(x − 0.55·D) + 0.85·D` s D = 3,5 (ořez na `≥ p(x)`), `shade-far` D = 8, `rim` u spodní hrany: mezi `q(x)` (spodní profil) a `q(x + 0.55·D) − 0.85·D`, D = 2,5. Tokeny v `edges.generated.css`: `--edge-rip-shade-near-top-N`, `--edge-rip-shade-far-top-N`, `--edge-rip-rim-bottom-N`, `--edge-rip-depth: 24px`.
- Produces: `Rip.astro` props `{ color?: PaperColor = 'deep'; seed?: number; class?: string; as?: MaterialProps['as'] }`, sloty `default` (pod okrajem, ořezaný dírou) a `over` (nad okrajem, lift ≥ 3). DOM: `<Tag class="rip on-dark" style={ripStyle(seed)}> <Paper color edge="torn" lift={0} seed={seed} class="rip__under"><slot/></Paper> <span class="rip__shade rip__shade--near"/> <span class="rip__shade rip__shade--far"/> <span class="rip__rim"/> <slot name="over"/> </Tag>`; `export function ripStyle(seed: number): string` → `--strip-x: <stripPhase(seed)>px; --rip-shade-near: var(--edge-rip-shade-near-top-V); --rip-shade-far: var(--edge-rip-shade-far-top-V); --rip-rim: var(--edge-rip-rim-bottom-V); --paper-color: var(--paper-<color>)`.

- [ ] **Step 1: Failing generator test** (`generate-edges.test.ts`):

```ts
describe("generateRipBand (spec § 4.3: inner shadow and far rim of a rip)", () => {
  it("near shade is a band 2–4 px thick right under the top tear, following its profile", () => {
    const svg = generateRipBand("shade-near", 7);
    const ys = bandThickness(svg, 1920); // helper: rasterise-free: parse path, sample filled height per x
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...ys)).toBeLessThanOrEqual(4.5);
  });
  it("far shade is thicker (≈ 6–8 px) and the rim hugs the bottom tear at ≈ 2 px", () => {
    /* analogous */
  });
  it("bands are seamless across the strip ends and deterministic per seed", () => {
    /* first/last sample equal within 0.1; same seed → same string */
  });
});
```

(`bandThickness` sampluje path jako `stripProfile`: generátor exportuje i `ripBandProfile(kind, seed, width): { top: number[]; bottom: number[] }`, test používá tu.)

- [ ] **Step 2: Run** `npx vitest run tools/generate-edges.test.ts -t ripBand` — FAIL.

- [ ] **Step 3: Implement** `ripBandProfile`, `generateRipBand`, zápis 9 SVG ve `writeAll`, tokeny v `edgeTokensCss`; do `edges-css.test.ts` ověřit přítomnost `--edge-rip-shade-near-top-1` a `--edge-rip-depth: 24px`. `npm run edges`.

- [ ] **Step 4: Run** vitest edges — PASS.

- [ ] **Step 5: Failing component test** (`materials.test.ts`):

```ts
describe("Rip", () => {
  it("renders the under-paper without lift, three band layers and both slots", async () => {
    const html = await container.renderToString(Rip, {
      props: { seed: 3 },
      slots: { default: "pod", over: "nad" },
    });
    expect(html).toMatch(/class="[^"]*\brip\b[^"]*\bon-dark\b/);
    expect(html).toMatch(/rip__under[^>]*\bcast-0\b/);
    expect(html).toContain("rip__shade--near");
    expect(html).toContain("rip__shade--far");
    expect(html).toContain("rip__rim");
    expect(html).toContain(
      "--rip-shade-near: var(--edge-rip-shade-near-top-1)",
    ); // seed 3 → variant 1
    expect(html.indexOf("pod")).toBeLessThan(html.indexOf("rip__shade"));
    expect(html.indexOf("nad")).toBeGreaterThan(html.indexOf("rip__rim"));
  });
});
```

- [ ] **Step 6: Run** — FAIL (no Rip).

- [ ] **Step 7: Implement `Rip.astro`, `ripStyle`, CSS**

```css
.rip {
  position: relative;
  display: block;
}
.rip > .rip__under > .m__lift {
  filter: none;
} /* the hole casts nothing outward */
.rip > .rip__under > .m__lift > .m__paper {
  box-shadow: inset 0 0 28px rgb(var(--shadow-rgb) / 0.2);
}
.rip__shade,
.rip__rim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  mask-size: var(--edge-strip-width) var(--edge-rip-depth);
  mask-repeat: repeat-x;
}
.rip__shade--near {
  background: rgb(var(--shadow-rgb) / 0.4);
  mask-image: var(--rip-shade-near);
  mask-position: var(--strip-x, 0) 0;
}
.rip__shade--far {
  background: rgb(var(--shadow-rgb) / 0.14);
  mask-image: var(--rip-shade-far);
  mask-position: var(--strip-x, 0) 0;
}
.rip__rim {
  background-color: var(--edge-rim-color);
  background-image: var(--tex-fibre);
  background-size: var(--tex-size);
  background-blend-mode: var(--tex-blend);
  mask-image: var(--rip-rim);
  mask-position: var(--strip-x, 0) 100%;
}
/* the torn edge is the TABLE's edge: its fibre core is tinted toward paper-table, not toward the paper in the hole.
   .m declares its own --edge-rim-color, so the under-paper needs the override too */
.rip,
.rip > .rip__under {
  --edge-rim-color: color-mix(
    in oklab,
    var(--paper-table) 30%,
    var(--paper-rim)
  );
}
```

Obsah slotu `over` dostane `position: relative` (sourozenec za pásy = nad nimi). Třída `on-dark` se na `.rip` přidá jen pro `color` ∈ {deep, wine, wood, palm-dark, coral} (`const DARK: PaperColor[]` v `Rip.astro`).

- [ ] **Step 8: Lab koláž → průtrh**

V `paper.astro` nahradit vnější `<Paper color="deep" lift={1} edge="torn" class="lab-collage on-dark">` za `<Rip color="deep" class="lab-collage">`; karta zůstává v default slotu s třídou `lab-collage__card` a `margin-top: calc(-1 * var(--space-s))` v `lab.css` (horní okraj karty mizí pod trhlinou = zastrčená), Instax do `slot="over"` s `onLift={0}` (leží přes okraj, stín ke stolu). Grid stylů `.lab-collage > .m__lift > .m__paper` přepsat na `.lab-collage > .rip__under > .m__lift > .m__paper`. Nadpis karty: „Průtrh: karta zastrčená pod stůl“, text aktualizovat.

- [ ] **Step 9: Playwright**

Upravit test „the table has a light falloff…“: `inner = '.lab-collage__card > .m__lift'` (gain 1.6 dál platí, Review Focus 2), `outer = '.lab-collage .rip__under > .m__lift'` → `expect(outerFilter).toBe('none')`. Upravit selektory kolážových testů (`.lab-collage__photo`, CTA) — struktura karty se nemění. Nový test:

```ts
test("the rip shades its lit edge inward and shows a pale rim on the far edge", async ({
  page,
}) => {
  await page.goto("/lab/paper", { waitUntil: "networkidle" });
  const rip = page.locator(".lab-collage");
  await rip.scrollIntoViewIfNeeded();
  const box = (await rip.boundingBox())!;
  const L = async (x: number, y: number, w = 24, h = 2) => {
    /* mean luminance of a clip, as in the tape test */
  };
  const x = box.x + box.width * 0.5; // between card and photo
  const top = box.y + 16; // just under the top tear (depth 16)
  expect(await L(x, top + 2)).toBeLessThan((await L(x, top + 14)) - 3); // near crescent darker than deeper paper
  const bottom = box.y + box.height - 16;
  expect(await L(x, bottom - 2)).toBeGreaterThan((await L(x, bottom - 14)) + 3); // rim lighter than the paper above it
});
```

`npx playwright test tests/shots` — PASS ve 3 projektech (Review Focus 3).

- [ ] **Step 10: DESIGN.md**: Materials pravidlo (průtrh: jeden na stránku, srpek ≤ 4 px, α ≤ 0,40 na deep / 0,25 na světlém, obsah přes okraj lift ≥ 3), Components „Průtrh“ (sekce Příběh), Paper & Texture poznámka k maskám `rip-*`. `design.md lint` 0. `npm run lint && npm test && npm run shots`; prohlédnout `paper-materials-*.png`.

- [ ] **Step 11: Commit** `feat(materials): Rip — a tear in the table with inner shadow, far rim and a tucked card`.

---

### Task 6: Ohnutý roh a páska přes hranu

**Files:**

- Modify: `tools/lib/cut.ts` (`cutOutline(seed, opts?)`), `tools/generate-edges.test.ts` nebo nový `tools/lib/cut.test.ts`
- Modify: `types.ts` (`dogEar`), `Paper.astro`, `materials.css`, `src/lab/paper.astro` (jeden kus s `dogEar` v sekci Okraje), `tests/shots/lab.spec.ts`, `materials.test.ts`, `../DESIGN.md`

**Interfaces:**

- Produces: `cutOutline(seed: number, opts: { dogEar?: boolean } = {}): CutOutline & { flap?: string }` — s `dogEar` polygon vynechá pravý dolní roh po tětivě `calc(100% - 18px) calc(100% - br.y px)` → `calc(100% - br.x px) calc(100% - 18px)`; `flap` je polygon trojúhelníku rubu: tytéž dva body + třetí `calc(100% - 18px) calc(100% - 18px)` (ohyb po diagonále; špička směřuje dovnitř listu). `cutPolygon(seed, opts?)` propaguje. `MaterialProps.dogEar?: boolean` (jen sheet, edge `cut`), třída `m-paper--dog-ear`, inline `--flap: <polygon>`.
- Produces (CSS): `.m__fastener--tape > .m__tape` pás přes hranu.

- [ ] **Step 1: Failing tests**

```ts
it("a dog-eared outline drops the bottom-right corner and returns the flap", () => {
  const o = cutOutline(5, { dogEar: true });
  expect(o.polygon).toContain("calc(100% - 18px) calc(100% -");
  expect(o.polygon).not.toMatch(
    /calc\(100% - [\d.]+px\) calc\(100% - [\d.]+px\)(,|\))/,
  ); // the plain br corner is gone
  expect(o.flap).toMatch(
    /^polygon\(.*calc\(100% - 18px\) calc\(100% - 18px\).*\)$/,
  );
  expect(cutOutline(5).flap).toBeUndefined();
});
```

a v `materials.test.ts`: `render(Paper, { dogEar: true })` → obsahuje `m-paper--dog-ear` a `--flap: polygon(`; `render(Paper, { dogEar: true, edge: 'torn' })` → rejects `/dogEar/`.

- [ ] **Step 2: Run** — FAIL.

- [ ] **Step 3: Implement** `cut.ts`, prop, třída, CSS:

```css
.m-paper--dog-ear > .m__lift::after {
  content: "";
  position: absolute;
  inset: 0;
  clip-path: var(--flap);
  pointer-events: none;
  background:
    linear-gradient(
      var(--light-angle-local),
      rgb(var(--shadow-rgb) / 0.12),
      rgb(var(--light-rgb) / 0.25)
    ),
    color-mix(in oklab, var(--paper-color) 70%, var(--paper-rim));
}
.m-paper--dog-ear > .m__lift::before {
  content: "";
  position: absolute;
  inset: 0;
  clip-path: var(--flap);
  pointer-events: none;
  translate: calc(var(--light-dx) * 2px) calc(var(--light-dy) * 2px);
  background: rgb(var(--shadow-rgb) / 0.22);
}
```

(`::before` leží pod `.m__paper`? Ne: pseudo `::before` wrapperu je před `.m__paper` v pořadí, ale `.m__paper` je `position: relative` bez z-indexu → maluje nad `::before` ve stejném kontextu, takže stín je vidět jen tam, kde `.m__paper` je ořezaný = u rohu. Přesně to chceme.) Páska: do `.m__fastener--tape > .m__tape` přidat `background-image: linear-gradient(to bottom, transparent 46%, rgb(var(--light-rgb) / 0.25) 50%, rgb(var(--shadow-rgb) / 0.12) 54%, transparent 58%)` nad `background-color`.

- [ ] **Step 4: Run** vitest — PASS. Lab: v sekci Okraje přidat buňku `<Paper color="cream" lift={2} edge="cut" dogEar>` s popiskem „ohnutý roh (vpravo dole, odvrácený od světla)“. Playwright:

```ts
test("the dog-ear shows the back of the paper and the tape bridges the photo edge", async ({
  page,
}) => {
  // flap region (bottom-right 12×12 px inside the sheet box) is lighter than the paper 30 px left of it (rim mix),
  // and the tape has the 46–58 % band in its background-image
});
```

`npx playwright test tests/shots` — PASS.

- [ ] **Step 5: DESIGN.md** § Materials pravidla: ohnutý roh jen na rohu odvráceném od světla, jeden na obrazovku, nikdy na kartě turnusu a formuláři; páska: pás přes hranu. Lint 0.

- [ ] **Step 6: Commit** `feat(materials): dog-eared corner and a tape that bridges the photo edge`.

---

### Task 7: Dokumentace, CHANGELOG a závěrečné ověření

**Files:**

- Modify: `../CHANGELOG.md` (Unreleased/Added: fáze A položky), `../CLAUDE.md` (pravidlo: nic nečte světlo napevno — úhly přes `--light-angle*`, odlesky přes `--spec-*`; `cast-N` vs `lift-N`), `../DESIGN.md` § Elevation & Depth (odstavec „Osvětlení jako vrstva“ doplnit nové tokeny a `.lit-by` kontrakt), `src/styles/README.md` (nové vrstvy body)

- [ ] **Step 1:** Zapsat změny; `npx @google/design.md lint ../DESIGN.md` → 0/0.
- [ ] **Step 2:** `npm run lint && npm test && npm run shots` — vše zelené; projít všechny `lab-shots/sections/paper-*-desktop-1440.png` a `-mobile-390.png` očima (stůl, průtrh, fixture, dog-ear).
- [ ] **Step 3: Commit** `docs: phase A — light contract, relief table, relative lift, rip, dog-ear in DESIGN.md and CHANGELOG`.
