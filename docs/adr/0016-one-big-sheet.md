# ADR 0016: Obsah leží na jednom velkém listu

Datum: 2026-11-10. Stav: přijato. Nahrazuje ADR 0013 celý a ADR 0012 v části o stole, lampičce a předmětech.

## Kontext

ADR 0012 položil stránku na dětský stůl a ADR 0013 vrátil desce stolu papír. Pod obsahem tak ležely dvě vrstvy: stůl a na něm krémový list. Majitel 2026-11-10 řekl, že stůl nebude, místo něj bude jeden velký kus papíru (uživatelské review P39). Má se inspirovat starým návrhem (`../maledivy/demo-frontend/app`): obsah tam leží na bílém papíru přes celou šířku a papír má zrnitou texturu recyklovaného papíru. Po prohlédnutí prototypu `lab/velky-list` majitel upřesnil: „zbav se té vrstvy stolu, prostě tam nech jen tu horní (ta vrstva, na které je text, tlačítka a lístečky)“.

## Rozhodnutí

- **Stránka je jeden velký list** přes celou šířku okna: `paper-cream`, v noci `night-paper-cream`. Nic pod ním není vidět.
- Textura listu je **tečkovaný recyklovaný papír**: tmavá a světlá zrníčka, krátká vlákna a pomalé mráčkování. Dlaždici `speckle-1024` generuje `tools/generate-textures.ts` podle seedu, stejně jako ostatní. Textury starého návrhu mají neznámý původ, a proto se nepoužívají. Kdyby majitel původ doložil, dlaždici nahradí sken.
- Na stránce s hero list vyjede mezi mořem a pláží a scénu zakryje, jak říká ADR 0012. Jeho horní okraj je natržený. Na ostatních stránkách list začíná hned pod navigací.
- Komponenta `Sheet` už nemá vlastní papír, stín ani okraj. Je to jen sloupec obsahu (nejvýš 72 rem) na velkém listu.
- **Stůl odchází celý:** deska, její reliéf a formace, noční lampička, předměty po okrajích, rozpis předmětů po stránkách i jejich testy. Historie gitu je zachová.
- Lístečky hlavní stránky (P35, krok 3B) leží přímo na velkém listu.
- Z ADR 0012 platí dál: stránka pod hero vyjede celá a scénu zakryje, počasí zůstává v hero.

## Důsledky

- Plán 3B počítal s lístečky přímo na stole (varianta a) a musí se přepsat. Barvy lístečků dostanou vlastní ADR s dalším číslem.
- V noci už nesvítí lampička. Tmavý list má noční barvy jako ostatní papír a světlo dál řídí tokeny `--light-*`.
- Průtrh s příběhem ročníku je díra ve velkém listu, ne ve stole. Okraj díry má barvu listu.
- Velký list se počítá mezi nejvýš tři materiály na obrazovce jako papír.
- Reliéf papíru zůstává jen pro listy s vlastností `relief`. Na stránce už neleží.
