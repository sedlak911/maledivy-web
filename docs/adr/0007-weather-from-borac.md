# ADR 0007: Počasí z Borače v koláži

Datum: 2026-11-09. Stav: přijato.

## Kontext

Majitel chce, aby hero ukazovalo počasí, které je právě teď v táboře v Borači, včetně denní doby a ročního období. Místo interakce s mraky a s palmou. Web je statický a nesmí vyzradit návštěvníka třetí straně (GDPR, ADR 0003).

## Rozhodnutí

- Prohlížeč nikdy nevolá cizí službu. Časovač na VPS každých 30 minut spustí `frontend/tools/fetch-weather.mjs`, který z Open-Meteo vezme jen potřebná pole a atomicky zapíše `weather.json`. Nginx ho podává ze stejného původu, `Cache-Control: max-age=300`.
- Open-Meteo je zdarma pro neziskové weby bez reklamy a předplatného, pod 10 000 volání denně, licence CC BY 4.0; zdroj je proto uvedený v patičce. Místo: 49,40082 N, 16,36111 E.
- Dokud soubor není, nginx vrací 204, ne 404 (žádná chyba v konzoli). Data starší než 3 hodiny, novější než 5 minut do budoucna nebo poškozená se ignorují a koláž zůstane, jak byla postavená.
- Mapování je čistá funkce (`weatherScene`, `phaseOf`, `seasonOf` v `src/scripts/weather.ts`). `connect-src 'self'` v CSP stačí.
- Roční dobu určuje kalendář (ADR 0008), ne teplota: jaro jde jako léto, ostrov nemá čtvrtou sadu barev.
- Klepnutí na palmu a kokosy z ADR 0006 se ruší: majitel dal přednost počasí.

## Důsledky

- Na VPS přibude jedno odchozí volání a časovač (plán 2C, `docs/ops/deploy.md`).
- Hero má při dešti nebo sněhu dvě vrstvy navíc (telefon jednu), jen když to data chtějí. Když je koláž pozastavená, stojí i to.
- Bez JS, nebo než data dorazí, je vidět obyčejná koláž se všemi osmi mraky.
