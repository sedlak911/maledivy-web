# ADR 0047: Strop CSS hlavní stránky je 30 kB

Datum: 2026-12-22. Stav: přijato. Mění číslo z ADR 0019 (28 kB).

## Kontext

Hlavní stránka má od ADR 0042 scénu jednoho dne, kterou přehrává scroll. Její styly přidaly 1,4 kB a stránka má v gzipu 29,1 kB CSS. Prošel jsem styly, které produkce posílá: žádný už není mrtvý, ušetřit by šlo jen rozdělením společného souboru, za který by ostatní stránky zaplatily dalším požadavkem.

## Rozhodnutí

Strop je 30 kB v gzipu. Ostatní rozpočty hlavní stránky se nemění: skript 60 kB, první obrazovka 308 kB obrázků, LCP do 2 s.

## Důsledky

Zbývá necelý kilobajt. Další scéna na hlavní stránce musí něco nahradit, ne přibýt.
