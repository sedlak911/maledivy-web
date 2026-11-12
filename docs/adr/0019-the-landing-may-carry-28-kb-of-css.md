# ADR 0019: Hlavní stránka smí nést 28 kB CSS

Datum: 2026-11-12. Stav: přijato. Mění rozpočet CSS v `DESIGN.md` § Accessibility & Performance (25 kB gzip). Rozhodl majitel 2026-11-12 (plán 3C, rozhodnutí 5).

## Kontext

Rozpočet CSS hlavní stránky byl 25 000 B gzip a hlídá ho test `the landing page keeps its budget` v `tests/shots/site.spec.ts` nad produkčním sestavením. Před plánem 3C měla hlavní stránka 24 503 B, tedy rezervu necelých 500 B.

Do toho přibývá nastavení za ozubeným kolečkem (P10, ADR 0020): kolečko, lísteček na provázcích s dvěma skupinami přepínačů, jeho kopie v menu telefonu a náhrada pro prohlížeč bez `popover`. Lišta je na každé stránce, takže styly nastavení jdou i s hlavní stránkou. Hlavní stránka už nese i styly obálky s adresou (ADR 0018, zhruba 1,1 kB), i když ji mimo tábor nevykreslí. Po nastavení (úkol 3 plánu 3C, za sluníčko a štítek pauzy, které zmizely) má hlavní stránka 24 835 B, rezerva pod 25 000 B je 165 B. Další kroky plánu 3C přidávají styly hlavní stránce dál (úvodní obrazovka, stan s ohněm na telefonu), a ubírat ze stylů hero nebo lístečků kvůli tomu nechce majitel ani plán.

## Rozhodnutí

- **Rozpočet CSS hlavní stránky je 28 000 B gzip** (CSS, které návštěvník stáhne s produkční hlavní stránkou: připojené soubory i styly vložené do HTML). Test `the landing page keeps its budget` hlídá novou hranici.
- Ostatní rozpočty se nemění: JS hlavní stránky ≤ 60 000 B gzip, 0 kB externího JS na ostatních stránkách, hlavový skript ≤ 2 048 B (ADR 0020).
- Rychlost na mobilu s větším CSS (LCP ≤ 2,0 s na středním Androidu přes 4G) ověří krok 7 plánu 3C.

## Důsledky

- Rezerva po nastavení je 3 165 B. Další růst nad 28 000 B potřebuje nový ADR, ne tichou změnu testu.
- Kdyby krok 7 ukázal, že větší CSS zpomalí první vykreslení na telefonu, první kandidáti na odložení jsou styly, které hlavní stránka většinu roku nevykreslí (obálka) a náhrada nastavení pro prohlížeč bez `popover`.
