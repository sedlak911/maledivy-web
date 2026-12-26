---
version: alpha
name: Maledivy Papír
description: Designový jazyk webu dětského tábora DT Maledivy. Vše je vystřižený, texturovaný papír položený na jednom velkém listu, s jedním zdrojem světla. Trvalý jazyk ostrova plus vyměnitelná tematická vrstva ročníku.
colors:
  # klíčové (pro spec design.md): primary = inkoust nadpisů, secondary = CTA žlutá
  primary: "#12304A"
  secondary: "#F6C445"
  # papíry (primitivní)
  paper-cream: "#FBF3E0"
  paper-parchment: "#F3E3BF"
  paper-sand: "#E8CFA0"
  paper-sky: "#CBE8EE"
  paper-sea: "#9FD3DC"
  # moře v hero: sytá laguna, ať se nepere s bledou oblohou
  paper-lagoon: "#4FA3BA"
  # logo v hero: vystřižené z černého papíru
  paper-logo: "#241812"
  # měsíc a tónování oblohy ráno a večer
  paper-moon: "#F4EFD9"
  paper-dawn: "#F7D6C1"
  paper-dusk: "#F0A67A"
  paper-deep: "#173F5F"
  paper-sun: "#F6C445"
  paper-palm: "#5FA05A"
  paper-palm-dark: "#2F6B35"
  paper-coral: "#D8453A"
  paper-coral-text: "#C23B30"
  paper-wine: "#7A1F3D"
  paper-wood: "#8A5A33"
  paper-rim: "#FFFBF2"
  paper-gloss: "#FDFCF7"
  paper-kraft: "#C49A6C"
  # lístečky na velkém listu (ADR 0017): čtyři vlastní tóny, bledá žlutá není paper-sun
  paper-note-yellow: "#F9DFA3"
  paper-note-sky: "#CBE8EE"
  paper-note-white: "#FDFCF7"
  paper-note-brown: "#D9B98F"
  # plasty (objekty, ne papír): pouzdro GoPro, rám ovladače dronu
  plastic-graphite: "#3B3D40"
  plastic-graphite-dark: "#26282A"
  # kov (hardware): teplá ocel sponek
  metal-steel: "#A8A196"
  metal-steel-dark: "#6E675E"
  # film: tmavý podklad pozitivu, skoro černá s teplým nádechem stolu
  film-base: "#1A1613"
  # inkousty
  ink: "#2B1D14"
  ink-soft: "#5A4636"
  ink-navy: "#12304A"
  ink-danger: "#85241C"
  # roční doby a zatažené nebe v hero
  season-autumn: "#C9822B"
  season-autumn-dark: "#8E3F1C"
  season-winter-palm: "#6C8F7A"
  season-winter-palm-dark: "#3E5C4E"
  season-snow: "#F1F4F5"
  season-steel: "#6F9BAD"
  season-overcast: "#AEB9C0"
  # obloha v hero ve dne (review P31): sytější než bledý paper-sky, který nesou lístky s textem; v noci platí night-paper-sky
  hero-sky: "#9CCFE6"
  # jaro (review P16): okvětní lístky a světlejší denní obloha
  season-blossom: "#F2C4CE"
  season-spring-sky: "#DDF0F2"
  # slova na žlutém tlačítku jsou tmavá i v noci
  ink-on-cta: "#2B1D14"
  # popisek na bradě tisku je psaný na jeho lesklém papíře, který zůstává světlý i v noci (night-ink-on-gloss)
  ink-on-gloss: "#5A4636"
  # noc: papíry v měsíčním světle, html[data-lighting="night"] v tokens.css je dosadí za denní
  night-paper-cream: "#1E2937"
  night-paper-parchment: "#283648"
  night-paper-sand: "#57534A"
  night-paper-sky: "#13243D"
  night-paper-sea: "#2B5A74"
  night-paper-lagoon: "#1D4A66"
  night-paper-deep: "#0D2233"
  night-paper-sun: "#EDBC40"
  night-paper-palm: "#356B42"
  night-paper-palm-dark: "#1E4A2C"
  night-paper-coral: "#B8423A"
  night-paper-coral-text: "#AD3A30"
  night-paper-wine: "#651D37"
  night-paper-wood: "#5B432E"
  night-paper-rim: "#46546A"
  night-paper-gloss: "#C8D3E2"
  night-paper-kraft: "#7A6247"
  night-paper-note-yellow: "#4A4636"
  night-paper-note-sky: "#2A4560"
  night-paper-note-white: "#38465A"
  night-paper-note-brown: "#4A3B2C"
  night-ink: "#EEE7D8"
  night-ink-soft: "#BFC3C6"
  night-ink-navy: "#CFE3F3"
  night-ink-danger: "#F3A99F"
  night-camp: "#E39AAF"
  night-ink-on-gloss: "#3F4654"
  night-on-dark: "#FBF3E0"
  # sémantické
  text: "{colors.ink}"
  text-muted: "{colors.ink-soft}"
  heading: "{colors.ink-navy}"
  link: "{colors.ink-navy}"
  surface: "{colors.paper-cream}"
  surface-alt: "{colors.paper-parchment}"
  cta: "{colors.paper-sun}"
  on-cta: "{colors.ink}"
  on-dark: "{colors.paper-cream}"
  danger: "{colors.ink-danger}"
  camp: "{colors.paper-wine}"
  focus-ring: "{colors.ink-navy}"
  focus-ring-on-dark: "{colors.paper-sun}"
  shadow: "rgb(60 38 20)"
# fontSize = hodnota na desktopu (1280 px+). Fluidní clamp() hodnoty pro mobil jsou v sekci Typography a v tokens.css.
typography:
  display-hero:
    fontFamily: Caveat Brush
    fontSize: 7.5rem
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: 0.01em
  display-lg:
    fontFamily: Caveat Brush
    fontSize: 5.5rem
    fontWeight: 400
    lineHeight: 1.05
  display-md:
    fontFamily: Caveat Brush
    fontSize: 3.5rem
    fontWeight: 400
    lineHeight: 1.05
  display-sm:
    fontFamily: Caveat Brush
    fontSize: 2.5rem
    fontWeight: 400
    lineHeight: 1.1
  note:
    fontFamily: Caveat
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: Nunito
    fontSize: 1.1875rem
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: Nunito
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  ui:
    fontFamily: Nunito
    fontSize: 1.0625rem
    fontWeight: 700
    lineHeight: 1.35
  theme-word:
    fontFamily: Caveat Brush
    fontSize: 5.5rem
    fontWeight: 400
    lineHeight: 1.0
rounded:
  none: 0px
  soft: 3px
  print: 8px
  pill: 999px
spacing:
  3xs: 4px
  2xs: 8px
  xs: 12px
  s: 16px
  m: 24px
  l: 32px
  xl: 48px
  2xl: 64px
  3xl: 96px
components:
  button-primary:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.on-cta}"
    typography: "{typography.ui}"
    rounded: "{rounded.none}"
    padding: 14px 28px
  button-primary-hover:
    backgroundColor: "{colors.cta}"
    textColor: "{colors.on-cta}"
  button-secondary:
    backgroundColor: "{colors.paper-cream}"
    textColor: "{colors.ink-navy}"
    typography: "{typography.ui}"
    rounded: "{rounded.none}"
    padding: 14px 28px
  button-on-dark:
    backgroundColor: "{colors.paper-sun}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    padding: 14px 28px
  page:
    backgroundColor: "{colors.paper-cream}"
    textColor: "{colors.text}"
  sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    padding: 48px 24px
  card-parchment:
    backgroundColor: "{colors.surface-alt}"
    textColor: "{colors.text}"
    padding: 24px
  card-dark:
    backgroundColor: "{colors.paper-deep}"
    textColor: "{colors.on-dark}"
    padding: 24px
  # lístečky na velkém listu (ADR 0017), v noci night-paper-note-*; na telefonu padding 24px
  paper-note-yellow:
    backgroundColor: "{colors.paper-note-yellow}"
    textColor: "{colors.text}"
    padding: 32px
  paper-note-sky:
    backgroundColor: "{colors.paper-note-sky}"
    textColor: "{colors.text}"
    padding: 32px
  paper-note-white:
    backgroundColor: "{colors.paper-note-white}"
    textColor: "{colors.text}"
    padding: 32px
  paper-note-brown:
    backgroundColor: "{colors.paper-note-brown}"
    textColor: "{colors.text}"
    padding: 32px
  badge-sticker:
    backgroundColor: "{colors.paper-sun}"
    textColor: "{colors.ink}"
    typography: "{typography.note}"
    rounded: "{rounded.pill}"
    padding: 6px 14px
  stamp:
    backgroundColor: "{colors.paper-cream}"
    textColor: "{colors.paper-coral-text}"
    typography: "{typography.display-sm}"
  caption:
    backgroundColor: "{colors.paper-cream}"
    textColor: "{colors.text-muted}"
    typography: "{typography.note}"
  divider-waves:
    backgroundColor: "{colors.paper-sea}"
    textColor: "{colors.ink}"
    height: 48px
  # hero vrstvy: barva papíru každé vrstvy (lift viz Elevation & Depth)
  hero-sky:
    backgroundColor: "{colors.paper-sky}"
    textColor: "{colors.ink}"
  hero-sea:
    backgroundColor: "{colors.paper-sea}"
    textColor: "{colors.ink}"
  hero-beach:
    backgroundColor: "{colors.paper-sand}"
    textColor: "{colors.ink}"
  hero-palm-leaf:
    backgroundColor: "{colors.paper-palm}"
    textColor: "{colors.ink}"
  hero-palm-leaf-back:
    backgroundColor: "{colors.paper-palm-dark}"
    textColor: "{colors.on-dark}"
  hero-palm-trunk:
    backgroundColor: "{colors.paper-wood}"
    textColor: "{colors.on-dark}"
  torn-edge-rim:
    backgroundColor: "{colors.paper-rim}"
    textColor: "{colors.ink}"
    width: 3px
  cardboard:
    backgroundColor: "{colors.paper-kraft}"
    textColor: "{colors.ink}"
  gopro-case:
    backgroundColor: "{colors.plastic-graphite}"
    textColor: "{colors.on-dark}"
  drone-bezel:
    backgroundColor: "{colors.plastic-graphite-dark}"
    textColor: "{colors.on-dark}"
  film-strip:
    backgroundColor: "{colors.film-base}"
    textColor: "{colors.paper-sand}"
  hardware-clip:
    backgroundColor: "{colors.metal-steel}"
    textColor: "{colors.ink}"
  hardware-clip-shade:
    backgroundColor: "{colors.metal-steel-dark}"
    textColor: "{colors.on-dark}"
  instax-frame:
    # coated print: no grain, gloss from --light-*
    backgroundColor: "{colors.paper-gloss}"
    textColor: "{colors.text-muted}"
    typography: "{typography.note}"
  form-error:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.danger}"
    typography: "{typography.body-sm}"
  hero-flag:
    # decorative flag on the mast, never carries text
    backgroundColor: "{colors.paper-coral}"
  shadow-layer:
    # the only shadow colour; alpha per lift level, see Elevation & Depth
    backgroundColor: "{colors.shadow}"
    textColor: "{colors.on-dark}"
  flag-theme:
    # vlajka je dekorace bez textu; pokud nese nápis, používá text-safe coral
    backgroundColor: "{colors.paper-coral-text}"
    textColor: "{colors.on-dark}"
  seal-theme:
    backgroundColor: "{colors.paper-wine}"
    textColor: "{colors.on-dark}"
  input:
    backgroundColor: "{colors.paper-cream}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    height: 48px
    padding: 10px 12px
  nav:
    backgroundColor: "{colors.paper-cream}"
    textColor: "{colors.ink-navy}"
    typography: "{typography.ui}"
    height: 72px
  footer:
    backgroundColor: "{colors.paper-deep}"
    textColor: "{colors.on-dark}"
    typography: "{typography.body-sm}"
---

## Overview

**Koncept: velký list plný vystřiženého papíru.** Celý web je koláž na jednom velkém krémovém listu (list = `body`, cream s tečkovanou texturou recyklovaného papíru, ADR 0016) s jedním světlem zleva shora. Každý prvek je kus barevného, texturovaného papíru nebo kartonu vystřižený nůžkami nebo utržený rukou a položený na jiný papír. Mezi papíry leží skutečné věci: lesklé instax fotky, náhled z ovladače dronu, záběr z GoPro. Hloubku dělají stíny, ne gradienty. Písmo je psané fixem na papír. Nic není skleněné, nic nesvítí (kromě odlesku na fotce), nic nemá zaoblené rohy „z designového kitu“. Materiály jsou vyjmenované v sekci Materials a je jich málo.

Web je pro rodiče, kteří rozhodují, a děti, které se těší. Papír je dětský materiál, který rodiče znají ze školky a z tvoření doma: působí poctivě, ručně, bez marketingu. To je důvod, proč je to správný jazyk pro malý neziskový tábor, a proč se nesmí zvrhnout v kýč (viz Do's and Don'ts).

**Jedna odvaha, zbytek klid.** Hero je jediná věc, která smí být velkolepá: čtyřvrstvá papírová koláž ostrova, která se při scrollu rozletí a zpoza pláže vyjede velký list s obsahem (ADR 0012, 0016). Všechno pod hero je klidný krémový list papíru s čitelným textem a malými papírovými detaily (páska, kolíček, razítko). Žádná sekce pod hero se nesnaží hero překonat.

**Trvalý jazyk + tematická vrstva.** Ostrov, moře, pláž, palmy, slunce, mraky a papír jsou trvalé. Téma roku (2027: Černá perla, piráti vs. koruna) je samostatná vrstva s vyhrazenými sloty, která se každý rok vymění bez změny systému (sekce Tematická vrstva).

**Principy**
1. Vše je papír. Tvar vzniká vystřižením podle cesty, ne `border-radius`.
2. Jedno světlo, jeden systém stínů. Výška papíru nad stolem (`lift` 0–5) řídí stín, parallax i pořadí vrstev.
3. Text je čitelný. Ručně psané fonty jen na nadpisy a poznámky, body text v Nunito na světlém papíru s jemnou texturou.
4. Pohyb jen tam, kde vypráví. Hero má jednu choreografii, idle smyčky jsou pomalé a vypínatelné, sekce se neobjevují „fade-and-slide“.
5. Náklon je škála, ne náhoda. Každý prvek má náklon ze čtyř kroků přiřazený při buildu ze seedu.
6. Rodič najde fakta bez hledání. Papír nikdy nestojí mezi rodičem a cenou, termínem nebo přihláškou.

## Colors

Paleta vychází ze skutečných barevných papírů ze starého dema (`default-*.jpg`) a z barev tropického ostrova. Barvy jsou mírně ztlumené, jako papír z papírnictví, ne neon. Na jedné stránce používáme nejvýš 6–8 papírů; jádro je **cream + sand + sky + deep + coral + sun**.

- **paper-cream `#FBF3E0`** je hlavní list s obsahem. Teplá krémová, ne čistě bílá; bílou nikde nepoužíváme jako plochu.
- Velký list, na kterém leží celá stránka, je `paper-cream` s tečkovanou texturou recyklovaného papíru (ADR 0016, § Paper & Texture, Velký list); v noci `night-paper-cream`. Stůl pod ním už není.
- **paper-parchment `#F3E3BF`** je zažloutlý papír pro dopis rodičům, mapu a karty, které mají působit „starší“.
- **paper-sand `#E8CFA0`** je pláž, patka pláže v hero, záložky.
- **paper-sky `#CBE8EE`** a **paper-sea `#9FD3DC`** jsou nebe, mraky a vlny. Obloha v hero je ve dne sytější **hero-sky `#9CCFE6`** s viditelným vláknem papíru (dlaždice `fibre` na síle 0,9, review P31); bledý `paper-sky` zůstává lístkům s textem. V noci platí `night-paper-sky`, na jaře světlejší `season-spring-sky`. Moře má vždy minimálně dva tónové kroky (světlejší vpředu, tmavší vzadu), jako vrstvený papír. V hero je přední tón **paper-lagoon `#4FA3BA`**: bledé `sea` se slévalo s oblohou a jejich hranice vypadala jako šev mezi dvěma obrázky. Zadní tón vždy vykukuje mezi oblohou a předním.
- **paper-deep `#173F5F`** je hlubina, noční varianta, tmavé karty a patička. Spolu s `wine` je to plocha pro světlý text: `deep` na patičce a tmavých kartách, `wine` na obálkách alb na polici.
- **paper-sun `#F6C445`** je slunce **a jediná barva CTA**. Jediná sytá žlutá na stránce, aby tlačítko „Přihlásit dítě“ bylo vždy jedno na první pohled. Výjimka je bledý lísteček `paper-note-yellow` (ADR 0017): zřetelně světlejší než `sun` (rozdíl relativní jasnosti ≥ 0,15), jen pro lístečky, a žluté tlačítko nikdy neleží na něm ani vedle něj.
- **Lístečky na velkém listu** (ADR 0017) mají čtyři vlastní tóny. **paper-note-yellow `#F9DFA3`** (45 % `sun` v `cream`), **paper-note-sky `#CBE8EE`** (jako `sky`), **paper-note-white `#FDFCF7`** (jako `gloss`) a **paper-note-brown `#D9B98F`**; v noci `night-paper-note-*` (`#4A4636`, `#2A4560`, `#38465A`, `#4A3B2C`). Ink, ink-soft a ink-navy na nich čtou ≥ 4,77 : 1 ve dne, noční inkousty ≥ 5,33 : 1. Od listu se tón liší aspoň 1,15 : 1; jen bílý ve dne 1,08 : 1, a ten od listu odliší stín a páska. Hlídá to `tools/night-contrast.test.ts`.
- **paper-palm `#5FA05A` / paper-palm-dark `#2F6B35`** jsou listy palem a „hotovo“ stavy.
- **paper-coral `#D8453A`** je vlajka, razítko, chyba. Pro razítka, obrysy a anotace používáme tmavší **paper-coral-text `#C23B30`** (na cream jen 4,8 : 1, proto nikdy jako běžný text). Chybové hlášky a jiný červený text mají vlastní inkoust **ink-danger `#85241C`** (sémantické `danger`; 8,4 : 1 na cream, 7,3 na parchment).
- **paper-wine `#7A1F3D`** je **táborová bordó** (ADR 0041): trička vedoucích, karton pod logem, vlaječky ročníků, pásky, pečeť, závěsy kina. Kde má barva tábora být čára nebo tečka na listu (podtržení stránky, kde právě jste, zvolený štítek, puntíky roku), čte se `color-camp`: ve dne `paper-wine`, v noci světlejší `night-camp`, aby na tmavém listu nezmizela. Bordó není barva tlačítek (ta je žlutá) ani chyb (`ink-danger`). **paper-wood `#8A5A33`** je kmen, truhla, provaz.
- **paper-rim `#FFFBF2`** je bílé jádro utrženého okraje. Objevuje se jen jako 2–3 px lem za utrženým papírem.
- **ink `#2B1D14`** je teplá černá na text; čistou `#000` nepoužíváme. **ink-soft** je doplňkový text, **ink-navy** jsou nadpisy a odkazy na světlém papíru. **ink-on-gloss `#5A4636`** je popisek na bradě instaxu: píše se na lesklý papír tisku, který zůstává světlý i v noci, takže má vlastní noční inkoust `night-ink-on-gloss` `#3F4654` (ve dne 8,7 : 1, v noci 6,3 : 1 na `night-paper-gloss`; hlídá to `tools/night-contrast.test.ts`).

**Kontrast (WCAG 2.x, spočteno):** ink na cream 14,7 : 1, na parchment 12,8, na sand 10,8, na sky 12,7, na sea 10,0, na sun 10,0. Cream na deep 9,9, na wine 9,1, na coral-text 4,8, na wood 5,3. Ink na palm 5,2 (jen AA, bez navy). Bílý text na coral `#D8453A` je 4,3 a na sea 3,7, proto na ně nikdy nepíšeme body text.

**Pravidla**
- Textura ubírá 10–25 % efektivního kontrastu. Body text proto jen na cream/parchment/sand se silou grainu ≤ 0,15 a kontrastem ≥ 7 : 1 před texturou.
- Na deep a wine vždy cream text (wine je textová plocha na obálkách alb, viz Police, a na vlaječkách ročníků). Na coral a wood vždy cream text a jen krátké nápisy ≥ 20 px.
- Tenké ručně psané fonty (Caveat ve váze 400, Amatic SC) potřebují ≥ 9 : 1 a velikost ≥ 28 px.
- Stín je teplý hnědý `rgb(60 38 20 / α)`, nikdy černý. Výjimky jsou dvě, obě kvůli povrchu, který je sám skoro tak tmavý jako ten stín: viz § Elevation & Depth.

## Typography

Tři rodiny, tři role, všechny s **ověřenou plnou českou diakritikou** (ěščřžýáíéůúďťňó i verzálky). Testovací věta pro každou změnu fontu: *„Příliš žluťoučký kůň úpěl ďábelské ódy.“* Kontrolujeme háčky na ď/ť (apostrofový tvar), kroužek na ů a kolize diakritiky při těsném řádkování.

- **Caveat Brush** (display, 400). Fix na papíře. H1–H3, čísla na kartě turnusu, nadpisy sekcí. Má jen jednu váhu; nikdy `font-weight: bold` (faux bold je ošklivý). Ručně psané písmo má nízkou střední výšku, proto display škála běží ~1,25× větší než u sans.
- **Caveat** (note, 600). Tužka na okraji. Poznámky, popisky fotek, citace rodičů, „co bude dál“, ručně psané šipky a popisky. Nikdy pro odstavce delší než 3 řádky. Načítáme jednu statickou váhu (600), ne variabilní soubor (71 kB).
- **Nunito** (body + ui). Čitelný, kulatý, teplý. Veškerý body text, formuláře, FAQ, tabulky, tlačítka (700). Rodič čte na mobilu; minimum 17 px, řádkování 1,6, šířka řádku ≤ 65 znaků.

**Fluidní škála** (hodnoty v YAML jsou desktopové maximum; v `tokens.css` platí tyto `clamp()` od 360 px do 1280 px):

| token | clamp |
|---|---|
| display-hero | `clamp(3.5rem, 2.4rem + 5.2vw, 7.5rem)` |
| display-lg / theme-word | `clamp(3rem, 2.2rem + 3.6vw, 5.5rem)` |
| display-md | `clamp(2.25rem, 1.8rem + 2vw, 3.5rem)` |
| display-sm | `clamp(1.75rem, 1.5rem + 1.1vw, 2.5rem)` |
| note | `clamp(1.25rem, 1.15rem + 0.45vw, 1.5rem)` |
| body | `clamp(1.0625rem, 1rem + 0.3vw, 1.1875rem)` |
| body-sm | `clamp(0.9375rem, 0.9rem + 0.2vw, 1rem)` |
| ui | `clamp(1rem, 0.95rem + 0.2vw, 1.0625rem)` |
- **Tematický font ročníku** (theme-word, pro 2027 Pirata One). Pouze slot tematické vrstvy: jedno slovo v hero (název příběhu, nikdy rok: review P8) a nadpis sekce Příběh. Nikde jinde. Font patří tématu, ne tokenům: jméno je v `theme/<rok>/index.ts` (`font`), `astro.config.ts` ho registruje a `Layout` načítá jen při zobrazeném tématu. Token `theme-word` proto nese záložní Caveat Brush. Dokud je téma koncept, produkční sestavení jméno fontu ani jeho soubory neobsahuje, jinak build selže (`tools/site-check.ts`). Při změně tématu se font vymění nebo zůstane prázdný.

Ze starého dema zůstávají Amatic SC a Pangolin **jen jako volitelné akcenty**: Amatic SC na krátké nápisy ≥ 32 px (razítko, „2027“), Pangolin není potřeba a nenačítá se.

**Pravidla**
- Nadpisy mohou mít náklon `tilt-xs` (±0,5°), nikdy víc. Body text má náklon 0.
- Žádné verzálky jako „eyebrow“ popisky nad nadpisy, žádný `letter-spacing` na verzálkách jako dekorace. Verzálky má jen Amatic SC svou povahou.
- Nezdůrazňujeme jedno slovo v nadpisu jinou barvou nebo kurzívou. Tematické slovo v hero je výjimka a je samostatný řádek, ne zvýraznění ve větě.
- Odkazy v textu: ink-navy, podtržení `text-decoration-thickness: 2px`, `text-underline-offset: 3px`. Na hover, klávesnicový fokus i stisk se podtržení hned vymění za ručně kreslenou vlnovku (dlaždice `underline-{1,2,3}.svg`, tah 1,5 px, barva zapečená z `colors.link`, na tmavém papíru `underline-on-dark-*` z `colors.on-dark`, varianty se střídají přes `:nth-of-type`, takže fungují i v Markdownu), bez přechodu; nic jiného se nehýbe a odkaz přes dva řádky drží vlnku na obou. Odkaz v rozhraní (`.ui-link`, menu, patička) je v klidu bez čáry a vlnka se do něj prolne (`opacity`, `--dur-fast`). Vlnka `.ui-link` má vlastních 6 px pod textem, takže leží uvnitř obrysu fokusu, a prst má kolem odkazu 44 px bez ohledu na velikost písma. Tlačítko a odkazovaná fotka (`.m__link`) vlnku nemají.
- Fonty self-hostované jako WOFF2 s českým subsetem (`U+0020-007E, U+00A0-00FF, U+0100-017F, U+2013-2014, U+2018-201E, U+2026, U+20AC`), `font-display: swap`, size-adjusted fallback (Astro Fonts API; pro Nunito ručně v `base.css`, změřený na češtině, protože Astro počítá šířku podle angličtiny). Preload jen fontu H1. Rozpočet ≤ 3 rodiny, ≤ 120 kB.

Testovaná písma, která **selhávají** na češtině a nesmí se použít: Rye, Jolly Lodger, Fredericka the Great, Lilita One, Fredoka, Sniglet, Permanent Marker, Rock Salt, Gochi Hand, Architects Daughter.

**Fixové nadpisy.** Všechny `display-*` jsou psané fixou: spodní plná výplň `ink-navy`, nad ní neprůhledná dlaždice `marker-1024` se zapečenými vlasy opotřebeného hrotu, nad ní navy závoj udávající sílu (hero a lg 1,0, md 0,8, sm 0,5), vše ořezané glyfy přes `background-clip: text`, a plný navy lem `-webkit-text-stroke: 0.012em` (fix je tmavší na okrajích tahu; bez lemu to vypadá jako vzorová výplň). Text zůstává textem, jde vybrat (`::selection` cream na navy), plná výplň se vykreslí v prvním snímku a nečeká na dlaždici. Dlaždice je **výjimka z pravidla `hard-light`**: je už smíchaná s barvou nadpisu, protože WebKit do roku 2026 ignoroval `background-blend-mode` pod `background-clip: text` a šedá dlaždice dávala šedý text s kontrastem 3 : 1; změna `ink-navy` proto znamená `npm run textures`. Vlasy jen zesvětlují (strop +10 úrovní, ≥ 70 % plochy prostý inkoust), jsou dlouhé 0,6–1,6 em a tenké 0,008–0,02 em, zobrazení na 8 em, takže škálují s písmem; každý nadpis může mít vlastní posun přes `markerStyle(seed)` (`--marker-offset`). Kontrast: **nejhorší pixel souboru, který stránka načítá, je ≥ 7 : 1** i na parchmentu se zrnem −3, a platí pro tenhle soubor včetně přestřelů ztrátové komprese (až +6 nad strop), proto strop +10. Blok je v `base.css` pod `@supports (background-clip: text) and (paint-order: stroke fill)` a `@media screen and (forced-colors: none)`: tisk, vysoký kontrast a starší prohlížeče mají plný `color` bez čehokoli k vracení. Fixa píše jen uvnitř rámečku nadpisu: slovu, které přečnívá, chybí na konci výplň a zbude z něj obrys. Kde je sloupec užší než slovo (pět lístečků dne vedle sebe), řídí velikost sloupec (`min(var(--display-sm), 25cqi)`), ne okno.

Bez textury: **`.flat-ink`** (ruční výjimka: `.stamp`, `theme-word`, čísla na kartě turnusu) a **každý nadpis uvnitř `.on-dark`** (automaticky; bílý fix je krycí lakový popisovač). `.on-dark` zároveň přepíná `--color-heading` na `color-on-dark`; světlý kus položený na tmavém papíru (`.m` bez vlastního `.on-dark`) se vrací k `ink-navy`, ale texturu nemá. Poznámky (Caveat) textura nemají: tenké tahy by zešedly. Potomek nadpisu (`small`, `a`, `em`) dostane zpět plnou `--color-heading`, protože průhledná barva se dědí. Nikdy `text-shadow` ani runtime `feTurbulence` na nadpisu. Padding 0,25 em / 0,1 em se záporným marginem drží háčky a dotahy uvnitř ořezu, vnější odsazení nadpisu proto dávej přes `gap` rodiče, ne přes `margin` (přepsaný margin přidá 0,25 em); `main` má `overflow-x: clip`, aby záporný margin u kraje nevyrobil vodorovný posuvník.

## Layout

**Metafora: jeden velký list papíru** (ADR 0016). Stránka je jeden list přes celou šířku okna (`body` a obal `.page-sheet` kolem obsahu, oba se stejným pozadím, § Paper & Texture, Velký list); nic pod ním není vidět. Na stránce s hero list vyjede mezi mořem a pláží s natrženým horním okrajem a scénu zakryje (§ Motion); jinde začíná hned pod navigací. Obsah leží v jednom sloupci (`.sheet`, max 72 rem) přímo na listu, bez vlastního papíru. Sekce nejsou samostatné karty v mřížce; jsou to odstavce na jednom listu, oddělené prostorem a drobnými papírovými prvky (páska, kolíček, razítko, lísteček), případně jednou utrženou linkou. Výjimkou je hlavní stránka: její bloky jsou lístečky přilepené na listu v mřížce (§ Components, Lístečky).

```
┌──────────────────────────────────────────────┐
│ nav: [logo]            O táboře … [Přihlásit]│  ← papírový proužek s utrženým spodkem
├──────────────────────────────────────────────┤
│   ☁        ☀                  ☁              │
│                                              │
│          MALEDIVY                            │  ← hero: 4 vrstvy papíru, 100svh, bez roku (P8)
│     pro zážitky na celý život …              │
│     [Přihlásit dítě] [Informace pro rodiče]  │
│ 🌴~~~~~~~~ pláž ~~~~~~~~~~~~~~~~~~~~~~~~ 🌴  │
│ ≈≈≈≈≈≈≈≈≈≈≈ moře ≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈≈ │
├~~~~~~~~~~~~~~~~ utržený okraj ~~~~~~~~~~~~~~~┤
│ ┌──▬▬────────────┐ ┌─────────▬▬────────────┐ │  ← list .sheet, max 72rem: lístečky v mřížce
│ │ Dětský tábor   │ │ karta turnusu         │ │
│ │ Maledivy …     │ │ termín, místo, cena … │ │
│ └────────────────┘ └───────────────────────┘ │
│                       [Zeptat se na termín]  │
│ ┌──▬▬────────────┐ ┌───────────────────────┐ │
│ │ bod (žlutý)    │ │ bod (modrý)           │ │
│ └────────────────┘ └───────────────────────┘ │
│                                 [Více o nás] │
│ galerie, nejnovější aktualita …              │
└──────────────────────────────────────────────┘
```

- **Šířka:** `.sheet` max 72 rem, vnitřní odsazení `max(24px, 4vw)`. Textové sloupce max 65 ch. Na desktopu dvousloupcové sekce (text + fotka/papírový prvek), na mobilu jeden sloupec, prvek pod textem.
- **Podstránky** (`/pro-rodice/`, `/kontakt/`, `/clanky/`, `/akce/…`, `/galerie/…`): jeden list `.sheet` bez hero, `h1` na začátku listu. Sekce na listu dělí `gap` mřížky listu, ne vlastní `margin`.
- **První obrazovka:** navigace, notifikační pruh a hero dohromady končí přesně na ohybu (`.first-screen`), ať je pruh zobrazený, nebo ne. Koláž leží pod navigací i pruhem.
- **Zarovnání:** text vlevo. Na střed jen hero a krátké samostatné věty (citace, „co bude dál“). Nikdy justified.
- **Vertikální rytmus:** mezi sekcemi `3xl` (96 px, fluidně až 120), uvnitř sekce `l`–`xl`. Mezery jsou větší než obvykle, protože papírové prvky potřebují vzduch, aby nepůsobily jako nepořádek.
- **Overlap je povolen a žádoucí:** fotka s páskou může přesahovat okraj textového bloku o `m`, razítko přes roh karty, mascot vykukující z okraje listu. Vždy maximálně jeden přesah na sekci.
- **Mřížka není vidět.** Prvky sedí na 8 px mřížce, ale náklon ±1–2,5° a přesahy ji schovají. Dva sousední prvky nikdy nemají stejný náklon ani stejné znaménko.
- **Mobil nejdřív.** Hero na mobilu má jen tři mraky a jednu palmu, bez stanu, ohně a loďky, text na vlastním papírovém štítku. Používáme `svh`/`lvh`, ne `vh`. Žádný horizontální scroll. Minimální cíl dotyku 44 × 44 px.
- **Navigace:** papírový proužek cream s utrženým spodním okrajem, logo vlevo (vede na úvod), vpravo Tábor <rok>, Nástěnka, Fotogalerie, O nás a Informace, žluté „Přihláška“ vždy viditelné (sticky). Informace nejsou stránka: spustí čtyři kartony na provázcích (Kontakty, Ke stažení, Pro rodiče, Kokosy). Pod 1200 px a na mobilu menu jako papír, který spadne dolů; položky zavěšené na provázku, Informace jako nadpis nad svými čtyřmi odkazy (viz Components).

## Elevation & Depth

Jediný zdroj světla **vlevo nahoře**, stín padá vpravo dolů. Výška papíru nad stolem je celé číslo **lift 0–5** a řídí tři věci naráz: stín, rychlost parallaxu v hero (`depth`) a pásmo z-indexu.

| lift | Co to je | Stín: kontaktní + ambientní (ambientní posun = D × `--light-dx/dy`) | depth | Pohyb? |
|---|---|---|---|---|
| 0 | velký list, obloha, položený list | jen hrana `0 0 .5px α.18` + tloušťka listu na odvrácené straně `0,5·(dx,dy) px α.16` (box: `0 0 0 .5px α.10`) | 0,05 | — |
| 1 | papír přilepený na papír (štítek, tabulka) | `0 0 .5px α.30` + D 2 px, blur 2 px, α.24 | 0,15 | ano |
| 2 | karta, tlačítko v klidu, moře | `0 .5px 1px α.28` + D 4 px, blur 4 px, α.26 | 0,30 | ano |
| 3 | pláž, zvednuté tlačítko (hover), fotka s páskou | `0 .5px 1.5px α.26` + D 7 px, blur 7 px, α.28 | 0,50 | ano |
| 4 | palmy, mraky vpředu, otevřený dialog | `0 1px 2px α.24` + D 10 px, blur 12 px, α.24 | 0,75 | **jen statické** |
| 5 | prvek „vytržený ze stránky“ (maskot, lightbox) | `0 1px 3px α.20` + D 18 px, blur 22 px, α.26 | 1,00 | **jen statické** |

- Barva stínu `rgb(60 38 20)` (teplá hnědá). Pure black stín prozradí, že to není papír. Na tmavém papíru by ale teplý stín skoro nic neubral (navy o 4 úrovně, stůl o 44), kus by tam neměl výšku a tmavý papír by četl jako horní vrstva. Co leží na tmavém papíru (`.on-dark`, a všechno ve slotu `over` přes tmavý průtrh), proto stíní `--shadow-on-dark-rgb` `rgb(18 14 12)`: přes průtrh s α × 0,88, takže stůl vypadá stejně a navy ztmavne dvakrát víc. Co leží na světlém kusu v tmavé díře, stíní zase teplou hnědou. Druhá výjimka je `--plastic-shade-rgb` na grafitu přístroje.
- Dvě vrstvy: **kontaktní** stín je všesměrový (papír se dotýká stolu i na osvětlené straně, jinak horní a levá hrana krémového listu zmizí v krémovém stole) a měkký **ambientní** stín je vržený podél jednotkového vektoru `--light-dx: .55` / `--light-dy: .85` (doprava dolů, ne svisle — svislý stín je „UI karta“). Jen ambientní vypadá jako plovoucí karta, jen kontaktní jako samolepka. Papír potřebuje oba. Hodnoty D/blur/α rostou s každým liftem, aby byl rozdíl 1 → 2 → 3 čitelný.
- Ambientní rozostření je od liftu 3 nejvýš 0,6 × D jako σ `drop-shadow` (box-shadow dvojče ≈ 1–1,2 × D: 7 / 12 / 22 px): měkčí stín přetékal i na osvětlenou stranu a vypadal jako UI karta. Každá alfa je násobená `--shadow-gain` (1 na stole, 1,6 uvnitř tmavého papíru `.on-dark`, kde hnědý stín .22 na námořnické modři skoro nebyl vidět).
- Tabulka uvádí hodnoty `box-shadow`. Dvojčata `drop-shadow()` nesou **poloviční blur** (v Chromiu je to směrodatná odchylka, ne velikost rozostření), aby obě vypadaly stejně; test `tools/tokens-css.test.ts` to hlídá.
- **Rozmazání ≤ 10 px na čemkoli, co se hýbe.** Vrstvy lift 4–5 se proto hýbou jen jako celek ve statickém wrapperu (viz Build).
- Papír, karton (listy i tvary) a přístroje nesou stín jako `filter: drop-shadow` (`--lift-N`) na **statickém** wrapperu `.m__lift` — list má nůžkový `clip-path`, který by `box-shadow` zrušil, a přístroj má siluetu z několika dílů. Rámeček instaxu zůstává obdélník a používá `box-shadow` dvojče `--sheet-lift-N` ze stejných čísel (test `tools/tokens-css.test.ts`). Tlačítko má stín na statickém `span.paper-button__lift` stejně jako materiál.
- Hover zvedá o jeden lift (2 → 3) a posouvá ke světlu (`translate: var(--lift-shift)`). Stisk vrací na lift 1 a posouvá od světla (`--press-shift`). Nic jiného se při hoveru nemění (žádná změna barvy, žádný glow).
- **Stín je relativní.** Kus, který leží na jiném kusu, vrhá stín jen o rozdíl výšek: `onLift` je lift podkladu a třída `cast-N` = lift − onLift vybírá stín (kus na vyšším podkladu, než je sám, je chyba buildu) (`--lift-N` / `--sheet-lift-N`); `lift-N` zůstává pro z-pořadí a `depth` hero parallaxu (fáze B; dnes z něj žádné CSS nečte). Přesahuje-li kus přes stůl víc než 25 % své plochy, platí Δ ke stolu (`onLift={0}`). Fotka (lift 3) na kartě (lift 2) má `onLift={2}` a vrhá stín liftu 1 (2 px); na stole by tatáž fotka vrhala plný lift 3. Štítek na kartonu (lift 4) s `onLift={4}` vrhá jen hranu liftu 0. Bez `onLift` vrhá kus na kartě stín jako na stole a plave nad ní.
- Z-pásma: `hero-back 0`, `hero-logo 1`, `hero-front 2`, `hero-content 3`, `sheet 4`, `nav 10`, `dialog 20`. List leží nad vším, co mizí: papír není průsvitný, duch palmy přes obsah je chyba. Uvnitř pásma rozhoduje lift.

**Den a noc.** Režim je `html[data-lighting]` (`day`, `night`), fáze dne `html[data-phase]` (`morning`, `day`, `evening`, `night`), roční doba `html[data-season]`; před vykreslením je nastaví hlavní skript podle hodin a tabulky východů a západů (ADR 0008), počasí je pak zpřesní skutečnými časy z Borače. Hlavní stránka, která se ukáže znovu po chvíli (Zpět z mezipaměti prohlížeče, karta otevřená přes západ slunce), spočítá vzhled, fázi a roční dobu znovu podle toho, co je právě uloženo (i Animace a zavřená oznámení), a počasí, na které se ptala před víc než půlhodinou, načte znovu; údaj starší než 3 hodiny zmizí i se štítkem, jako by se stránka načetla znovu (code review K7). Ze Zpět se ukáže rovnou ve správném vzhledu, bez prolnutí. Po Zpět z mezipaměti tohle platí na každé stránce webu: hlavový skript znovu přečte uložený vzhled, volbu slunce, Animace a zavřená oznámení a znovu spočítá hodiny (ADR 0025). Kartu otevřenou přes západ slunce a skutečné slunce z počasí dohání jen hlavní stránka. V noci je web tmavý, ve dne světlý; Vzhled v nastavení (§ Components → Nastavení) určí základ: podle slunce, den, nebo noc; klik na slunce v hero ho dočasně překlopí, do příští změny základu a nejdéle 16,7 h (ADR 0020). Slunce zapadne za moře a měsíc z něj vyjde, obojí jen přechod `translate`, a to po oblouku (review P17): kus, který odchází, trochu poskočí a jako hozený míč zapadne stranou (slunce doprava, měsíc doleva), druhý po chvilce (`dur-base`) vyjde stejnou cestou zpět, lehce přestřelí a dosedne. Svislá cesta je přechod na samotném kusu (`ease-hop` dolů, `ease-settle` nahoru), vodorovná přechod na obalu kolem něj (cestou dolů rovnoměrný, nahoru `ease-glide`); dohromady kreslí oblouk, `dur-arc` 1,4 s. Kus, který vychází, obojím na konci zpomalí do klidu a nikdy se nezasekne na místě (majitel 2026-11-10). Přepínač pod tím stojí na místě. **Stíny drží se sluncem:** ve dne stojí slunce vlevo nahoře a stín padá doprava dolů; ráno je slunce nízko vlevo (`--light-dx 0.82`, delší stín), večer nízko vpravo a všechny stíny webu se otočí doleva (`--light-dx −0.82`). Ráno a večer tónuje oblohu `paper-dawn` a `paper-dusk`. V noci jsou všechny papíry `night-paper-*` (stejná jména tokenů, komponenty o noci nevědí), velký list je tmavý `night-paper-cream`, slova světlá (`night-ink*`, kontrast hlídá `tools/night-contrast.test.ts`), nadpisy bez dlaždice fixy, slova na žlutém tlačítku zůstávají tmavá (`ink-on-cta`), logo v hero je světlé, mraky šedé, na obloze hvězdy a oheň u stanu svítí.

**Osvětlení jako vrstva (příprava na noc).** Vše, co souvisí se světlem, je oddělená skupina tokenů `--light-*` nastavená na `html[data-lighting="day"]`: `--light-x`, `--light-y` (poloha světla nad stránkou pro odlesky), `--light-dx`, `--light-dy` (směr vrhání stínu), `--light-rgb: 253 252 247` (barva světla = `paper-gloss`; žádný literál `255 255 255`), `--light-gloss: 1` (síla odlesků), `--light-length: 1` (násobí každé ambientní D; nízký měsíc nebo lampa stín prodlouží), `--shadow-rgb`. Odvozené hodnoty se deklarují na `*, ::before, ::after` jako lift tokeny, aby je lokální přepis `--light-dx/dy` přepočítal u kusu: `--light-angle: atan2(dx, −dy)` (≈ 147°, směr spádů; nahradil každé `135deg`), `--light-angle-local` = `--light-angle` minus náklon kusu (odraz jednoho světla se s kusem neotáčí), `--spec-x/--spec-y` = střed − L × 22 % (odlesk na kopulích a drátech), `--lift-shift` = −2 px × L (hover posouvá kus ke světlu, ne nahoru), `--face-left-light`/`--face-bottom-light` = 0,78 ± 0,2·L (fazety kartonu). **Nic nečte světlo napevno** (`tools/light-audit.test.ts`); jedinou výjimkou jsou dlaždice zapečené pro denní světlo (reliéf papíru, pásy průtrhu), které by jiné světlo dostaly jako zrcadlenou sadu. Slunce v hero je slot `hero-light-source`, který může nést i měsíc; světlo je *za* sluncem, kartonové slunce je tedy samo osvětlené vlevo nahoře a vrhá stín jako každý papír. Tokeny světla se nikdy neanimují. **Lokální světlo (kontrakt `.lit-by`, zatím se nestaví; lampička na liště o cookies, ADR 0011 a 0026, je jen malovaný přechod a `--light-*` nepřepisuje):** třída `.lit-by` přepíše `--light-x/y/dx/dy/rgb/length` pro svůj podstrom, takže papírová lampička nad kartou osvětlí kartu a všechny odvozené tokeny se přepočítají samy; noc = jedna statická ztmavující vrstva přes stránku s dírami v masce v místech lamp + `.lit-by` na osvětlených kusech. Lab má fixture `#light-flip` s `--light-dx: −.55`, kde se musí obrátit každý stín, zkosení, odlesk i stínování páček (Playwright to měří). Na telefonu může pozdější fáze `--light-x`/`--light-y` posouvat podle `DeviceOrientation` (pár řádků JS, žádný 3D engine ani WebGL).

## Paper & Texture

Papír se skládá ze tří vrstev v DOM, každá dělá jednu věc:

```
.layer   → hýbe se (transform/opacity, GSAP nebo CSS keyframes)
  .lift  → nese stín (filter: drop-shadow nebo box-shadow), statický
    .paper → barva + grain + maska tvaru, statický
```

**Grain.** Jedna sdílená bezešvá šedá dlaždice 1024 × 1024 (`grain-1024.webp`, zobrazená na 512 px, ostrá na 2× displejích) centrovaná na střední šedou (spread ≈ 12) a míchaná **`hard-light`** nad barevným tokenem — průměrná barva papíru je přesně barva tokenu (`multiply` všechno ztmavoval o ~6 %, CTA přestávala být svou žlutou; `soft-light` na světlém papíru nezanechal nic). Dlaždice má tři vrstvy: slabou formaci papíru (pomalé mramorování 48 px / 12 px, ≤ 1,5 SD — víc už vypadalo jako houbička), zrno (jemný gauss, nese většinu spreadu) a pár krátkých rovných vláken 2–5 px. Každý kus posouvá dlaždici o vlastní `--tex-offset` ze seedu (0–511 px), aby dva sousedé neměli stejný grain na stejném místě. Síla grainu: dekorace 0,6 (≈ 7 úrovní jasu), pod body textem 0,25 (≈ 3 úrovně, pod rozpočtem 2 % = 5 úrovní); list s reliéfem (`relief`, velký list s obsahem) 0,20.

**Velký list.** Stránka leží na jednom velkém listu (ADR 0016): `body` a obal `.page-sheet` mají barvu `paper-cream` a nad ní dlaždici `speckle-1024` přes `hard-light` na síle textu (`--tex-strength-text`, 0,15). Je to tečkovaný recyklovaný papír podle starého návrhu: pomalé mráčkování, klidné zrno, tmavá a světlá zrníčka po pár texelech a krátká zatočená vlákna (`tools/generate-textures.ts`). Textury starého návrhu mají neznámý původ a nepoužívají se; kdyby majitel původ doložil, dlaždici nahradí sken. Velký list je vyměnitelný v `--tex-page` v `tokens.css`.

**Reliéf papíru.** Výšková mapa skutečného kreslicího papíru (CC0 Paper001, Displacement) se při buildu stínuje Lambertem pro denní světlo, vyhladí, zbaví pomalých složek a rozdělí podle znaménka do dvou RGB dlaždic (`relief-shade-1024`, `relief-light-1024`, `tools/generate-relief.ts`). Do ADR 0016 nesl stůl; teď je jen pro list s vlastností `relief`. Reliéfní dlaždice jsou **výjimka ze světelného kontraktu**: jsou zapečené pro denní světlo. List s vlastností `relief` na `Paper` nese jen stinnou stranu téhož reliéfu na poloviční síle (`.m__paper::after`, multiply, opacita 0,015; list má jediný volný pseudoelement, a vedle ≈ 2,4 úrovně grainu je to SD ≈ 0,7 — spíš příprava na vlastní sken než viditelný efekt) a grain 0,20 — jsou to dva různé papíry; „jedna textura“ v Do's and Don'ts znamená jednu texturu na kus. Karty, štítky a ostatní listy zůstávají u samotného grainu. `fibre-1024.webp` je totéž s trojnásobkem vláken pro parchment a sand (recyklovaný papír). Karton nemá generovaný grain, ale fotografickou kraft dlaždici `cardboard-1024.avif` (CC0, high-pass, původ v `public/textures/SOURCES.md`); lesklý tisk (instax) nemá texturu žádnou. Plasty (dron, GoPro) mají společný recept: dlaždice `plastic-1024.webp` (jen zrno, bez formace a vláken) na 25 % + spád světla podél `--light-angle` (`--light-rgb` → stín), 1 px bevel posunutý o 1,2 px × L (`--light-dx/dy`); `hard-light` na tmavé barvě zesiluje, proto nízká opacita.

**Okraje** jsou pojmenované styly, generované **při buildu** ze zdrojových SVG tvarů (seedovaný šum, deterministicky), nikdy runtime SVG filtrem:

| Styl | Jak vypadá | Kde |
|---|---|---|
| `cut` | nůžky: rohy stažené 0,6–2 px, každá strana tři rovné tahy (zlomy 0,15–0,5 % strany + 0,3–1 px, takže velký list je stejně „z ruky“ jako tlačítko) a jeden zářez 0,8–1 px; listy přes `clip-path` (`cutOutline(seed)`), tvary přes generované SVG (1,4 px): tahy 6–14 px vzorkované každé 2 px, prohnuté **dovnitř** 0,1–0,25 px (čepel řeže tětivu plošší než oblouk; vypouklé tahy s dvěma body vypadaly jako stany), tři varianty řezu na tvar (`<name>.cut-{1,2,3}.svg`, výběr ze seedu — šest stejných kokosů v řadě bylo razítko) | hero vrstvy, tlačítka, karty, logo |
| `torn` | utržené rukou: fBm trhlina 8 px p-p (hrubá 5,5 + jemná 2,5 px, 2–4 „kousnutí“ 3–5 px) + **bílé jádro** `paper-rim` tónované 30 % barvou papíru, viditelné asi na polovině hrany v úsecích do 2,7 px, víc na strmých bocích, s vlákny 1–2,5 px | horní okraj velkého listu nad hero, nav spodek, oddělovač příběhové sekce, dopis rodičům |
| `deckle` | měkký vlnitý okraj ručního papíru: vlna 2,5 px + vlásky 1–1,5 px, za hranou světlé „peří“ 0,8–1,5 px tónované papírem (`deckle-rim-*`) | parchment karty, mapa |
| `pinking` | cik-cak 8 px / 4 px (zuby 90°) | štítky, stužka, kupóny |
| páska | jeden celý tvar (`tape-{1,2,3}.svg`, varianta ze seedu): dlouhé hrany rovné s vlasovou linkou (zesílení lepidla), krátké konce utržené do 6–9 zubů 0,8–2 px po linii skloněné 8–20°; **průsvitná** washi s pigmentem rýžového papíru `rgb(233 222 196)` a `opacity: .55` na celé skupině (průsvitná barva pod míchanými vlákny pouštěla půlku šedé dlaždice nemíchanou a páska šedla; bílá páska zase na krémovém stole zmizela — na krémové i bílé musí posunout jas aspoň o 4) — nad tmavým papírem zesvětlí, nikdy nezašedne; hrana rámečku pod ní zůstává čitelná — s vlákny `fibre` na míchané vrstvě (35 %), světlou linkou na osvětlené dlouhé hraně; poloha ze seedu (sklon −7…+5° vůči fotce, střed 38–62 %, šířka 28–40 %; součet s náklonem fotky nikdy v pásmu ±2° — páska do roviny s obrazovkou vypadá jako strojový štítek), **bez vrženého stínu** (přes průsvitnou pásku jen šedl) — jediná sytá žlutá na stránce je CTA | přilepení fotek a útržků, půl na fotce, půl na stole |

- **Odsazení listu** zvenku: `Paper` bere vnitřní okraj z vlastní vlastnosti `--paper-pad` (výchozí `var(--space-m)`); volající ji nastaví na kořeni `Paper` a rozložení obsahu (grid, mezery) dělá ve vlastním obalu ve výchozím slotu, nikdy přes `.m__lift > .m__paper` (hlídá `tools/paper-reach.test.ts`). Vlastnost se dědí, takže vnořený `Paper` si ji nastaví sám. Na rovném (`cut`) listu smí mít dvě hodnoty (blok, řádek), třeba hero štítek počasí; u trhaného, zoubkovaného a pinkovaného okraje jen jednu. Podobně `--mask-fit` (výchozí `contain`) určuje, jak se maska tvaru nebo výřezu roztáhne přes list (`Cardboard` výřez: hero pláž `100% 100%`); nastavuje se na kořeni materiálu.
- Utržený okraj listu je proužek `torn-{top,bottom}-{1,2,3}.svg` (1920 × 16 px, fBm, bezešvě periodický, `repeat-x` v přirozené velikosti a každý list ho začíná na vlastní seedované fázi `--strip-x` 0–1919 px — žádné zmenšení na malé kartě a dva listy přes celou šířku nikdy nesdílejí stejnou trhlinu) jako `mask-image` kombinovaný s plným gradientem pro tělo. Maska ukousne jen okraj, obsah nikdy. Lem `paper-rim` je sourozenec za listem, protože maska ořezává i pseudo-elementy. URL a rozměry proužků vydává generátor do `src/styles/edges.generated.css`.
- Tři varianty každého utrženého proužku se střídají, aby se opakování nepoznalo.
- „Důležité“ prvky (karta turnusu, formulář) mají okraj `cut` a mohou mít `rounded.soft` 3 px místo roztřepení, aby byly nejčitelnější na stránce (pravidlo ze starého zadání: *important elements have rounded corners instead of tear-down*).
- Na hover se okraj nemění. Papír se neroztrhne, když na něj ukážete.

## Materials

Osm materiálů. Každý je jedna Astro komponenta se **společným rozhraním** (`shape` SVG maska *nebo* `cutout` rastr s průhledností, `lift`, `tilt`, `edge`) a jedním řádkem v této tabulce. Nový materiál = nová komponenta + řádek; nic jiného se nemění. Na jedné obrazovce nejvýš **tři** materiály. **Text leží jen na papíru.**

| Materiál | Komponenta | Jak vypadá | Lift | Kde |
|---|---|---|---|---|
| **Papír** | `Paper` | matný, grain, tenký, okraje `cut`/`torn`/`deckle` | 0–3 | list s obsahem, karty, štítky, tlačítka, hero vrstvy moře a nebe, listy palem |
| **Karton** | `Cardboard` | tlustý (viditelná hrana 5 px, dvě zkosené plochy), fotografická kraft textura `cardboard-1024` (CC0, viz `public/textures/SOURCES.md`), hnědší odstín nebo barevný potisk, ostré `cut` okraje; **koupená deska** (`edge="straight"`, jen list) má rovný tovární řez: obdélník bez `clip-path`, masky i `filter` (Safari vysoký filtrovaný nebo ořezaný kus rozmaže nebo zahodí, `Sheet.astro`), obě zkosené plochy jsou rovné pásy s tónem přimíchaným podle `--face-*-light`, s pokosem jen v rohu, kde se potkávají (volné konce jsou rovné, aby list s plochami vyplnil jeden obdélník, ten, který vrhá stín), stín je dvojče `--sheet-lift-N` jako u instaxu; **okno** (`windowMask`, jen list s nůžkovým řezem) je statická maska na líci, nikdy na `.m__lift`, takže stín desky padá do okna | 3–5 | hero pláž a kmeny palem, navigace, notifikační pruh, cookie lišta, velká upozornění, 404; koupená deska: nástěnka; s oknem: rám obrazu v O nás |
| **Lesklý tisk (instax)** | `Instax` | fotka s bílým lesklým rámečkem (`paper-gloss`, křídový papír **bez grainu**; proporce Instax Square: 7 % po stranách, brada 22 %, rohy `rounded.print` 8 px; popisek se škáluje s tiskem — `clamp(.8rem, 8.5cqi, note)`, nikdy se nedotýká fotky), odlesk podle světla: radiální highlight na straně `--light-x`/`--light-y` (bílá 30 → 0 % přes rámeček), catch-light 0,5 px na osvětlených hranách rámečku, jeden lesklý pruh pod 35° **vůči obrazovce** (náklon tisku se odečítá — odraz jednoho světla se s fotkou neotáčí; začátek 30–55 % a síla 8–14 % ze seedu, aby galerie neměla dvanáct stejných pruhů; jedna ostrá hrana a měkký doběh, ~18 % šířky) přes rám **i** fotku jako jedna vrstva laku; pruh má barvu rámečku, takže by na bílé nebyl vidět, a proto je rámeček mimo pruh na stejné čáře o ~10 úrovní ztlumený, pod fotkou, která zůstává čistá; jemné ztmavení odvrácené strany (`--shadow-rgb` 3,5 %); okno fotky má jen ostrou vlasovou linku 0,5 px **nad** obrázkem a pod fotkou je `paper-gloss`, ne inkoust — jediná povolená „záře“, statická; přilepená páskou nebo kolíčkem, `tilt-md`. **Klasická fotka 10 × 15** (`format="classic"`, plán 5A) je tentýž lesklý papír: lak, odlesk, stín, rohy `rounded.print` i pravidla upevnění má stejné jako instax. Okno ale drží vlastní poměr obrázku: obrázek, který je do 2 % od 3 : 2 nebo 2 : 3, se vytiskne přesně tak, a jiný poměr (4 : 3 z telefonu, 16 : 9 z dronu) zůstane, jak je, nic se neořízne ani nesmáčkne. Kolem obrázku je jeden rovnoměrný okraj 4 % kratší strany tisku, bez brady (`classicPrint` v `materials/types.ts`). Popisek je napsaný na stránce pod tiskem a škáluje se stejně. Odkaz a jeho dvě stínové vrstvy pokrývají jen tisk, ne popisek. Tvar bere z obrázku, takže potřebuje importovanou fotku, nikdy URL ani kresbu. **Filtry** skutečného alba má jen klasická fotka; instax má svůj vzhled a filtr, který dostane, se ignoruje. Filtr je statický CSS `filter` na `<img>` ve třídě `.m__photo--<filtr>`: `teply` je `sepia(.3) saturate(1.1)` (bez posunu odstínu, který dělal z modrého nebe tyrkys), `vybledly` `contrast(.88) saturate(.7) brightness(1.06)` a `cb` `grayscale(1) contrast(1.08)`. Na rámeček ani lak nesahá a nikdy se neanimuje | 3 | galerie, tým, reference, náhledy článků; klasická fotka jen v albu |
| **Ovladač dronu** | `DroneShot` | fotka na telefonu ve svorce kompaktního ovladače, vše v `cqi` figury: svorka 30 % šířky s krátkými čelistmi přes horní hranu telefonu (`plastic-graphite-dark`), telefon 84 × 43,6 s bezelem 1,6 a obrazovkou 2 : 1 (`objectPosition` míří výřez) stojí před tělem, překryv 3 a stín na tělo uvnitř jeho masky, takže na stůl nedopadne. Tělo 98 × 26 (`plastic-graphite`, horní rohy `--rounded-device-body`, dva laloky úchopu o 3 níž pod páčkami), tloušťka 2 na dvou stranách: dvě páčky (jamka Ø 15 s vnitřním stínem na osvětlené straně, konkávní čepička Ø 9 světlá na odvrácené straně, vroubkovaný lem, vržený stín 1,1), dva knoflíky Ø 3,5 po stranách štěrbiny 6 × 2, čtyři LED Ø 1,1 v `paper-palm` 0,8 bez záře. Figura má dál 71,2 a fotka 46 % její plochy. Celá přední plocha telefonu je jedno sklo (`.m__glass`: jeden hotspot z `--light-x/y`, bez lakového pruhu), lem bezelu stíní obrazovku na osvětlené straně. Letový HUD (rohy, křížek, kompas) má inkoustový podtah 2 px / 35 %, aby se četl i nad oblohou. Silueta dílů je tvar: stín `filter: var(--lift-N)` na `.m__lift` | 4, `static`; 3 s `static={false}` jen ve vrstvě, která se hýbe | letecké fotky tábořiště, hero reálné části; používá se asi 1,25× širší než instax |
| **Průtrh** | `Rip` | velký list utržený nad tmavým papírem: pod dírou list `torn` bez liftu s vnitřním stínem `inset 0 0 28px shadow/.2`; horní hrana (ke světlu) vrhá dovnitř dva srpky z téže trhliny (`rip-shade-near` 3,5 px · L, α .40; `rip-shade-far` 8 px · L, α .14 místo rozostření), spodní hrana (osvětlená) ukazuje lem listu (`rip-rim` 2,5 px · L, `paper-rim` 30 % `paper-cream` + `fibre`); pásy sdílejí seed, variantu i fázi s listem | 0 (díra), přes okraj ≥ 3 | sekce Příběh, jediný na stránce |
| **GoPro** | `GoProShot` | fotka na zadní straně kamery, bez objektivu, vše v `cqi` figury: pouzdro `plastic-graphite` s `--rounded-device`, skleněný panel inset 3,5 (`plastic-graphite-dark`, `--rounded-device-screen`, jeden hotspot z `--light-x/y`), obrazovka 4 : 3 76 × 57 s `rounded.soft`, spoušť 14 × 1,4 na horní hraně s vlastním zkosením, tloušťka 2,5 (levá fazeta osvětlená, jas `--face-left-plastic-light`, spodní stinná, `--face-bottom-light`). Tloušťka je jeden obrys s tečnami a zrnem plastu, spodní fazeta leží celá pod levou, takže v pokosu neprosvítá stůl; panel má na hraně odlesk ke světlu a linku stínu od něj. Nahrávací HUD: baterie vlevo (7 × 3,6, výplň 70 %, `paper-gloss` 85 % s podtahem), červená pilulka `paper-coral` výšky 6 s číslicemi „00:01“ jako SVG cesty, nahrávací tečka na panelu Ø 1,8 s odleskem ke světlu. Pilulka je jediný akcent, zelená není. Stín `filter: var(--lift-N)` na `.m__lift`, sleduje fazety i spoušť | 4, `static`; 3 s `static={false}` jen ve vrstvě, která se hýbe | akční fotky z her a vody |
| **Telefon** | `PhoneShot` | fotka na telefonu stojícím na výšku, vše v `cqi` figury: pouzdro `plastic-graphite` 97,5 × 200 s `--rounded-device`, skleněný panel inset 3 (`plastic-graphite-dark`, `--rounded-device-screen`), celý je obrazovka 91,5 × 194 (ležatá fotka se ořízne na střed, `objectPosition` míří výřez), tečka přední kamery Ø 4 nahoře uprostřed s odleskem ke světlu, tloušťka 2,5 na dvou stranách jako u GoPro. Bez slov, značky, hodin a HUD. Stín `filter: var(--lift-N)` na `.m__lift` | 4, `static`; 3 s `static={false}` jen ve vrstvě, která se hýbe | fotky z telefonu, hlavně na výšku; používá se úzký, asi 0,7× šířky instaxu |
| **Zrcadlovka** | `DslrShot` | fotka na zadní straně zrcadlovky, vše v `cqi` figury 100 × 72 (čelo 98 × 68): silueta s hrbolem hranolu a rameny jako jedna maska (`--device-face`), tloušťka 2 jako `sweptHull` (tatáž cesta 17× po tažení, `--device-hull`), zkosení je tatáž cesta tahem posunutým ke světlu, tělo `plastic-graphite` s gumovým úchopem `plastic-graphite-dark`, očnice s okénkem hledáčku, volič zasunutý pod ramenem, sáňky z tmavého kovu (`metal-steel-dark` 40 % do `plastic-graphite-dark`) výšky 1,5 se štěrbinou, skleněný panel 64 × 44 s obrazovkou 3 : 2 60 × 40 (fotka zabírá třetinu figury), kolečko Ø 21 s lemem z jemných zubů (2°), prstencem 16,5 a tlačítkem 6,5, úchop s rámem hladkého těla okolo a střídavou jemnou texturou 0,62, dvě klávesy, tři tlačítka a jedna tečka `paper-coral`. HUD jsou jen piktogramy (zaostřovací závorky, baterie na spodním pruhu), **žádné slovo a žádná značka**. Stín je `drop-shadow` celé siluety. Bez pohybu. **Rodina přístrojů drží poměr šířek** dron 1 : GoPro 0,85 : zrcadlovka 1,15, ať GoPro nevypadá větší než zrcadlovka | 4 | fotky z foťáku |
| **Film** | `FilmStrip` | pruh 35mm filmu, pozitiv na podkladu `film-base`, 1 až 4 políčka, vše ve skutečných proporcích přes `--film-u` (`100cqi / (38 × políčka)`): výška 35, rozteč 38, fotka 36 × 24 (3 : 2), 8 děr na políčko po 4,75, díra 2,8 × 1,98 s rohem 0,5, 1 od okraje. **Díry jsou skutečné díry**, prosvítá jimi stůl a `drop-shadow` je sleduje: jedna cesta `evenodd` přes celý pruh, protože opakovaná dlaždice zlomkové šířky dělá na spojích vlásečnice. Na okraji jen číslo políčka (od `1 + seed % 30`, kreslené cesty se zaoblenou nulou a osmičkou) a menší trojúhelník v `paper-sand`, α 0,8 a 0,55, **žádné slovo a žádná značka**. Jeden hotspot jako sklo a linka na osvětlené hraně. **Jedno měřítko filmu:** pruh je široký nejvýš 14 rem na políčko, takže jedno políčko není třikrát větší než políčko ze tří | 1–3 | fotky z foťáku, reportáž, proužek mezi sekcemi |

Pravidla:
- Fotky nikdy přímo na kartonu, kromě nástěnky (ADR 0021), kam se fotky připichují; jinde je mezi fotkou a kartonem vždy papír (list) nebo páska.
- Co leží na jiném kusu, dostane `onLift` = lift podkladu (viz Elevation & Depth): fotka na kartě `onLift={2}`, štítek na kartonu `onLift={4}`.
- Ohnutý roh (`dogEar` na `Paper`): jen na rovném listu s okrajem `cut`, jen roh **odvrácený od světla** (ve dne vpravo dole), **jeden na obrazovku**, nikdy na kartě turnusu ani ve formuláři. Roh se ohne po tětivě 22 px; rub listu je `paper-rim` 30 % + barva papíru 70 %, od ohybu stín .12 ke špičce světlo .25, na ohybu rýha 1 px (světlá a stinná půlka), syrové hrany vlasová linka .22; stín pod špičkou slábne od .30 k ohybu a je posunutý o L × 2 px. Stín listu (`drop-shadow`) sleduje ohnutou siluetu sám.
- Páska přes hranu fotky se láme přes schod: pás 46–58 % výšky pásky, světlo .25 na 50 % (hřeben stanu), stín .12 na 54 %. Hrana fotky leží v polovině výšky pásky. Páska je na fotce pootočená, hrana ne: pás se otáčí zpět o `--tape-rotate`, aby běžel podél skutečné hrany.
- **Washi** (`fastener="washi"`) je výraznější páska: šířka 40–50 %, skupina α 0,7, tón `color-mix(var(--washi) 55 %, var(--tape-color))`, potisk v tmavším tónu (tečky Ø 2 px / 8 px, šikmé proužky, vlnky). Každá stránka má ze seedu cesty 2–3 role ze sea, coral, palm, sand a role je jeden tón s jedním potiskem, takže se tatáž barva na stránce neobjeví ve dvou vzorech. Čistá rýžová `tape` se nemění (28–40 %, α 0,55).
- Průtrh (`Rip`) je **jeden na stránku** a vždy **full-bleed**: trhlina běží přes celý velký list a její konce jsou mimo obrazovku (pásy `rip-*` dávají díře rovné boky, které skutečná trhlina nemá; uzavřený obrys s konci se vrátí jako samostatná práce). `on-dark` nese jen díra (`.rip__hole`); co leží přes okraj ve slotu `over`, má stín i fokus stolu. Srpek stínu pod horní hranou ≤ 4 px, α ≤ 0,40 na deep a ≤ 0,25 na světlém papíru; co kříží okraj díry (fotka, štítek) má lift ≥ 3, leží ve slotu `over` a stín vrhá na stůl (`onLift={0}`). Karta zastrčená pod horní hranu je nejsilnější hloubkový cue na stránce — ořízne ji díra, srpek na ni dopadne.
- Dva kusy vedle sebe (tlačítka, fotky) nikdy nesdílejí náklon: `tiltSign` se střídá ze seedu, a kde je nastavený ručně, je u sousedů opačný.
- Fotky, pásky a kolíčky leží přes rohy karet, nikdy přes ovládací prvky: od tlačítka, odkazu nebo pole drží **≥ 12 px** (na mobilu se fotka v koláži posouvá pod tlačítko, ne přes něj).
- Odlesk na instaxu se nehýbe, ani na hover. Hover zvedá, nekleští.
- Karton má hranu: dvě zkosené plochy 5 px (`--edge-cardboard`) vystavěné z rohů téhož nůžkového řezu (`--face-left`/`--face-bottom`). Levá míří ke světlu — světlejší (jas 0,9) s jemnými linkami vrstev; spodní je ve stínu — tmavší (jas 0,62) s vlnou `flute.svg` (dlaždice přesně 264 px = 44 stínovaných oblouků, perioda 6 px ± 8 %, 2–4 zmáčknuté v nepravidelných rozestupech — jeden na 15 se opakoval každých 90 px; žádný obrys — 1px sinusovka vypadala jako prýmek; každá deska posouvá dlaždici o vlastní `--flute-x` ze seedu) mezi dvěma světlými linery 0,5 px. Levá plocha má linky vrstev ve dvou periodách (2,4 a 3,1 px), aby nebyly tři stejné pruhy. Papír hranu nemá.
- Rámečky dronu a GoPro jsou tiché: bez slov a značek, číslice jen jako piktogram (SVG cesty, `aria-hidden`), žádné blikání. Referenční fotky předmětů leží v `research/refs/` mimo git, jejich loga se nekopírují. Stín na plastu přístroje je `--plastic-shade-rgb`, jediná výjimka z teplého stínu: teplý stín stolu je světlejší než `plastic-graphite-dark` a plast by zhnědl. Na stůl tenhle odstín nikdy nedopadá. Jsou z plastu, ne z papíru: `plastic-graphite` (pouzdro GoPro, tělo ovladače) a `plastic-graphite-dark` (telefon a svorka, panel GoPro), světlé zkosení na osvětlených hranách. Letový HUD světlý (`paper-gloss`, 60 %), 1 px: jen rohy, zaměřovací křížek a kompasové dílky.
- Výchozí volba pro fotku je instax. Dron a GoPro jen tam, kde fotka skutečně z dronu nebo GoPro je.

## Shapes

- **Žádný `border-radius` jako výchozí.** Tvary vznikají maskou z SVG cesty. `rounded.none` je norma, `rounded.soft` (3 px) výjimka pro karty s fakty, inputy a okraje obrazovek zařízení (svorka dronu, okno fotky GoPro), `rounded.print` (8 px) jen pro rámeček lesklého tisku, instaxu i klasické fotky (skutečný instantní tisk má zaoblené rohy a klasická fotka je jeho varianta), `rounded.pill` jen pro samolepkové štítky („zbývá 7 míst“) s bílým obrysem. Rohy přístrojů škálují s předmětem: `--rounded-device` 7 cqi, `--rounded-device-screen` 5,4 cqi a `--rounded-device-body` 4 cqi (roh skutečného telefonu nebo kamery je 14–17 % kratší strany, YAML je v px, proto žijí v `tokens.css`).
- **Tábor v hero:** stan s podsadou (dřevo, plátno `palm-dark`, vchod `deep`) a oheň na pláži, loďka mezi dvěma tóny moře s trupem pod nejnižším dolem vlny, aby nikdy nevisela ve vzduchu. Loďka je obchodní plachetnice (review P14, ADR 0015): dřevěný trup se zvýšenou zádí a přídí, dvě světlé plachty a vlaječka z `cream`, bedny a sud z `kraft`, žádná děla, aby se nikdy nesplétla s černou lodí ročníku. Zdroje v `src/assets/hero/`.
- **Sedačka kina:** tvar `seat` (`src/assets/shapes/seat.svg`: zaoblené opěradlo s loketními opěrkami, šířka návrhu 64 px; okraje `seat.cut-1..3`, `seat.torn`, `seat.torn-rim` vyrábí `make edges`). Jen v `Cinema.astro`.
- **Hero tvary** (zdroje v `../dt-maledivy-demo-frontend/images/landing-page/`): `cloud`, `sun`, `palm-tree-trunk`, `palm-leaf`, `beach`, `sea`, `coconut`, `torn-paper-menu`. Všechny se při buildu přegenerují s okrajem `cut` a exportují i jako AVIF/WebP výřezy pro případ, že maska na iPhonu trhá.
- **Trvalá knihovna prvků** (ostrov): mrak (jeden kus papíru, bez druhé vrstvy za sebou, ve čtyřech střizích: review P11), slunce s paprsky (plisovaný sunburst, pomalu se kývá), palma (kmen + 5–7 listů), vlny (3 vrstvené pruhy), pláž s oblázky, kokos, racek, mušle a hvězdice, loďka z papíru.
- **UI prvky z papíru:** páska, kolíček, špendlík, polaroid rámeček, razítko (kulaté, coral, lehce otočené, s nedotiskem), samolepka (bílý 2 px obrys), záložka (index tab), ohnutý roh, pečeť (wine), provázek.
- **Samolepkový obrys:** bílý 2 px lem kolem tvaru (`drop-shadow(0 0 0 #fff)` 4× s offsetem ±2 px, nebo `paint-order: stroke` u textu). Jen u štítků a maskota, ne u hero vrstev.
- **Ručně kreslené anotace** (podtržení, kroužek kolem ceny, šipka): SVG cesty s mírným chvěním, barva ink-navy nebo coral-text, tloušťka 2–3 px. Používáme nejvýš jednu na obrazovku.
- **Ikony** (délka, místo, kapacita, cena na kartě turnusu): papírové výřezy ve dvou tónech, ne lineární ikonová sada.

## Rekvizity

Věci, které leží na listu mezi částmi stránky (ADR 0035): pastelka, tužka, nůžky, lepidlo, guma, pravítko, papírová loďka, mušle, knoflík, ořezávátko, hvězda. Seznam a tvary jsou v `lib/props.ts`, komponenty v `components/props/` (`Prop`, `PropRow`), katalog v `lab/rekvizity`.

- **Jsou z papíru.** Každá rekvizita je dva až pět výstřižků `Paper` (spodní lift 2, další lift 3 na něm), takže má zrno, stín ze světla a noční barvy. Barvy jen z palety; druh, který má víc barev (pastelka, nůžky, knoflík), si barvu bere ze seznamu `tones`.
- **Hrst** (`PropRow`) má tři až pět kusů v řadě, zarovnaných vlevo, na střed nebo vpravo. Dlouhé věci leží v úhlu do 35°, ostatní se jen nakloní do 18°. Druh se v hrsti neopakuje, jen pastelky, a ty nikdy ve stejné barvě. Nad hrstí i pod ní je `space-xl`: je to místo, kde stránka dýchá.
- **Nic nedělají.** Nehýbou se, nejsou odkaz, nečte je čtečka (`aria-hidden`) a ukazatel jimi prochází. Text na nich nikdy neleží a ony neleží na textu.
- **Nejsou hardware.** Nic nedrží, do rozpočtu hardwaru se nepočítají. Na stránce jsou nejvýš tři hrsti; telefon ukáže z každé první tři kusy.

## Hardware

Na skutečném papíře neleží jen papír. Hardware **není materiál**, je to třída drobných doplňků s vlastním stropem: **nejvýš 2 druhy a 6 kusů na obrazovku**. Do druhů se počítají všechna upevnění: `tape` a `washi` jsou jeden druh (páska), kolíček je druh. Test labu (`tests/shots/hardware.spec.ts`) počítá kusy v každé sekci. Galerie na šňůře má jeden druh (kolíčky), takže vedle ní zbývá místo pro jednu přilepenou fotku nebo špendlík.

- Každý kus drží **≥ 12 px** od ovládacích prvků.
- Hardware je **netečné**: na hover se hýbe papír, ne špendlík. `pointer-events: none`, žádná animace, přes odkazovanou fotku patří jeho plocha odkazu. Upevnění je osa otáčení, kolem které se fotka pohne (§ Motion): `transform-origin` je páska (`--tape-left`), špendlík nebo sponka (`--hw-left`), kolíček na střed horní hrany.
- **Papírová páska** (`m__fastener--paper`, ADR 0017) drží lístečky na velkém listu. Je to varianta washi z barevného papíru: plný tón bez rýžového papíru a bez potisku, skupina α 0,93, vlákno α 0,6, výška 2 rem, stín `var(--lift-1)`: kontaktní vrstva a ambientní ke světlu, jako papír přilepený na papír. Tóny `coral`, `palm` a `sea`; `sea` nikdy na modrém lístečku. Počítá se jako druh páska.
- Barvy jen `coral`, `sea`, `palm`, `deep`, `wine`, u sponky i ocel (`metal-steel`). **Nikdy sun**: žlutá patří CTA. Výchozí barva ze seedu nikdy není `deep`, který by na tmavém papíru zmizel; ten jen na výslovné přání.
- Všechno světlo čte tokeny `--light-*`, takže se místní lampa projeví i na něm.

| Kus | Komponenta | Stavba | Lift | Kde | Max |
|---|---|---|---|---|---|
| **Špendlík** | `Pin`, `fastener="pin"` | hlavička 12 px z barevného plastu (kopule z `--spec-x/y`: kulatý bod Ø 3 px + spád), stín jehly 10 px od středu hlavičky ve směru světla, měkká elipsa posunutá o L × 10 px. Malovaný, bez `filter`. Na tisku leží v horním okraji a nikdy nepřekryje fotku o víc než 2 px | 4 (délka stínu) | fotka na stole, oznámení | 4 |
| **Sponka** | `Clip`, `fastener="clip"` | drát 1,6 px v oceli nebo PVC, odlesk 0,5 px `--light-rgb` posunutý o −L × 0,6 px, hrana papíru na y 12: drát je jedna otevřená cesta, začíná na hraně (zbytek vnitřní smyčky je za papírem), volný konec končí o 3 pod ní. Bez `id`, takže si dvě sponky nepřekážejí. Na `Paper` patří do slotu `hardware`, uvnitř listu by nůžkový řez ustřihl smyčku. `filter: var(--lift-1)` | 1 | fotka přicvaknutá k dopisu, dokumenty | 3 |
| **Washi** | `fastener="washi"` | viz § Materials | 0 | fotky | na stránku 2–3 tóny |
| **Kolíček** | `fastener="peg"` | buk (`color-mix` `paper-wood` 45 % se `paper-sand`), čtyři zvlněné linky letokruhů přes celou délku, štěrbina čelistí, odlesk hrany přivrácené ke světlu podél zúžení, dva ocelové závity s odleskem 0,5 | 1 | prádelní šňůra | — |

Později přibude sešívačka, cvoček s mosazí a izolepa jen na karton (spec § 4.4).

## Components

Upevnění a drobnosti na listu (špendlík, sponka, washi, kolíček) popisuje § Hardware.

**Notifikační pruh.** Pás stejného papíru jako navigace (`Paper`, `edge="torn"`, lift 2, výška 48–56 px), zespoda roztržený, shora zasunutý pod navigaci. Navazuje na ni, takže nahoře stránky vypadají jako jeden kus. Jedna zpráva ze `site.notice` (text, typ `info` | `prihlasky` | `plno`, platnost od–do), odkaz Nunito 700, křížek 44 × 44 px. Typ `info` je `cream` jako navigace, `prihlasky` `sun`, `plno` `coral-text` se světlým textem. Zavření si pamatuje hlavní skript, zpráva se skryje dřív, než se stránka vykreslí. **Zůstává, dokud ji návštěvník nezavře** (majitel 2026-11-10): lepí se pod navigaci po celé stránce (`position: sticky`, na hlavní stránce `fixed`, kam přijede s lištou). Dokud je otevřená, utržený okraj navigace zůstává schovaný za ní, takže navigace a pruh jsou jeden kus s jedním utrženým okrajem (pruhu) a zuby navigace nikdy nevlezou na text. Skok na kotvu se zastaví pod pruhem (`scroll-padding-block-start` o 3,5 rem víc). Zastavení je jedna vlastnost `--sheet-stop` (`styles/base.css`, 72 px a `--space-m`; s otevřeným oznámením ji zvětší `NoticeBar.astro`), ze které se krmí `scroll-padding` na `html` i rychlý prohlížeč.

**Průtrh.** `Rip` (viz Materials): leží mezi dvěma sloupci obsahu a přes scénu za nimi. Z hlavní stránky odešel (mřížku lístečků by rozdělil na dvě), patří na stránku ročníku (krok 4); do té doby ho ukazuje `lab/pribeh`. Sekce Příběh leží v díře ve velkém listu — tmavý papír (`deep`) pod utrženým listem, karta s obsahem zastrčená pod horní hranu, fotka nebo mapa přes okraj. Komponenta nemá vlastní „víko“: velký list zůstává skutečným `body`, díra je list `torn` s liftem 0 a tři pásy sledují stejnou trhlinu (masky `rip-*` z `generate-edges`, zapečené pro denní světlo jako reliéf papíru). Jeden na stránku; v hero ani ve formuláři nikdy.

**Lišta o cookies** (`CookieNote.astro`, ADR 0026, plán 6A). Kartonový pruh (`Cardboard`, kraft, lift 3, statický) dole v okně přes celou šířku; na něm stojí papírová lampička vystřižená z papíru a svítí na lísteček `Paper` s větou „Bez cookies. Prohlížeč si pamatuje jen vaše volby.“ a tlačítkem „Rozumím“ (`PaperButton`). Za větou je odkaz na Ochranu osobních údajů, až bude zveřejněná. Je to oznámení jako ostatní (ADR 0020): Rozumím ji zapíše do zavřených oznámení, nikdy se neukáže znovu. Světlo lampičky je malovaný radiální přechod jako slunce a oheň v hero (ne filtr); po zavření nejdřív zhasne (`opacity`) a pak obojí odjede dolů (`translate`, `opacity`). Ukáže se jen tam, kde běžel hlavový skript (`html[data-season]`); bez JS ne, protože by ji nic nezavřelo a web nic nesbírá. Na hlavní stránce čeká na `html[data-bar-shown]`, aby nepřekryla úvod. Za patičkou leží její neviditelné dvojče (`.cookie-note-room`, `visibility: hidden`) jako místo, aby se konec stránky dal odrolovat nad lištu. Dvě tlačítka souhlasu a scéna přes celou obrazovku (ztmavené pozadí, lampička nad kartonem) zůstávají jen v labu pro případ, že by web cookies někdy potřeboval.

**Logo** (`Logo.astro`, generátor `tools/generate-logo.ts`, lab `lab/brand`). Příběh: dítě nastříká nápis přes šablonu na bílý papír, vystřihne ho nůžkami kolem celého slova a nalepí na kousek kartonu v táborové bordó (`paper-wine`, ADR 0041). Inkoust `ink` leží na štítku `paper-rim` (15,8 : 1), nikdy přímo na kartonu. Štítek je generovaný rastr, deska je živý `Cardboard`, takže její stín a fazety čtou tokeny; stín štítku je `drop-shadow` na statickém obalu a sleduje střih, ne obdélník obrázku. Kde: **navigace** jen MALEDIVY (horní řádek by měl pod 12 px), štítek 46 px na desce 58 px (šířka podle obsahu, ≈ 201 px), `--edge-cardboard: 3px`, lift 3, náklon `tilt-sm` +1,25°, štítek `tilt-xs` opačně; **hero** celý lockup jako obrázek v `<h1>`, deska `clamp(18.75rem, 62vw, 52rem)`, padding 3,5 %, lift 4 statický, `priority` (`fetchpriority="high"`; až vznikne hero, přidá do `<head>` i preload s `imagesrcset`, je to LCP). Na tmavém se nic nemění, deska je předmět. Alt `Maledivy` / `Dětský tábor Maledivy`. Varianta D (vektorový obrys na kraftu, `logo-flat.svg`) je v labu jen pro porovnání.

**Logo v hero** nemá desku ani štítek: stejná písmena (`logo-flat.svg` jako maska) jsou vystřižená přímo z černého papíru `paper-logo` a leží na obloze, stín lift 3. V navigaci zůstává kartonová deska.

Čísla v násobcích H (výška řádku MALEDIVY i s palmou, 453 px na 3600 px rastru): čištění zdroje automaticky, ostrůvky pod 0,05 % a otevření 0,004 H; šablonová hrana smoothstep ±0,006 H; výplň 0,93–1,0 se skvrnami ~0,4 H a 0,2 % ztenčených míst (r 0,001–0,002 H, hloubka 0,35). Mlha `mistAlpha`·exp(−d/1,3λ) doběhne do 4λ, ale **není to souvislý prstenec**, ten vypadá jako vnější záře vrstvy: celé úseky obrysu ji nemají (šum s periodou 0,7 H, práh −0,1, náběh 0,45) a zbytek je zrnitý (±60 % na buňkách 0,006 H). Kapky pokrývají `speckle`·exp(−d/λ), nikdy blíž než 0,012 H od hrany šablony (bradavice by ji rozbily), malé průsvitné (α 0,5), od r 0,004 H plné; **bez stékání** (deska leží na stole, stříká se shora). Hustota a λ se podél slova mění (šum s periodou 2,6 H, hustota ±90 %, λ ±30 %), jako ruka s plechovkou, ne filtr; úzké mezery mezi tvary dostanou jen 30 % kapek. Podle místa: **hero** `speckle` 0,13, `mistAlpha` 0,10, λ 0,025 H, r 0,002–0,0055 H (2 % až 0,007 H), horní řádek v poloviční škále, protože je menší a nesmí zašpinět; **šířka 600 pro telefony 2×** vlastní sprej na stejném střihu (`speckle` 0,08, `mistAlpha` 0,06, r 0,0045–0,008 H, 2 % až 0,01 H), jemné kapky by se slily s mlhou a slovo by vypadalo rozostřeně; **navigace** `speckle` 0,05, `mistAlpha` 0,10, λ 0,02 H, r 0,01–0,013 H, diskrétní zrnka. Střih: dilatace o okraj 0,16 H hero / 0,22 H nav, uzavření 0,42 H, vyplnění děr, Douglas–Peucker 0,05 H hero / 0,09 H nav, u hero horní hrana mezi 17 a 82 % šířky nahrazená horní konvexní obálkou (jedna střecha, žádné pohoří nad diakritikou), nůžkové tahy `roughenPath('cut')`; grain štítku 0,35 s vráceným průměrem. Rozpočty největší šířky: nav 720 ≤ 10 kB AVIF / 16 kB WebP, hero 1760 ≤ 40 / 65 kB. Kvalita podle šířky: 1760 AVIF q38 / WebP q60, 720 q45 / q70, 1200 q45 / q60, malé šířky pro telefony q55 / q70. Změna: `npm run brand`, výstupy se commitují.

**Navigace.** Cream proužek lift 2, výška 72 px. Nahoře stránky má rovný spodek; první pixel scrollu zpoza něj vysune celý utržený okraj (`animation-timeline: scroll()`, jen `translate`, rozsah 1 px). Dokud je otevřené oznámení, okraj zůstává schovaný za ním (§ Notifikační pruh). Nikdy ne napůl: napůl vysunutý okraj ukázal rovnou hranu desky a pod ní jen pár zubů. Prohlížeč bez podpory nebo s omezeným pohybem má okraj utržený pořád. **Na hlavní stránce** se lišta s oznámením chová jako ovládání videopřehrávače (review P30, majitel 2026-11-12). Stránka se otevře jen se scénou a logem, jako ve starém návrhu: lišta čeká nahoře mimo okno a s prvními 50 px scrollu vyjede (`animation-timeline: scroll()`, jen `translate`, bez skriptu). Lištu i oznámení ukáže pohyb myši nebo pera (chvění pod 4 px se nepočítá), ťuknutí, klik a jakákoli klávesa. Objeví se na svém místě a prolnou se (`opacity`, `--dur-fast`); klávesa je ukáže hned, aby obrys fokusu na nic nečekal. Po 3 s bez pohybu, ťuknutí a klávesy se nahoře v hero (`scrollY` pod 50 px) prolnou ven (`--dur-slow`) a teprve potom skočí nad okno (`translate` s prodlevou `--dur-slow`), kde do nich nejde klepnout naslepo. Ten skok nikdo nevidí, lišta je v tu chvíli průhledná. Nezmizí, dokud nad nimi stojí myš, dokud je v nich fokus z klávesnice nebo ze čtečky obrazovky (fokus s obrysem, `:focus-visible`) a dokud je otevřené nastavení, Informace nebo menu na telefonu; až to skončí, běží 3 s znovu. Fokus, který zůstal po kliknutí nebo ťuknutí, lištu nedrží. Níž na stránce zůstává lišta jako menu stránky. Po návratu nahoru zase platí 3 s klidu. Ťuknutí nebo klik hlavním tlačítkem, které lištu teprve ukazuje, v ní nic nestiskne a fokus do ní nepřesune. Schovaná lišta nikdy není `visibility: hidden`: čtečka obrazovky v ní dál najde navigaci, Přihlášku, nastavení i oznámení, a fokus do lišty nebo oznámení ukáže hned obojí, i uprostřed prolínání. Kdo přijde z jiné stránky webu (odkaz nebo Zpět, i z mezipaměti prohlížeče; hlavový skript pozná typ navigace `navigate` či `back_forward` a stejný původ `referrer`, `html[data-arrived-inside]`), má lištu hned bez prolnutí. Po 3 s klidu nahoře zmizí stejně. Po reloadu se stránka otevře zase prázdná. Stav na `<html>` drží modul `scripts/bar-arrived.ts`: `data-bar-shown` (lišta je vidět; hodnota `fade`, když ji ukázala myš, ťuknutí nebo scroll; prázdná, když tu prostě je po klávese, fokusu nebo příchodu z jiné stránky, a fokus v liště přepne `fade` na prázdnou hned, i uprostřed prolínání), `data-bar-arrived` (aspoň jednou přišla, jízda se scrollem skončila) a `data-bar-came` (poprvé přišla bez scrollu, prolne se z ničeho). Skrývá se jen pod `@media (scripting: enabled)`, s `prefers-reduced-motion: no-preference` a s podporou `animation-timeline`. Jinak lišta prostě stojí a oznámení leží pod ní. Oznámení chodí s lištou: dokud čeká, je také mimo okno, s prvními 50 px vyjede zpod lišty a zůstane pod ní (`position: fixed`), dokud ho návštěvník nezavře. Tlačítka v hero se to netýká, jsou vidět vždy, a hlavní výzva je tlačítko v hero. Vpravo vedle Přihlášky ozubené kolečko s nastavením (níže **Nastavení**), na telefonu je nastavení v menu pod odkazy. Logo vlevo (viz **Logo**: jen MALEDIVY na kartonové desce lift 3, i na tmavém pozadí hero). Položky Nunito 700 ink-navy: Tábor <rok> (rok příštího tábora), Nástěnka, Fotogalerie, O nás a Informace (`navEntries` v `lib/content.ts`). CTA „Přihláška“ je `button-primary` a vede vždy na `/prihlaska/`, ať je tábor v jakémkoli stavu; stav říká karta ročníku a stránka přihlášky. Na mobilu zůstává viditelné vedle hamburgeru. Mobilní menu bez skriptu: `<button popovertarget>` a `<nav popover>`, zavírá ho Esc i klik mimo a fokus se vrací na tlačítko. List se kotví **pod navigací** (72 px), ať tlačítko, které ho zavírá, zůstane vidět. Bez podpory `popover` tlačítko nic nedělá, a tak je seznam prostě součástí stránky; zavřené menu nikdy nebere klepnutí. List spadne o 8 px dolů a prolne se (`--dur-base`, `--ease-out`, `allow-discrete` a `@starting-style`), stín a utržená maska sedí na statických dětech. Každá řada má **vlastní provázek** s vlastním prohnutím a sklonem, který běží přes oba okraje listu a při zhoupnutí stojí; položka je štítek `paper-sand` Nunito 700 na skutečném kolíčku (`transform-origin` v kolíčku) a po otevření se jednou zhoupne, další o `--stagger` později (tlumený 2 s pohyb, jen bez reduced-motion). Prst dosáhne na odkaz v celé řadě a obrys fokusu obchází celý štítek. Odkaz na kotvu ve stejné stránce menu zavře jediný inline skript v `<head>` (ADR 0005), protože `popovertargetaction` HTML na odkazu nedovoluje; bez JS menu po odkazu zůstane otevřené. Skupina Informace je v mobilním menu nadpis `note` přímo na listu, bez provázku a štítku, a pod ním její tři odkazy jako běžné řady; řady se pro `--stagger-index` počítají průběžně.

**Informace na kartonech** (`InfoMenu.astro`). V liště jsou Informace tlačítko s malou papírovou šipkou (`<button popovertarget>`), ne odkaz, protože žádná stránka Informace není. Otevře `popover`, který visí od spodního okraje lišty (72 px), vycentrovaný pod tlačítkem (CSS anchor positioning, `justify-self: anchor-center`; prohlížeč bez něj ho pověsí pod pravý konec lišty). V něm čtyři kartony (`Cardboard`, lift 2, kraft) **pod sebou na jedné ose**, jak by je srovnala gravitace: první visí na dvou provázcích od lišty, každý další na dvou provázcích od kartonu nad ním. Konce provázků mizí za kartony. Na kartonu leží papírový štítek `paper-sand` s odkazem Nunito 700. Po otevření kartony spadnou na místo jeden po druhém, rychle: každý i se svými provázky sjede o 1,25 rem a prolne se (`--dur-base`, `--ease-out`, další o `--stagger` později, vše do půl sekundy). Dva provázky drží karton rovně, takže se nehoupe. Panel se jen prolne. Hover a fokus z klávesnice posunou karton ke světlu (`--lift-shift`) a přepnou jeho stín na lift 3, provázky stojí; obrys fokusu obchází celý karton, který nic nemaskuje. Esc, klik mimo a návrat fokusu na tlačítko zařídí prohlížeč, odkaz panel zavře hlavní skript (ADR 0005) a stav „otevřeno“ sdělí čtečce prohlížeč sám z `popovertarget`, takže Informace nemají vlastní skript. Bez podpory `popover` leží kartony v řadě pod pravým koncem lišty, každý v jiné výšce na dvou provázcích od lišty, a lišta jim udělá místo.

**Tlačítko** (`button-primary`): papír `paper-sun`, text ink Nunito 700, okraj `cut` (nůžkový polygon `--btn-cut` ze stejného generátoru jako listy), lift 2, náklon `tilt-sm` (−1,25°), uvnitř „stehování“: SVG obdélník 6 px od řezu, čárka 5/3,5, tloušťka 1,5, kulaté konce, nit = papír smíchaný 50 % s `paper-wood` (`--btn-thread`; k ink šla na slunečním papíru do hořčicové, na krémovém do šedé), s 0,4px světlým odleskem na osvětlené straně. Hover: lift 3, posun ke světlu `--lift-shift`, náklon na 0, jen pod `@media (hover: hover) and (pointer: fine)`, takže klepnutí na dotyku nic zvednuté nenechá. Stisk: lift 1, posun od světla `--press-shift` za `--dur-instant`. Fokus z klávesnice: pohne papírem jako hover (přes `--focus-lift`) + ring. **Stavba jako u materiálu:** fokusovatelný element se hýbe (translate, rotate), uvnitř statický `span.paper-button__lift` nese ořezaný papír a `drop-shadow` z `--lift-*` (přepíná se, nikdy neanimuje), label leží nad ním; žádný `::before` s živým blurem, žádný třetí systém stínů. Fokusovatelný element není maskovaný, takže `outline` zůstává obdélník kolem celého tlačítka. Grain pod labelem je zeslabený závojem barvy papíru na 25 %.

**Lístečky** (`Note.astro`, `lib/notes.ts`; ADR 0016, 0017, P35). Každý blok hlavní stránky pod hero je lísteček na velkém listu a vede na svou stránku. Lísteček je `Paper` s okrajem `cut` na liftu 1, vůči listu statický, s třídami `paper-note` a `paper-note--<tón>` (ne `note`, to je ručně psaná typografická role). Čtyři tóny podle P35: žlutý, modrý, bílý a hnědý (`paper-note-*`, v noci `night-paper-note-*`, § Colors); čtyři body hlavní stránky je berou v tomto pořadí (`POINT_TONES`). Obsah leží v obalu `.paper-note__body` (mřížka, mezera `--space-xs`), odsazení `--paper-pad` je `--space-l`, na telefonu `--space-m` jako u karty. Natočení jen `xs` (úvodní lísteček) nebo `sm` (body), sousedé na opačnou stranu. Drží ho **papírová páska** (`m__fastener--paper`, § Hardware) přes horní hranu, tón ze seedu (`coral`, `palm`, `sea`; na modrém nikdy `sea`). Kde by páska přetekla strop hardwaru na obrazovku, lísteček je jen nalepený: na hlavní stránce má pásku úvodní lísteček, karta (jedna korálová) a každý druhý bod. Odkaz Více o nás je řádek pod body přímo na listu, ne vlastní lísteček: sám v řadě vypadal jako díra (ADR 0048). **Žlutý lísteček nikdy neleží na žlutém tlačítku ani vedle něj** (≥ 32 px). **Bílý lísteček** se od krémového listu ve dne odliší stínem a páskou, ne barvou. Mřížka hlavní stránky má od 62 rem dvanáct sloupců (úvodní lísteček 1–5, karta 6–12, body přes celou šířku), pod tím jeden; body leží nejvýš po dvou (ve čtvrtině sloupce by se nadpis jako Dobrodružství nevešel do odsazení). První lísteček začíná nejvýš `--space-xl` pod horní hranou listu (P21); na telefonu jde karta hned za úvodním lístečkem (`--space-l`), aby termín, cena a hlavní vedoucí zůstali jedním scrollem pod hero, a body si od jejího tlačítka drží `--space-2xl`.

**Nástěnka** (`components/board/`, `lib/board.ts`; ADR 0021, P26). Stránka `/aktuality/` je jedna kartonová deska přes šířku sloupce a na ní visí všechny aktuality v pořadí, které dá `boardItems`: nadcházející akce první, pak od nejnovější; roky nejsou nadpisy, každý kus nese své datum. Deska je **koupená** (`Cardboard color="kraft" edge="straight"`, lift 3, `static`): rovný tovární řez a stín v `box-shadow`, nic vysokého pod `filter`, maskou ani `clip-path` (§ Materials, Karton). Odsazení `--paper-pad` je `--space-xl`, na desce užší než 40 rem `--space-m`. Mřížka má jeden sloupec a od 48 rem šířky desky dva; řídí se deskou, ne oknem, jako karta turnusu, takže okna kolem 768–830 px mají sloupec jeden. Mezi řadami je `--space-l`, mezi sloupci `--space-xl`. Kusy leží na liftu 4, `static`, `onLift={3}`, nehýbou se a na hover se nezvedají; odkazem je nadpis (`tap-link`). Každý se ze seedu trochu posune (nejvýš `--board-shift` 0,75 rem do stran a `--board-drop` 1,5 rem dolů, místo pod poslední řadou je pro to vyhrazené) a nakloní o `xs` nebo `sm`, sousedé na opačnou stranu. Na kartonu neleží žádné slovo. **Lísteček** (článek) je `Paper` s okrajem `cut` v jednom ze čtyř tónů lístečků podle seedu: štítek a datum v `body-sm`, nadpis `display-sm`, úryvek; krátký je široký 70–85 % sloupce a leží kdekoli v něm. **Plakátek** (akce) je `parchment` nebo `sand`, 80–92 % sloupce, na výšku aspoň 1 : 1,2: nahoře „Akce“, nadpis `display-md`, den akce `display-sm`, úryvek u paty. Nadcházející nese razítko Chystáme v pravém horním rohu, ≥ 12 px od nadpisu. **Hromádka** (fotky) jsou tři instaxy přes sebe, měřené šířkou tisku (`min(66cqi, 18rem)`): horní má náklon kusu, dva pod ním vyčuhují posunuté a natočené na opačné strany. Jsou to nejvýš tři zveřejněné fotky roku článku, bez nich kresby (pláž, stan, oheň), nikdy obojí a nikdy odkaz. Fotky leží přímo na kartonu (výjimka v § Materials). Přes patu leží krémový štítek se štítkem, datem a nadpisem, 1,2× široký jako tisk, přes bradu horní fotky; lift 5 s `onLift={3}`, protože přes čtvrtinu leží na desce (§ Elevation & Depth). Lísteček a plakátek drží **špendlík** uprostřed horní hrany (na modrém lístečku v tónu jeho pásky, mořský by na modré zmizel), hromádku **páska** na horním tisku. Kde by špendlík přetekl strop hardwaru, dostane kus papírovou pásku (§ Hardware), a kde i ta, je jen nalepený: v každém okně osmi sousedních kusů je nejvýš 6 upevnění a 4 špendlíky, v plném výpisu i ve výpisu každého druhu (`SCREEN_ITEMS`, `MAX_PIECES`, `MAX_PINS`). Nad deskou leží na listu **filtr**: legenda Ukázat (`note`) a čtyři štítky Vše, Akce, Fotky a Články, každý útržek `parchment` s nůžkovým řezem na liftu 1 kolem skrytého rádia. Zvolený je tučný s podtržením 3 px `color-camp` a volba nemění šířku žádného štítku. Hover a klávesnicový fokus štítek posunou ke světlu (`--lift-shift`) a přepnou jeho stín na lift 2, fokus k tomu kreslí obrys; stisk jde od světla. Filtr je `.board:has(:checked)` bez JS a volbu si nepamatuje; prohlížeč bez `:has()` ho skryje a ukáže všechno. Má-li rok lichý počet kusů, první z nich leží ve dvou sloupcích přes celou řadu (`wideItems`, ADR 0048), aby na konci roku nezela půlka desky; při filtrování se zařadí mezi ostatní. Prázdná deska je jen věta „Na nástěnce zatím nic nevisí.“, bez kartonu a filtru. Dvě desky na jedné stránce mají každá vlastní skupinu rádií.

**Police** (`components/album/Shelf.astro`, `lib/shelf.ts`; ADR 0022). Stránka `/galerie/` je řada kartonových polic (`Cardboard`, `edge="straight"`, lift 3, bez `filter`, masky a `clip-path`) a na nich stojí obálky alb, nejnovější vlevo nahoře; na telefonu dvě na polici, jinde tři a čtyři podle šířky police. Obálka je statický `Paper` na liftu 4 (`onLift={3}`) jen v **deep** nebo **wine**, tedy v obou plochách, na kterých `DESIGN.md` dovoluje světlý text, se stínovaným hřbetem. Sousedé se střídají v barvě, takže starší album může změnit barvu, když přibude novější. Nadpis alba je odkaz (`tap-link`) a obálka se nehýbe. Album jen s Rajčetem vede přímo na Rajče, album bez fotek i odkazu se na polici neukáže. Na obálce leží **tisk** (ADR 0023): první zveřejněná fotka alba jako čtvercový instax bez popisku, u alba jen s Rajčetem kresba (pláž, stan, oheň) ze seedu klíče alba, sousedé vedle sebe se liší. Tisk je přilepený, bez pásky, lift 5 `static` s `onLift={4}`, není odkaz a naklání se jako jeho obálka. Je to třetí materiál (papír, karton, tisk). Na telefonu smí obálka povyrůst (aspoň 4 : 3, u alba jen s Rajčetem asi 1,6), nadpis se vejde a tisk ho nikdy nepřekryje. Prázdná místa na polici se nenechávají holá: v prvním volném stojí papírový foťák (`room` v `lib/shelf.ts`, ADR 0048).

**Album** (`Album.astro`, `AlbumPage.astro`, `PhotoPage.astro`, `lib/album.ts`; ADR 0022). Stránky jsou `sand` `Paper`, rovně na velkém listu, lift 1; `sand` je papír alba, odliší se od krémového listu ve dne i v noci. Tisky jsou odkazy na liftu 2. Na stránce je nejvýš jeden pruh pásky a na dvoustraně nejvýš dva, protože tablet ukáže tři dvoustrany a rozpočet je 6 kusů hardwaru. Poznámka o konceptech je jednou nad stránkami. Instax se nefiltruje, filtry (`zadny`, `teply`, `vybledly`, `cb`) mají jen klasické tisky. Popisek na bradě instaxu je `ink-on-gloss`, ne `ink-soft`.

**Galerie na hlavní stránce** (`GalleryPreview.astro`, ADR 0016, 0048). Modrý lísteček a vedle něj tři tisky přilepené páskou. Má-li nejnovější album vlastní fotky, jsou to jeho první tři a vedou na své stránky. Dokud je nemá, jsou to kreslené instaxy tří nejnovějších alb se jménem alba na bradě (`drawings/prints.ts`, stejné kresby jako na polici) a každý vede na své album na Rajčeti. Kresba nikdy nepředstírá fotku z tábora.

**Kokosy** (`components/kokosy/`, `pages/kokosy/`; ADR 0050). Deset ořechů: tvar `coconut` z papíru `wood` s obrázkem zkoušky, pod ním jméno a zaškrtnutí Umím. Zaškrtnutý ořech je rozlousknutý (`:has(:checked)`, jen `opacity`), funguje to bez skriptu. Pod nimi kartičky s tréninkem na lístečcích čtyř tónů, vždycky obrázek a krátký krok. **Uzel** (`Knot.astro`, `lib/knots.ts`) je provaz složený z úseků od spodního po vrchní, každý s tmavším okrajem a prameny, takže je vidět, co leží přes co; volné konce mají krémové omotání. Dva provazy jsou korálový a mořský, tyč je dřevo. Kresba uzlu se neopravuje od oka: křížení čte test. **Šifry** (`Cipher.astro`): zpráva se píše inkoustem na linku a pod ní stojí v morseovce i ve velkém polském kříži; tečky jsou `color-heading`, čárky `color-camp`, liší se hlavně tvarem. Při přehrávání se znaky podbarvují jeden po druhém a papírová baterka svítí, nejvýš 2,8× za sekundu, s omezeným pohybem nesvítí vůbec.

**Zaškrtávátko** (`components/ink-check.css`). Jedno na celý web, na seznamu věcí i u kokosů: rámeček nakreslený inkoustem, 1,4 rem, natočený o −2°, a v něm fajfka. Fajfka se objeví, nic se nehýbe; cíl dotyku je celý řádek s popiskem, aspoň 44 px.

**Soubory alba** (`Files.astro`, `lib/download.ts`, `pages/galerie/[album]/index.astro`; ADR 0034). Stránka alba je prohlížeč souborů, bez JS. Každá fotka je malý klasický tisk ve svém poměru, bez filtru, náklonu a pásky, na liftu 1, a je odkazem na svou stránku. Pod ním jméno souboru (tučně, s výpustkou), rozměr v pixelech a šipka ke stažení s cílem 44 px (`download`, JPEG ze sestavení). Mřížka `auto-fill` od 11 rem, na telefonu dva sloupce; tisky různých tvarů stojí na jedné lince (`align-items: end`). Nad mřížkou počet fotek, návod jednou větou a odkaz na celé album na Rajčeti. Načte se hned jen první řada.

**Kino** (`Cinema.astro`, `cinema.css`, `lib/kino.ts`, `scripts/kino.ts`, `pages/galerie/[album]/kino.astro`; ADR 0024). Papírový sál: krémové plátno (`Paper`, lift 1), dva vínové závěsy (`wine`, lift 2) s horním obloukovým lemem a světly a dvě řady sedaček. Přední řada má barvu `deep` a tvar `seat` (lift 2, static); dva materiály, fotka na plátně je promítnutá, ne tisk. Bez JS, s omezeným pohybem i s Animací vypnuto je plátno zaměřitelná vodorovná řada celých fotek (`object-fit: contain` na tmavém plátně), závěsy na telefonu leží za okraji stránky. Přehrát otevře celou obrazovku (bez Fullscreen API, třeba na iPhonu, pevná vrstva přes okno; na skutečném iPhonu se to ještě ověří), ztlumí světla dvěma vrstvami `opacity` (sál 0,82, závěsy 0,6) a rozjede závěsy. **Začátek a konec** (ADR 0046): na plátně je nejdřív titulek se jménem alba v kruhu filmového pásu, který 1,6 s po otevření závěsů zmizí; každá fotka má svých 5 s, prolíná se 0,8 s a pomalu se blíží (`scale` nejvýš 1,05 uvnitř `.cinema__frame`, začíná celá); po poslední přijde karta Konec, světla se napůl rozsvítí a jde pustit album znovu nebo odejít. Dokola se nelistuje. **Světlo fotky**: převažující odstín fotky (`lib/photo-light.ts`, `--cinema-light`, spočítaný při sestavení) barví tmu kolem obrazu, paprsek a hrany sedaček. Při přehrávání dostane snímek téměř celou šířku okna. Každý snímek má vlastní tmavý podklad, aby u různých poměrů stran neprosvítal předchozí obraz. Ovládání jsou jen znaky bez papíru na jemném ztmavení (šipky, pauza, zvuk, tečkovaná trasa s pořadím), volba rychlosti (3, 5, 8 a 12 s) zůstává na papírovém lístku. Zavírání je vpravo nahoře. Tah prstem do stran listuje, tah dolů odejde. Ovládací prvky se po 3 s klidu schovají, fokus z klávesnice je drží. Stránka za sálem je během promítání `inert`. Mezerník pauza, šipky listují, Esc odejde. Načítá se jen první fotka, při promítání aktuální a další. Papír plátna a závěsy jsou vysoké nejvýš asi 1 500 px, šířka se neomezuje. Stránka má `noindex` a v mapě webu není. **Hlediště** (ADR 0034): při promítání na okně od 48 × 32 rem stojí plátno vpředu (6 vw od krajů, dole 23 vh) a pod ním jsou tři řady opěradel, vzadu malé a vpředu velké, kreslené SVG v odstínech `wine` míchaných s `color-film-base`. Diváci jsou kreslené siluety bez tváře (`aria-hidden`), po spuštění přijdou podél řad ze stran (`translate`, 2,2 s, každý o chvilku později, krok nahoru a dolů křivkou `--cinema-step`) a sednou si; přes zadní řady padá kužel projektoru (`--light-rgb`, jen `opacity`). S omezeným pohybem a s Animací vypnuto sedí hned. Telefon má sál bez hlediště. Šesté tlačítko lišty je Zvuk projektoru (`aria-pressed`, `scripts/kino-sound.ts`): šum a tikání z Web Audio, bez souboru, vypnuté, dokud si ho návštěvník nezapne, a slyšet je jen při promítání.

**Štítky režimů** (`ModeTabs.astro`, `components/paper-tag.css`; ADR 0034). Dva papírové štítky, Soubory a Kino, jsou odkazy a sdílejí jeden styl `paper-tag` s filtrem nástěnky. Zvolený má `aria-current="page"`, tučné písmo a coral linku, nikdy jen barvu.

**Obraz** (`sections/FramedPhoto.astro`; P27). Na O nás visí velká společná fotka z tábora, jak visely obrazy na stanech v létě 2026. Shora dolů: **špendlík** (`Pin`, jediný kus hardwaru, `coral`, `palm` nebo `wine`; mořský by se na listu ztratil ve dne i v noci) zapíchnutý do velkého listu a z něj **provázek** ke dvěma horním rohům podkladu: inline SVG `aria-hidden`, dvě čáry `paper-wood` 1,5 px se stínem liftu 1, bez třídy `.hw`, protože provázek patří k obrazu. Konce provázku mizí za podkladem, kde je uvázaný. **Podklad** je `Cardboard` `kraft` na liftu 3 (`static`), na něm svislá **fotka A4** (210 : 297, `object-fit: cover`) vytištěná na `Paper` `gloss` (lift 4, `static`, `onLift={3}`, s jemným leskem ze strany světla) a navrchu **rám** z barevného kartonu (lift 5, `static`, `onLift={4}`). Okno rámu je statická maska na líci (`windowMask`), nikdy na `.m__lift`, takže stín rámu padá do okna. V okně jsou vidět řezné stěny kartonu, tytéž, které deska ukazuje zvenku (levou a spodní), jen z druhé strany: pravá na světle, horní ve stínu, tóny z `--face-*-light`. Seed vybere tvar okna (obdélník, oblouk, ovál), barvu rámu (`coral`, `sea`, `palm`, `wine`; nikdy kraft podkladu, sun tlačítek ani deep, který je v noci dírou bez stěn) a ruku, která obraz sestavila: rám je na každé straně o 3,2–4,4 % šířky menší než podklad a pootočený nejvýš o 0,5°, vždy přes okraje fotky; okno má těžší patu jako pasparta a leží vždy na fotce; obdélník má rohy, které se nepotkají v pravém úhlu, oblouk a ovál se lehce vlní jako střih nůžkami. Obraz na provázku visí kolem špendlíku nakřivo o 0,3–1°. Široký je nejvýš 24 rem, na telefonu 80 % sloupce; všechny míry uvnitř jsou v `cqi` obrazu. Na O nás leží mezi `about-pair` a týmem, na telefonu uprostřed, od 62 rem v pravé třetině (zarovnaný vpravo, pod dnem). Vykreslí se jen s `landing.obraz` (`soubor`, `alt`), který vybere majitel; do té doby ho ukazuje `lab/nastenka#obraz` na ukázkových fotkách.

**Obálka s adresou** (`Letter.astro`, `scripts/letter.ts`; ADR 0018, P40). Leží v bloku Během tábora vedle modrého lístečku, jen když `site.behemTabora.adresa` existuje. Bílý papír `paper-note-white` na liftu 2, náklon `tilt-md` opačně než lísteček, letecké proužky `coral` a `deep` po stranách a dole, známka a razítko vpravo, adresa ručně (`.note`, `ink-navy`) na přední straně. Přední strana, vnitřek i obě vrstvy chlopně jsou `Paper` s maskou (kapsa ve tvaru V, ne `clip-path`), takže adresa leží na papíře. Srdíčko na chlopni je pečeť (`button`, „Otevřít obálku“, `aria-expanded`). Otevřená ukáže, co rodiče posílají: instax s kresbou rodičů na dovolené, pohled, dopis, sladkosti, vše vektorově ve stránce, bez textu a nikdy se skutečnou fotkou. Jak se hýbe, říká § Motion a ADR 0018. Hardware nemá.

**Sloupec obsahu** (`.sheet`): bez vlastního papíru, stínu i okraje, max 72 rem, leží přímo na velkém listu (ADR 0016). Veškerý obsah pod hero je v něm.

**Karta turnusu**: `card-parchment` nebo cream s okrajem `cut`, `rounded.soft`, lift 2, náklon `tilt-xs`. Čtyři až šest faktů v mřížce o čtyřech sloupcích (na úzké kartě, pod 45 rem šířky karty, dvou; karta se řídí svou šířkou, ne oknem, protože na hlavní stránce leží vedle lístečku): termín a místo přes dva, dolní polovina začíná tam, kde místo. Číslo v Caveat Brush display-sm, popisek Nunito body-sm. Štítek „zbývá X míst“ jako `badge-sticker` přes roh. CTA pod kartou.

**Citace**: Caveat note na parchment útržku (`torn` ze dvou stran), jméno a rok Nunito body-sm, páska v rohu. Nikdy uvozovky jako dekorativní glyf 200 px.

**Fotka**: `Instax` (viz Materials) s popiskem v Caveat na spodním okraji, nebo přístroj či film podle původu fotky (`DroneShot`, `GoProShot`, `DslrShot`, `PhoneShot`, `FilmStrip`). **Momentky** (`sections/Moments.astro`, `landing.momentky`, nejvýš šest) na O nás jsou hrst takových fotek pohozených na listu jako na dětském stole: každá ve svém rámečku a ve své šířce (telefon 8,5 rem, instax 12, GoPro 14, zrcadlovka 16, film a dron 18), pootočená o 1 až 3°; přístroj se sám neotáčí, otáčí se jeho obal. Popisek je pod přístrojem rukou psaná poznámka. Nic z toho není odkaz a nic se nehýbe. V albu jsou jen tisky: instax a klasická fotka (ADR 0022); přístroje a film patří jinam, filmový pás do kina. **Lift 3 je dekorativní, lift 2 interaktivní:** s `href` je celá fotka odkaz (`.m__link` přes celou plochu), leží na lift 2 (víc je chyba buildu) a na hover nebo klávesnicový fokus se zvětší o 1,5 % kolem upevnění; náklon zůstává, stín se neanimuje, ale prolínají se dvě statické vrstvy na `.m` (`::before` lift N, `::after` lift N+1). Náklon `tilt-md` (±2,5°), lift 3. V galerii **prádelní šňůra**: SVG prohnutá linka, kolíčky, fotky s různým náklonem. Fotka na kolíčku se místo zvětšení zhoupne kolem kolíčku: `rotate` o `--swing-delta` (0,6°) s `--dur-swing` a `--ease-swing` dá vrchol 2° a dosedne; zpátky jde klidně (`--dur-base`, `--ease-out`), protože křivka přestřeluje 3,33× a z půlky zhoupnutí by se vrátila přes 4°. Stín se prolíná jako u každé odkazované fotky; na dotyku se nic nehoupe a při reduced motion jen dosedne. Lightbox je **stránka na fotku** (`/galerie/<album>/<id>/`, např. `/galerie/tabor-2026/nazev/`; `id` je jméno souboru, ne pořadí) s cross-document View Transition (`@view-transition { navigation: auto }` pod `prefers-reduced-motion: no-preference`, sdílené `view-transition-name`, fotka se „zvedne“), lift 5 statický až na cílové stránce: morfuje se bitmapa, blur 22 px se nepřekresluje, URL jde sdílet a zpět funguje. Stránka fotky je `PhotoPage` (`components/album/`). Pod galerií odkaz na album akce, `/galerie/<album>/`.

**Dokumenty**: v sekci Pro rodiče blok „Dokumenty“ jako obálka (parchment, `cut`) s vykukujícími listy; každý dokument je papírový proužek s názvem, ročníkem a velikostí. Dokument bez platného ročníku se nezobrazí.

**Pro média** (`BrandKit.astro`, na `/ke-stazeni/` pod dokumenty, plán 6A): každý soubor je lísteček na velkém listu (tóny lístečků, bez pásky, sousedé se naklánějí opačně) s odkazem, který soubor stáhne pod jménem `dt-maledivy-…`, a pod ním rozměry a velikost souboru. Pod lístečky vzorky jádra palety: `Paper` v barvě tokenu, pod ním název a hex z front matter. Vzorek má svou denní barvu i v noci, protože hex vedle něj mluví o ní; papíry kolem něj jsou v měsíčním světle. Obrázky kreslí `tools/generate-brand.ts` (`make brand`, po logu) z `logo-flat.svg` a dlaždic webu: logo PNG na průhledném pozadí, profilový obrázek 1080 × 1080 (logo na `paper-cream`) a úvodní obrázek pro Facebook 1640 × 624 (logo na štítku `paper-rim` nalepeném na kraftovém kartonu, inkoust nikdy přímo na kraftu). Papír i karton mají v průměru barvu svého tokenu jako na webu (dlaždice přes `hard-light`, síla z `--tex-strength-*`).

**Podpis na papír** (verze 0.2): `SignaturePad`, parchment list s linkou a popiskem „Podpis zákonného zástupce“, kreslí se prstem nebo myší fixem barvy ink (canvas, tah 2,5 px s mírnou proměnlivou šířkou), tlačítko „Smazat a podepsat znovu“ jako sekundární. Výsledek se vkládá do PDF přihlášky.

**404**: kartonový list s utrženým rohem, slogan „Tady ostrov není“, odkazy na galerii a úvod, bez animace.

**Časová osa dne**: svislá tečkovaná trasa (jako na mapě), na ní papírové zastávky s časem v Caveat Brush a popisem v Nunito. Číslování není potřeba, čas je pořadí.

**Šňůra**: dvě fotky na jedné šňůře, na telefonu by tři byly moc malé; víc šňůr leží na širší obrazovce vedle sebe, na telefonu pod sebou.

**Tým**: polaroidy s křestním jménem v Caveat; hlavní vedoucí větší, s dopisem rodičům na parchment listu s `deckle` okrajem a podpisem v Caveat.

**Pro rodiče**: cream karty s okrajem `cut`, bez náklonu, Nunito. Nejklidnější část webu. Karty leží na parchment podložce (cream na cream listu by splynuly), s nadpisem o stupeň větším než text, na desktopu ve dvou sloupcích kolem 480 px. Čísla, která rodič hledá, jsou v řádcích, ne ve větě (storno). Razítko „Důležité“ (coral-text) jen u storna.

**Formulář**: inputy jako linky na papíře (linka 2 px `ink-soft`, bez rámečku), výška 48 px s 18 px nad textem, takže psaný text sedí na lince, popisky Nunito 700 nad polem, placeholder se nepoužívá jako popisek. Fokus nakreslí přes linku tah pera zleva (3 px `ink-navy`, `scale: 0 1 → 1 1`, `--dur-base`), linka pod ním zůstává; obrys je vypnutý jen mimo `forced-colors`, kde se obrys vrací a linka i tah pera drží barvu přes `forced-color-adjust: none` (`CanvasText`, `Highlight`), jinak by s pozadím zmizely. Písmo pole aspoň 16 px, aby iOS stránku nezvětšoval. Chyby: `danger` (ink-danger) přes `:user-invalid`, naráz a bez třesení, text pod polem, říká co opravit („Zadejte e-mail ve tvaru jmeno@domena.cz“). Odeslání je `button-primary` „Odeslat přihlášku“. Pod tlačítkem box **Co bude dál** jako parchment útržek s tečkovanou trasou 4 kroků. Úspěch: pečeť (wine) a stejná formulace („Přihláška odeslána“).

**FAQ**: nativní `<details>` jako karty papíru (grain pod textem) se záložkou (index tab) v `paper-sea`, která vyčuhuje z levého okraje karty a leží pod ní, takže nikdy nepřekryje obrys fokusu. Stav říká malý vystřižený trojúhelník ve vlastním sloupci, po otevření se přepne o 90° a text odpovědi začíná pod textem otázky. Na hover a klávesnicový fokus se hýbe záložka, text řádku stojí, aby zůstal ostrý. Otevření rozloží papír: `block-size` přes `::details-content` a `interpolate-size` (`--dur-base`, `--ease-out`) pod `@supports`, takže Safari jen otevře naráz; odpověď dosedne přes `opacity` a `translate` (`@starting-style`). Je to **jediná layoutová výjimka** katalogu (mění výšku stránky), proto je karta obdélník s `--rounded-soft` a `box-shadow` (`--sheet-lift-1`, na hover záložky přepnuto na `--sheet-lift-2`), bez `clip-path` a `filter`, které by se přemalovávaly v každém snímku. Jedna otevřená otázka naráz není nutná.

**Štítky a razítka**: `badge-sticker` (sun, pill, bílý obrys, `tilt-md`) pro stavy; `stamp` (kulatý coral-text obrys, Amatic SC nebo Caveat Brush, 15° náklon, nedotisk přes grain) pro „2027“, „Přihláška“, „Důležité“. Maximálně dva na obrazovku.

**Světlo na ostrově.** Hodina a obloha nemění jen nebe. Všechny papíry scény (písek, moře, palmy, dřevo, mraky) se v `.hero` míchají s jednou barvou (`--hero-wash`, `--hero-wash-mix`): ráno `paper-dawn` 14 %, večer `paper-dusk` s korálem 26 %, zataženo břidlice 26 %, bouřka 42 %, noc `paper-sky` 30 %. Ráno a večer stojí slunce nízko, napůl za vzdáleným mořem a mimo palmy, a je oranžovější. Přes plnou oblohu slunce není vidět, vzhled jde dál změnit v nastavení.

**Patička**: `paper-deep` s horním okrajem vln (sea → deep), cream text, žluté odkazy jen na hover. Nahoře vlevo logo jako v navigaci (kartonová deska), vede na úvod. Pod ním pořadatel, IČO, kontakt s dobou, datum aktualizace, zdroj počasí a jméno autora webu (Dominik Sedlák). Claude je jako spoluautor jen v komentáři v HTML. Je to papír jako všechno ostatní: vlny jsou vystřižené rovnými střihy a vrhají stín, plocha má grain. Nad vlnami je břeh s lesem a stany; břeh pokračuje pod vodu, aby mezi nimi nebyla spára, a les je položený třikrát vedle sebe (`<use>`), takže na širokém okně neroste a neztrácí špičky (ADR 0048). Palma vpravo dole, kde je místo, stojí na spodním okraji a je jedinou dekorací na ploše: silný kmen a převislá koruna, žádný list nahoru. Vějíř listů na tenkém stonku se nesmí vrátit, nečte se jako palma.

**Nastavení** (`SiteSettings.astro`, ADR 0020, review P10). V liště vedle Přihlášky je ozubené kolečko: sekundární `PaperButton` 48 × 44 px s ručně vystřiženým kolečkem (osm zubů a díra) v `ink-navy`, s názvem „Nastavení“. Otevře `popover` jako Informace: papírový lístek `paper-sand` na liftu 2 visí na dvou provázcích od spodního okraje lišty, vycentrovaný pod kolečkem (anchor positioning; bez něj pod pravým koncem lišty), a po otevření sjede o 1,25 rem i s provázky a prolne se (`--dur-base`, `--ease-out`), panel se jen prolne. Na lístečku jsou dvě skupiny přepínačů s legendou v roli `note`: **Vzhled** (Podle slunce, Den, Noc) a **Animace** (Zapnuté, Vypnuté), každá volba Nunito 700 v řadě, aspoň 44 px vysoká i se svými slovy; přepínač je kroužek nakreslený `ink-navy` a zvolený má uvnitř tečku. Obrys fokusu obchází celou volbu, šipky přepínají ve skupině, Esc lístek zavře a fokus vrátí na kolečko. Volba se nehýbe. Na telefonu (do 30 rem) kolečko v liště není a totéž nastavení leží přímo na listu menu pod odkazy, jako skupina Informace. Každá kopie je vlastní formulář, takže se jejich přepínače nespojí. Co volby dělají, obstará hlavový skript (ADR 0020), protože lišta je na každé stránce a ostatní stránky nemají žádný externí JS: volbu uloží (`lighting-mode`, `motion-paused`), před vykreslením ji příště použije, volba vzhledu smaže dočasnou volbu slunce, a když se lístek otevírá, zaškrtne, co právě platí (i pauzu, kterou si sám dal slabý prohlížeč). **Vypnuté** je dnešní pauza smyček hero (`html[data-motion="paused"]`, WCAG 2.2.2); pohyb se scrollem a krátké odpovědi na akci zůstávají, úplné ztišení dává systémové „omezit pohyb“, pod kterým skupina Animace není, protože se nic neopakuje. Bez skriptu nastavení není vůbec. Bez podpory `popover` kolečko nic nedělá, a tak lístek leží od 75 rem pod levým koncem lišty vedle kartonů Informací (lišta jim udělá místo) a pod 75 rem v menu, které leží ve stránce. Zvuk přibude, až bude existovat; prázdné položky se nedělají. Cookies tu nejsou, web žádné nesbírá a řekne to lišta (§ Lišta o cookies).

## Motion

Pohyb má čtyři druhy a každý má své místo. Nic jiného se nehýbe.

**1. Hero choreografie (jediná velkolepá věc).** Hero je rozděleno na tři `position: fixed` skupiny: **zadní** (obloha, slunce, vzdálené mraky, moře, vzdálená vrstva toho, co padá, blízké mraky; z 0), **počasí** (blízká vrstva toho, co padá, a mlha nad vodou; z 2) a **přední** (pláž se stanem a ohněm, palmy a přes ně pás mlhy; z 4). Logo (z 1) leží mezi zadní skupinou a počasím: **před všemi mraky, a co zrovna padá, létá kolem něj**, vzdálená vrstva za ním a blízká před ním (majitel 2026-11-10, review P7 a P8). Počasí padá za velký list, který vyjíždí, nikdy přes obsah (majitel 2026-11-10: listí padalo přes kartu tábora). Slunce a měsíc jsou vždy úplně vzadu. Slogan a tlačítka (z 5) jsou nad vším. **Velký list** `.page-sheet` (z 3, `--z-page`) leží pod `.first-screen` s hero a při scrollu přes ni vyjede: leží nad zadní skupinou a počasím a pod přední, která při tom mizí, a na konci dráhy zakryje celou scénu. Jeho horní hrana je trhlá hrana papíru z `Hero.astro`. Dráha končí, když hrana listu projde pod lištami (`trackEnd` v `frontend/src/scripts/hero.ts`). Jedna GSAP ScrollTrigger timeline se `scrub` z `--hero-scrub` (dnes 0,6):

| vrstva | lift | pohyb na konci scrollu |
|---|---|---|
| obloha | 0 | `y −4 %`, `scale 1.03` |
| slunce | 1 | `y −18 %`, `x −30 %`, `scale 1.12`, vykukuje zpoza velkého listu |
| vzdálené mraky | 1–3 | `y −10 %` |
| moře | 2 | `y +6 %`, `scale 1.08` |
| pláž | 3 | `y +140 %`, `scale 1.2`: odjede dolů z okna jako ve starém návrhu |
| palmy vlevo / vpravo | 3 (hloubka 4) | `x ∓90 %`, `y +60 %`, `scale 1.5`, `rotate ∓30°`: rozjedou se do stran |
| blízké mraky | 3 (hloubka 4) | `y −60 %`, `scale 1.4`, řídnou do 60 % trasy |
| mlha vpředu | 0 | `y +75 %` (power2.in): odjede dolů s pláží, ať neleží přes list |
| přední skupina | — | zůstává celá a odjíždí, velký list vyjíždí zpoza pláže (review P34, jako starý návrh); jen zbytek zmizí v posledních 15 % trasy, která končí, když hrana listu zajede pod lišty |
| zadní skupina | — | **zůstává** za velkým listem: obloha, moře a slunce, dokud je list celé nezakryje. Smyčky na konci trasy stojí |

Rychlost = `depth` z liftu. Čím výš papír leží, tím rychleji letí. Palmy a mraky letí jako lift 4, ale stín mají z liftu 3, protože lift 4–5 je jen statický a oni se hýbou. Trasa končí tam, kde horní hrana velkého listu zajede pod lišty: o `scroll-padding-block-start` stránky pod vrškem okna (s otevřeným oznámením víc), takže skok na kotvu těsně pod hranou listu (první lísteček, P21) přistane až za koncem trasy a přední skupina přes obsah nikdy neleží. Na běžné obrazovce je to kousek před `--hero-scroll`, 112 svh (dřív 130: mezi kresbou a listem zůstávalo přes půl okna prázdného nebe). Pouze `transform` a `opacity`. `will-change: transform` na vrstvách jen po dobu hero. Výchozí stav v CSS (bez JS) je kompletní statická koláž: JS přidává jen pohyb.

**2. Idle smyčky (CSS `@keyframes`, jen transform).**
- Mraky: `translate` zleva doprava, rodí se i mizí celé mimo okno (`max(6vw, 3rem)` za okrajem, i se stínem), takže restart není vidět. Hloubka jako ve staré verzi: blízké jsou velké, rychlé (přelet 68 s) a nahoře, logo jen lízají a při prvním pohledu leží mimo něj; vzdálené malé, pomalé (140 s) a níž u obzoru. Oba druhy plují za logem. **Mraky jednoho druhu mají společnou dobu přeletu**, takže se nikdy nedoženou (majitel 2026-11-10: rodily se hned u sebe, velké mezery nevadí); větší je i tak rychlejší, protože za stejný čas urazí delší dráhu. Startují rovnoměrně rozložené, blízké po třetinách dráhy, vzdálené po pětinách s malou odchylkou, v pořadí, které rozprostře i prvních pár, které pustí počasí. Blízký mrak, jehož místo by při prvním pohledu leželo přes logo, počká za levým okrajem (kladné `animation-delay`), než na něj přijde řada. Kde jsou mraky na okno široké (tablet na výšku), dráha za okraji se prodlouží, aby mezi blízkými zůstalo asi 12 rem a mezi vzdálenými 9 rem. Pozice, fáze a rychlosti jsou seedované při buildu (žádný `Math.random()` v runtime). Mraky mají čtyři střihy (`cloud`, `cloud-long`, `cloud-tall`, `cloud-puff`): obrys je horní obálka překrývajících se kruhů, zespodu řada menších mělkých boulí nestejné šířky (hloubka 15 % šířky; rovný spodek vypadal jako uříznutý, majitel 2026-11-10), a kreslí ho `tools/generate-clouds.ts` z tabulky boulí, okraje pak `generate-edges` jako u ostatních tvarů. Blízké mraky jsou ploché (`cloud`, `cloud-long`), aby logo jen lízaly, vzdálené mají všechny čtyři. Dva mraky stejného druhu za sebou nemají stejný střih a telefon ukáže tři různé.
- Listy palem: `rotate ±4°` kolem báze listu, 3,5 s, sinus in-out, každý list jiná fáze.
- Plamen: `rotate` ±2,5° a mírné `scale`, 2,4 s, alternate.
- Slunce: stojí vlevo, odkud padá světlo (stín jde doprava dolů), se statickou malovanou září (radiální spád, žádný filtr). `scale 1 → 1.04`, 6 s, alternate; paprsky se kývají ±3° / 12 s (nepřetržitá rotace by odnesla stínování plisé od světla).
- Moře: dva tóny plynou doleva, proti mrakům, po dlaždici periodické v `2 × --tex-size` (1024 px), takže na švu navazuje vlna i zrno. Přední světlejší (`sea`) `--loop-sea-front` 70 s, zadní tmavší (`deep`) `--loop-sea-back` 120 s, lineárně. Společně se houpou ±6 px za `--loop-bob` 8 s. Co pluje mezi nimi (loďka a loď ročníku), se navíc houpe na vlnách samo, každé v jiném rytmu (`--loop-ride` 6 s a 7,4 s): stoupne o 5 px a vrátí se, s náklonem ±2° kolem čáry ponoru o čtvrt dobu později (review P15). Jen stoupá z místa, kde leží, a trup leží hlouběji, než ho houpání zvedne: nikdy nevisí ve vzduchu a plachta nikdy neklesne pod hřeben.
- Všechny smyčky se pozastaví, když ScrollTrigger hlásí konec trasy, a při `data-motion="paused"`.
- Slabý prohlížeč si smyčky pozastaví sám (`scripts/perf.ts`): paměť do 2 GB, u prohlížeče, který paměť hlásí, i nejvýš 2 jádra, Save-Data, nebo medián snímku nad 40 ms (pod 25 snímků za sekundu) během 2,5 s po načtení. Přijde o paralaxu, přední vrstva dál mizí; Zapnuté v nastavení mu paralaxu vrátí hned, bez načtení stránky. Je to `data-motion="paused"` + `data-motion-auto`, neukládá se. Volba návštěvníka v nastavení (Animace) se ukládá a vyhrává vždy, i když animace znovu spustí.

**3. Reakce na akci.** Hover tlačítka (ke světlu o `--lift-shift`, lift 2 → 3, 180 ms ease-out), rozložení FAQ (320 ms), zhoupnutí fotky (tlumené 2 s, transition s `--ease-swing`, nikdy keyframes: při odjetí kurzoru se plynule vrací a při načtení se nepřehraje), otevření fotky (cross-document View Transition), položky menu na provázku. Pohyb odpovídá na dotyk a ukazuje, co se změnilo.

- **Reakce hero.** Palmy ani mraky na klepnutí neodpovídají, majitel dal přednost počasí. Jediný interaktivní kus scény je slunce (přepnutí dne a noci, § Osvětlení).
- **Co se smí hýbat:** jen `translate`, `rotate`, `scale`, `opacity` a na FAQ `block-size`; diskrétní `display`, `overlay` a `content-visibility` s `allow-discrete` nic nekreslí a jsou povolené (test `tools/motion-audit.test.ts`). Přechodný pohyb nejvýš 2° a 3 px od klidu. Dvě výjimky jsou obálka s adresou a závěsy kina. Obálka (`.letter`, ADR 0018): posune se o `--letter-drop`, chlopeň se otočí až o 180° a věci z ní vyjedou nahoru, jen na hover nebo pečeť a do místa rezervovaného v rozložení; s omezeným pohybem se nic neposouvá, chlopeň a věci se jen prolnou (vědomé zvláštní pravidlo, ne tokeny). Závěsy kina (`.cinema__curtain`, ADR 0024) odjedou `translate` za 1,6 s o polovinu plátna; světla se ztlumí `opacity` za 1,2 s a fotky se prolnou za 0,8 s. Test `tools/motion-audit.test.ts` pro `cinema.css` pustí `translate` jen závěsům, všechno ostatní jen `opacity` a žádné keyframes. Pod omezeným pohybem i s Animací vypnuto sál nuluje vlastní délky `--cinema-dim`, `--cinema-draw`, `--cinema-fade`, `--cinema-come` a `--cinema-go` (druhé zvláštní pravidlo po obálce) a promítání se samo neposouvá.
- **Stín se neanimuje.** Na malých a rychlých kusech (tlačítko) se přepíná. Na velkých (≥ 120 px a nárůst D ≥ 2,5 px) se prolíná: dvě statické stínové vrstvy, kterým se prohodí opacity.
- **Hover jen pod `@media (hover: hover) and (pointer: fine)`.** Na dotyku platí jen `:active` a nic se nehoupe. Upevnění je osa otáčení: přilepená fotka se pohne kolem pásky, kolíčku, špendlíku nebo sponky, hardware se vůči ní nehýbe.

**4. Film stránky ročníku** (ADR 0033). Na stránce ročníku s odhaleným tématem je první a jediná věc film: sekce je vysoká 820 svh, jeviště v ní drží `position: sticky` pod lištou a jedna časová osa GSAP na ScrollTriggeru (`scrub` 0,2) přehrává záběry podle scrollu. **Scroll filmu** (ADR 0045, `scripts/film-scroll.ts`): obraz jde za prstem i kolečkem od prvního pixelu a u další věty měkce doběhne; jeden pohyb je nejvýš jedna věta, drobný dotyk se vrátí. Ovládání jsou jen znaky bez papíru: tečkovaná trasa s lodičkou, na začátek, přehrát (příběh jde sám a u vět čeká) a dál; na mapě jsou tmavé, jinde světlé. Dojezd trackpadu a chvění prstu nejsou nový pohyb a obraz nikdy nezůstane stát mezi větami. **Kreslení filmu**: co se hýbe, má vlastní vrstvu (`will-change: transform` dává `scripts/film.ts` podle časové osy) a obrázek leží v prvku `.film__art` uvnitř kusu, nikdy ve stylu kusu, do kterého skript každý snímek píše; jinak prohlížeč kreslí celou scénu znovu (naměřeno 46 dlaždic na krok místo 0,4). Hýbe se jen `transform` a `opacity`, kusy jsou obrázky SVG s barvou a stínem zapečenými pro denní světlo (film má vlastní denní dobu a `data-lighting` stránky nečte; proto to nejsou kusy `Paper`). Dvě smyčky CSS (houpání lodi, plápolání ohně) běží jen v živém filmu. Na telefonu končí obraz nad lístkem s větou, na širokém okně leží lístek přes obraz vlevo dole. Bez JS, s omezeným pohybem, s Animací vypnuto a ve slabém prohlížeči je místo filmu první obrázek a celý příběh jako text s tlačítkem. Dílna před odhalením tématu má dvě smyčky CSS (nůžky, vystřižený otazník), jen `rotate`.

**Počasí a roční doby v hero** (ADR 0007). Koláž ukazuje skutečné počasí v Borači: server každou půlhodinu zapíše `/weather.json` z Open-Meteo a prohlížeč čte jen ten soubor, třetí strana návštěvníka nevidí. Starší než 3 hodiny, poškozený nebo chybějící soubor znamená obyčejnou koláž. Oblačnost určuje počet mraků z osmi, od 90 % je zataženo: šedá obloha a slunce jen prosvítá, pořád se na něj dá kliknout. Déšť, sníh a padající listí jsou papírky v masce jedné dlaždice na dlouhém pruhu, který se posouvá přesně o dlaždici, každé ve dvou vrstvách: vzdálená (dlaždice 0,7×, pomalejší, lift 0) za logem, blízká (lift 1) před ním; mlha jsou dva průsvitné pásy na vodorysce moře, které plují spolu jako jedna vrstva, a třetí řidší pás vpředu přes palmy a tábor (review P18; průsvitnost 0,5, v noci 0,25, rychlejší `--loop-fog-fore`), který při scrollu odjede s pláží; telefon ho nemá, stan tam není a rozpočet 25 vrstev by přetekl; bouřka je déšť a dva papírové blesky, které visí zpod mraků (blízkého a vzdáleného, oba jsou i na telefonu) a plují s nimi; každý svítí jako oheň, jen víc: kulatá měkká záře barvy slunce, široká jako jeho mrak, aby s ním odešla z okna a restart smyčky nebyl vidět (review P12). Blesk bliká jako blesk (majitel 2026-11-10): dvakrát rychle za sebou, potřetí o malinko déle a zmizí, celé to pod vteřinu; o půl bouřky později (`--loop-storm` 9 s) blikne ten z druhého mraku. Blýskat se začne, až se obloha dotáhne do zatažena (`data-lightning`): bouřka nejdřív přijde a teprve pak blýská, a telefon během zatahování nemá místo na tři pohyblivé vrstvy navíc. S každým zábleskem se rozsvítí celé pozadí za blízkými mraky (obloha, slunce, vzdálené mraky, moře a lodě, `.hero-flash` z `paper-moon`), blízký mrak s bleskem zůstane tmavý proti světlu. Nikdy víc než tři záblesky za vteřinu (WCAG 2.3.1). Pozastavené animace, konec trasy i omezený pohyb nechají blesky viset bez blikání a pozadí nerozsvítí; na telefonu jsou blesky a záře tři pohyblivé vrstvy a bouřka se tak vejde do 25. Vítr zrychluje mraky a listy přes `playbackRate` (0,6 až 2,5×), moře a slunce ne. Od 10 km/h navíc listy palem vlají víc, než se v klidu kývají (review P32): poryv `--hero-gust` od 0 do 1 (plný při 50 km/h) zvětší jejich výkyv až na 2,25× `sway-amp`; s omezeným pohybem je výkyv 0 jako dřív. Vzorek `vitr` (lab/hero?pocasi=vitr a panel Scéna) ukazuje suchou vichřici. Štítek „V Borači teď: 18 °C, polojasno“ leží v rohu hero, zdroj je uvedený v patičce. Fáze dne se počítají ze skutečného východu a západu: ráno od půl hodiny před východem do dvou hodin po něm, večer od dvou hodin před západem do půl hodiny po něm. Roční doby podle kalendáře mění jen papír ostrova a na jaře oblohu (ADR 0014): jaro (březen až květen) světlejší denní obloha a padající bledě růžové okvětní lístky, léto (červen až srpen) beze změny, podzim (září až listopad) rezavé listy a padající listí, zima (prosinec až únor) pláž pod sněhem, ocelové moře, tlumené listy. Telefon má od každého padajícího jednu vrstvu, tu blízkou, a sezónní padání na něm odpočívá, když má počasí vlastní vrstvu (déšť, sníh, bouřka, mlha): jinak by přetekl rozpočet 25 pohyblivých vrstev.

**5. Den na táboře na hlavní stránce** (ADR 0042, `sections/DayStage.astro`). Scéna drží v okně a scroll přehrává pět částí dne, celé v CSS (`view-timeline`), bez skriptu. Lístek další části se **pokládá na předchozí** jako na hromádku a ten zmizí, až je zakrytý: v každém bodě scrollu je co číst. Mezera mezi částmi působila, že stránka přeskočila (majitel, 2026-12-22).

**Co se nehýbe:** sekce se při scrollu **neobjevují**. Žádný fade-and-slide-up na každé sekci. Povolena je jediná výjimka: „papír dosedne na list“ (`translate 12px`, `rotate 1°`, opacity) přes CSS `animation-timeline: view()` jen pro fotky a útržky s páskou, za `@supports` a bez reduced-motion. Text se neobjevuje nikdy. **Scény, které přehrává scroll** (ADR 0040), jsou druhá výjimka: hýbe se kresba (les v záhlaví, vlak na mapě cesty, stany na mapě tábořiště, vlaječky ročníků), ne slova, jen přes CSS `animation-timeline` a za stejnými podmínkami; vypne je i Animace v nastavení.

**Tokeny:** `dur-instant 90ms` (stisk), `dur-fast 180ms`, `dur-base 320ms`, `dur-slow 600ms`, `dur-land 900ms`, `dur-swing 2s`, `dur-arc 1.4s` (slunce a měsíc po oblouku); `ease-out cubic-bezier(.22,1,.36,1)` (papír dosedá), `ease-in cubic-bezier(.64,0,.78,0)` (papír odlétá), `ease-sway cubic-bezier(.45,0,.55,1)` (smyčky), `ease-hop cubic-bezier(.45,-.18,.8,.45)` (kousek nahoru, pak pryč) `ease-settle` (generovaný `make motion`: 1 − (1 − t)² (1 − t + b t²) v `linear()`, 24 bodů, nahoru, 4 % přes a dosednout bez rychlosti) a `ease-glide cubic-bezier(.45,0,.35,1)` (stranou: rozjet se a dojet do klidu), `ease-swing` (generovaný `make motion`: tlumený kosinus v `linear()`, 24 bodů, vrchol 3,33, nad `swing-delta` 0,6° dá 2°); `stagger 60ms` mezi položkami jednoho pohybu; `press-shift` je stisk od světla, opak `lift-shift`. Enter animace vždy ease-out, nikdy ease-in.

**Reduced motion** (`prefers-reduced-motion: reduce`): hero je statická koláž 100svh bez pinu a scrubu, velký list na ni navazuje natrženou hranou přesně pod pláží (nic se nepřekrývá, pevné vrstvy nejsou), smyčky vypnuté, durace včetně `dur-swing` 0,01 ms, `stagger` 0, koncové stavy platí, opacity přechody povoleny. Implementačně: CSS výchozí stav *je* tento, GSAP větev `matchMedia("(prefers-reduced-motion: no-preference)")` se jen nespustí.

## Theme Layer (tematická vrstva ročníku)

Trvalý jazyk = ostrov a papír. Téma roku žije ve vyhrazených slotech a nikde jinde, aby se za rok vyměnilo bez přepisu systému. Piráti 2027 jsou **ukázkové** téma pro vývoj návrhu; skutečné téma dalšího ročníku bude jiné a vymění se stejným postupem. Ukázka je `draft`: vidět je jen s `LAB_ENABLED` a produkční build ji odmítne. Výjimkou je rekvizita v hero tématu s `teaser` (review P14, ADR 0015): na hlavní stránce pluje jako upoutávka už před odhalením tématu, bez jediného slova. Výměna tématu je složka `theme/<rok>/`, řádek v `theme/year.ts` (data pro `astro.config.ts` a kontrolu sestavení) a řádky v `theme/current.ts` (kusy pro hlavní stránku) a `theme/current-film.ts` (film). Drží je u sebe `current.test.ts`.

| Slot | 2027: Černá perla | Pravidlo |
|---|---|---|
| **Hero slovo** | název příběhu v Pirata One, samostatný řádek pod názvem; rok ne (review P8), ukázkové téma 2027 slovo nemá | jediné místo tematického fontu v hero |
| **Hero rekvizita** | loď s černým trupem (`logo`), černými potrhanými plachtami, hnědými stěžni a pásem s pěti děly (`wood`) na moři (lift 2, pluje s mořem); upoutávka, v produkci už teď; v noci zůstává černá (`film-base`) a plachty trochu chytí měsíc | max. jeden tematický prvek v hero, nikdy nezakrývá text; upoutávka nenese slovo, font tématu ani popisek |
| **Sekce Příběh** | mapa (parchment, `deckle`), tečkovaná trasa a X, kompas, pirátská a královská vlajka, truhla; nadpis v Pirata One | jediná sekce, kde téma smí být naplno |
| **Drobnosti** | odrážky jako zlaťáky, pečeť na úspěchu formuláře, papoušek vykukující z okraje listu u FAQ | max. 3 drobnosti na celé stránce |
| **Barvy** | wine (pečeť), wood (truhla), ink-black (vlajka) | téma **nepřidává** barvy do palety, používá existující |
| **Copy** | „posádka“ místo „tým“ v sekci Příběh, „lodní deník“ pro aktuality | jen v dětských sekcích, nikdy u ceny, storna a formuláře |

Výměna tématu = nový font do slotu `theme-word` (nebo žádný), nová sada 6–10 SVG prvků, nová sekce Příběh, nová rekvizita do hero. Tokeny, komponenty a hero choreografie zůstávají.

## Stránky za přihlášením (účet a administrace)

Od verze 0.2 platí pro všechno za přihlášením: účet rodiče, stránky vedoucích a administraci. Tady je funkce víc než dojem. Stránky mají být minimalistické, aby se daly snadno upravovat (rozhodnutí majitele 9. 11. 2026).

- **Jazyk webu zůstává.** Barvy, písma, `rounded` a `spacing` jdou z tokenů, text leží na světlém papíru na velkém krémovém listu, stín má jeden systém a fokus se řídí § Accessibility. Kdo přejde z veřejné stránky do účtu, pozná, že je pořád na stejném webu.
- **Hýbe se jen to, na co jde kliknout** (§ Motion, bod 3): hover, stisk a fokus na tlačítkách, klikatelných boxech a řádcích. Žádné hero, choreografie se scrollem, GSAP, idle smyčky, zhoupnutí ani „papír dosedne na list“.
- **Jednoduché kusy.** Stránka je jeden plochý velký list a obsah na něm leží na 0°. Box je `Paper` s výchozím střiženým okrajem a bez náklonu. Tvary vystřižené na míru, hardware, karton, přístroje a tematická vrstva sem nepatří.
- **Přednost má čitelnost a hustota.** Tabulky, formuláře a stavy (třeba čeká na platbu, zaplaceno, storno) musí být jasné na první pohled.
- **Jedna sada komponent.** Tlačítko, pole formuláře, tabulka, box a stavový štítek sdílejí všechny stránky za přihlášením. Nová stránka se skládá z nich, ne z vlastního CSS, takže změna vzhledu je úprava na jednom místě.
- **Přístupnost platí celá.** Rozpočet JS v tabulce níže je pro veřejné stránky. Stránky za přihlášením JS mít smějí, ale bez knihoven pro pohyb.

## Accessibility & Performance

**Přístupnost**
- Body text ≥ 7 : 1 na světlém papíru s grainem ≤ 0,15; ručně psané display ≥ 7 : 1 (Amatic SC ≥ 9 : 1 a ≥ 28 px). Žádný body text přes ilustraci hero; hero text leží na vlastním papírovém štítku.
- Fokus: `outline 3px ink-navy, offset 4px` + zvednutí o jeden lift. Fokusovatelný element nikdy není maskovaný. **Barva obrysu jde podle toho, na čem obrys leží**, přes `--color-focus-ring`: na `.on-dark` sun, na světlém kusu ležícím na deep (karta, tlačítko sekundární) navy, kolem odkazované fotky na deep opět sun, protože její obrys leží až na tmavém papíru. Odkaz v textu má obrys 2 px s odstupem 1 px, aby nekousal do sousedních písmen.
- Hero dekorace má `aria-hidden="true"`; obsah hero (H1, slogan, CTA) je skutečný text v toku.
- Viditelný přepínač pauzy pro smyčky delší než 5 s (WCAG 2.2.2 A): Animace v nastavení za kolečkem v liště, na telefonu v menu; `prefers-reduced-motion` respektováno (2.3.3).
- `<html lang="cs">`, jeden H1, sémantické `<section>` s nadpisy, `<details>` pro FAQ, lightbox jako vlastní stránka, formulář funguje bez JS.
- Cíle dotyku ≥ 44 × 44 px, kontrast ikon ≥ 3 : 1.

**Rozpočet (mobil, p75)**
| Položka | Cíl |
|---|---|
| LCP | ≤ 2,0 s v profilu Fast 4G (střední Android přes 4G: latence 165 ms, stahování 1 012 500 B/s, CPU 4×; ADR 0028); LCP element = H1 (text) nebo jeden `priority` obrázek, nikdy z opacity 0 |
| INP | ≤ 150 ms |
| CLS | ≤ 0,05 ve Fast 4G i Slow 4G (rozměry obrázků, seedované mraky, size-adjusted fallback fontů) |
| JS (gzip) | ≤ 60 kB na stránce s pohybem (GSAP core + ScrollTrigger + vlastní kód, ADR 0009); 0 kB na ostatních stránkách |
| CSS (gzip) | ≤ 30 kB na hlavní stránce (ADR 0047) |
| HTML (gzip) | ≤ 62 kB na hlavní stránce, ≤ 40 kB na ostatních stránkách (gzip úrovně 6 jako nginx; hlídá sestavení, ADR 0028 a 0042) |
| Fonty | ≤ 3 rodiny, ≤ 120 kB, 1 preload (dnes výjimka do 219 kB, ADR 0028) |
| Obrázky nad ohybem | ≤ 250 kB (grain + masky + nejvýš 1 rastrová vrstva); dnes výjimka do 310 kB, ADR 0028 a 0051 |
| Hero vrstvy | ≤ ~25 kompozitovaných vrstev na mobilu; žádný animovaný filter, mask, shadow; blur ≤ 10 px na pohyblivém |
| Testování | skutečný iPhone (iOS 26 i starší iOS 18), střední Android; `make perf` měří produkční sestavení přes Playwright (ADR 0028) |

## Build Rules

Stack: **Astro 7, `output: 'static'`, bez React runtime**, vanilla CSS s tokeny, GSAP 3.15 + ScrollTrigger jen pro hero, TypeScript strict. Podrobnosti a zdroje v `research/build-approach.md`, rozhodnutí v `docs/adr/`.

**Monorepo**
```
maledivy-web/
  DESIGN.md, PRODUCT.md, CLAUDE.md, AGENTS.md, CHANGELOG.md, Makefile
  docker-compose.yaml.dist, .env.dist        ← verzované šablony; živé soubory v .gitignore
  docs/ops/{security,observability,deploy,backup}.md, docs/adr/, docs/api/registration.yaml, docs/superpowers/plans/
  ops/nginx/, ops/redirects.map, ops/rclone/
  frontend/                                  ← Astro
  backend/                                   ← FastAPI (verze 0.2; do té doby README + kontrakt)
  research/
  .claude/skills/                            ← projektové skilly
```

**Frontend**
```
frontend/src/
  styles/tokens.css        ← všechny tokeny z tohoto souboru jako CSS custom properties, @layer tokens; skupina --light-* pod html[data-lighting]
  styles/base.css          ← reset, typografie, .sheet, @layer base
  components/materials/    ← Paper, Cardboard, Instax, DroneShot, GoProShot: společné rozhraní shape|cutout, lift, tilt, edge; styly v materials.css, přístroje (plast, tělo, ovladač, GoPro, zrcadlovka) zvlášť v devices.css, který importují jen DroneShot, GoProShot a DslrShot, ať ho stránka bez přístroje nenese
  components/              ← TornEdge, Sheet, PaperButton, SiteSettings, Stamp, Badge, NoticeBar, CookieNote, Clothesline, DocumentEnvelope, SignaturePad
  components/sections/     ← sekce stránek: EventCard, Quote, AboutCamp, DayTimeline, Team, GalleryPreview, OtherEvents, References, ParentsInfo, FaqList, LatestArticles
  components/Hero.astro    ← první obrazovka: obsah v toku a dvě skupiny dekorace
  components/album/        ← Shelf, Files, PhotoPage, ModeTabs, Cinema: police, soubory alba a kino (ADR 0022, 0034)
  components/hero/         ← HeroSun (i měsíc a přepínač), HeroSea, HeroPalm, HeroCloud, HeroCamp (stan a oheň), HeroBoat, HeroWeather
  content/                 ← kolekce events, team, references, faq, articles, gallery, documents, site, landing (schémata v lib/schemas.ts)
  lib/                     ← load.ts + content.ts (načtení, draft, co se zobrazí), format.ts, photos.ts, rss.ts, hero-scene.ts (seedovaná scéna: mraky a listy, mulberry32, seed z ročníku)
  i18n/cs.json             ← všechna čeština komponent, stránek a format.ts (A7, hlídá tools/i18n.test.ts); web je jednojazyčný
  pages/lab/*.astro        ← laboratoř prototypů (paper, hero, sheet, nav, gallery, registration); v produkčním buildu vyloučena
  scripts/run.ts           ← spustí moduly stránky jeden po druhém; modul, který selže, ostatní nezastaví (code review K3)
  scripts/hero.ts          ← GSAP timeline v gsap.matchMedia(); čte --hero-scrub a --hero-scroll
  scripts/motion-toggle.ts ← automatická pauza slabého prohlížeče; volbu návštěvníka (Animace v nastavení) drží hlavový skript
  theme/year.ts            ← které téma platí (data); výměna tématu mění jen tento soubor, dva pod ním a složku roku
  theme/current.ts, current-film.ts ← kusy tématu pro hlavní stránku a film ročníku; zvlášť, ať styly nejdou na jiné stránky
  theme/<rok>/             ← tematická vrstva: SVG prvky, Pribeh.astro, HeroProp.astro, theme.css (jen když téma nějakou hodnotu potřebuje)
frontend/public/textures/grain-1024.webp, fibre-1024.webp, marker-1024.webp, cardboard-1024.avif (+ .png mezivýstupy kromě markeru, SOURCES.md)
frontend/public/brand/logo-nav-{240,480,720}.{avif,webp}, logo-hero-{600,1200,1760}.{avif,webp} (jen lab), logo-flat.svg (maska loga v hero)
frontend/public/brand/logo-1024.png, profil-1080.png, uvod-facebook-1640x624.png   ← kit pro média ke stažení (tools/generate-brand.ts)
frontend/public/favicon.svg, favicon.ico, apple-touch-icon.png   ← ikona webu: krémová palma na vínovém kartonu (tools/generate-icon.ts)
frontend/src/assets/brand/logo-source.svg, logo.generated.json   ← zdroj majitele a metadata generátoru
frontend/tools/generate-logo.ts    ← štítek loga: čištění zdroje, SDF, sprej, střih (tools/lib/raster.ts, contour.ts)
frontend/tools/generate-brand.ts   ← kit pro média z logo-flat.svg a dlaždic textur (seznam souborů v src/lib/brand-kit.ts)
frontend/public/edges/{torn,deckle,pinking}-{top,bottom}-{1,2,3}.svg, torn-rim-*, deckle-rim-*, rip-shade-{near,far}-top-*, rip-rim-bottom-*, tape-{1,2,3}.svg, flute.svg
frontend/tools/generate-clouds.ts  ← obrysy čtyř mraků z tabulky boulí (src/assets/shapes/cloud*.svg), běží v `npm run edges` před okraji
frontend/tools/generate-edges.ts   ← build-time generátor okrajů (fBm podél normály cesty) + src/styles/edges.generated.css
frontend/integrations/czech-typography.ts ← po buildu: nezlomitelné mezery v textových uzlech (tools/nbsp.ts)
frontend/tools/bake-cutouts.mjs    ← export hero vrstev do AVIF/WebP ze stejných SVG, až podle kontroly na iPhonu
frontend/tools/trace-shapes/       ← fáze 2: barevné trasování kreseb na SVG (vtracer)
media/                             ← fotky mimo git (volume na VPS, lokálně rsync)
```

**Vymáhání DESIGN.md strojově.** Stylelint pravidla: `border-radius` jen z tokenů `--rounded-*`; zákaz animace a transition na `filter`, `mask*`, `clip-path`, `box-shadow`; barvy jen přes `var(--…)`; `blur()` nad 10 px jen ve třídách s `.static`. ESLint + `eslint-plugin-astro`, Prettier, Vitest na utility (seed, okraje), Playwright snapshoty laboratorních stránek v šířkách 390 / 1024 / 1440.

**Pravidla renderování (R1–R7)**
1. **R1** Tři úrovně: `.layer` (hýbe se, jen transform/opacity) → `.lift` (statický, stín) → `.paper` (statický, maska + barva + grain). Nikdy neanimovat nic _uvnitř_ `.lift` s filterem.
2. **R2** `filter`, `mask`, `clip-path` nikdy na elementu, jehož vlastní pozice se animuje každý frame (výjimka: malé prvky). Hodnoty filtru a masky se neanimují nikdy.
3. **R3** Obdélníky mají `box-shadow`, tvary statický wrapper s `drop-shadow`, interaktivní tvary stínovou masku.
4. **R4** Blur > 10 px jen na statických prvcích.
5. **R5** Interaktivní papír: fokusovatelný element nemaskovaný, papír na `::after`, stín na `::before`, hover jen `translate` + výměna stínu.
6. **R6** `will-change: transform` na hero vrstvách jen během aktivního hero (třída `hero-anim` z JS).
7. **R7** Žádný `filter` ani `transform` na předcích `position: fixed` / pinned prvků (vytvářejí containing block; Safari 26 to dělá i u filteru).

**Assety**
- Masky SVG pro hero inline jako data URI nebo preloadované; grain a okraje z `public/`.
- Obrázky přes `<Picture formats={['avif','webp']}>`, `priority` nejvýš na jednom; galerie `loading="lazy"` se `sizes`.
- Fonty přes Astro Fonts API, `fontProviders.local()`, český subset, fallback metriky.
- Náklon každého prvku je `style="--tilt: …"` přiřazený při buildu ze seedu podle škály `tilt-xs/sm/md/lg` (0,5 / 1,25 / 2,5 / 5°), střídavé znaménko.
- Žádné runtime `feTurbulence`/`feDisplacementMap` na velkých nebo pohyblivých prvcích; slouží jen jako prototyp před zmrazením build skriptem.

**Kontrola před mergem**
- `npx @google/design.md lint DESIGN.md` bez chyb.
- Lighthouse CI proti rozpočtu výše, axe bez kritických nálezů.
- Testovací věta s diakritikou v každém fontu, screenshot hero na iPhonu a Androidu.
- Review proti Do's and Don'ts; skilly `frontend-design` (anti-default kontrola), `gsap-skills` (ScrollTrigger), `impeccable` `critique`/`audit`.

## Do's and Don'ts

**Do**
- Každý tvar vystřihni podle cesty. Když prvek nemá tvar, je to list papíru s utrženým nebo stříhaným okrajem.
- Jedno světlo, teplý hnědý stín, dvě vrstvy stínu, výška řízená liftem.
- Jedna sytá žlutá na stránce a je to CTA (bledý lísteček je výjimka, ADR 0017).
- Ručně psané písmo na nadpisy a poznámky, Nunito na všechno, co má rodič přečíst.
- Náklon ze škály, střídavé znaménko, text blok na 0°.
- Jedna odvaha: hero. Pod ním klid.
- Fakta (termín, cena, vedoucí, storno) vždy na plochém světlém papíru bez efektů.
- Materiály jen z tabulky Materials, nejvýš tři na obrazovku, text jen na papíru, fotky nikdy přímo na kartonu.
- Pirátské téma jen ve slotech tematické vrstvy.
- Výchozí stav bez JS je hotová statická koláž.

**Don't**
- Žádné `border-radius` karty v mřížce se stejným šedým stínem (SaaS kit). Žádný `rgba(0,0,0,.1)` stín.
- Žádné gradienty jako dekorace, žádný glassmorphism, žádné glow, žádná čistá bílá nebo černá plocha.
- Žádné verzálkové „eyebrow“ popisky nad nadpisy, žádné „A · B · C“ meta řetězce, žádná „→“ v textu tlačítek, žádné zvýraznění jednoho slova v nadpisu barvou.
- Žádné číslování 01/02/03, pokud obsah není skutečně sekvence (časová osa dne ano, výhody tábora ne).
- Žádný fade-and-slide-up na každé sekci, žádný hover efekt na každé kartě, žádný Lenis smooth scroll, žádný autoplay zvuk/video.
- Žádný WebGL, Lottie ani runtime SVG filtr na pohyblivém prvku.
- Žádný body text na texturovaném, tmavém, zeleném, korálovém nebo dřevěném papíru. Žádný text uvnitř ilustrace hero.
- Žádný `Math.random()` v runtime pro layout. Žádné fonty bez ověřené české diakritiky.
- Žádný kýč: víc než jedna textura, víc než jeden systém stínů, víc než jedna amplituda chvění, víc než dvě razítka na obrazovku, víc než tři tematické drobnosti na stránce. Před odevzdáním odeber jeden doplněk.
- Žádné prošlé roky, prázdné sloupce, „Link 1/2/3“, falešná urgence.
