# ADR 0042: Hlavní stránka ukazuje den na táboře a smí vážit 62 kB

Datum: 2026-12-21. Stav: přijato. Mění pořadí hlavní stránky a strop HTML z ADR 0028. Vychází ze schváleného návrhu `docs/superpowers/specs/2026-12-21-finalni-podoba-stranek-design.md`, který dovolil strop až 72 kB, když nestačí zjednodušit kresby.

## Kontext

Hlavní stránka po úvodní scenérii ukazovala jen lístečky. Rodič na ní neviděl, jak vypadá den, kdo s dětmi jede a na co se ptají ostatní. Každá další kresba ale přidává HTML, protože je složená z papírových výstřižků přímo ve stránce.

## Rozhodnutí

- **Pořadí:** scenérie, lístečky s tím hlavním, den na táboře, o táboře, lidé, upoutávka na ročník, galerie a nástěnka, jak se přihlásit, čtyři nejčastější otázky, kam dál.
- **Den na táboře** je velká scéna, kterou přehrává scroll jen v CSS (ADR 0040): ráno, den, večer a noc. Drží si vlastní denní dobu, ať je na stránce den, nebo noc.
- **Upoutávka na ročník** z příběhu nic neprozradí: ukazuje jen moře a loď v dálce.
- Kresby se nejdřív zmenšily: stejné kusy se slučují a tvary se píšou relativně, aby je gzip sbalil.
- **Strop HTML hlavní stránky je 62 kB** místo 56. Produkční stránka má 60,1 kB. Ostatní stránky zůstávají na 40 kB.

## Důsledky

- Rychlost hlídá dál LCP (do 2 s) v `make perf`. Vyšší strop ho nesmí zhoršit.
- Laboratorní náhled je těžší než produkce, protože ukazuje i návrhy. Strop platí pro produkční sestavení.
