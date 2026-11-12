# ADR 0020: Nastavení žije v hlavě a skript má čitelný zdroj

Datum: 2026-11-12. Stav: přijato. Mění pravidlo ADR 0008 o tom, jak dlouho platí volba dne a noci, a limit hlavového skriptu z ADR 0005 a 0008. Doplňuje ADR 0011 o tvar uložených zavřených oznámení.

## Kontext

Majitel chce místo sluníčka vedle Přihlášení ozubené kolečko (P10): lístek se dvěma volbami, Vzhled (podle slunce, den, noc) a Animace (zapnuté, vypnuté). Volba se má pamatovat i pro další návštěvu a použít před vykreslením, bez probliknutí. Lišta s kolečkem je na každé stránce, ale ostatní stránky nemají žádný externí JS (`DESIGN.md` § Rozpočet). Jediné místo, které běží před vykreslením a na každé stránce, je hlavový skript.

Ten je dnes ručně minifikovaný na jednom řádku, 997 B z 1 000 B, a jeho hash se vkládá do `security-headers.conf` ručně. Code review (G5) označil, že takový skript nejde číst ani bezpečně rozšířit.

## Rozhodnutí

- **Čitelný zdroj a generovaný výstup.** `frontend/src/scripts/head.source.ts` je zdroj, lintují ho eslint a prettier jako ostatní. `make head` (`tools/generate-head.ts`) ho přeloží esbuildem (`minify`, `iife`, `es2020`) do `head.inline.js` a hash výstupu zapíše do `ops/nginx/security-headers.conf`. `head.inline.js` zůstává vyjmutý z lintu a ručně se needituje. `tools/generate-head.test.ts` hlídá, že výstup je sestavením zdroje a že politika nese hash právě tohoto sestavení.
- **Limit 2 048 B místo 1 000 B** (ADR 0008). Platí pro velikost generovaného souboru, hlídají ho `tools/csp.test.ts` a rozpočtový test v `tests/shots/site.spec.ts`. Je to pořád jediný inline skript a bez `unsafe-inline`.
- **Nastavení obsluhuje hlavový skript,** ne nový modul: žádný JS mimo hlavní stránku, žádné probliknutí. Atributy na `<html>` nastaví před prvním vykreslením.
- **Vzhled je základ, slunce je dočasná volba nad ním.** Režim `den` nebo `noc` platí, dokud ho návštěvník nezmění. Klik na slunce překlopí den a noc dočasně jako dnes (nejdéle 16,7 h, tedy `6e7` ms, jak ADR 0008) a volba v nastavení dočasnou volbu slunce smaže. Tím se mění pravidlo ADR 0008 „volba platí do dalšího střídání dne a noci“: dočasná volba slunce platí do příští změny základu, nejvýš 16,7 h.
- **Zavřená oznámení jsou seznam.** `notice-closed` drží id oddělená mezerou, CSS porovnává `[data-notice-closed~="id"]`. Dříve uložené jedno id zůstane zavřené, protože je to seznam o jednom prvku.
- Úložiště se čte a píše jen v `try/catch`; bez úložiště stránka funguje a volba platí do konce stránky.

Úkol 1 plánu 3C dělá jen první dva body a zdroj opakuje dnešní chování beze změny. Zbytek přibývá v úkolech 2 až 4.

## Důsledky

- Změna hlavového skriptu je změna `head.source.ts` a `make head`; hash v CSP už se neopisuje ručně. `make assets` ho také přegeneruje.
- Esbuild přichází s Vite a do `package.json` se nepřidává. Povýšení Astra může změnit jeho výstup; test `the inline script is the build of its source` to pozná a stačí `make head`.
- Skript smí růst do 2 048 B. Další růst potřebuje nový ADR.
