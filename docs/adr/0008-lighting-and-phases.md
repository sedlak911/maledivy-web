# ADR 0008: Den a noc kliknutím na slunce

Datum: 2026-11-09. Stav: přijato.

## Kontext

Majitel chce tmavý režim, který se přepíná kliknutím na slunce: slunce spadne, vyskočí měsíc. V noci má web být tmavý, ve dne světlý. Zároveň chce rozlišit ráno, den, večer a noc, a stíny na celém webu mají vůči slunci dávat smysl. Klepnutí na palmu z ADR 0006 ruší, dává přednost počasí.

## Rozhodnutí

- Hlavní skript z ADR 0005 navíc před vykreslením nastaví `html[data-lighting]`, `data-phase` a `data-season` podle hodin, měsíce a tabulky východů a západů slunce pro Borač (12 hodnot). Bez vykreslení by web v noci nejdřív problikl světle. Delegovaným klikem na `[data-lighting-toggle]` přepne režim. Limit skriptu se zvedá ze 400 na 1000 bajtů, ADR 0002 platí dál: žádný další JS mimo hero.
- Volba platí do dalšího střídání dne a noci, pak se zapomene. S přepínačem si budou hrát hlavně děti a web nesmí zůstat napořád v režimu, který si někdo jednou vyklikal. Uloží se dvě písmena: co je zvoleno a co tehdy platilo podle hodin.
- Nastavení tmavého režimu v systému se záměrně nečte: pravidlo majitele je noc tmavá, den světlý.
- Fáze přesměrují `--light-dx/dy`, takže všechny stíny webu sledují slunce. Noc jsou tytéž tokeny `--paper-*` a `--ink*` s nočními hodnotami, komponenty o ní nevědí.
- Přepnutí je měkké prolnutí přes `document.startViewTransition`, kde je k dispozici, jinak okamžité; pohyb slunce a měsíce je jen `transition` na `translate`, pod reduced motion tedy okamžitý.

## Důsledky

- Tichá tabulka v hlavním skriptu je po měsících a nezná změnu času, takže se od skutečnosti může lišit až o hodinu a půl (konec října). Počasí (ADR 0007) ji na hlavní stránce zpřesní skutečnými časy; podstránky zůstávají u tabulky.
- Volba kliknutím má platnost nejvýš do další změny dne a noci a nejdéle 16,7 hodiny, takže nezůstane viset, když mezitím stránku nikdo nenavštíví ve druhé půlce dne.
- Změna skriptu mění hash v CSP (`ops/nginx/security-headers.conf`), `tools/csp.test.ts` hlídá shodu.
- Dlaždice zapečené pro denní světlo (reliéf stolu, pásy průtrhu, podtržení) v noci nemění úhel, je to jediná výjimka.
