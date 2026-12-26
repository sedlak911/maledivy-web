# Retrospektiva: finální podoba webu, 21. a 22. 12. 2026

Co se dělo mezi commity `e24c17d` a `54e2ffc` (162 souborů): průzkum, review, návrh, přestavba stránek, bordó, příběh ročníku, kino a oprava po první reakci návštěvníka. Píše Claude o vlastní práci, aby se chyby příště neopakovaly. Pravidla, která z toho plynou, jsou v `CLAUDE.md` § Jak pracovat a § Měření pohybu.

## Co se povedlo

- **Pořadí průzkum → review → návrh → souhlas.** Majitel vybral variantu dřív, než se psal kód, a hotová podoba stránek se už nevracela.
- **Rozhodnutí mají důvod.** Jedenáct nových ADR (0037 až 0047); když se něco měnilo, bylo jasné, co a proč.
- **Vymyšlené se nevydává za skutečné.** Termín a cena mají štítek „ukázka“, produkce je neukáže a sestavení to hlídá. Žádné vymyšlené citace, žádné fotky dětí ani podobizny vedoucích.
- **Hlášení návštěvníka se nejdřív zopakovalo, pak opravovalo.** Každá příčina má test, který před opravou padal.
- **Opravila se příčina, ne příznak.** Příběh překresloval 46 dlaždic na krok, teď 0,4.
- **Výkon:** `make perf` na konci 26 z 26, LCP nejvýš 1,4 s, CLS 0,0001.

## Co se nepovedlo

| Co se stalo | Proč | Co to stálo | Příště |
|---|---|---|---|
| Příběh byl ohlášený jako plynulý. První návštěvník viděl přeskakování hned. | Měřil jsem jen snímky za vteřinu na volném Macu a rovnoměrnou jízdu skriptem, ne skutečný trackpad s dojezdem. | Veřejný náhled s chybou, oprava po nasazení. | Měřit práci (dlaždice na krok) a pouštět skutečné průběhy gest. |
| Mezi částmi dne byla mezera asi 100 px bez čitelného lístku. | Prohlížel jsem snímky uprostřed částí, ne na přechodech. | Chyba venku od `27e8984`. | U scény se scrollem fotit hlavně přechody. |
| Ukvapený závěr: `will-change` na kameře prý vyřešil sekání. | Jedno měření, a zrovna se střídala zátěž grafiky jiným projektem. | Slepá ulička; skutečný zisk byl 17 až 25 %. | Měřit střídavě A/B a zapsat zátěž stroje. |
| Dvakrát se pushlo se zastaralými prohlížečovými testy (`bc7a53b`, `27e8984`). | `make check` prohlížečové testy nespouští a já je nechal na konec. | 26 padajících testů najednou. Mezi nimi byly skutečné chyby: neuvedený klíč `packing` v ochraně údajů a kolečko měřené časem zpracování místo času události. | Test stránky se mění ve stejném commitu jako stránka. |
| Po sestavení jsem naformátoval soubor ve `src/`. | Testy odmítají sestavení starší než zdroj. | 16 falešných pádů a zahozený běh. | Mezi sestavením a testy na `frontend/src/` nesahat. |
| Četl jsem starý záznam testů jako nový a pak ukončoval procesy podle jména. | Nepodíval jsem se na čas souboru; vzor seděl i na můj další běh. | Celá prohlížečová sada se kvůli tomu nespustila a musela znovu. | Ukončovat podle čísla procesu, u záznamu zkontrolovat čas. |
| Hlášku při přechodu do kina (R10) jsem uvedl jako nedodělek. | Po zkrácení konverzace jsem četl jen review, ne schválený návrh, kde stojí, že se nechává být. | Zbytečná práce a matoucí zpráva majiteli. | Než se začne opravovat nález, podívat se do návrhu a ADR. |
| Dlouhé běhy v jednom příkazu, jeden přes deset minut. | Sady se pouštěly celé a po sobě. | Čekání. | Dělit na nezávislé části a pouštět jen to, čeho se změna týká; celek jednou na konci. |

## Co zůstává otevřené

- **Safari a Firefox nikdo nezkoušel**, všechno se měřilo v Chromu. Den na táboře stojí na `view-timeline`; kde ji prohlížeč nemá, má se ukázat klidná verze. To je potřeba ověřit na skutečném iPhonu.
- **Měřítko překreslování není v repozitáři.** Byl to jednorázový skript. Stálo by za to udělat z něj nástroj v `frontend/tools/` a hlídat jím příběh i den na táboře.
- Štítek `denik`, ukázkové zprávy, větší obálky a pás fotek jsou odložené (plán, krok 10).
- Rozhodnutí majitele: variabilní symbol (R14) a skutečný obsah podle `docs/obsah-chybi.md`.
