# ADR 0051: Obrysy jsou zjednodušené a opakované se posílají jednou

Datum: 2026-12-26. Stav: přijato. Doplňuje ADR 0028 (měření výkonu).

## Kontext

Se skutečným obsahem (ADR 0048) mělo HTML hlavní stránky v gzipu 70,9 kB, rozpočet je 62 kB. Skoro polovinu dělaly obrysy tvarů vystřižené nůžkami: body po dvou pixelech s přesností na setiny a list palmy zapsaný sedmkrát, pokaždé moc daleko na to, aby si toho gzip všiml.

## Rozhodnutí

- Generátor vynechá z obrysu body, které ho posunou o méně než 0,1 jednotky (`simplifyPathData` v `frontend/tools/lib/svg-path.ts`). Na obrazovce je to pod desetinou pixelu.
- Tvar, který leží na stránce víckrát, má své tři střihy zapsané jednou na obalu (`sharedCuts` v `frontend/src/components/materials/shapes.ts`) a kusy na ně ukazují (`shared` u `Paper`).
- Kus kresby (`Cutting`) nese jen barvu a obrys. Náklon ani vlastní místo v zrnu nepotřebuje, leží rovně a nic na něm není.
- Déšť, sníh, listí a okvětní lístky jsou soubory (`public/edges/falling-*.svg`), ne část stránky. Prohlížeč si vezme jen ten, který zrovna padá; za jasného dne žádný. Než dorazí, maska vrstvu skryje celou (Chromium, WebKit i Firefox), takže nic neproblikne.

## Důsledky

- Hlavní stránka má asi 54 kB a drží rozpočet bez výjimky. Bez souborů s počasím měla 61,5 kB a s vyplněným termínem by rozpočet o 86 B přerostla, ukázala to generálka (`make rehearse`).
- Vygenerované obrysy se změnily všechny najednou (102 souborů). Podoba je stejná, hlídají ji testy tvarů.
- Co padá z nebe, jsou teď soubory, takže se počítají do obrázků: první pohled hlavní stránky má za jasného podzimního dne 308 072 B a když sněží, 309 778 B. Strop výjimky z ADR 0028 je proto 310 000 B místo 308 000. Stránka je přitom celkem asi o 5 kB lehčí.
- Rezerva je asi 7 kB. Další scéna na hlavní stránce i tak musí něco nahradit, jak říká ADR 0047.
