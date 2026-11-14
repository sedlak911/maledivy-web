# Fáze 2B: Hero a příběh, implementační plán

**Stav:** hotovo (main 85b257b)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nahradit dočasný `LandingHero` papírovou koláží ostrova, která se při scrollu rozletí, moře v ní plyne, palma reaguje na klepnutí a počasí odpovídá skutečnosti v Borači, přidat přepínač pauzy, vyměnitelnou tematickou vrstvu a sekci Příběh v průtrhu stolu.

**Architecture:** Koláž je bez JS kompletní a statická. Dvě skupiny dekorace (`.hero-group--back`, `--front`) leží v `.first-screen`; skript `scripts/hero.ts` je přepne na `position: fixed` třídou `html.hero-anim` a pustí jednu GSAP timeline. Smyčky jsou CSS `@keyframes` na samostatných vlastnostech `translate`/`rotate`/`scale`, GSAP píše jen `transform`, takže se nepřetahují. Téma ročníku je za jedním souborem `theme/current.ts` a jako `draft` se dostane jen do buildu s `LAB_ENABLED`.

**Tech Stack:** Astro 7 (statika), GSAP 3.15.1 + ScrollTrigger, vanilla CSS s tokeny, Vitest, Playwright, sharp.

**Spec:** `DESIGN.md` (§ Motion, § Theme Layer, § Layout, § Materials, § Elevation, § Accessibility & Performance, § Build Rules), `PRODUCT.md` (§ Struktura landing page, řádky 3 a 8), `docs/adr/0002-gsap-hero-only.md`. Předloha pohybu: `../dt-maledivy-demo-frontend/app/src/components/Hero.jsx`.

**Rozhodnutí majitele (2026-11-09):** moře plyne ve smyčce jako ve staré verzi, bere se i třesení palmy s padajícím kokosem. Odlet mraků byl v plánu, ale majitel ho za běhu zrušil a místo něj chce počasí z Borače (Task 9). Sídlo spolku z ARES je potvrzené a zapíše se první změnou. Kontrola na skutečném iPhonu přijde později.

**Co je ve starém kódu a plán to bere jako fakt:**
- Moře má ve starém kódu komentář „flows right“, ale `animate={{ x: '-100vw' }}` ho ve skutečnosti posouvá **doleva**, proti mrakům. Plán drží to, co majitel viděl: doleva. Má navíc houpání `y: [0, -6, 0, 6, 0]` za 8 s, to se také bere.
- Třesení i kokos spouští klik na palmu (`x: [-2,2,-2,2,0]` na kmeni, `rotate: [-5,5,-5,5,0]` na koruně, 0,5 s; kokosy `y: 150vh, rotate: 180, opacity: 0`, 1,5 s `easeIn`, jen jednou). Odlet mraků stará verze měla, ale nebere se.
- `Math.random()` starého kódu se nepřebírá, vše je seedované při buildu.

**Mimo tento plán:** `tools/bake-cutouts.mjs` (rastrové výřezy pro případ, že maska na iPhonu trhá) přijde až s kontrolou na iPhonu, pokud ji ta kontrola ukáže. „Drobnosti“ tematické vrstvy (odrážky, pečeť, papoušek) až se skutečným tématem. Skutečné téma a text Příběhu dodá majitel. Fotky, nasazení a sitemap jsou 2C.

## Global Constraints

- `../maledivy/2027/` je interní (příběh, tajemství pro děti). **Nic se z něj nečte ani nekopíruje.** Ukázkové téma smí použít jen motivy z tabulky v `DESIGN.md` § Theme Layer. Text Příběhu je zástupný a otevřeně to říká, žádný vymyšlený příběh.
- Produkční build téma neukáže, dokud `theme.draft` je `true`. Hlídá to `tools/site-check.ts` při buildu.
- Nic se nevymýšlí: citace, jména, čísla, data a ceny jen ze starého webu nebo od majitele. Chybějící jde do `docs/obsah-chybi.md`.
- `git/contracts-service/` se nikdy nekopíruje. Git jen lokálně, žádný push.
- Klientský JS jen GSAP pro hero (ADR 0002) a jeden inline skript v `<head>` (ADR 0005), jehož bajty se nemění. Rozpočet JS na `/` ≤ 60 kB gzip, 0 kB jinde; CSS ≤ 25 kB gzip.
- Žádný `Math.random()` v hero, žádný framer-motion, Lenis, WebGL, Lottie.
- Pohyb: `@keyframes` jen `translate`, `rotate`, `scale`, `opacity`; GSAP jen `transform` a `autoAlpha`. Nikdy animovaný `filter`, `mask*`, `clip-path`, `box-shadow`. Tři úrovně R1: co se hýbe, je obal; `.m__lift` (stín) a `.m__paper` (maska) stojí uvnitř něj.
- Lift 4–5 je statický a nikdy ve vrstvě, která se hýbe. V hero proto nic nemá víc než `lift={3} static={false}`, rychlost v choreografii určuje tabulka, ne prop.
- Žádný `filter` ani `transform` na předcích fixed skupin (R7). `will-change: transform` jen po dobu aktivního hero (R6).
- Barvy, stíny, poloměry a světlo jen přes tokeny. Vlastní proměnné jen s prefixem z `stylelint.config.js` (v hero `--hero-*`, `--loop-*`, `--sway-*`). Nejvýš tři materiály na obrazovku, text jen na `Paper`.
- Hover jen pod `@media (hover: hover) and (pointer: fine)`. Cíle dotyku ≥ 44 × 44 px. Dekorace má `aria-hidden="true"` a není fokusovatelná.
- Próza `.md` česky, kód, komentáře a commity anglicky. Commity konvenční s řádkem `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`. Prettier jen z `frontend/`, nikdy `--write` na kořenové `.md`.
- Testy se spouštějí z `frontend/`: `npm run -s lint`, `npx vitest run`, `npx playwright test tests/shots/<soubor>`. Každý `astro build` (i `make shots`) shodí běžící `astro dev` na 500: před odkazem majiteli `curl` na `/` a případný restart serveru.
- Commit jen po skutečně zelených testech a lintu, ne v řetězci bez kontroly návratového kódu.

## Review Focus

1. **Stránka otevřená hluboko dole** (reload na `/#faq`, návrat zpět z podstránky): rodič nesmí ani na okamžik vidět pláž a palmy přes obsah. Test v Tasku 4.
2. **Tab z hero do listu**, dokud přední skupina ještě leží přes list: fokusovaný odkaz nesmí zůstat schovaný za pláží (WCAG 2.4.11). Test v Tasku 4.
3. **Nízká obrazovka** (telefon na šířku, 844 × 390), kde je obsah hero vyšší než obrazovka: tlačítka se dají stisknout, přepínač je nepřekrývá a mezi koláží a listem nezeje prázdný stůl. Testy v Tascích 3 a 5.
4. **Skript se nenačte** (výpadek, blokátor, CSP), i když prohlížeč skripty umí: stránka je použitelná, koláž stojí, přední skupina není přes list. Test v Tasku 4.
5. **Mění se výška okna** (adresní řádek iPhonu se schová při scrollu): pod pláží se neobjeví díra a stránka neposkočí. Test v Tasku 4; skutečná kontrola na iPhonu čeká na majitele.

---

### Task 1: Sídlo spolku a rozhodnutí do `DESIGN.md`

**Files:**
- Modify: `frontend/src/content/site.json`, `frontend/src/lib/content-files.test.ts`, `docs/obsah-chybi.md`, `DESIGN.md`
- Create: `docs/adr/0006-hero-reacts-and-the-sea-flows.md`

**Interfaces:**
- Produces: pravidla, na která se odkazují další tasky (hodnoty níže). Žádné API.

- [ ] **Step 1: Napiš padající test** v `content-files.test.ts`: `expect(site.poradatel.adresa).toBe('Nové sady 988/2, Staré Brno, 602 00 Brno')` a `expect(site.poradatel.odRoku).toBe(2022)`.

- [ ] **Step 2: Spusť** `npx vitest run src/lib/content-files.test.ts`. Expected: FAIL na `adresa`.

- [ ] **Step 3: Zapiš obě hodnoty do `site.json`** a z `docs/obsah-chybi.md` § Pořadatel odstraň řádek o sídle a roku vzniku (GDPR řádek zůstává).

- [ ] **Step 4: Spusť test znovu.** Expected: PASS. Adresa se ukáže sama v patičce, `ParentsInfo` a na `/kontakt/`, komponenty už ji umí.

- [ ] **Step 5: Uprav `DESIGN.md`:**
  - § Motion 1, tabulka: palmy a mraky mají ve sloupci lift `3 (hloubka 4)`, přibývá řádek **zadní skupina**: `autoAlpha 0` v 85–100 % trasy, aby ze stran listu byl stůl, ne moře. Text dodá, že trasa končí tam, kde horní hrana listu dorazí na vršek okna (`--hero-scroll` je 120 svh).
  - § Motion 2, nová odrážka **Moře**: dva tóny plynou doleva po dlaždici periodické v `2 × --tex-size` (1024 px), takže i zrno navazuje; přední světlejší (`sea`) `--loop-sea-front` 70 s, zadní tmavší (`deep`) `--loop-sea-back` 120 s, lineárně; společně se houpou ±6 px za `--loop-bob` 8 s. V poslední odrážce nahraď IntersectionObserver za „když ScrollTrigger hlásí konec trasy“.
  - § Motion 3, nový odstavec **Reakce hero** s hodnotami ze starého kódu výše (palma, kokos jednou, všechny mraky odletí a do načtení se nevrátí) a větou, že jde o výjimku z limitu 2° a 3 px, protože je to dekorace, ne ovládací prvek. Při pauze a reduced motion nereagují.
  - § Layout: řádek „Hero do plánu 2B“ nahraď: nav, notifikační pruh a hero dohromady končí přesně na ohybu (`.first-screen`); koláž leží pod navigací i pruhem.
  - § Elevation, z-pásma: přidej `hero-content 3`.
  - § Materials, řádek Karton: „hero pláž a kmeny palem“; řádek Papír: přidej listy palem.
  - § Theme Layer: ukázkové téma je `draft`, vidět jen s `LAB_ENABLED`; výměna tématu = složka `theme/<rok>/` a jeden řádek v `theme/current.ts`.
  - § Build Rules, strom: `components/Hero.astro`, `components/hero/` (`HeroSun`, `HeroSea`, `HeroPalm`, `HeroCloud`), `lib/hero-scene.ts`, `theme/current.ts`; `LandingHero` pryč; `theme.css` „jen když téma nějakou hodnotu potřebuje“; u `bake-cutouts.mjs` „až podle kontroly na iPhonu“.

- [ ] **Step 6: Napiš ADR 0006** (Kontext / Rozhodnutí / Důsledky): majitel chce pohyb starého hero; hero reaguje na klepnutí a moře plyne, ADR 0002 platí dál; výjimka z limitu přechodného pohybu; zadní skupina mizí kvůli stolu kolem listu.

- [ ] **Step 7: Ověř.** `npx @google/design.md lint ../DESIGN.md`, `npx vitest run` a `npx playwright test tests/shots/site.spec.ts`. Expected: bez chyb, vše zelené.

- [ ] **Step 8: Commit** `docs: record the owner's seat and hero decisions`.

---

### Task 2: Dlaždice moře a seedovaná scéna

**Files:**
- Modify: `frontend/tools/generate-edges.ts`, `frontend/src/components/materials/shapes.ts`, `frontend/tools/motion-audit.test.ts`
- Create: `frontend/tools/sea-tile.test.ts`, `frontend/src/lib/hero-scene.ts`, `frontend/src/lib/hero-scene.test.ts`
- Generated: `frontend/src/assets/shapes/generated/sea-tile-{front,back}.svg`

**Interfaces:**
- Produces v `tools/generate-edges.ts`: `export const SEA_TILE = { width: 1024, height: 200 } as const;`, `export function seaProfile(seed: number, crest: number): number[]`, `export function generateSeaTile(seed: number, crest: number): string`.
- Produces v `shapes.ts`: `export function seaTileDataUri(tone: 'front' | 'back'): string`.
- Produces v `lib/hero-scene.ts`:
  ```ts
  export interface HeroCloud { near: boolean; topPct: number; scale: number; delayS: number; flip: boolean; phone: boolean; seed: number }
  export interface HeroLeaf { angleDeg: number; flip: boolean; delayS: number; color: 'palm' | 'palm-dark'; phone: boolean; seed: number }
  export interface HeroScene { clouds: HeroCloud[]; palms: { left: HeroLeaf[]; right: HeroLeaf[] } }
  export function heroScene(seed: number): HeroScene;
  ```
  Seed je `event.rok`, bez akce `2027`.

- [ ] **Step 1: Napiš padající testy dlaždice** `sea-tile.test.ts`:
  - `the tile closes on itself`: první a poslední hodnota `seaProfile(s, 40)` se rovnají a rovná se i sklon na obou koncích (rozdíl sousedních vzorků ± 0,5), pro seedy 1 až 20.
  - `the crest stays in its band`: všechny hodnoty v `crest ± 24`.
  - `the same seed gives the same tile, another seed another`.
  - `the tile stays small`: `Buffer.byteLength(generateSeaTile(1, 40)) ≤ 6000` (dnešní `sea.cut-1.svg` má 27 kB a na masku v HTML je to moc).
  - `the viewBox is one period`: řetězec obsahuje `viewBox="0 0 1024 200"`.

- [ ] **Step 2: Spusť** `npx vitest run tools/sea-tile.test.ts`. Expected: FAIL, funkce neexistují.

- [ ] **Step 3: Implementuj.** Profil je součet 3–4 harmonických s **celým** počtem period na šířku (2 až 7), fáze a amplitudy z `mulberry32(seed)`, což periodicitu zaručí bez hlídání švu. Navzorkuj po 16 jednotkách jako lomenou čáru (rovné střihy nůžek), zaokrouhli na 1 desetinné místo, doplň spodek k `height`. V `main` generátoru zapiš `sea-tile-front.svg` (seed 11, crest 40) a `sea-tile-back.svg` (seed 23, crest 56). Doplň `seaTileDataUri` po vzoru `shapeDataUri`. Spusť `npm run edges` a ověř, že se ostatní vygenerované soubory nezměnily (`git status`).

- [ ] **Step 4: Spusť test.** Expected: PASS.

- [ ] **Step 5: Napiš padající testy scény** `hero-scene.test.ts`:
  - `the scene is a function of the seed`: `heroScene(2027)` se rovná sobě, nerovná se `heroScene(2028)`.
  - `three near and four far clouds, half of them on a phone`: počty 3 a 4; `phone: true` mají 2 blízké a 2 vzdálené.
  - `clouds keep their bands`: blízké `topPct` v `[-5, 5]`, vzdálené v `[20, 40]`.
  - `no cloud starts where the loop would jump`: blízké `delayS` v `(-70, 0]`, vzdálené v `(-120, 0]`.
  - `a palm has six leaves, three a side, five on a phone`: `flip` u tří, `phone: true` u pěti.
  - `leaves read as a palm`: `angleDeg` jsou per strana 20, −5 a −35 s odchylkou ± 3 a žádný není nad −40 (vějíř nahoru se čte jako konopný list, viz patička).
  - `every leaf has its own phase`: `delayS` jsou různé a v `(-3.5, 0]`.

- [ ] **Step 6: Spusť.** Expected: FAIL. Pak implementuj `heroScene` nad `mulberry32` z `tools/lib/noise` a spusť znovu. Expected: PASS.

- [ ] **Step 7: Rozšiř `motion-audit.test.ts`**: `the hero has no runtime randomness`: žádný soubor v `src/lib/hero-scene.ts`, `src/components/hero/`, `src/components/Hero.astro`, `src/scripts/` neobsahuje `Math.random`. Expected: PASS (zatím jen scéna; test hlídá další tasky).

- [ ] **Step 8: Lint a commit** `feat: add a seamless sea tile and the seeded hero scene`.

---

### Task 3: Statická koláž místo `LandingHero`

**Files:**
- Create: `frontend/src/components/Hero.astro`, `frontend/src/components/hero/{HeroSun,HeroSea,HeroPalm,HeroCloud}.astro`, `frontend/src/lab/hero.astro`, `frontend/tests/shots/hero.spec.ts`
- Modify: `frontend/src/layouts/Layout.astro`, `frontend/src/pages/index.astro`, `frontend/src/lab/index.ts`, `frontend/src/styles/tokens.css`, `frontend/tests/shots/site.spec.ts`
- Delete: `frontend/src/components/sections/LandingHero.astro`

**Interfaces:**
- Consumes: `heroScene`, `seaTileDataUri` (Task 2).
- Produces:
  - `Hero.astro` props `{ slogan: string; termin?: string | undefined; cta: { text: string; href: string }; seed: number; slovo?: string | undefined }` a slot `prop` (tematická rekvizita v moři).
  - Třídy pro další tasky: `.first-screen`, `.hero`, `.hero__content`, `.hero__title`, `.hero__slogan`, `.hero__actions`, `.hero-group--back`, `.hero-group--front`, `.hero-sky`, `.hero-sun`, `.hero-sun__breathe`, `.hero-sun__rays`, `.hero-sea`, `.hero-sea__bob`, `.hero-sea__track--front`, `.hero-sea__track--back`, `.hero-beach`, `.hero-palm--left`, `.hero-palm--right`, `.hero-palm__trunk`, `.hero-palm__crown`, `.hero-palm__coconut`, `.hero-leaf`, `.hero-clouds`, `.hero-cloud` (`--near`, `--far`).
  - Layout: `<main><div class="first-screen">{notice}<slot name="hero" /></div><slot /></main>`.
  - Tokeny: `--z-hero-content: 3`, `--hero-nav-block` (72 px, jen když je na stránce `.site-nav`, jinak 0), `--hero-sea-period: calc(var(--tex-size) * 2)`, `--loop-sea-front: 70s`, `--loop-sea-back: 120s`, `--loop-bob: 8s`, `--loop-rays: 12s`, `--sway-amp-rays: 3deg`.

**Složení koláže** (poměry ze starého hero; ladí se okem na `lab/hero`, ne v testech):

| Kus | Materiál | Poloha |
|---|---|---|
| obloha | `Paper color="sky" lift={0}`, obdélník | `inset: -10%`, aby přesah pokryl pozdější `scale` |
| slunce | `Paper shape="sun" color="sun" lift={1}` + inline SVG plisé | nahoře `10%`, vpravo `15%`, šířka `35vmin` |
| plisé | 24 klínů v `HeroSun`, délka ze seedu ± 6 %, střídavě `--paper-sun` a jeho zastíněná varianta přes `--shadow-rgb` | za kotoučem, `.hero-sun__rays` |
| moře | v `HeroSea` dvě dráhy `.hero-sea__track` (šířka `calc(100% + var(--hero-sea-period))`), v každé `Paper cutout={seaTileDataUri(tone)} lift={2}` s přepsanou maskou `mask-repeat: repeat-x; mask-size: var(--hero-sea-period) 100%; mask-position: left top`: zadní `deep` (výška 38 % `.hero-sea`), přední `sea` (30 %), `.hero-sea` výšky 36 svh | spodní hrana za ohybem |
| pláž | `Cardboard shape="beach" color="sand" lift={3} static={false}`, `block-size: 50svh`, `aspect-ratio: auto`, `mask-size: 100% 100%`, `mask-position: bottom` | spodní hrana za ohybem |
| palma | obal `clamp(22rem, 58svh, 34rem)` vysoký, šířka 0,56× výšky, spodek `-8%`, po stranách `2%`; na telefonu `-18%` | kmen a koruna uvnitř |
| kmen | `Cardboard shape="palm-tree-trunk" color="wood" lift={3} static={false}`, `bottom:0; left:27%; width:50%; height:69%` | |
| koruna | bod `top:28%; left:50%`, listy `Paper shape="palm-leaf"` šířky 57 % palmy, `rotate: var(--hero-leaf-angle)`, osa na bázi listu | zrcadlení jen na `.m__paper`, ne na obalu se stínem, jinak se otočí světlo |
| kokosy | `Paper shape="coconut" color="wood" lift={3} static={false}`, `top:32%; left:32%; width:20%` a `top:33%; left:46%; width:18%` | |
| mraky | každý dvě vrstvy `Paper shape="cloud"`: spodní `sky` posunutá o 4 %, horní `cream` (2 tóny), `lift={3} static={false}` | blízké `clamp(14rem, 34vmin, 31rem)` × `scale`, vzdálené `clamp(7rem, 16vmin, 14rem)` × `scale`; `topPct` ze scény |

**Skladba pater:** `.first-screen` má `position: relative`; jen `.first-screen:has(.hero)` má `display: flex; flex-direction: column` a `min-block-size: calc(100svh - var(--hero-nav-block))`, podstránky se nemění. `.hero` má `flex: 1` a v toku jen `.hero__content` (`z-index: var(--z-hero-content)`, `position: relative`, `pointer-events: none`; `a`, `button` a štítek zpět `auto`). Notifikační pruh dostane `z-index` stejného pásma. Skupiny jsou `position: absolute; inset: calc(-1 * var(--hero-nav-block)) 0 0; overflow: clip; z-index: var(--z-hero-back)` (**obě**, přední se zvedne až v Tasku 4). `.first-screen:has(.hero) + .sheet` má záporný `margin-block-start: calc(-1 * var(--space-l))`, takže list překrývá pláž (DESIGN § Reduced motion).

**Kotvení od ohybu:** pláž a moře se kotví shora: `inset-block-start: calc(100svh - výška)` a výška sahá o `100lvh - 100svh` a rezervu za ohyb. Tak je poloha stejná ve statické i fixed skupině a schovaný adresní řádek neodkryje díru.

- [ ] **Step 1: Napiš padající testy** v `hero.spec.ts`, `describe('the still collage')` s `test.use({ javaScriptEnabled: false })` a v `beforeEach` `page.emulateMedia({ reducedMotion: 'reduce' })`, aby výsledek nezávisel na tom, co Playwright hlásí pro `@media (scripting)`:
  - `the collage fills the first screen at <w>×<h>` pro 320×568, 390×844, 1024×768, 1440×900, 844×390: `.hero-group--back` začíná na `y = 0` a sahá přinejmenším k `h`; horní hrana `.sheet` leží výš než spodek skupiny (žádný holý stůl mezi nimi); `scrollWidth ≤ clientWidth`.
  - `every button can be pressed at <w>×<h>`: `locator.click({ trial: true })` na obou tlačítkách `.hero__actions`.
  - `the sheet overlaps the beach`: spodek `.first-screen` minus vršek `.sheet` ≥ 16 px.
  - `the decoration is hidden from assistive tech`: obě skupiny `aria-hidden="true"`, uvnitř žádný `a`, `button`, `[tabindex]`.
  - `the pieces are all there`: na 1440 je 7 `.hero-cloud` viditelných, na 390 jsou 4; 6 listů a 2 kokosy na palmu (5 listů na 390); slunce má plisé.
  - `the sea has two tones, the lighter in front`: `.hero-sea__track--front` nese `--paper-sea`, `--back` nese `--paper-deep` (DESIGN řádek 280).
  - `nothing moves`: `document.getAnimations()` je prázdné.
  - Mimo describe, se skripty: `the first screen ends on the fold, with the notice and after closing it`: na 1440×900 je spodek `.first-screen` na 900 s pruhem i po jeho zavření (`test.skip` bez pruhu, viz `noticeShown` v `site.spec.ts`). `the notice and the nav lie over the collage`: `elementFromPoint` ve středu `.notice-bar` a `.site-nav` je uvnitř nich.
  - `printing leaves the collage out`: `page.emulateMedia({ media: 'print' })`, skupiny `display: none`, `.first-screen` bez `min-block-size`.

- [ ] **Step 2: Spusť** `npx playwright test tests/shots/hero.spec.ts --project=desktop-1440`. Expected: FAIL, třídy neexistují.

- [ ] **Step 3: Implementuj komponenty a Layout** podle tabulky. `index.astro`: `<Hero slot="hero" … seed={event?.rok ?? 2027} />`. Obsah `.hero__content` přenes beze změny z `LandingHero` (logo jako jediný `h1`, `Paper` se sloganem a termínem, dvě `PaperButton`). `lab/hero.astro` vykreslí vlastní `<div class="first-screen"><Hero … /></div>` a pod ním `Sheet` s dost dlouhým obsahem na scroll; zapiš do `lab/index.ts`. `LandingHero.astro` smaž.

- [ ] **Step 4: Uprav `site.spec.ts`:** selektory `.landing-hero*` → `.hero*`; `parent finds date, price and the leader one scroll below the hero` skroluje na vršek `.sheet`, takže projde i s trasou z Tasku 4; `the hero fills at least 70 % of a screen and nothing in it moves` smaž, nahradily ho testy výše.

- [ ] **Step 5: Spusť** `npx playwright test tests/shots/hero.spec.ts tests/shots/site.spec.ts tests/shots/hardware.spec.ts tests/shots/lab.spec.ts`. Expected: PASS na všech třech projektech.

- [ ] **Step 6: Podívej se.** Prohlédni snímky `/` na 390, 1024 a 1440 a `lab/hero`. Čte se palma jako palma, moře a pláž jako koláž? Doladění poměrů je součást tasku.

- [ ] **Step 7: Lint, vitest, commit** `feat: replace the placeholder hero with the paper collage`.

---

### Task 4: GSAP choreografie při scrollu

**Files:**
- Create: `frontend/src/scripts/hero.ts`
- Modify: `frontend/package.json`, `frontend/package-lock.json`, `frontend/src/components/Hero.astro`, `frontend/tests/shots/hero.spec.ts`, `frontend/tests/shots/site.spec.ts`, `frontend/tests/shots/helpers.ts`

**Interfaces:**
- Consumes: třídy z Tasku 3.
- Produces v `hero.ts`:
  - `html.hero-anim`: skupiny `position: fixed; inset: 0 0 auto; block-size: 100lvh`, přední `z-index: var(--z-hero-front)`, vrstvy `will-change: transform`.
  - `.first-screen[data-hero-done]`, když je trasa za námi (Task 5 na něj váže smyčky).
  - Větev `gsap.matchMedia`, do které Task 6 přidá posluchač klepnutí.

**Hodnoty z `DESIGN.md` § Motion:**

| Vrstva | Selektor | Konec trasy | Osa |
|---|---|---|---|
| obloha | `.hero-sky` | `yPercent -8, scale 1.05` | střed |
| slunce | `.hero-sun` | `yPercent -45, xPercent 15, scale 1.3` | střed |
| moře | `.hero-sea` | `yPercent 10, scale 1.15` | spodek |
| pláž | `.hero-beach` | `yPercent 60, scale 1.5` | spodek středem |
| palma vlevo | `.hero-palm--left` | `xPercent -90, scale 1.8, rotation -8` | levý spodek |
| palma vpravo | `.hero-palm--right` | `xPercent 90, scale 1.8, rotation 8` | pravý spodek |
| mraky | `.hero-clouds` | `yPercent -60, scale 1.4` | střed |
| přední skupina | `.hero-group--front` | `autoAlpha 0` od 92 % do 100 % trasy | |
| zadní skupina | `.hero-group--back` | `autoAlpha 0` od 85 % do 100 % trasy | |

- [ ] **Step 1: Nainstaluj** `npm i gsap@3.15.1` z `frontend/`. Expected: `gsap` v `dependencies`.

- [ ] **Step 2: Napiš padající testy** v `hero.spec.ts`, `describe('the scroll')`:
  - `the script turns the collage fixed without a jump`: `html` má `hero-anim`, skupiny `position: fixed`; rozdíl `getBoundingClientRect` `.hero-beach` s třídou a bez ní (přepnout v testu) je ≤ 1 px na scrollu 0.
  - `loading shifts nothing`: součet `layout-shift` z bufferovaného `PerformanceObserver` ≤ 0,05 na 390 a 1440.
  - `each layer ends where the table says`: na konci trasy přes `expect.poll` měřítko z matice (`Math.hypot(a, b)`) ± 0,02 podle tabulky, palmy navíc úhel ∓8° ± 0,5.
  - `the bands stack as designed`: `z-index` zadní 0, `.sheet` 1, přední 2, `.hero__content` 3.
  - `the hero is gone at the end of the track`: obě skupiny `visibility: hidden` a `elementFromPoint` ve středu okna je uvnitř `.sheet`.
  - `half way the beach still lies over the sheet`: na 50 % je přední skupina viditelná.
  - `scrolling back rebuilds the collage`: po návratu na 0 je matice `.hero-beach` identita a skupiny viditelné.
  - `will-change lasts only as long as the hero`: na konci trasy `will-change` vrstev je `auto`.
  - `no ancestor breaks the fixed layers`: předkové obou skupin mají `transform`, `filter`, `perspective` a `contain` `none` (R7).
  - `reduced motion runs nothing`: `emulateMedia({ reducedMotion: 'reduce' })` před načtením: bez `hero-anim`, skupiny `absolute`, žádná animace, list překrývá pláž. `changing the setting on a running page undoes it`: po přepnutí za běhu zmizí třída i inline transformy.
  - **Review Focus 1** `opening deep in the page never shows the hero over it`: `addInitScript` v každém framu zapisuje, zda je `.hero-group--front` viditelná, když `scrollY` je za trasou; `goto('/#faq')`; po `networkidle` nebyla viditelná od chvíle, kdy `html` dostal `hero-anim`.
  - **Review Focus 2** `tabbing into the sheet is never hidden behind the beach` na 390 a 1440: Tab z posledního tlačítka hero, dokud fokus není v `.sheet`; poll, že `elementFromPoint` ve středu fokusovaného prvku je on sám nebo jeho potomek.
  - `the hero buttons jump to their anchors`: klik na „Informace pro rodiče“ a `/#termin`: cíl není zakrytý.
  - **Review Focus 4** `with the script blocked the page still works`: `page.route('**/_astro/*.js', r => r.abort())`; bez `hero-anim`, skupiny `absolute`, první odkaz v `.sheet` projde `click({ trial: true })`.
  - **Review Focus 5** `a changing window height leaves no hole`: 390×844, odskroluj na 30 %, `setViewportSize` na 390×900 a zpět; spodek `.hero-beach` ≥ výška okna na scrollu 0 a `scrollY` se nezmění o víc než 1 px.
  - `the hero runs under the production CSP`: žádná zpráva `Content Security Policy` v konzoli.

- [ ] **Step 3: Přepiš rozpočet** v `site.spec.ts`, `the landing page keeps its budget`: externí skripty smí být jen z `/_astro/`, jejich součet po gzipu ≤ 60 000 B; inline skript zůstává jeden a ≤ 400 B. `a page without hero runs no script but the head one` zůstává beze změny. V `helpers.ts` nauč `settled()` přeskakovat nekonečné animace (`a.effect.getComputedTiming().iterations !== Infinity`), jinak každé volání na `/` čeká 3 s na smyčky z Tasku 5.

- [ ] **Step 4: Spusť.** Expected: FAIL, skript neexistuje.

- [ ] **Step 5: Implementuj `hero.ts`.** Pořadí:
  1. `gsap.registerPlugin(ScrollTrigger)`, `ScrollTrigger.config({ ignoreMobileResize: true })`.
  2. Vše uvnitř `gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => { …; return cleanup })`; cleanup odebere `hero-anim` a `data-hero-done`, `clearProps` udělá GSAP revert sám.
  3. Přidej `hero-anim`, teprve pak postav timeline: `scrollTrigger: { start: 0, end: trackEnd, scrub: <--hero-scrub>, invalidateOnRefresh: true, onToggle: self => first.toggleAttribute('data-hero-done', !self.isActive) }`, kde `trackEnd = () => first.getBoundingClientRect().bottom + scrollY + parseFloat(getComputedStyle(first).marginBlockEnd)`. Jsou to skutečné px, proto i na nízké obrazovce trasa končí, když list dorazí nahoru; na běžné je to `--hero-scroll`.
  4. Srovnání bez scrubu, aby otevření uprostřed stránky neproletělo přes obsah (scrub by jinak dobíhal 0,6 s): `tl.progress(st.progress)` hned po vytvoření, při každém `onRefresh` a v pasivním posluchači `scroll`, když se `scrollY` mezi dvěma událostmi změnil o víc než výšku okna. Prohlížeč totiž skáče na kotvu a obnovuje pozici až po spuštění skriptu.
  5. Fokus: `document.addEventListener('focusin', …)`: je-li cíl v `.sheet` a `scrollY < st.end`, pak `scrollTo({ top: st.end, behavior: 'instant' })` a `target.scrollIntoView({ block: 'nearest', behavior: 'instant' })`.
  V `Hero.astro` `<script>` importuje `../scripts/hero` (jeden tag; malý samostatný tag by Astro mohl vložit inline a CSP by ho zablokovala). CSS: `@media (scripting: enabled) and (prefers-reduced-motion: no-preference) { .first-screen:has(.hero) { margin-block-end: calc(var(--hero-scroll) - 100svh) } .first-screen:has(.hero) + .sheet { margin-block-start: calc(var(--edge-torn-depth) + var(--space-xl)) } }`, aby se list posunul o 20 svh už při prvním vykreslení a nevznikl posun rozložení.

- [ ] **Step 6: Spusť** `npx playwright test tests/shots/hero.spec.ts tests/shots/site.spec.ts tests/shots/motion.spec.ts`. Expected: PASS na všech projektech.

- [ ] **Step 7: Prohlédni průlet** na `lab/hero` po krocích 0, 25, 50, 75, 100 % trasy na 390 a 1440. List vyjíždí zpoza pláže, před mořem.

- [ ] **Step 8: Lint, vitest, commit** `feat: fly the collage apart on scroll with GSAP`.

---

### Task 5: Idle smyčky, plynoucí moře a přepínač pauzy

**Files:**
- Create: `frontend/src/scripts/motion-toggle.ts`
- Modify: `frontend/src/components/Hero.astro`, `frontend/src/components/hero/{HeroSun,HeroSea,HeroPalm,HeroCloud}.astro`, `frontend/src/i18n/cs.json`, `frontend/tests/shots/hero.spec.ts`

**Interfaces:**
- Consumes: `html.hero-anim`, `.first-screen[data-hero-done]` (Task 4); `HeroCloud.delayS`, `HeroLeaf.delayS` (Task 2).
- Produces: `html[data-motion="paused"]`; `<button class="hero__motion" aria-pressed hidden>` v `.hero__content`; klíč `localStorage` `motion-paused`; `export function motionPaused(): boolean` v `motion-toggle.ts` (Task 6).

**Smyčky** (všechny jen pod `html.hero-anim`, takže bez JS a při reduced motion nic neběží a není co pauzovat):

| Prvek | Vlastnost | Hodnota | Doba |
|---|---|---|---|
| `.hero-sea__track--front` | `translate` | `0` → `calc(-1 * var(--hero-sea-period))`, lineárně | `--loop-sea-front` |
| `.hero-sea__track--back` | `translate` | totéž | `--loop-sea-back` |
| `.hero-sea__bob` | `translate` | `0, -6px, 0, 6px, 0` osa y, `--ease-sway` | `--loop-bob` |
| `.hero-cloud--near` | `translate` | `-100%` → `100vw` lineárně, `animation-delay: var(--hero-cloud-delay)` | `--loop-drift-near` |
| `.hero-cloud--far` | `translate` | totéž | `--loop-drift-far` |
| `.hero-leaf` | `rotate` | `angle ∓ --sway-amp`, `--ease-sway`, vlastní fáze | `--loop-sway` |
| `.hero-sun__breathe` | `scale` | `1` → `--breathe-amp` alternate | `--loop-breathe` |
| `.hero-sun__rays` | `rotate` | `±--sway-amp-rays`, jen od 48 rem výš (rozpočet vrstev na telefonu) | `--loop-rays` |

Mraky nesmí mít kotvu na `left` závislou na scéně, startují vlevo a pozici dá `delay`. U moře se hýbe `.hero-sea__track` a `.m__lift` s maskou v něm stojí (R1). Pauza: `animation-play-state: var(--hero-play, running)`; `--hero-play: paused` pod `html[data-motion='paused']` a `.first-screen[data-hero-done]`.

- [ ] **Step 1: Napiš padající testy** v `hero.spec.ts`, `describe('the idle loops')`:
  - `everything named in DESIGN loops at its speed`: z `getAnimations({ subtree: true })` na `.first-screen`: 3× 70 s a 4× 120 s na mracích, 70 s a 120 s na moři, 8 s na bob, 3,5 s na listech (12 na 1440), 6 s, 12 s.
  - `the loops move only what the compositor can`: klíče všech `getKeyframes()` jen z `translate`, `rotate`, `scale`.
  - `the sea flows left, away from the clouds`: `translate` z `0` na zápornou hodnotu; mraky naopak.
  - `the sea tile repeats exactly on its period`: posun smyčky v px se rovná šířce `mask-size` a je `2 × --tex-size` (1024 px).
  - `the loop has no seam`: pauza, `currentTime = 0` a snímek `.hero-sea`, pak `currentTime = duration - 1`, snímek; přes `sharp` průměrný absolutní rozdíl ≤ 1,5 úrovně pro obě dráhy. Bez toho by se zrno nebo vlna při resetu viditelně posunuly.
  - `each leaf has its own phase`: `delay` listů jsou různé.
  - `at most 25 moving layers on a phone`: na 390 počet různých prvků v `.first-screen` s běžící animací nebo `will-change: transform` ≤ 25.
  - `loops stop when the hero has left`: na konci trasy 0 běžících, po návratu nahoru běží.
  - `the toggle stops and resumes the loops`: viditelné tlačítko „Zastavit animace“, `aria-pressed="false"`; klik: `html[data-motion=paused]`, všechny smyčky `paused`, text „Spustit animace“, `aria-pressed="true"`; druhý klik vrátí.
  - `a pause survives a reload and scrolling`: po reloadu pauza trvá; odjezd a návrat ji nezruší.
  - `the toggle works without storage`: `addInitScript` nechá `Storage.prototype.getItem/setItem` házet; přepínač funguje a v konzoli není chyba.
  - `the toggle is a real target out of the way` pro 320×568, 390×844, 844×390, 1440×900 (**Review Focus 3**): výška a šířka ≥ 44 px, ≥ 12 px od obou tlačítek a od sloganu, `click({ trial: true })` projde.
  - `no script, no toggle` v describe bez JS: tlačítko skryté. `reduced motion, no toggle`: taky skryté a žádná smyčka.

- [ ] **Step 2: Spusť.** Expected: FAIL.

- [ ] **Step 3: Implementuj smyčky a `motion-toggle.ts`.** Tlačítko má `hidden`; `motion-toggle.ts` nepotřebuje GSAP: přes `matchMedia('(prefers-reduced-motion: no-preference)')` a jeho událost `change` tlačítko odkrývá a skrývá. Importuje se první, takže `data-motion` je nastavené **před** přidáním `hero-anim` a smyčka ani na okamžik neběží (hlava se nemění, ADR 0005). Čtení i zápis `localStorage` v `try/catch`. `Hero.astro` skript: `import '../scripts/motion-toggle'; import '../scripts/hero';` v jediném tagu. Texty `cs.hero.zastavit` a `cs.hero.spustit`. Vzhled: `PaperButton variant="secondary"` jako `button`, `position: absolute; inset-block-end: var(--space-s); inset-inline-end: var(--space-s)` v `.first-screen`; `.hero__content` si dole nechá místo `calc(44px + 2 * var(--space-s))`. Pod `@media (max-height: 30rem)` leží v toku pod tlačítky.

- [ ] **Step 4: Spusť** `npx playwright test tests/shots/hero.spec.ts tests/shots/motion.spec.ts`. Expected: PASS. Je-li na 390 vrstev víc než 25, ruší se nejdřív zvláštní vrstva slunce, ne mraky ani moře.

- [ ] **Step 5: Podívej se na živý pohyb** na `lab/hero` v prohlížeči, ať moře plyne jako ve staré verzi. Rychlost lze doladit jen přes `--loop-sea-*`.

- [ ] **Step 6: Lint, vitest, commit** `feat: let the sea flow and add the pause toggle`.

---

### Task 6: Palma a kokos reagují na klepnutí

**Files:**
- Modify: `frontend/src/scripts/hero.ts`, `frontend/src/components/hero/HeroPalm.astro`, `frontend/tests/shots/hero.spec.ts`

**Interfaces:**
- Consumes: `motionPaused()` (Task 5).

**Hodnoty:** kmen `x: [-2, 2, -2, 2, 0]`, koruna `rotation: [-5, 5, -5, 5, 0]`, obojí 0,5 s. Kokosy dané palmy jednou: `y: 1.5 × výška okna, rotation: 180, autoAlpha: 0`, 1,5 s, `power2.in`, rozestup `--stagger`.

- [ ] **Step 1: Napiš padající testy** v `hero.spec.ts`, `describe('the reactions')`:
  - `tapping a palm shakes it`: `page.mouse.click` na kmen (na `mobile-390` `page.touchscreen.tap`): v rAF vzorkováno maximum `|tx|` kmene v `(0, 2.5]` a úhel koruny v `(0, 5.5]`; po 0,8 s identita.
  - `its coconuts fall once, the other palm keeps its own`: po 1,8 s jsou kokosy té palmy `visibility: hidden`, druhé palmy viditelné; druhé klepnutí palmou třese a kokosy nevrací.
  - `paused, nothing reacts`: po zastavení přepínačem klepnutí nezmění matici ani kokosy. `reduced motion, nothing reacts`: totéž s `emulateMedia`.
  - `decoration is never focused`: Tab přes celou hlavičku nikdy neskončí v `.hero-group`.
  - `the words win over the palm`: na 320×568 klik na tlačítka `.hero__actions` trefí tlačítko, ne palmu.
  - `a wheel over a palm still scrolls`: `page.mouse.wheel` nad palmou změní `scrollY`; posluchač nevolá `preventDefault`.
  - `clouds let every tap through`: `.hero-cloud` má `pointer-events: none`.
  - `a pointer shows only where a mouse is`: `cursor: pointer` na palmě jen pod `(hover: hover)`.

- [ ] **Step 2: Spusť.** Expected: FAIL.

- [ ] **Step 3: Implementuj.** Jeden `click` posluchač na `.hero-group--front` s delegací přes `closest()`, uvnitř větve matchMedia a s návratem, když `motionPaused()`. Skupina má `pointer-events: none`, jen `.hero-palm` `auto`. Hodnoty z tabulky jako `keyframes` GSAP. Třesení přeruší předchozí (`overwrite: 'auto'`), kokosy nese `WeakSet` použitých palem. GSAP píše do `transform`, CSS smyčka do `translate`/`rotate`: skládají se samy.

- [ ] **Step 4: Spusť** `npx playwright test tests/shots/hero.spec.ts`. Expected: PASS na všech projektech. Zkontroluj rozpočet JS (`site.spec.ts`, `the landing page keeps its budget`).

- [ ] **Step 5: Lint, vitest, commit** `feat: shake the palm and drop its coconuts`.

---

### Task 7: Tematická vrstva: slovo a rekvizita v hero

**Files:**
- Create: `frontend/src/theme/types.ts`, `frontend/src/theme/current.ts`, `frontend/src/theme/current.test.ts`, `frontend/src/theme/2027/index.ts`, `frontend/src/theme/2027/HeroProp.astro`, `frontend/src/theme/2027/shapes/ship.svg`
- Modify: `frontend/astro.config.ts`, `frontend/src/layouts/Layout.astro`, `frontend/src/styles/base.css`, `frontend/src/components/materials/shapes.ts`, `frontend/src/components/materials/Paper.astro`, `frontend/src/components/materials/Cardboard.astro`, `frontend/src/components/Hero.astro`, `frontend/src/pages/index.astro`, `frontend/src/lab/hero.astro`, `frontend/tools/site-check.ts`, `frontend/tools/site-check.test.ts`, `frontend/tests/shots/hero.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  // theme/types.ts
  export interface YearTheme { rok: number; draft: boolean; slovo?: string }
  // theme/current.ts: swapping a year's theme changes the lines below, and nothing else
  export { theme } from './2027/index';
  export { default as HeroProp } from './2027/HeroProp.astro';
  export function themeShown(t = theme, showDrafts = isLabEnabled(import.meta.env.LAB_ENABLED)): boolean; // !t.draft || showDrafts
  // components/materials/shapes.ts: the encoder shapeDataUri already uses, for the theme's own shapes
  export function svgDataUri(svg: string): string;
  ```
- Atribut `data-theme-sample` na každém kořeni ukázkového prvku, dokud `theme.draft`.
- `--font-face-theme` z Astro Fonts API. Pirata One má jen řez 400, tučné se nikdy nevyrábí.

**Ukázkové téma:** `{ rok: 2027, draft: true, slovo: '2027' }`. Slovo je číslo ročníku, protože DESIGN to dovoluje („Černá perla“ nebo „2027“) a nic neprozrazuje. Rekvizita je loď s roztrženou plachtou, ručně kreslené SVG s rovnými střihy a uložené v `theme/2027/shapes/`, přes `Paper cutout={svgDataUri(ship)}` (`import ship from './shapes/ship.svg?raw'`), `lift={2}`. Ne `?url`: Vite malé SVG vloží jako nekódovaný data URI s uvozovkami a nekotvený `url(…)` v `Paper` by se rozbil. Proto `cutout` v `Paper` a `Cardboard` přechází na `url("…")`.

- [ ] **Step 1: Napiš padající testy:**
  - `current.test.ts`: `themeShown({ rok: 2027, draft: true }, false)` je `false`, s `true` je `true`, `themeShown({ rok: 2027, draft: false }, false)` je `true`; `the sample theme stays a draft until the owner brings a real one`: `theme.draft === true` (záměrná pojistka, po dodání tématu se změní).
  - `site-check.test.ts`: HTML s `data-theme-sample` je problém `<path>: sample theme`.
  - `hero.spec.ts`, `describe('the year in the hero')` (lab build): `.theme-word` je pod `h1` a mimo něj, `h1` zůstává jeden; `[...document.fonts].some((f) => /Pirata/.test(f.family) && f.status === 'loaded')`; prvek rekvizity je uvnitř `.hero-sea__bob`, tedy se houpe s mořem; na 1024 a 1440 se neprotíná s `.hero__slogan` ani `.hero__actions`, na 390 je skrytý (`display: none`, méně prvků na telefonu, DESIGN § Layout); do `.hero-group--back` patří, takže text nikdy nezakryje.
  - `the production build shows no theme`: `readFileSync('node_modules/.cache/dist-prod/index.html')` neobsahuje `theme-word`, `data-theme-sample`, `Pirata`.

- [ ] **Step 2: Spusť.** Expected: FAIL.

- [ ] **Step 3: Implementuj.** `astro.config.ts`: Pirata One, řez 400, subsety `latin` a `latin-ext`, `--font-face-theme`. `Layout.astro`: `{themeShown() && <Font cssVariable="--font-face-theme" />}` bez `preload`, takže preload zůstává jeden. `base.css`: `.theme-word { font-family: var(--font-face-theme, var(--font-theme)), … }`. `index.astro` předá `slovo={themeShown() ? theme.slovo : undefined}` a `<HeroProp slot="prop" />` jen při `themeShown()`. `checkBuiltSite` přidá hlášení.

- [ ] **Step 4: Spusť** `npx vitest run` a `npx playwright test tests/shots/hero.spec.ts tests/shots/site.spec.ts`. Expected: PASS. CSS rozpočet ≤ 25 kB stále platí.

- [ ] **Step 5: Lint, commit** `feat: add the year's theme layer and keep the sample out of production`.

---

### Task 8: Sekce Příběh v průtrhu a uzavření dokumentace

**Files:**
- Create: `frontend/src/theme/2027/Pribeh.astro`, `frontend/src/theme/2027/shapes/{compass,flag-a,flag-b,chest}.svg`, `frontend/src/components/sections/LandingSheets.astro`
- Modify: `frontend/src/theme/current.ts`, `frontend/src/pages/index.astro`, `frontend/tests/shots/site.spec.ts`, `PRODUCT.md`, `CLAUDE.md`, `CHANGELOG.md`, `docs/obsah-chybi.md`, `frontend/src/styles/README.md`

**Interfaces:**
- Consumes: `theme`, `themeShown` (Task 7); `Rip` z `materials/Rip.astro` (slot výchozí v díře, slot `over` přes okraj).
- Produces: `current.ts` přidá `export { default as Pribeh } from './2027/Pribeh.astro';`. `LandingSheets.astro` props `{ story: boolean }`, sloty `before`, `after`, `story`: se `story` vykreslí `Sheet(before) + story + Sheet(after)`, bez něj jeden `Sheet(before + after)`.

**Proč dva listy:** průtrh je díra ve **stole**, `Rip` je full-bleed a stůl je skutečný `body` (DESIGN § Components). Díra uprostřed listu by nedávala smysl, takže list se kolem ní rozdělí a pořadí zůstává jako v `PRODUCT.md`: `#den`, pak Příběh, pak `#tym`. Bez tématu je stránka jeden list jako dnes.

**Obsah (ukázka):** nadpis `h2.theme-word` „Příběh ročníku“, věta „Tady bude příběh ročníku. Téma a text dodá majitel.“, `DraftNote` (hlídá ji `site-check`) a `data-theme-sample` na kořeni. Karta `parchment` zastrčená pod horní hranou díry; mapa (`Paper color="parchment" edge="deckle" lift={3}`, inline SVG s tečkovanou trasou a X v `aria-hidden`) ve slotu `over` přes spodní hranu; kompas, dvě vlajky a truhla přes `Paper cutout`. Styly převezmi z `.lab-collage` v `src/lab/lab.css`; na stránce není `.lab` s odsazením, takže `margin-inline: -4px` a koncové pásy mimo obrazovku.

- [ ] **Step 1: Napiš padající testy** (`describe('the story')`):
  - `the story lies between the day and the team`: pořadí v DOM `#den` < `#pribeh` < `#tym`; `.sheet` jsou dva, `#pribeh` mezi nimi.
  - `one rip, full bleed`: `.rip` je jedna; `.rip__hole` sahá od ≤ 0 do ≥ šířky okna; `scrollWidth ≤ clientWidth` na 320, 390, 1024, 1440.
  - `the card is tucked under the tear and the map lies across the edge`: vršek karty je nad vrškem díry, spodek mapy pod spodkem díry.
  - `the words lie on paper`: text `#pribeh` je uvnitř `.m-paper`; nadpis má `Pirata One`, navazuje v úrovni (`how the page reads` to hlídá) a je vidět poznámka „Návrh, čeká na potvrzení“.
  - `the theme says nothing it was not given`: `#pribeh` neobsahuje žádné jiné věty než zástupné (přesná shoda textu).
  - `the production page stays one sheet`: `dist-prod/index.html` má jeden `.sheet`, žádné `rip`, `pribeh`.
  - Stávající `three materials on a screen at most`, `every internal link and anchor resolves` a `tests/shots/hardware.spec.ts` musí projít i s Příběhem.

- [ ] **Step 2: Spusť.** Expected: FAIL.

- [ ] **Step 3: Implementuj** `Pribeh.astro`, SVG prvky a `LandingSheets`, v `index.astro` přesuň sekce do slotů `before` (`EventCard`, `Quote`, `AboutCamp`, `DayTimeline`) a `after` (zbytek), `Pribeh` do `story` jen při `themeShown()`. Obal `.landing` se svými styly se přesune do `LandingSheets`, v každém listu jeden.

- [ ] **Step 4: Spusť** celou sadu z `frontend/`: `npm run -s lint`, `npx vitest run`, `npm run -s shots`, `npx @google/design.md lint ../DESIGN.md`. Expected: vše zelené.

- [ ] **Step 5: Podívej se** na `/` v dev režimu na 390, 1024 a 1440, od koláže přes Příběh po patičku, a porovnej snímek produkčního buildu, kde Příběh není.

- [ ] **Step 6: Dokumentace.**
  - `PRODUCT.md`: fáze 2 „2B hotovo“. `CLAUDE.md` § Kde co je: `src/components/hero/`, `src/theme/` a věta „výměna tématu je `theme/current.ts`; dokud `draft`, web téma neukazuje“.
  - `CHANGELOG.md` `[Unreleased]`: co přibylo. `docs/obsah-chybi.md`: nová část **Téma ročníku** (název, slovo do hero, text Příběhu, 6–10 prvků; bez nich web téma neukazuje). `src/styles/README.md`: `--hero-*`, `--z-hero-content`.

- [ ] **Step 7: Commit** `feat: tell the year's story in a rip in the table`.

---

### Task 9: Počasí z Borače v koláži

Přidáno za běhu na přání majitele (2026-11-09). Open-Meteo: zdarma pro neziskové weby bez reklamy a předplatného, licence CC BY 4.0. Borač: `49.40082, 16.36111`.

**Files:**
- Create: `frontend/tools/fetch-weather.mjs`, `frontend/tools/fetch-weather.test.ts`, `frontend/src/scripts/weather.ts`, `frontend/src/scripts/weather.test.ts`, `frontend/src/components/hero/HeroWeather.astro`, `frontend/tests/shots/weather.spec.ts`, `docs/adr/0007-weather-from-borac.md`
- Modify: `frontend/src/lib/hero-scene.ts`, `frontend/src/components/Hero.astro`, `frontend/src/components/SiteFooter.astro`, `frontend/src/lab/hero.astro`, `frontend/src/pages/index.astro`, `frontend/src/styles/tokens.css`, `frontend/tools/serve-dist.mjs`, `ops/nginx/nginx.conf`, `Makefile`, `.gitignore`, `DESIGN.md`, `PRODUCT.md`, `CHANGELOG.md`, `docs/ops/deploy.md`, `docs/ops/security.md`

**Interfaces:**
- Consumes: `.first-screen`, `.hero-cloud`, `.hero-sky`, `.hero-sun`, `--hero-play` (Tasky 3 a 5); `svgDataUri` (Task 7).
- Produces:
  ```ts
  // scripts/weather.ts
  export interface Weather { cas: string; teplota: number; kod: number; oblacnost: number; vitr: number; den: boolean }
  export type Srazky = 'dest' | 'snih' | 'bourka' | 'mlha';
  export interface WeatherScene { mraky: number; zatazeno: boolean; srazky?: Srazky; noc: boolean; vitr: number; popis: string }
  export function parseWeather(json: unknown, now: Date): Weather | undefined; // malformed, older than 3 h or newer than now + 5 min → undefined
  export function weatherScene(w: Weather): WeatherScene;
  export function applyWeather(first: HTMLElement, w: Weather): void;
  export function loadWeather(first: HTMLElement): Promise<void>; // reads first.dataset.weatherSource, does nothing without it
  ```
  ```js
  // tools/fetch-weather.mjs, no dependencies, the VPS timer in plan 2C runs it
  export async function fetchWeather(fetchFn = fetch) // → Weather, throws on HTTP error or bad data
  export async function writeWeather(out, fetchFn = fetch) // temp file + rename, a failure leaves the old file
  ```
- `Hero.astro` prop `weatherSource?: string`; `index.astro` předá `/weather.json`, `lab/hero` nic a nasazuje vzorky sám přes `/lab/hero/?pocasi=<název>`.

**Tok dat:** prohlížeč nikdy nevolá třetí stranu. Časovač na VPS (2C) každých 30 minut zapíše `weather.json`, nginx ho podává ze stejného původu s `Cache-Control: max-age=300`. Když soubor ještě není, nginx vrátí 204 (žádný 404 v konzoli) a `serve-dist.mjs` to napodobí. `connect-src 'self'` ani hash v `<head>` se nemění.

**Mapování** (`oblacnost` je `cloud_cover`, `kod` je WMO `weather_code`):

| Vstup | Výstup |
|---|---|
| `oblacnost` | `mraky = round(oblacnost / 100 × 7)`; popis `< 20` jasno, `< 70` polojasno, `< 90` oblačno, jinak zataženo; `zatazeno` od 90 |
| `kod` 45, 48 | `srazky: 'mlha'`, popis „mlha“ |
| `kod` 51–67, 80–82 | `srazky: 'dest'`, popis „déšť“, `zatazeno` |
| `kod` 71–77, 85, 86 | `srazky: 'snih'`, popis „sníh“, `zatazeno` |
| `kod` 95–99 | `srazky: 'bourka'`, popis „bouřka“, `zatazeno` |
| `den: false` | `noc: true` |
| `vitr` (km/h) | `vitr = clamp(0.6 + vitr / 20, 0.6, 2.5)` jako `playbackRate` smyček mraků a listů |

**Co se v koláži změní:** skryté jsou mraky od indexu `mraky` dál (`hidden`; v `heroScene` jdou první ty s `phone: true`). Při `zatazeno` tmavší obloha a schované slunce. `.hero-rain` a `.hero-snow` jsou po jedné vrstvě (na desktopu dvou) s dlaždicí `Paper cutout={svgDataUri(weatherTile(kind, seed))}`, smyčka `translate` o přesně jednu výšku dlaždice, `animation-play-state: var(--hero-play)`. Bouřka je déšť a jeden statický papírový blesk `sun`, **žádné blikání** (WCAG 2.3.1). Mlha je statický průsvitný pruh papíru nad mořem. Noc jen v hero, ne celá stránka: obloha `deep`, měsíc místo slunce, statické hvězdy, `--color-focus-ring: var(--paper-sun)` na `.first-screen`. Štítek `Paper` vlevo dole: „V Borači teď: 18 °C, polojasno“, absolutně, takže nic neposune. Bez platných dat zůstává koláž, jak je, a štítek skrytý.

- [ ] **Step 1: Napiš padající testy** `fetch-weather.test.ts` s podstrčeným `fetch`:
  - `it asks for Borač`: URL obsahuje `latitude=49.40082`, `longitude=16.36111`, `current=` s `temperature_2m,weather_code,cloud_cover,wind_speed_10m,is_day`, `timeformat=unixtime`.
  - `it keeps only what the page needs`: literálová odpověď se zvláštními poli dá přesně `{ cas, teplota, kod, oblacnost, vitr, den }`.
  - `a bad answer writes nothing`: HTTP 500 i `weather_code: "x"` vyhodí chybu a dřívější soubor zůstane beze změny.

- [ ] **Step 2: Napiš padající testy** `weather.test.ts`: každý řádek tabulky jako literál (`kod 0, oblacnost 0` → `mraky 0`, „jasno“; `kod 2, oblacnost 50` → `mraky 4`, „polojasno“; `kod 3, oblacnost 100` → `mraky 7`, `zatazeno`; `kod 61` → `dest`; `kod 66` → `dest`; `kod 71` → `snih`; `kod 95` → `bourka`; `kod 45` → `mlha`; neznámý `kod 42` bez `srazky`; `den false` → `noc`; `vitr 0` → 0,6, `vitr 20` → 1,6, `vitr 100` → 2,5). `parseWeather`: platný vstup projde; chybějící pole, `kod` jako text, `oblacnost 140`, `cas` starý 3 h 1 min a `cas` z budoucnosti o 6 min dají `undefined`. Do `hero-scene.test.ts`: `the clouds a phone shows come first`.

- [ ] **Step 3: Spusť** `npx vitest run tools/fetch-weather.test.ts src/scripts/weather.test.ts src/lib/hero-scene.test.ts`. Expected: FAIL. **Implementuj** obě pure části a znovu spusť. Expected: PASS.

- [ ] **Step 4: Napiš padající testy** `weather.spec.ts`, data přes `page.route('**/weather.json', …)` s `cas` podle aktuálního času:
  - `without data the collage stays as it is`: 204, poškozený JSON a data staré 4 h: 7 mraků na 1440, slunce vidět, štítek skrytý, žádná chyba v konzoli.
  - `a clear sky has no clouds`, `an overcast sky has all seven and no sun`.
  - `half the sky is half the clouds on a phone too`: `oblacnost 50` na 390 nikdy víc než 4 viditelné.
  - `rain falls, and stops with the toggle`: `.hero-rain` viditelná a běží `translate` o výšku dlaždice; po pauze `paused`; `the rain tile has no seam` jako u moře.
  - `reduced motion keeps the weather but stills it`: déšť vidět, žádná animace.
  - `snow`, `fog`, `a storm has a bolt and never flashes`: žádný klíč `opacity` ve smyčkách ani přepínání viditelnosti.
  - `the night sky`: `den false`: obloha `deep`, měsíc vidět, slunce ne; fokus na tlačítku má obrys `--paper-sun`; štítek i tlačítka čitelné, jsou na papíru.
  - `the label says what the data says`: „V Borači teď: 18 °C, polojasno“, nepřekrývá tlačítka ani přepínač (≥ 12 px) na 320, 390, 844×390, 1440.
  - `wind speeds the clouds and the leaves`: `playbackRate` odpovídá tabulce; moře a slunce zůstávají na 1.
  - `the browser never asks a third party`: `page.on('request')` za celé načtení jen stejný původ a žádné porušení CSP.
  - `weather moves nothing`: součet `layout-shift` ≤ 0,05 při příchodu dat.
  - `at most 25 moving layers in rain on a phone`.
  - `the source of the weather is credited`: odkaz na `https://open-meteo.com/` v patičce.

- [ ] **Step 5: Spusť.** Expected: FAIL. **Implementuj** `HeroWeather`, `weatherTile`, měsíc, blesk, štítek, `applyWeather`, `loadWeather`, 204 v `serve-dist.mjs` a v `nginx.conf`. `Hero.astro` skript importuje `../scripts/weather` ve stejném tagu. `lab/hero` má odkazy na všechny stavy pro oko majitele.

- [ ] **Step 6: Spusť** `npx playwright test tests/shots/weather.spec.ts tests/shots/hero.spec.ts tests/shots/site.spec.ts`. Expected: PASS, rozpočet JS a CSS drží.

- [ ] **Step 7: Podívej se** na všechny stavy na `lab/hero` na 390 a 1440 a jednou zkus skutečná data: `make weather` (zapíše gitignorovaný `frontend/public/weather.json`).

- [ ] **Step 8: Dokumentace.** ADR 0007 (proč server a ne prohlížeč, 204, 3 hodiny, noc jen v hero). `DESIGN.md`: odstavec o počasí v § Motion a hero prvcích v § Shapes. `docs/ops/deploy.md`: časovač pro 2C. `docs/ops/security.md`: odchozí volání z VPS, whitelisting polí. `PRODUCT.md`, `CHANGELOG.md`, `Makefile` (`make weather`).

- [ ] **Step 9: Spusť** celou sadu (`npm run -s lint`, `npx vitest run`, `npm run -s shots`, `npx @google/design.md lint ../DESIGN.md`). Expected: vše zelené. **Commit** `feat: show the real weather at Borač in the collage`.

---

## Připomínky majitele z noci 2026-11-09 (Tasky 10 až 14)

Majitel prošel výsledek a odešel spát s pokynem pracovat dál samostatně. Pořadí provádění: 10, 9 (rozšířený), 11, 12, 13, 8, finální revize. Landing page má přednost, ostatní stránky se teď neladí. Galerie se teď nepředělává (viz Task 13, jen zápis do `PRODUCT.md`).

Rozhodnutí, která z připomínek plynou a platí pro všechny tasky níž:

- **Stíny drží se sluncem.** Stín padá doprava dolů, takže slunce musí být vlevo nahoře, ne vpravo. Fáze dne přesměrují `--light-dx/dy` na `html`, takže všechny stíny na webu sledují slunce (ráno slunce nízko vlevo, večer nízko vpravo a stín se otočí doleva).
- **Parallax mraků.** Blízké mraky jsou velké, rychlé a nahoře; vzdálené malé, pomalé a níž. Každý mrak má vlastní rychlost. Vzdálené leží za logem, blízké přes logo. Mrak se rodí celý mimo okno a mizí celý mimo okno.
- **Záře** u slunce a měsíce je statický radiální spád na pseudoprvku, žádný filtr.
- **Klepnutí na palmu se ruší**, stejně jako dřív u mraků.

### Task 10: Hero po připomínkách: scéna, logo, mraky, odchod

**Files:**
- Modify: `frontend/src/components/Hero.astro`, `frontend/src/components/hero/{HeroCloud,HeroPalm,HeroSea,HeroSun}.astro`, `frontend/src/components/brand/Logo.astro`, `frontend/src/lib/hero-scene.ts`, `frontend/src/scripts/hero.ts`, `frontend/src/styles/tokens.css`, `frontend/src/theme/2027/HeroProp.astro`, `frontend/tools/generate-edges.ts`, `DESIGN.md`
- Create: `frontend/src/components/hero/HeroCamp.astro`, `frontend/src/components/hero/HeroBoat.astro`
- Test: `frontend/tests/shots/hero.spec.ts`, `frontend/tests/shots/brand.spec.ts`, `frontend/src/lib/hero-scene.test.ts`, `frontend/tools/sea-tile.test.ts`

- [ ] **Step 1: Padající testy:** `clouds are born and die outside the window` (na začátku i konci smyčky je mrak se stínem celý mimo okno), `no two clouds share a speed, the big ones are faster` (`hero-scene`), `the logo lies between far and near clouds`, `the logo has no board in the hero`, `the crown grows out of the top of the trunk` (na obou palmách), `the boat and the ship sit in the water` (spodek trupu je pod nejnižším bodem hladiny předního moře), `the back sea always shows between the sky and the front sea` (geometrie dlaždic), `the sun stands on the side the shadows fall from`, `sky, sea and sun stay behind the sheet`, `the front fades slowly` (průhlednost popředí klesá po více než 30 % dráhy), `nothing of the front lies over the sheet at the end`, `a palm does not answer a tap`, `a phone has fewer pieces`.
- [ ] **Step 2: Spusť.** Expected: FAIL.
- [ ] **Step 3: Implementuj.** Slunce vlevo; `--light-x` podle něj. Vzdálené mraky do zadní skupiny, blízké do přední, logo mezi nimi, slogan a tlačítka nad vším. Logo v hero je vystřižené z černého papíru s tenkým světlým okrajem, bez kartonu. Přední moře sytější, zadní vždy nad ním. Stan a ohniště na pláži, loďka na moři (mimo telefon). Telefon: tři mraky, jedna palma, bez stanu, ohně a loďky. Odchod: `sky`, `sun`, `sea` zůstávají (bez `autoAlpha`), popředí mizí pomalu.
- [ ] **Step 4: Spusť, prohlédni na 390, 1024, 1440.** Commit `feat: rebuild the hero scene after the owner's review`.

### Task 11: Světlý a tmavý režim kliknutím na slunce

**Files:**
- Modify: `frontend/src/scripts/head.inline.js`, `ops/nginx/security-headers.conf`, `frontend/tools/csp.test.ts`, `frontend/tools/serve-dist.mjs` (hash), `frontend/src/styles/tokens.css`, `frontend/src/styles/base.css`, `frontend/src/components/hero/HeroSun.astro`, `frontend/src/components/SiteNav.astro`, `frontend/src/components/PaperMenu.astro`, `frontend/src/i18n/cs.json`, `DESIGN.md`, `CLAUDE.md`
- Create: `frontend/src/components/LightingToggle.astro`, `frontend/src/components/hero/HeroMoon.astro`, `frontend/tests/shots/lighting.spec.ts`, `frontend/tools/night-contrast.test.ts`, `docs/adr/0008-lighting-and-phases.md`

Hlavní skript (nový ADR zvedá limit) před vykreslením nastaví `data-lighting` (`day`/`night`), `data-phase` (`morning`/`day`/`evening`/`night`) a `data-season` podle hodin a tabulky východů a západů po měsících; delegovaný klik na `[data-lighting-toggle]` přepne režim. Volba platí do dalšího střídání dne a noci (hraje si s tím hlavně dítě, nesmí to uvíznout natrvalo). Noc = papíry jako v měsíčním světle: tmavé tokeny `--night-*`, světlý text, nadpisy bez dlaždice fixy.

- [ ] Testy: `a click on the sun drops it and raises the moon`, `the choice lasts until the next change of day and night`, `by night the page starts dark`, `every text pair at night reads` (kontrast z tokenů), `shadows follow the phase`, `the toggle is a real button, reachable by keyboard`, `no script: day`, CSP bez porušení.
- [ ] Commit `feat: switch day and night by clicking the sun`.

### Task 12: Navigace, pruh a patička

**Files:** `frontend/src/components/SiteNav.astro`, `frontend/src/components/NoticeBar.astro`, `frontend/src/components/SiteFooter.astro`, `frontend/src/i18n/cs.json`, `frontend/tests/shots/site.spec.ts`, `DESIGN.md`.

Pruh už není karton: je to stejný papír jako menu a navazuje na něj rovnou hranou, roztržený je až jeho spodek. Nahoře má menu rovnou hranu, při scrollu se utrhne (animace svázaná se scrollem, jen `translate`, bez JS; prohlížeč bez podpory má menu roztržené pořád). Patička: palma vpravo, jméno autora webu, poděkování Claude jen v komentáři v HTML.

- [ ] Testy: `the notice continues the bar`, `the top of the page has a straight edge, a scrolled page a torn one`, `the palm stands on the right`, `the author is named in the footer`.
- [ ] Commit `feat: join the notice to the bar and tear the bar off on scroll`.

### Task 13: Výkon a střídmá landing page

**Files:** Create `frontend/src/scripts/perf.ts`, `frontend/src/scripts/perf.test.ts`. Modify `frontend/src/scripts/motion-toggle.ts`, `frontend/src/scripts/hero.ts`, `frontend/src/pages/index.astro`, `frontend/src/pages/pro-rodice/index.astro`, `frontend/src/lib/content.ts`, `PRODUCT.md`, `DESIGN.md`, testy.

Slabý prohlížeč (málo paměti nebo jader, Save-Data, nebo naměřených méně než 25 snímků za sekundu) si animace vypne sám, volbu návštěvníka to nepřebije. Landing se zkrátí k rozložení staré verze: karta akce, O táboře vedle Dne, hlavní vedoucí, galerie, odkazy; rodiče a FAQ na `/pro-rodice/`. Do `PRODUCT.md` backlog: galerie jako fotoalbum (kniha) s připíchnutými instaxy a kinofilmem, přepínač na lehký prohlížeč a stahování; přístroje (dron, GoPro) patří mimo sbírku fotek.

- [ ] Testy: `a weak browser stops the loops by itself`, `the visitor's choice wins`, `frames below 25 fps count as weak` (čistá funkce), `the landing is short` (výška stránky ≤ 6× výška okna na 1440), odkazy a kotvy dál platí.
- [ ] Commit `feat: stop the motion on a weak browser and shorten the landing page`.

### Rozšíření Tasku 9

Vedle tabulky počasí: `fetch-weather` bere i `vychod` a `zapad` (Open-Meteo `daily=sunrise,sunset`). Fáze dne ráno, den, večer a noc se počítají z nich: ráno od půl hodiny před východem do dvou hodin po něm, večer od dvou hodin před západem do půl hodiny po něm. Roční doby podle data: léto (a jaro), podzim (rezavé listy, padající papírové listí), zima (pláž pod sněhem, ocelové moře, tlumené listy). Bez dat fáze a sezóna zůstanou z hodin a kalendáře.
