# ADR 0031 — Klávesnice a odezva na dotyk

17. prosince 2026. Doplňuje ADR 0025 a 0028.

## Kontext

Při vypnutí pohybu uprostřed promítání zmizí tlačítko Pozastavit. Pokud mělo fokus, prohlížeč jej přesune na tělo stránky. U přepínače světla zase čtečka dosud neoznámila, který režim je zapnutý. Rozpočet odezvy na dotyk zatím neměl žádné zkušební scénáře.

## Rozhodnutí

- Když mizí právě zaměřené tlačítko Pozastavit nebo Pokračovat, převezme fokus následující ovládací prvek v pořadí klávesy Tab, tedy Předchozí. Jinak fokus necháme na místě.
- Slunce a měsíc mají společné tlačítko. Jeho přístupný název podle aktuálního světla řekne, který režim je zapnutý a co se stane po stisku.
- U volby vzhledu zachováme běžné chování přepínačů. Šipkami lze vybrat jinou možnost a vrátit se k původní. Mezerník na už vybrané možnosti nemusí vyvolat změnu.
- Po zavření lišty ponecháme fokus na hlavním obsahu podle ADR 0025. Lišta je vidět i nahoře na stránce. Přesun na odkaz v patičce by tam buď odroloval okno, nebo ponechal aktivní odkaz mimo obrazovku. Kdo prošel celou stránku klávesnicí, dostane se dalším Tabem zpět do obsahu.
- Při každém běhu `make perf` ověříme na stránce Pro rodiče otevření menu, zavření lišty a rozbalení otázky. Každý dotyk měříme zvlášť po načtení stránky na mobilním profilu s čtyřnásobným zpomalením procesoru. Pro každý scénář platí limit 150 ms z DESIGN.md.

## Důsledky

Testy sledují odezvu od vstupu do vykreslení přes Event Timing v Chromiu. Nejdelší událost jednoho dotyku slouží ke kontrole změn v konkrétním scénáři. Skutečné INP pro 75. percentil návštěv lze zjistit až z provozních dat.
