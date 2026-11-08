# ADR 0005: Jeden inline skript v `<head>`

Datum: 2026-11-08. Stav: přijato.

## Kontext

Landing page je jedna dlouhá stránka, takže mobilní menu bude plné odkazů na kotvy. Otevřený `popover` po takovém odkazu sám nezmizí a zakryl by cíl; `popovertargetaction` na odkazu HTML nedovoluje. Notifikační pruh si musí pamatovat zavření a skrýt se dřív, než se stránka vykreslí, jinak by při každém načtení bliknul. Obojí vyžaduje kousek JS. ADR 0002 ale povoluje klientský JS jen pro GSAP v hero a CSP má `script-src 'self'`.

## Rozhodnutí

- Jediný inline skript webu je `frontend/src/scripts/head.inline.js`, ručně minifikovaný, nejvýš 400 bajtů, v `<head>` každé stránky. Inline proto, že musí běžet před vykreslením; bundlovaný modul běží až po parsování.
- Dělá dvě věci: z `localStorage` nastaví `html[data-notice-closed]` a delegovaným `click` zavře pruh a zavře `popover` po odkazu uvnitř.
- CSP ho povoluje hashem (`'sha256-…'` v `ops/nginx/security-headers.conf`), `'unsafe-inline'` u skriptů zůstává zakázané. Změna skriptu = nový hash; `tools/csp.test.ts` hlídá shodu a velikost.
- `tools/serve-dist.mjs` posílá stejnou CSP, takže celá sada Playwrightu běží pod produkční politikou a zablokovaný skript shodí test.
- ADR 0002 platí dál: 0 kB bundlovaného JS mimo hero.

## Důsledky

- Bez JS nebo se zablokovaným `localStorage` web funguje dál: menu zůstane po odkazu otevřené, zavření pruhu se nepamatuje.
- Soubor se neformátuje (`.prettierignore`), každý bajt je v hashi.
- Přidat do skriptu další věc znamená vejít se do 400 bajtů. Pauza animací z plánu 2B je první, kdo to zkusí.
