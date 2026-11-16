# ADR 0030: Měřené počasí a uložená volba slunce

Datum: 2026-11-16. Stav: přijato. Doplňuje ADR 0028 (jak se měří výkon) a ADR 0020 (hlava a uložené volby). Staré ADR se neupravují. Rozhodl plán 8C (bod 2 jeho rozhodnutí 1, bod 1 jeho úkol 11), dá se změnit.

## Kontext

Revize kroku 8 našla dvě místa, kde dnešní kód nesedí s tím, co starší ADR napsala.

- ADR 0028 § Co se neměří říká, že scény se `weather.json` (déšť, sníh) se nikdy neměří a rozpočet pro ně neplatí. Od plánu 7D to už není pravda.
- Volba slunce se ukládá jako text `<písmeno><základ><čas>`. Hlava a `lighting.ts` ho četly každá po svém, takže poškozené písmeno dalo v hlavě den a ve skriptu něco jiného.

## Rozhodnutí

- **1. Déšť a sníh se měří (Z142).** Od `d5aea24` je měří `frontend/tests/perf/budget.spec.ts` a rozpočet pro ně platí. Bod „Scény se `weather.json`“ z ADR 0028 § Co se neměří neplatí. Ostatní body toho oddílu zůstávají.
- **2. Poškozené písmeno volby slunce je den (Z18).** Hlava (`head.source.ts`) i `lighting.ts` (`chosenOver`) čtou `<písmeno><základ><čas>` stejně: každé písmeno kromě `n` je den. Hlava kvůli tomu nepřibírá bajty, pravidlo je v ní už jen jinak zapsané.

## Důsledky

- Kdo mění rozpočet pro déšť a sníh, mění `frontend/tests/perf/budget.spec.ts` a `frontend/tools/lib/budget.ts`.
- Kdo mění formát uložené volby slunce, mění hlavu (`make head`) i `lighting.ts` a `frontend/tools/head-script.test.ts` shodu ohlídá.
- Starý text ADR 0028 zůstává, jak byl. Platí jeho oprava tady.
