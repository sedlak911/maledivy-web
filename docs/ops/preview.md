# Náhled na GitHub Pages

Náhled webu pro známé: **https://sedlak911.github.io/maledivy-web/**. Repozitář je veřejný, `sedlak911/maledivy-web`. Rozhodnutí a důvody jsou v ADR 0036.

## Co to je

- **Laboratorní sestavení** (`LAB_ENABLED=1`): ukazuje návrhy s `draft: true`, téma ročníku v návrhu i stránky `/lab/…`. Produkce je neukáže.
- **Nikdo ho nemá najít přes vyhledávač.** Každá stránka má `<meta name="robots" content="noindex, nofollow">`, i ty, které ho v produkci nemají. GitHub Pages neumí poslat hlavičku `X-Robots-Tag`, takže zbývá meta tag. `robots.txt` náhledu zakazuje všechno. Prohledávače ho ale čtou jen v kořeni domény (`sedlak911.github.io/robots.txt`), takže o indexu rozhoduje meta tag na stránce.
- **Absolutní adresy míří na náhled:** `canonical`, `og:url`, `og:image`, datové bloky, `sitemap.xml` a `rss.xml`. Odkaz poslaný do chatu tak ukáže náhled, ne starý web.
- GitHub Pages neposílá bezpečnostní hlavičky z `ops/nginx/security-headers.conf` (CSP, HSTS…). Hlavový skript zůstává bajt po bajtu stejný, takže jeho hash v CSP platí dál.
- Počasí: workflow stáhne `weather.json` z Open-Meteo při sestavení (`frontend/tools/fetch-weather.mjs`). Za 3 hodiny zestárne a stránka ho přestane brát, jako na produkci, když časovač nepoběží. Když stažení selže, zapíše se `{}` a stránka jede bez počasí. Na GitHub Pages chybějící soubor vrací 404, ne 204 jako nginx.

## Jak se staví

Workflow `.github/workflows/preview.yml` běží po každém pushi do `feat/foundation` a jde spustit i ručně (Actions → Preview → Run workflow). Postaví web ve `frontend/` a nasadí ho přes oficiální akce Pages do prostředí `github-pages`.

Náhled řídí jen proměnné prostředí sestavení:

| Proměnná | Hodnota v náhledu | Co dělá |
|---|---|---|
| `LAB_ENABLED` | `1` | laboratoř a návrhy (jako `make dev`) |
| `PREVIEW_SITE` | `https://sedlak911.github.io/maledivy-web/` | adresa náhledu; bez ní je sestavení přesně produkční |

S `PREVIEW_SITE`:

1. `build.assetsPrefix` v `frontend/astro.config.ts` dá všemu, co balí Vite (`/_astro/…`: skripty, styly, fonty, obrázky, preload), cestu náhledu. Vite to přepíše i uvnitř skriptů.
2. Integrace `frontend/integrations/preview.ts` běží po všech ostatních, i po `site-check`, který tak kontroluje web takový, jaký je pro vlastní doménu. Přepíše HTML, CSS a XML ve `dist/` (pravidla v `frontend/tools/preview.ts`): adresy od kořene (`/galerie/…`, `/edges/…`, `/textures/…`, `/brand/…`, `/weather.json`, `content="0; url=…"` přesměrování) dostanou předponu `/maledivy-web`, adresy `https://dt-maledivy.cz/` míří na náhled a každá stránka dostane noindex. Skripty nepřepisuje nikdy.
3. Nakonec projde všechny textové soubory včetně skriptů. Najde-li adresu, která by vedla z náhledu ven (cesta od kořene k něčemu, co sestavení má, odkaz domů na `/`, adresa produkce), shodí sestavení a vypíše `soubor:řádek: adresa`.
4. Bez `LAB_ENABLED` integrace sestavení odmítne. Kontrola odkazů v produkčním `site-check` cestu náhledu nezná.

Lokálně (výstup je v `frontend/dist/`, servírovat ho je třeba pod `/maledivy-web/`):

```
cd frontend
LAB_ENABLED=1 PREVIEW_SITE=https://sedlak911.github.io/maledivy-web/ npm run build
mkdir -p /tmp/nahled && rm -rf /tmp/nahled/maledivy-web && cp -R dist /tmp/nahled/maledivy-web
node tools/serve-dist.mjs 4471 /tmp/nahled    # http://localhost:4471/maledivy-web/
```

Produkční sestavení (`make build`, `make check`, `frontend/Dockerfile`) `PREVIEW_SITE` nenastavuje, a je proto stejné bajt po bajtu jako dřív.

## Jak náhled vypnout

- **Zastavit nasazování:** Actions → Preview → `…` → Disable workflow, nebo smazat `.github/workflows/preview.yml`. Web na Pages zůstane, jak byl naposledy nasazen.
- **Stáhnout web z Pages:** Settings → Pages → Unpublish site, nebo `gh api -X DELETE repos/sedlak911/maledivy-web/pages`.
- **Repozitář** (veřejný) se tím nemění. Udělat ho soukromým nebo ho smazat může jen majitel. Na bezplatném účtu Pages se soukromým repozitářem nefungují.
- Kód náhledu je bez `PREVIEW_SITE` netečný. Odstranit ho znamená vzít z `frontend/astro.config.ts` řádky s `previewAt`, smazat `frontend/integrations/preview.ts`, `frontend/tools/preview.ts` s testem a test „the preview moves the addresses last“ v `frontend/tools/integrations-order.test.ts`.
