# ADR 0052: Na papíře jsou slova a kresby v inkoustu dne

Datum: 2026-12-26. Stav: přijato. Navazuje na ADR 0039 (seznam věcí).

## Kontext

Web říká rodičům, ať si seznam věcí vytisknou a dají do víka kufru. Kdo tiskl večer, dostal světlý noční inkoust na bílém papíře, čtyři hromádky z devíti na listu nebyly a den na táboře zabral čtyři listy prázdné scény. Každý prohlížeč navíc tiskne jinak:

- **WebKit (Safari)** nemá v tisku sloupce CSS. Mřížku, flex i plovoucí prvky, které přesáhnou list, rozřízne uprostřed slov. Media queries a `vw` měří podle okna, ze kterého se tiskne. Kus s maskou vytiskne jako černý tvar na barevném obdélníku. Písmena zaokrouhluje na celé pixely, řádek je asi o 7 % delší, dokud nedostane `text-rendering: geometricprecision`.
- **Chrome** nechá kolem kusu s maskou vlasovou linku. Media queries měří podle listu.
- **Firefox** vysune prázdný list, když má stránka výšku okna.

## Rozhodnutí

- Tisk má vlastní soubor `frontend/src/styles/print.css` ve vrstvě `utilities`: bez scenérie, lišty, tlačítek a hardwaru, lísteček je rámeček kolem slov, velikosti písma jsou pevné. Noční barvy platí jen pro obrazovku (`@media screen`).
- Jak komponenta leží na papíře, říká její vlastní `@media print`. Části stránky jsou obyčejné bloky, počet sloupců je pevný a dělá ho mřížka, nikdy šířka okna ani sloupce CSS.
- Kresba, která něco říká (uzly, plánky, rostliny, postavičky), má pro tisk svoje SVG: `printed` u `Cutting`. Na obrazovce je skryté. Kresba bez něj je scenérie a na papír nejde.
- Seznam věcí je jeden list A4. Hromádky rozdělí do čtyř sloupců při sestavení `paperColumns` (`frontend/src/lib/packing.ts`).

## Důsledky

- Vyzkoušeno tiskem do PDF v Chromiu, ve Firefoxu 162 a ve WebKitu systému macOS 15 (odpovídá Safari 18). Tisk ze Safari 27 a z iPhonu zbývá zkusit rukou.
- SVG pro tisk stojí stránku stovky bajtů gzipu, protože nese tytéž obrysy jako masky.
- `frontend/tests/shots/print.spec.ts` drží inkoust dne, seznam na jednom listu, kresby jako SVG, zákaz sloupců a velikostí podle okna a to, že slovo nevyteče z lístečku ani tehdy, když se tiskne z okna širokého 1440 px.
- Nová část stránky se před odevzdáním jednou vytiskne do PDF.
