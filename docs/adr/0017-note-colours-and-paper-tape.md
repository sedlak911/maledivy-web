# ADR 0017: Barvy lístečků a papírová páska

Datum: 2026-11-10. Stav: přijato. Mění pravidlo „nic jiného není žluté“ v `DESIGN.md` § Colors a doplňuje ADR 0016.

## Kontext

Podle ADR 0016 je každý blok hlavní stránky lísteček na velkém listu (P35, P39). Majitel chce lístečky žluté, modré, bílé a hnědé a pásky inspirované starým návrhem. Prototyp `velky-list` měl úvodní lísteček v `paper-sun` vedle žlutého tlačítka, což porušuje rozhodnutí, že tlačítko nikdy neleží na žlutém lístečku ani vedle něj. `DESIGN.md` navíc říká, že `paper-sun` je jediná žlutá.

Existující papíry pro lístečky nestačí:

- Krémový lísteček by na krémovém listu splynul.
- `paper-sky` by v noci splynul s nočním listem (1,06 : 1).
- Text musí číst ≥ 4,5 : 1 ve dne i v noci se všemi třemi inkousty.

## Rozhodnutí

- **Čtyři vlastní tóny**, v noci každý s vlastním `night-*`:

  | Tón | Den | Noc |
  |---|---|---|
  | `paper-note-yellow` | `#F9DFA3` (45 % `paper-sun` v `paper-cream`) | `#4A4636` |
  | `paper-note-sky` | `#CBE8EE` (jako `paper-sky`) | `#2A4560` |
  | `paper-note-white` | `#FDFCF7` (jako `paper-gloss`) | `#38465A` |
  | `paper-note-brown` | `#D9B98F` | `#4A3B2C` |

- **Pravidlo o žluté se mění:** `paper-sun` zůstává jedinou sytou žlutou a barvou CTA. Bledá žlutá `paper-note-yellow` je jen pro lístečky, je zřetelně světlejší (rozdíl relativní jasnosti ≥ 0,15) a žluté tlačítko nikdy neleží na ní ani vedle ní.
- **Bílý lísteček** se od listu ve dne odlišuje stínem a páskou, ne barvou (1,08 : 1). Ostatní tóny se od listu liší ≥ 1,15 : 1 ve dne i v noci.
- **Papírová páska** je varianta washi, třída `m__fastener--paper`: plný tón bez rýžového papíru a bez potisku, skupina α 0,93, vlákno α 0,6, výška 2 rem, stín `drop-shadow(0 1px 1.5px rgb(var(--shadow-rgb) / 0.28))`. Tóny jsou `coral`, `palm` a `sea` ze seedu hardwaru, nikdy `sun`; `sea` nikdy na modrém lístečku. Počítá se jako druh páska (nejvýš 2 druhy a 6 kusů na obrazovku). Třídu staví úkol 3 plánu 3B, tento ADR ji jen určuje.
- Kontrast hlídá `tools/night-contrast.test.ts`: `ink`, `ink-soft` a `ink-navy` na denních tónech ≥ 4,77 : 1, noční inkousty na nočních tónech ≥ 5,33 : 1.

## Důsledky

- `DESIGN.md` dostává osm barev (`paper-note-*`, `night-paper-note-*`), `PaperColor` čtyři nové hodnoty a noční blok `tokens.css` čtyři přepsání.
- Kdyby majitel chtěl syté tóny z prototypu, mění se jen tabulka výše, tento ADR a `NOTE_PAPER` v komponentě `Note`.
- Papír lístečku se počítá mezi nejvýš tři materiály na obrazovce jako papír.
- `Hero.astro` a `Paper` se nemění; `Paper` bere `color="note-sky"` jako dosud přes `var(--paper-<barva>)`.
