# ADR 0025: Hlava smí mít 2 304 B

Datum: 2026-11-13. Stav: přijato. Mění limit hlavového skriptu z ADR 0020 (2 048 B). Rozhodl plán 6A (rozhodnutí 2), dá se změnit.

## Kontext

Code review Z2: po Zpět z mezipaměti prohlížeče (bfcache) srovná vzhled jen hlavní stránka. Dělaly to její moduly `weather.ts` a `motion-toggle.ts` přes `pageshow`. Ostatní stránky zůstanou, jak je návštěvník opustil. Kdo na `/kontakty/` přepne noc a dá Zpět na `/o-nas/`, uvidí tam den. Stejně tak Animace vypnuté na jiné stránce a lišta o cookies zavřená jinde.

Ostatní stránky nenačítají žádný skript (ADR 0009, Global Constraints plánu 6A: stránky bez pohybu nenačtou žádný skript). Jediné, co na nich běží, je hlavový skript. Ten už umí přečíst úložiště a nastavit `<html>` před prvním vykreslením, takže stačí, když totéž udělá ještě jednou po Zpět. Měl ale 2 047 z 2 048 B (code review Z1).

Lišta o cookies (plán 6A, úkol 1) bajty v hlavě nepotřebovala. Je to další oznámení na seznamu zavřených (`cookies` v `notice-closed`, ADR 0020) a pamatuje se stejným kódem jako oznámení nahoře.

## Rozhodnutí

- **Limit hlavového skriptu je 2 304 B** (2 048 + 256) místo 2 048 B z ADR 0020. Platí pro velikost generovaného `head.inline.js`. Hlídají ho `tools/csp.test.ts` a rozpočtový test `the landing page keeps its budget` v `tests/shots/site.spec.ts`. Pořád je to jediný inline skript, povolený hashem, bez `unsafe-inline`.
- **Po Zpět z mezipaměti hlava znovu projde tutéž cestu jako při načtení.** Čtení úložiště a nastavení `<html>` je jedna funkce (`apply` v `head.source.ts`). Volá se před prvním vykreslením a znovu na `pageshow` s `persisted`, na každé stránce webu. Znovu nastaví:
  - vzhled: režim a volbu slunce, pokud ještě nepropadla a platí nad stejným základem;
  - hodiny, fázi a roční dobu;
  - pauzu animací;
  - seznam zavřených oznámení.

  Obě kopie nastavení pak ukážou, co platí. Stránka z mezipaměti je stránka načtená, takže vzhled se bez prolnutí rovnou ukáže. Uložené `motion-paused` `0` pauzu zruší. Když není uloženo nic, zůstane pauza, kterou si dal slabý prohlížeč sám (`motion-toggle.ts`).

  Úložiště, které nejde přečíst (vyhodí chybu, třeba v soukromém okně), nic nového neřekne. Hlava pak po Zpět nedělá nic a stránka si nechá, co se na ní zvolilo: režim, volbu slunce, pauzu i zavřená oznámení. Hlava pak nepřepočítá ani hodiny, stejně jako před tímto ADR; hlavní stránka je dál dožene sama (`weather.ts`). Prázdné úložiště se čte jako při načtení: bez uloženého režimu je vzhled podle slunce.
- **Hlavní stránka po Zpět úložiště sama nečte.** Vlastníkem je hlava. `weather.ts` po návratu z mezipaměti doladí jen skutečné slunce. `motion-toggle.ts` volbu Animace jen ohlásí hero a sobě. Karta, která čekala na pozadí (`visibilitychange`), není návrat z mezipaměti. Tu dál dohání moduly hlavní stránky a prolne ji.
- **Co se koupilo za bajty:** z 2 047 B je 2 273 B.
  - `pageshow` a společná funkce stály 106 B.
  - Vynechání při nečitelném úložišti stálo 16 B.
  - Pojistka Z21 stála 25 B: `showSettings` zapíše skupinu jen do kopie nastavení, která ji má, takže kopie bez jedné skupiny nic nevyhodí a kopie po ní se ukážou dál.
  - Fokus po zavření stál 79 B. Po Rozumím nebo po zavření oznámení jde fokus na `<main>`, ne na `<body>`. Skript mu dá `tabindex="-1"` a `focus({ preventScroll: true })`, takže okno se nepohne a další Tab pokračuje ve stránce.
  - Rezerva do limitu je 31 B.

## Důsledky

- Noc přepnutá na jiné stránce se po Zpět ukáže na každé stránce, bez probliknutí dne a bez prolnutí. Hlídají to testy `every page comes back from Back as chosen on another page` v `tests/shots/hero.spec.ts`. Běží na `/o-nas/` a `/galerie/`, se skutečnou bfcache v Chromiu, a pro Animace vypnuté a zavřenou lištu o cookies. Chování hlavy pokrývá `tools/head-script.test.ts`.
- Další růst hlavy nad 2 304 B potřebuje nový ADR, ne tichou změnu testu. Kdo potřebuje víc, nejdřív zmenší zdroj.
- Seznam zavřených oznámení se po Zpět bere z úložiště jako při načtení. Hlavní stránka ho dřív slučovala se svým. Rozejít se to může jen ve dvou oknech naráz, kde druhé okno uložený seznam přepíše. Takové oznámení se ale ukáže i při novém načtení, takže Zpět se chová jako načtení.
- Po zavření oznámení zůstane `<main>` až do konce stránky zaměřitelný skriptem a klikem (`tabindex="-1"`), Tabem ne. `main:focus-visible` nemá obrys (`styles/base.css`): nic se na něm nemačká a obrys kolem celé stránky by nic neoznačil.
- ADR 0020 se neupravuje. Jeho limit 2 048 B nahrazuje tento ADR.
