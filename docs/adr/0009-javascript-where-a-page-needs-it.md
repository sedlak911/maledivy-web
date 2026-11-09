# ADR 0009: JavaScript tam, kde ho stránka potřebuje

Datum: 2026-11-09. Stav: přijato. Nahrazuje omezení „klientský JS jen pro hero“ z ADR 0002; zbytek ADR 0002 platí dál.

## Kontext

ADR 0002 povolil klientský JS jen pro GSAP v hero hlavní stránky. Majitel 2026-11-09 chce stránku ročníku ve stylu stránek, kterými Apple představuje nový produkt (papírové kusy se pohybují se scrollem), a ve fotogalerii album, kino s promítáním a rychlý prohlížeč. Bez JS nic z toho nejde. Podle majitele má JS být všude, kde je potřeba, a animace se mají vypínat jen při slabém výkonu.

## Rozhodnutí

- Klientský JS smí každá stránka, která ho potřebuje: dnes hlavní stránka, stránka ročníku, album, kino a rychlý prohlížeč. Stránka bez pohybu a interakce dál nenačte nic kromě hlavního inline skriptu (ADR 0005).
- Každá stránka má vlastní modul, žádný společný balík pro celý web. GSAP a ScrollTrigger zůstávají jedinou knihovnou pro pohyb vázaný na scroll, ostatní je vlastní kód. Žádný UI framework, Lenis, WebGL ani Lottie.
- Bez JS, s omezeným pohybem nebo ve slabém prohlížeči je každá stránka celá a čitelná: scény se ukážou ve výsledné poloze, album jako obyčejné stránky, kino jako řada fotek.
- Slabý prohlížeč se pozná jako dnes (`frontend/src/scripts/perf.ts`): sám řekne, že má málo paměti nebo šetří data, nebo mu snímky chodí pomaleji než 25 za sekundu. Hranice 60 snímků by vypínala animace i při krátkém zaškobrtnutí a na displejích, které víc neumí. Hranice se může upravit, až se ukáže na skutečných zařízeních.
- Volba návštěvníka (systémové omezení pohybu, tlačítko pauzy) má vždy přednost.
- Rozpočet: nejvýš 60 kB gzip na stránce s pohybem, 0 kB na ostatních.
- Vývojový panel (rozšíření vývojové lišty Astra) běží jen na vývojovém serveru a do sestavení se nedostane.

## Důsledky

- Rozpočet v `DESIGN.md` a pravidlo v `CLAUDE.md` se mění s tímto ADR. Rozpočtový test z plánu 2C („žádný JS mimo hlavní stránku“) se přepíše na seznam stránek s pohybem.
- CSP se nemění: moduly jsou soubory z vlastní domény (`script-src 'self'`).
- Každá stránka s JS potřebuje test, že bez JS a s omezeným pohybem ukáže všechno.
