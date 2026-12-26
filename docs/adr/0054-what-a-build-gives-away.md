# ADR 0054: Co sestavení neprozradí a bez čeho neodejde

Datum: 2026-12-26. Stav: přijato. Doplňuje ADR 0027 (popisy a data stránek) a ADR 0033 (stránka ročníku).

## Kontext

Kontrola před ostrým provozem našla tři místa, kde sestavení prošlo se vším „v pořádku“, a přesto by návštěvníkovi dalo něco jiného, než má.

- **Tajné téma leželo ve stylech.** Vite pošle styly a skripty všeho, co stránka importuje, i když to nevykreslí. Produkční styl `/tabor/2027/` tak nesl jména kusů filmu a styl společný všem stránkám i kresby tématu a laboratoře. Kdo otevřel zdroj stránky, přečetl si, z čeho film je.
- **Bez Google Fonts prošlo sestavení taky.** Astro jen varuje. Stránky dál jmenují svá písma, ale žádné `@font-face` je nepřinese, takže web by vyšel v Arialu. Noční přestavba by tím nahradila včerejší dobrý web. Vyzkoušeno 2026-12-26 s vypnutou sítí.
- **Stránka s filmem slibovala údaje.** Po odhalení tématu je `/tabor/<rok>/` jen film (ADR 0033), ale popis pro vyhledávač jmenoval termín a cenu, datový blok celou akci a odkaz „Termín, cena a místo“ z Přihlášky vedl na film, kde nic z toho není.

## Rozhodnutí

- **Dokud je téma tajné, jeho film v sestavení není.** `astro.config.ts` místo `theme/<rok>/Film.astro` podá prázdný kus (`src/theme/Hidden.astro`). Data tématu berou stránky z `theme/year.ts`, `theme/current.ts` s kresbami jen hlavní stránka. Produkce, která by nesla film nebo písmo tajného tématu, spadne (`themeTraces`). Loď na hlavní stránce zůstává, je to upoutávka (ADR 0015).
- **Styly a skripty, na které žádná stránka nevede, se po sestavení smažou** (`integrations/prune-images.ts`): laboratoř, kino bez alba.
- **Sestavení, ve kterém stránka jmenuje písmo a nemá ho, spadne** (`missingFonts`), v produkci, v náhledu i v laboratoři. V noci pak běží včerejší web.
- **Stránka s filmem nejmenuje fakta o táboře.** Popis mluví o filmu, `Organization` ani `Event` na ní nejsou. Údaje, jejich popis a data nese hlavní stránka a odkaz z Přihlášky vede vždy na její kartu (`routes.camp`, `/#termin`).

## Důsledky

- Každá stránka stahuje o 1,3 kB (gzip) stylů méně.
- Sestavení potřebuje síť, nebo písma ve vlastní mezipaměti (`node_modules/.astro/fonts`). Bez obojího skončí chybou, což je záměr.
- Kdo přidá do `theme/<rok>/` další kus, který téma prozrazuje, a importuje ho ze stránky, musí ho přidat i do aliasu v `astro.config.ts`. `themeTraces` pozná jen třídy `film__` a písmo.
- Po odhalení (`draft: false`) se nic z toho neuplatní, film i jeho styly jsou zpátky.
