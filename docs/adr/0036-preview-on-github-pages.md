# ADR 0036: Náhled na GitHub Pages

Datum: 2026-12-19. Stav: přijato. Rozhodl majitel: náhled pro známé, veřejný repozitář, laboratorní sestavení. Postup níže zvolil agent. Provoz popisuje `docs/ops/preview.md`.

## Kontext

Majitel chce web ukázat známým dřív, než poběží na `dt-maledivy.cz`. GitHub Pages servíruje projekt na `https://sedlak911.github.io/maledivy-web/`, tedy pod cestou, ne v kořeni domény. Web ale s kořenem počítá všude:

- adresy z `lib/routes.ts` (`/galerie/…`);
- `url(/textures/…)` a `/edges/…` v generovaných tokenech;
- `/brand/…`, `/weather.json` a `data-album` pro skript kina;
- přesměrování `/tabor/` (`content="0; url=/tabor/2027/"`);
- `/_astro/…` včetně preload helperu Vite uvnitř skriptů;
- `canonical`, `og:*`, datové bloky, `sitemap.xml` a `rss.xml` s `https://dt-maledivy.cz/`.

Produkční sestavení se měnit nesmí.

## Rozhodnutí

- **Astro `base` ne.** Mění `Astro.url.pathname`, a tím porovnávání adres stránek (aktivní položka lišty, `canonical`, `sitemap`, `site-check`). Navíc by vyžadoval opravit ručně každé místo, které skládá adresu od kořene, i generátor tokenů. To je hodně změn v produkčním kódu kvůli náhledu.
- **Co balí Vite, přepíše Vite:** `build.assetsPrefix` = cesta náhledu, jen s `PREVIEW_SITE`. Pokryje `/_astro/` v HTML, CSS i ve skriptech (preload helper, URL stylu ladicího panelu), fonty Fonts API a obrázky. Ve skriptech tak nic přepisovat netřeba.
- **Zbytek přepíše integrace `preview` po sestavení**, jako poslední, po `site-check`. Pravidla jsou čisté funkce v `tools/preview.ts` s testy:
  - adresy od kořene v atributech, `srcset`, `style`, `<style>`, CSS a přesměrování dostanou předponu cesty;
  - `https://dt-maledivy.cz/` v atributech, datových blocích a XML míří na náhled;
  - každá stránka dostane `noindex, nofollow`;
  - `robots.txt` zakáže všechno.
- **Skripty se nepřepisují nikdy.** Hlavový skript zůstane bajt po bajtu, jeho hash platí. Místo přepisu je kontrola `leftovers`: najde-li v kterémkoli textovém souboru, skripty včetně, adresu, která by vedla z náhledu ven, sestavení spadne s `soubor:řádek: adresa`. Nová cesta tak náhled tiše nerozbije.
- **Náhled je jen laboratorní sestavení.** Bez `LAB_ENABLED` integrace sestavení odmítne, protože produkční `site-check` by cesty `/maledivy-web/_astro/…` hlásil jako mrtvé odkazy. V laboratorním sestavení `site-check` hlavičky a odkazy nekontroluje, to je jeho stávající pravidlo. Nic se tedy nepřeskakuje navíc.
- Staví a nasazuje GitHub Actions (`.github/workflows/preview.yml`) po každém pushi do `feat/foundation`, s nejmenšími oprávněními.

## Důsledky

- Bez `PREVIEW_SITE` je produkční sestavení stejné bajt po bajtu. Integrace nemá žádné hooky a `assetsPrefix` není nastavený.
- Náhled je veřejný a ukazuje návrhy i téma ročníku v návrhu. Před pushem do `feat/foundation` je třeba počítat s tím, že to hned uvidí každý, kdo má odkaz.
- GitHub Pages neposílá hlavičky z nginx (CSP, HSTS). Náhled je tedy volnější než produkce. Neznamená to, že by produkce prošla, i když projde náhled.
- Počasí v náhledu je to z doby sestavení (po 3 hodinách ho stránka ignoruje).
