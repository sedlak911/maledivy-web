# ADR 0011: Měření bez cookies

Datum: 2026-11-09. Stav: přijato.

## Kontext

Majitel chce vědět, které stránky lidé navštěvují nejvíc, kolik je unikátních návštěvníků a kudy po webu chodí, a chce, aby web šel dobře najít. Reklamu na webu mít nechce; po spuštění zkusí malou placenou kampaň a chce vidět, co přinesla. `PRODUCT.md` dosud počítal s Umami a s cookie lištou připravenou do zásoby. Umami s Postgres se ale na plánovaný VPS ON (1 GB RAM) podle dřívějšího zjištění nevejde.

## Rozhodnutí

- Měří se bez cookies a bez identifikátorů v prohlížeči: návštěvnost a cesty po webu ze serveru, hledané výrazy z Google Search Console. Konkrétní nástroj se vybere s nasazením (1.0).
- Placená kampaň se měří parametry v odkazech a otázkou „Odkud o nás víte?“ v přihlášce.
- Při první návštěvě web jednou řekne, že cookies nesbírá a v prohlížeči si pamatuje jen volby (den a noc, pauza animací, zavřený pruh). Je to kartonový banner dole, na který svítí lampička; po kliknutí lampička zhasne a obojí odjede. Znovu se neukáže a nic nepotvrzuje.
- Scéna přes celou obrazovku (karton se souhlasem, ztmavené pozadí, lampička nad ním) je vyhrazená pro skutečný souhlas, kdyby web někdy cookies potřeboval. Do té doby existuje jen v labu, přepínatelná ve vývojovém panelu.

## Důsledky

- Bez cookies nejde poznat stejného člověka při další návštěvě ani dělat nahrávky a mapy kliknutí. Unikátní návštěvníci jsou odhad.
- Zavření banneru se pamatuje stejně jako zavření notifikačního pruhu, aby banner při dalším načtení neproblikl.
- Světlo lampičky je místní zdroj světla. Jak se srovná s pravidly světla v `DESIGN.md`, řeší návrh komponenty.
