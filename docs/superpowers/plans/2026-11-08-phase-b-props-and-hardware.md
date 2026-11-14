# Fáze B — Rekvizity a hardware Implementation Plan

**Stav:** hotovo (main 9e9df89)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ovladač dronu a GoPro zezadu čtou jako skutečné předměty bez značek a textu; na stole přibývá špendlík, sponka a výraznější washi se stropem 2 druhy / 6 kusů na obrazovku, vynuceným testem labu.

**Architecture:** Přístroje jsou čisté CSS v `cqi` (kontejner = figura, jako instax), plast a sklo mají jeden recept nad tokeny světla. Hardware je třída netečných doplňků v `src/components/hardware/` (ne materiál): `Pin.astro`, `Clip.astro`, `hardware.css`, seedované hodnoty v `hardware.ts`. Instax je dostává přes `fastener`, samostatně se dají položit na `Paper`. Nová stránka `lab/hardware` je katalog i místo, kde test počítá strop.

**Tech Stack:** Astro 7 (Container API testy), vanilla CSS (`cqi`, `color-mix`, `atan2`), inline SVG, Vitest, Playwright, Stylelint/ESLint/Prettier, `@google/design.md`.

**Spec:** `docs/superpowers/specs/2026-11-08-collage-depth-design.md` § 4.4, § 4.6, § 6 řádek B, § 8 odpovědi 5 a 6. Referenční fotky: `research/refs/` (mimo git).

## Global Constraints

- Próza `.md` česky; identifikátory, komentáře, commit messages anglicky; commity konvenční s `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>` (CLAUDE.md).
- Barvy jen přes `var(--…)`, radius jen přes `var(--rounded-*)`; nové barvy nejdřív do YAML `DESIGN.md`; `tokens.generated.css` nikdy ručně (`npm run tokens`).
- Nic nečte světlo napevno: úhly `--light-angle(-local)`, odlesky `--spec-x/y`, zkosení `--light-dx/dy`, barva `--light-rgb`, jas fazet `--face-*-light`. Stín `rgb(var(--shadow-rgb) / α)`, nikdy černý.
- Žádná animace `filter`/`mask*`/`clip-path`/`box-shadow`, žádný runtime SVG filtr, žádný WebGL/Lottie. Klientský JS žádný.
- Hardware: **≤ 2 druhy a ≤ 6 kusů na obrazovku**; `tape` a `washi` jsou jeden druh, kolíček se počítá; špendlík ≤ 4, sponka ≤ 3; každý kus ≥ 12 px od ovládacích prvků; netečné na hover. Barvy `coral, sea, palm, deep, wine`, u sponky i ocel. **Nikdy sun.**
- Čistá `tape` se nemění (šířka 28–40 %, α 0,55, `--tape-color`); nová šířka 40–50 %, α 0,7, tóny a potisk jen pro `washi`.
- Rámečky přístrojů: **bez slov a značek**, číslice jako piktogram (SVG cesty, `aria-hidden`), nic nebliká. Referenční fotky ani jejich loga se nekopírují a necommitují.
- Dev server běží na 4321 (nespouštět znovu); Playwright staví dist na 4399; `prettier` z `frontend/`, nikdy `--write` na kořenová `.md`.
- Po ověření (`npm run lint && npm test && npm run shots`, prohlédnuté snímky): `git checkout main && git merge --ff-only feat/foundation && git checkout feat/foundation`, nikdy push.

## Review Focus

1. **Fotka na výšku v obrazovce 2 : 1**: fotka nesmí roztáhnout rám ani se deformovat. Očekávání: rám drží 2 : 1, `object-fit: cover`. Test v Tasku 1.
2. **Jasná obloha pod HUD dronu**: světlé značky na světlé fotce zmizí. Očekávání: inkoustový podtah je čitelný i na bílé. Test v Tasku 1.
3. **Rozbitý nebo pomalý obrázek v přístroji**: alt text na tmavé obrazovce musí jít přečíst a rám se nesmí zhroutit. Očekávání: barva ≥ 4,5 : 1 vůči inkoustu, rozměry beze změny. Test v Tasku 2.
4. **Špendlík na malém tisku**: hlavička má pevných 12 px, rámeček se škáluje. Očekávání: ani na tisku 140 px hlavička nepřekryje fotku o víc než 2 px. Test v Tasku 4.
5. **Seedovaný špendlík na tmavém papíru**: `deep` na `paper-deep` zmizí. Očekávání: výchozí barva ze seedu nikdy není `deep`, jen na výslovné přání. Test v Tasku 4.

---

### Task 1: DroneShot jako telefon ve svorce na ovladači

**Files:**

- Modify: `frontend/src/components/materials/DroneShot.astro`, `frontend/src/components/materials/materials.css`, `frontend/src/components/materials/materials.test.ts`, `frontend/src/components/materials/types.ts`, `frontend/src/styles/tokens.css`, `frontend/tests/shots/lab.spec.ts`, `DESIGN.md`
- Create: `frontend/src/lab/hardware.astro` (zatím jen sekce `#devices`), `frontend/tests/shots/devices.spec.ts`
- Modify: `frontend/src/lab/index.ts`, `frontend/src/lab/lab.test.ts`

**Interfaces:**

- Produces: tokeny `--rounded-device: 7cqi`, `--rounded-device-screen: 5.4cqi`; třída `.m__plastic` (spád v `--light-angle-local`, `::before` skvrny `--tex-plastic` hard-light 25 %, `::after` zkosení `inset calc(dx*1.2px) calc(dy*1.2px)`); třída `.m__glass` (jeden hotspot z `--light-x/y`, stín lemu na osvětlené straně, bez lakového pruhu); prop `objectPosition?: string` přes `--object-position`; stránka `/lab/hardware`.

Geometrie v `cqi` (figura = 100):

| Díl | Rozměr | Poloha, poznámka |
|---|---|---|
| svorka `.m-drone__clamp` | 30 × 2,6, čelisti 7 × 2,6 | nahoře na středu, `plastic-graphite-dark`, `rounded.soft`, čelisti přes horní hranu telefonu |
| telefon `.m-drone__phone` | 84 × 43,6, bezel 1,6 | pod svorkou, `plastic-graphite-dark`, `--rounded-device`, `.m__glass` přes celou přední plochu |
| obrazovka `.m__photo` | 80,8 × 40,4 (2 : 1) | `--rounded-device-screen` |
| tělo `.m-drone__body` | 100 × 25 | `plastic-graphite`, horní rohy `rounded.soft`, spodní `--rounded-device`, jeden `inset` kontaktu na horním lemu |
| jamka `.m-drone__well` × 2 | Ø 15 | středy (13, 11,5) a (87, 11,5) od rohu těla; vnitřní stín na osvětlené straně |
| čepička `.m-drone__cap` | Ø 9 | střed jamky; konkávní: `--light-angle-local` tmavá → světlá na odvrácené straně, odlesk lemu |
| knoflík `.m-drone__button` × 2 | Ø 3,5 | (43, 8) a (57, 8) |
| LED `.m-drone__led` × 4 | Ø 1,1 | řada y 17, x 44,6 / 48,2 / 51,8 / 55,4; `paper-palm` α 0,8, bez `box-shadow` a animace |

Výška figury 71,2, obrazovka je 46 % plochy (spec). Stín: `filter: var(--lift-N)` na `.m__lift` (silueta tří boxů), `box-shadow` rámu vypnutý: `:is(.m-paper, .m-cardboard, .m-drone).cast-N > .m__lift` a `:not(.m-drone).cast-N > .m__lift > .m__frame`. HUD: `viewBox 0 0 100 50`, rohy, křížek, `m__hud-ticks`; každá cesta dvakrát, spodní `.m__hud-under` inkoust 2 px α 0,35, horní `paper-gloss` 1 px α 0,6 (`opacity` jde na cestu, ne na celé SVG, jinak by zeslabila i podtah).

- [ ] **Step 1: Write the failing tests**

`materials.test.ts`:

```ts
it('DroneShot is a phone in a clamp on a controller: no text, no brand', async () => {
  const html = await render(DroneShot, { src: '/m.jpg', alt: 'x' });
  for (const part of ['m-drone__clamp', 'm-drone__phone', 'm-drone__body'])
    expect(html).toContain(part);
  expect(html.match(/m-drone__well/g)).toHaveLength(2);
  expect(html.match(/m-drone__button/g)).toHaveLength(2);
  expect(html.match(/m-drone__led/g)).toHaveLength(4);
  expect(html).not.toMatch(/<text/);
  expect(html.replace(/<[^>]*>/g, '').trim()).toBe('');
});
it('DroneShot passes objectPosition to the screen', async () => {
  const html = await render(DroneShot, { src: '/m.jpg', alt: 'x', objectPosition: '50% 20%' });
  expect(html).toContain('--object-position: 50% 20%');
});
```

`devices.spec.ts` na `/lab/hardware#devices` (rozměry přes `offsetWidth/offsetHeight`, náklon by zkreslil bounding box):

```ts
test('the drone keeps the spec geometry at any width', ...)
// pro šířky 160, 320, 640 px: phone/figure .84 ± .01, phone h .436 ± .01, screen w/h 2 ± .02,
// well .15, cap .09, button .035, led .011 (± .005), figure h .712 ± .015,
// screen area / figure area .46 ± .02, containerType 'inline-size'
test('the drone casts one shadow around its silhouette', ...)
// .m__lift filter obsahuje drop-shadow; .m__frame boxShadow 'none'; led boxShadow 'none', animationName 'none'
test('a portrait photo never changes the 2:1 screen', ...)
// evaluate: odstranit <source>, img.src = SVG data URI 300 × 900, po load: screen w/h 2 ± .02, objectFit 'cover'
test('the HUD reads over a white photo', ...)
// evaluate: img.src = bílé SVG; výřez 12 × 12 px kolem levého horního rohu HUD:
// nejtmavší pixel L ≤ 225 (podtah; bez něj je ≈ 250) a nejsvětlejší ≥ 235
```

- [ ] **Step 2: Run them, expect FAIL**

Run: `cd frontend && npx vitest run src/components/materials/materials.test.ts && npx playwright test tests/shots/devices.spec.ts --project=desktop-1440`
Expected: FAIL (chybějící části, `/lab/hardware` vrací 404).

- [ ] **Step 3: Implement**

Tokeny do `tokens.css`, věta do `DESIGN.md` § Shapes (YAML je v px, roh skutečného přístroje je 14–17 % kratší strany a škáluje s předmětem). `.m-drone { container-type: inline-size; inline-size: 100% }`. `.m__photo { color: var(--color-on-dark) }`, `img { object-position: var(--object-position, 50% 50%) }`. `:is(.m-drone, .m-gopro)` recept přesunout na `.m__plastic` (GoPro zatím třídu dostane na `.m__frame` a nechá si stávající `.m__photo::after`, přestavba až v Tasku 2). Vytvořit `lab/hardware.astro`, zapsat do `lab/index.ts`, `lab.test.ts`. Sekce `#devices`: dron a tisk vedle sebe, dron 1,25× širší než instax (pravidlo použití do `DESIGN.md`). V `lab/paper` nechat rámečky, jak jsou, jen buňku rozšířit.

Upravit `lab.spec.ts`: `'screens sit under glass'` čte `.m-drone__phone::after` a hotspot `radial-gradient`; `'both plastics share…'` a `'photo objects…'` čtou `.m-drone__body` (`plastic-graphite`) a `.m-drone__phone` (`plastic-graphite-dark`). Řádek Obrazovka dronu v `DESIGN.md` § Materials přepsat podle tabulky výš.

- [ ] **Step 4: Run them, expect PASS**

Run: stejný příkaz jako v Step 2 a `npx playwright test tests/shots/lab.spec.ts --project=desktop-1440`
Expected: PASS. Prohlédnout `lab-shots/sections/hardware-devices-desktop-1440.png` vedle `research/refs/drone-controller-phone.png`.

- [ ] **Step 5: Commit**

```bash
git add frontend DESIGN.md && git commit -m "feat(materials): drone shot as a phone clamped to a compact controller"
```

### Task 2: GoProShot zezadu, bez objektivu

**Files:**

- Modify: `frontend/src/components/materials/GoProShot.astro`, `frontend/src/components/materials/materials.css`, `frontend/src/components/materials/materials.test.ts`, `frontend/src/lab/hardware.astro`, `frontend/tests/shots/devices.spec.ts`, `frontend/tests/shots/lab.spec.ts`, `frontend/tools/light-audit.test.ts`, `DESIGN.md`, `CHANGELOG.md`

**Interfaces:**

- Consumes: `.m__plastic`, `.m__glass`, `--rounded-device*` z Tasku 1.
- Produces: `light-audit` chodí přes všechna `src/**/*.{css,astro}` kromě `*.generated.css`, takže hlídá i `hardware.css` z Tasku 4.

Geometrie v `cqi`: `.m__lift` má `padding-block-start: 1,4` (spoušť) a `padding-inline-start: 2,5` + `padding-block-end: 2,5` (fazety). `.m__frame` = obdélník 97,5 × 75, bez pozadí, jen `box-shadow` z `cast-N` (děti malují přes vlastní stín rámu). Uvnitř v tomto pořadí:

- `.m__edge-left`, `.m__edge-bottom`: kopie pouzdra `--rounded-device`, `plastic-graphite`, posun `translate: -2.5cqi 2.5cqi`, oříznuté po úhlopříčce od levého dolního rohu (`polygon(0 0, 100% 0, 100% calc(100% - 97.5cqi), 0 100%)` a `polygon(0 100%, 100% calc(100% - 97.5cqi), 100% 100%)`); levá `brightness(calc(var(--face-left-light) * 1.3))`, spodní `brightness(var(--face-bottom-light))`.
- `.m-gopro__case.m__plastic`: `inset: 0`, `plastic-graphite`, `--rounded-device`.
- `.m-gopro__shutter`: 14 × 1,4, nad horní hranou, 14 od pravého okraje, `plastic-graphite-dark`, `rounded.soft`.
- `.m-gopro__panel.m__glass`: inset 3,5, `plastic-graphite-dark`, `--rounded-device-screen`.
- `.m-gopro__dot`: Ø 1,8, 3 od levého horního rohu panelu, `paper-coral`, odlesk 0,3 ke světlu přes `--spec-x/y`.
- `.m__photo`: 76 × 57 (4 : 3), na středu panelu, `rounded.soft`.

HUD: SVG `viewBox 0 0 76 57` (jednotky = `cqi`). Baterie (3, 3) 7 × 3,6, obrys 1 px `vector-effect: non-scaling-stroke`, výplň 70 %, `paper-gloss` α 0,85 s inkoustovým podtahem. Pilulka výška 6, šířka 16, na středu, `y` 2,4, `rx` 3, `paper-coral`. Číslice „00:01“ výška 3,2, tahové cesty `paper-gloss`, žádný `<text>`. Zelená není, pilulka je jediný akcent.

- [ ] **Step 1: Write the failing tests**

`materials.test.ts` (nahrazuje `'GoPro has a square lens housing…'`):

```ts
it('GoProShot is the back of a camera: panel, screen, HUD pictograms, no lens, no words', async () => {
  const html = await render(GoProShot, { src: '/m.jpg', alt: 'x' });
  for (const part of ['m-gopro__case', 'm-gopro__panel', 'm-gopro__dot', 'm__edge-left', 'm__edge-bottom', 'm__hud'])
    expect(html).toContain(part);
  expect(html).not.toContain('m__lens');
  expect(html).not.toMatch(/<text/);
  expect(html.replace(/<[^>]*>/g, '').trim()).toBe('');
  expect(html).toMatch(/class="m__hud[^"]*"[^>]*aria-hidden="true"/);
});
```

`light-audit.test.ts`: seznam souborů nahradit procházením `src/**/*.{css,astro}` bez `*.generated.css`; přidat zákaz `rgb(0 0 0` a `253 252 247` (mimo `tokens.css`, kde se definuje `--light-rgb`).

`devices.spec.ts`:

```ts
test('the GoPro keeps the spec geometry at any width', ...)
// 160, 320, 640 px: case radius = 7 % šířky figury, screen .76 × .57, poměr 4:3 ± .02, dot .018, pill výška .06;
// nic nebliká: animationName 'none' na tečce a pilulce
test('the GoPro shadow is a box around the case', ...)
// .m__frame boxShadow obsahuje rgb(60, 38, 20; .m__lift filter 'none'
test('a device with a broken photo keeps its size and a readable alt', ...)
// evaluate: odstranit <source>, img.src = '/does-not-exist.jpg'; rozměry figury beze změny; contrast(img color, ink) ≥ 4.5
test('devices flip with the light', ...)
// #flip-devices vs #devices: well boxShadow inset x opačné znaménko; hotspot .m__glass::after jiná poloha;
// .m__edge-left brightness den > 1, otočené světlo < 1; zkosení .m__plastic::after x opačné znaménko
```

- [ ] **Step 2: Run them, expect FAIL**

Run: `cd frontend && npx vitest run src/components/materials/materials.test.ts tools/light-audit.test.ts && npx playwright test tests/shots/devices.spec.ts --project=desktop-1440`
Expected: FAIL (`m__lens` existuje, `.m__lens-glass` má `rgb(0 0 0`, sekce `#flip-devices` neexistuje).

- [ ] **Step 3: Implement**

Přestavět `GoProShot.astro`, smazat CSS `.m__lens-*`. Do `lab/hardware` přidat GoPro do `#devices` a sekci `#flip-devices` (dron + GoPro s `style="--light-dx: -.55; …"` jako `#light-flip` v `lab/paper`). V `lab.spec.ts` odstranit tvrzení o `.m__lens-glass` (`'object details…'`, `'photo objects…'`), `'a scope that moves the light…'` čte `.m-gopro__panel::after` a porovnává polohu hotspotu místo úhlu. `DESIGN.md`: řádek GoPro, `rounded.print` jen instax, pravidlo „žádný text“ → „bez slov a značek; číslice jako piktogram“, YAML `gopro-case` beze změny. `CHANGELOG.md`: záznam o přestavbě obou přístrojů.

- [ ] **Step 4: Run them, expect PASS**

Run: stejné příkazy a `npx playwright test tests/shots/lab.spec.ts --project=desktop-1440`
Expected: PASS. Prohlédnout snímek vedle `research/refs/gopro-back.png`.

- [ ] **Step 5: Commit**

```bash
git add frontend DESIGN.md CHANGELOG.md && git commit -m "feat(materials): GoPro shot from behind with recording HUD, light audit walks every file"
```

### Task 3: Washi a pás pásky přes hranu fotky

**Files:**

- Create: `frontend/src/components/hardware/hardware.ts`, `frontend/src/components/hardware/hardware.test.ts`
- Modify: `frontend/src/components/materials/types.ts`, `frontend/src/components/materials/Instax.astro`, `frontend/src/components/materials/materials.css`, `frontend/src/lab/hardware.astro`, `frontend/tests/shots/lab.spec.ts`, `frontend/tests/shots/hardware.spec.ts` (nový), `DESIGN.md`

**Interfaces:**

- Consumes: `tapeStyle`, `hash32` (exportovat) z `types.ts`.
- Produces v `hardware.ts`:

```ts
export type WashiTone = 'sea' | 'coral' | 'palm' | 'sand';
export type WashiPrint = 'dots' | 'stripes' | 'waves';
export type HardwareColor = 'coral' | 'sea' | 'palm' | 'deep' | 'wine';
export function washiPalette(pathname: string): WashiTone[]; // 2–3 různé, deterministické
export function washiPrint(seed: number): WashiPrint;
export function washiStyle(seed: number, pathname: string, tiltDeg?: number): string; // tapeStyle + --washi
export function seededHardwareColor(seed: number): HardwareColor; // nikdy deep
```

`Fastener` v `types.ts` = `'tape' | 'washi' | 'peg' | 'pin' | 'clip' | 'none'`. `tapeStyle(seed, tiltDeg = 0, width: [number, number] = [28, 40])`.

- [ ] **Step 1: Write the failing tests**

`hardware.test.ts`:

```ts
it('each page gets 2–3 washi tones, always the same ones', () => {
  for (const path of ['/', '/lab/paper', '/galerie', '/turnusy', '/kontakt']) {
    const palette = washiPalette(path);
    expect(palette.length).toBeGreaterThanOrEqual(2);
    expect(palette.length).toBeLessThanOrEqual(3);
    expect(new Set(palette).size).toBe(palette.length);
    expect(washiPalette(path)).toEqual(palette);
  }
});
it('a page uses only its palette, and seeds reach every tone of it', () => {
  const palette = washiPalette('/lab/hardware');
  const seen = new Set(
    Array.from({ length: 60 }, (_, s) => washiStyle(s, '/lab/hardware').match(/--washi: var\(--paper-(\w+)\)/)![1]),
  );
  expect([...seen].sort()).toEqual([...palette].sort());
});
it('washi is 40–50 % wide; plain tape stays 28–40 %', () => {
  for (let s = 0; s < 60; s++)
    expect(+washiStyle(s, '/').match(/--tape-width: ([\d.]+)%/)![1]).toSatisfy((w: number) => w >= 40 && w <= 50);
});
it('all three prints occur', () => {
  expect(new Set(Array.from({ length: 60 }, (_, s) => washiPrint(s))).size).toBe(3);
});
```

`materials.test.ts`: `fastener: 'washi'` vykreslí `fastener-washi`, `m__fastener--washi`, `m__tape-print--(dots|stripes|waves)`, `--washi: var(--paper-…)`.

`hardware.spec.ts` (sekce `#washi`):

```ts
test('washi is a stronger tape: group α .7, tone mixed 55 % into the rice paper, printed', ...)
// .m__tape opacity '0.7'; backgroundColor se liší od --tape-color a má odstín tónu;
// .m__tape-print maskImage není 'none'; čistá tape v téže sekci opacity '0.55'
test('the tent band follows the photo edge, not the tape', ...)
// .m__tape::after rotate = −(--tape-rotate) ± .1°, backgroundImage 46 %, 50 %, 54 %, 58 %;
// platí pro tape i washi; .m__tape backgroundImage už pás nenese
```

- [ ] **Step 2: Run them, expect FAIL**

Run: `cd frontend && npx vitest run src/components/hardware src/components/materials/materials.test.ts && npx playwright test tests/shots/hardware.spec.ts --project=desktop-1440`
Expected: FAIL (modul a sekce neexistují).

- [ ] **Step 3: Implement**

CSS patří do `materials.css` vedle čisté pásky; obal má obě třídy `m__fastener--tape m__fastener--washi`, takže geometrii a roztržené konce sdílí. Barva pásky: `color-mix(in oklab, var(--washi) 55%, var(--tape-color))`, `opacity: .7`. Potisk je `<span class="m__tape-print m__tape-print--dots">` uvnitř `.m__tape`, pozadí `color-mix(in oklab, var(--washi) 75%, var(--ink))`, tvar z `mask-image`: tečky `radial-gradient` 1,2 px na mřížce 7 px, šikmé proužky `repeating-linear-gradient(45deg, …)` 1,5 / 6 px, vlnky SVG data URI dlaždice 14 × 6 px. Pás stanu přesunout do `.m__tape::after` (`inset: 0 -10%`, `rotate: calc(var(--tape-rotate) * -1)`, stejné zarážky), ať jde podél skutečné hrany fotky; maska `.m__tape` ho ořízne. `lab/hardware`: sekce `#washi` se třemi tisky washi a jedním čistým. Upravit tvrzení o pásu v `lab.spec.ts` (`'button lift and washi tape…'`, `'the dog-ear…'`). `DESIGN.md` § Materials: řádek washi a pravidlo pásu.

- [ ] **Step 4: Run them, expect PASS**

Run: stejný příkaz a `npx playwright test tests/shots/lab.spec.ts --project=desktop-1440`
Expected: PASS, staré testy čisté `tape` nezměněné.

- [ ] **Step 5: Commit**

```bash
git add frontend DESIGN.md && git commit -m "feat(hardware): seeded washi tones and prints, tent band follows the photo edge"
```

### Task 4: Špendlík, sponka, detail kolíčku

**Files:**

- Create: `frontend/src/components/hardware/Pin.astro`, `frontend/src/components/hardware/Clip.astro`, `frontend/src/components/hardware/hardware.css`
- Modify: `frontend/src/components/hardware/hardware.ts`, `frontend/src/components/hardware/hardware.test.ts`, `frontend/src/components/materials/Instax.astro`, `frontend/src/components/materials/materials.css`, `frontend/src/lab/hardware.astro`, `frontend/tests/shots/hardware.spec.ts`, `DESIGN.md`, `frontend/src/styles/tokens.generated.css` (přes `npm run tokens`)

**Interfaces:**

- Consumes: `HardwareColor`, `seededHardwareColor` z Tasku 3.
- Produces: v `hardware.ts` `pinStyle(seed: number): string` (`--hw-left` 40–60 %) a `clipStyle(seed: number): string` (`--hw-left` 20–35 % nebo 65–80 %, `--hw-rotate` ±6°). `Pin.astro` props `{ color?: HardwareColor; seed?: number; class?: string }`, `Clip.astro` props `{ color?: HardwareColor | 'steel' (výchozí 'steel'); seed?: number; class?: string }`. Kořen má třídy `hw hw-pin` / `hw hw-clip`, `aria-hidden="true"`. Neznámá barva, včetně `sun`, vyhodí chybu při renderu. YAML: `metal-steel: "#A8A196"`, `metal-steel-dark: "#6E675E"`, komponenta `hardware-clip` a `hardware-clip-shade`, aby lint nehlásil osiřelé tokeny. **Mosaz `metal-brass` přijde až s cvočkem.**

**Špendlík:** `.hw-pin` 12 × 12 px, `pointer-events: none`. `.hw-pin__shadow`: měkká elipsa posunutá o `L × 10 px × --light-length`. `.hw-pin__needle`: stínová linka 1 px od lemu hlavičky délky `L × 10 px`, `rotate: calc(atan2(var(--light-dy), var(--light-dx)) - var(--tilt, 0deg) * var(--tilt-sign, 1))`. `.hw-pin__head`: `rounded.pill`, dvě `radial-gradient(at var(--spec-x) var(--spec-y))`: tvrdý bod 1 px `--light-rgb` a spád barvy. Stín je malovaný, ne `filter`. Na Instaxu je špendlík dítě figury jako páska (`fastener-pin`, `top: 3.5cqi`, `left: var(--hw-left)`); vlastní pohyb nemá a osu otáčení figury řeší fáze D (§ 4.8 princip 3).

**Sponka:** inline SVG `viewBox 0 0 16 44`, 16 × 44 px. Tělo tah 1,6 px v `--hw-color`, u oceli pod ním tah `--color-metal-steel-dark` posunutý o `+L × 0,3 px`. Odlesk: týž tvar tah 0,5 px `--light-rgb`, `translate: −L × 0,6 px`. Vnitřní smyčka přes `<clipPath id="hw-clip-{seed}">` jen nad hranou papíru (y < 12), hrana papíru leží na y 12. `filter: var(--lift-1)`. Na Instaxu `fastener-clip`, `top: -12px`, `left: var(--hw-left)`, `rotate: var(--hw-rotate)`.

**Kolíček:** dvě linky letokruhů `.m__peg-grain` (`color-mix` wood + ink, 0,6 px) a odlesk hrany `.m__peg-gloss` (tah 0,6 px `--light-rgb` α 0,45, `translate: −L × 0,6 px`).

- [ ] **Step 1: Write the failing tests**

`hardware.test.ts`:

```ts
it('the seeded default colour is never deep or sun', () => {
  for (let s = 0; s < 200; s++) expect(['coral', 'sea', 'palm', 'wine']).toContain(seededHardwareColor(s));
});
it('pins sit near the middle, clips off-centre and leaning, always the same for a seed', () => {
  for (let s = 0; s < 60; s++) {
    const pin = +pinStyle(s).match(/--hw-left: ([\d.]+)%/)![1];
    expect(pin >= 40 && pin <= 60).toBe(true);
    const clip = +clipStyle(s).match(/--hw-left: ([\d.]+)%/)![1];
    expect((clip >= 20 && clip <= 35) || (clip >= 65 && clip <= 80)).toBe(true);
    expect(Math.abs(+clipStyle(s).match(/--hw-rotate: (-?[\d.]+)deg/)![1])).toBeLessThanOrEqual(6);
    expect(pinStyle(s)).toBe(pinStyle(s));
  }
});
it('Pin and Clip refuse sun', async () => {
  await expect(render(Pin, { color: 'sun' })).rejects.toThrow(/colour/i);
  await expect(render(Clip, { color: 'sun' })).rejects.toThrow(/colour/i);
});
it('a pin has head, needle shadow and shadow; a clip has body, gloss and a clipped inner loop', async () => { ... });
it('Instax takes a pin or a clip as its fastener', async () => { ... }); // fastener-pin + hw-pin, fastener-clip + hw-clip, žádná m__fastener--tape
```

`hardware.spec.ts`:

```ts
test('the pin head is a dome lit from the light, its shadow falls away from it', ...)
// head 12 × 12 px; backgroundImage 2× radial-gradient; shadow translate kladné x, y
test('hardware flips with the light', ...)
// #flip-fasteners vs #pins, #clips: head poloha odlesku 37,9 % ↔ 62,1 %; needle rotate zrcadlově; shadow translate x opačně;
// .hw-clip__gloss translate x opačně; #flip-peg: .m__peg-gloss translate x opačně
test('hardware is inert', ...)
// .hw pointerEvents 'none', transitionDuration '0s', animationName 'none'; po hoveru nad figurou se rect .hw nezmění
test('a pin never covers the photo, even on a 140 px print', ...)
// evaluate figure width 140 px: head.bottom − photo.top ≤ 2
test('the steel clip keeps to one paper edge: its inner loop stops at the edge', ...)
// .hw-clip__inner má clip-path url(#hw-clip-…) a <clipPath> rect končí na y 12
```

- [ ] **Step 2: Run them, expect FAIL**

Run: `cd frontend && npx vitest run src/components/hardware && npx playwright test tests/shots/hardware.spec.ts --project=desktop-1440`
Expected: FAIL (komponenty neexistují).

- [ ] **Step 3: Implement**

Tokeny do YAML, `npm run tokens`, `npx @google/design.md lint ../DESIGN.md` musí hlásit 0 chyb a 0 varování. Komponenty, CSS, větve v `Instax.astro`. `lab/hardware`: `#pins` (dva tisky na stole, jedno oznámení na `Paper` se samostatným `Pin`; ≤ 4 kusy), `#clips` (dopis se dvěma přicvaknutými tisky, ocel + PVC), `#flip-fasteners` (špendlík + sponka), `#flip-peg`. Kolíček dostane detail i v `lab/paper`.

- [ ] **Step 4: Run them, expect PASS**

Run: stejný příkaz; `npm run lint`
Expected: PASS, Stylelint čistý.

- [ ] **Step 5: Commit**

```bash
git add frontend DESIGN.md && git commit -m "feat(hardware): pin and paper clip as fasteners, peg grain and edge gloss"
```

### Task 5: `lab/hardware` a vynucený strop

**Files:**

- Modify: `frontend/src/lab/hardware.astro`, `frontend/src/lab/lab.css`, `frontend/tests/shots/hardware.spec.ts`, `DESIGN.md`, `CLAUDE.md`, `CHANGELOG.md`

**Interfaces:**

- Consumes: všechny fastenery z Tasků 3–4, `PaperButton`.
- Produces: pomocná funkce `hardwareBudget(section: Element): { kinds: string[]; pieces: number; perKind: Record<string, number> }` předávaná do `page.evaluate`. Kus je `.m[class*="fastener-"]:not(.fastener-none)` nebo samostatné `.hw` mimo takovou figuru; `tape` a `washi` se normalizují na `tape`.

- [ ] **Step 1: Write the failing tests**

```ts
test('the counter itself rejects too much hardware', ...)
// page.setContent se třemi druhy → kinds.length 3; se sedmi kusy → pieces 7
test('every lab section keeps to 2 kinds and 6 pieces, 4 pins, 3 clips', ...)
// pro labPages i každou .lab__section; navíc alespoň jedna sekce má 2 druhy, ať test není prázdný
test('hardware keeps 12 px from every control', ...)
// #composition: alespoň 1 ovládací prvek; vzdálenost obdélníků .hw, .m__fastener vs a, button, input, select, textarea ≥ 12
test('the screen composition reads as a desk, not a stationery shop', ...)
// #composition: přesně 2 druhy, fotka a dopis a tlačítko, žádný sun v hardware
```

- [ ] **Step 2: Run them, expect FAIL**

Run: `cd frontend && npx playwright test tests/shots/hardware.spec.ts --project=desktop-1440`
Expected: FAIL (`#composition` neexistuje).

- [ ] **Step 3: Implement**

Sekce `#composition`: cream dopis s přicvaknutou fotkou, tisk s washi a `PaperButton`. Rozložení tak, aby na 390 px nic nekřížilo tlačítko. `DESIGN.md`: nová § Hardware (tabulka kusů, strop, netečnost, kde co leží) a odkaz z § Components. `CLAUDE.md`: řádek o `src/components/hardware/` a stropu v pravidlech; `make shots` beze změny. `CHANGELOG.md`: fáze B a odchylky od specifikace (tělo 100 × 25 cqi, mosaz odložená, špendlík v figuře).

Ověřit rozpočet: `npx astro build && for f in dist/_astro/*.css; do printf '%s ' "$f"; gzip -c "$f" | wc -c; done`.
Expected: součet bez `lab*.css` ≤ 25 kB; překročení je nález, ne poznámka.

- [ ] **Step 4: Run them, expect PASS**

Run: `npm run lint && npm test && npm run shots`
Expected: všechno zelené na třech viewportech. Prohlédnout `hardware-*` snímky na 390 a 1440 px.

- [ ] **Step 5: Commit**

```bash
git add frontend DESIGN.md CLAUDE.md CHANGELOG.md && git commit -m "feat(lab): hardware page with an enforced budget of two kinds and six pieces"
```

### Task 6: Odložené drobnosti z fáze A

**Files:**

- Modify: `frontend/src/styles/tokens.css`, `frontend/tools/tokens-css.test.ts`, `frontend/tools/lib/cut.ts`, `frontend/src/components/materials/materials.css`, `frontend/src/components/materials/types.ts`, `frontend/src/components/materials/materials.test.ts`, `frontend/tests/shots/lab.spec.ts`, `DESIGN.md`

Co se dělá a co ne:

| Drobnost | Rozhodnutí |
|---|---|
| rampa lift 0–3 je stlačená (ve snímku se 1, 2 a 3 skoro neliší) | **teď:** ambientní D 2 / 4 / 7 px, blur 2 / 4 / 7, α .24 / .26 / .28; lift 0, 4, 5 beze změny |
| ohnutý roh | **teď:** tětiva 22 px, rýha 1 px, vlasová linka syrových hran, stín špičky spádem |
| reliéf listu kreslí nad obsahem | **teď:** `isolation: isolate` na `.m__paper`, `::after` `z-index: -1` |
| `castLift` tiše ořezává | **teď:** `lift < onLift` vyhodí chybu, kus bez stínu je chyba, ne stav |
| ΔE ≤ 1 a computed filter netestované | **teď:** dva testy |
| list na 404 nemá `onLift` | zůstává: přesahuje přes desku víc než 25 %, platí Δ ke stolu podle pravidla |
| pás pásky, barva washi, denylist auditu | hotovo v Taskách 2 a 3 |
| lem průtrhu na straně stolu | posoudí vizuální revize, kód jen při nálezu |
| `100svh` vs. plátno | až na skutečném iPhonu, tady nejde posoudit |
| mobilní rám průtrhu | fáze 2, kartu skládá sekce Příběh |
| uzavřený obrys průtrhu | samostatná práce (`DESIGN.md`) |
| výkon blend vrstev na iOS | změřit před hero |

- [ ] **Step 1: Write the failing tests**

```ts
// tokens-css.test.ts
it('the ramp opens up: lift 1–3 ambient D 2/4/7 px, α .24/.26/.28, in both twins', ...)
// materials.test.ts
// nahrazuje stávající test, který čeká ořez
it('a piece cannot lie on something higher than itself', () => {
  expect(() => castLift(2, 4)).toThrow(/onLift/);
  expect(castLift(4, 3)).toBe(1);
});
// lab.spec.ts
test('the sheet relief paints under the text', ...)   // .m-paper--relief > … > .m__paper isolation 'isolate', ::after zIndex '-1'
test('the table relief keeps the mean colour: ΔE ≤ 1 against no relief', ...)
// průměr Lab výřezu 200 × 200 px stolu s reliéfem a se skrytými body::before/::after
test('relief pseudos carry no filter', ...)           // body::before, body::after filter 'none'
```

`'the dog-ear…'` přepsat na `calc(100% - 22px)`, `flapSize '22px 22px'`, rýhu ve `flapImage` (≥ 2 gradienty) a `::before` s `linear-gradient`.

- [ ] **Step 2: Run them, expect FAIL**

Run: `cd frontend && npx vitest run tools/tokens-css.test.ts src/components/materials/materials.test.ts && npx playwright test tests/shots/lab.spec.ts --project=desktop-1440`
Expected: FAIL u nových tvrzení. Test ΔE a filtru může projít hned: je to chybějící pojistka, ne chyba. V tom případě ho ověřit dočasným zesílením `--relief-shade-alpha`, ať je vidět, že umí spadnout.

- [ ] **Step 3: Implement**

Hodnoty podle tabulky. `DESIGN.md`: tabulka Elevation (lift 1–3), pravidlo ohnutého rohu. `castLift` musí projít celým buildem; pokud některé volání spadne, opravit volání podle pravidla o přesahu, ne funkci.

- [ ] **Step 4: Run them, expect PASS**

Run: `npm run lint && npm test && npm run shots`
Expected: zelené. Porovnat `paper-lift-desktop-1440.png` před a po: stupně 1, 2 a 3 jsou rozlišitelné pouhým okem, 3 a 4 se nezaměňují. Pokud ne, doladit hodnoty a zapsat `Ruling:`.

- [ ] **Step 5: Commit**

```bash
git add frontend DESIGN.md && git commit -m "fix(materials): phase A leftovers: open lift ramp, dog-ear detail, relief under content, castLift guard"
```

### Závěr

- [ ] **Revize:** Opus code review celé větve od `ab6c4cb` a samostatná Opus vizuální revize očima náročného grafika (dron a GoPro vedle `research/refs/`, hardware na 390 a 1440 px, rampa stínů, lem průtrhu). Critical a Important jdou do jedné opravné vlny, každá oprava RED→GREEN. Minor do ledgeru.
- [ ] **Sloučení:** po zelených sadách `git checkout main && git merge --ff-only feat/foundation && git checkout feat/foundation`.
- [ ] **Závěrečná zpráva:** rozhodnutí, odložené drobnosti, odkaz `http://localhost:4321/lab/hardware`, další krok fáze D.

Mimo rozsah: sešívačka, cvoček a mosaz, izolepa, `fastener` na `Paper`, washi na rozích listů, drobnosti z fáze C.
