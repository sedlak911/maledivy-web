# ADR 0014: Jaro má vlastní barvy

Datum: 2026-11-10. Stav: přijato. Mění jeden bod ADR 0007 (roční doby), zbytek ADR 0007 platí.

## Kontext

ADR 0007 nechal jaro jako léto: ostrov s palmami podle něj čtvrtou sadu barev nepotřeboval. Majitel v připomínce P16 řekl, že jaro má dnes barvy léta, a rozhodl jinak: jaro má být vlastní, se světlejší oblohou, a místo listí mají padat okvětní lístky.

## Rozhodnutí

- Roční doby jsou čtyři. Jaro je březen až květen, léto červen až srpen, podzim září až listopad, zima prosinec až únor. Hlavový skript i `seasonOf` (`src/scripts/weather.ts`) počítají totéž a hlídá to `tools/head-script.test.ts`.
- Jaro mění dvě věci. Obloha je ve dne světlejší (`season-spring-sky #DDF0F2`), v noci zůstává noční. Místo listí padají bledě růžové okvětní lístky (`season-blossom #F2C4CE`), malé a se zářezem na širokém konci. Padají ve dvou vrstvách jako listí, pomaleji (`--loop-petals` 23 s, vzdálená vrstva 35 s) a v noci ztmavnou jako palmy.
- Palmy, písek a moře mají na jaře barvy léta.
- Sezónní padání (listí i okvětní lístky) na telefonu odpočívá, když má počasí vlastní vrstvu (déšť, sníh, bouřka, mlha). Jinak by přeteklo rozpočet 25 pohyblivých vrstev z ADR 0006. Na podzim to tak bylo už před tímto rozhodnutím.

## Důsledky

- Hlavový skript má 997 B z dovolených 1000 a hash v `ops/nginx/security-headers.conf` se změnil. Další větev v něm už se nevejde bez zkrácení jinde.
- Panel Scéna a `lab/hero?sezona=spring` jaro umí ukázat.
- Dvě nové barvy v `DESIGN.md` nemají noční hodnotu: v noci se míchají s hlubokým mořem přes `--hero-season-mix` jako ostatní barvy ročních dob, obloha jaro v noci nemá.
