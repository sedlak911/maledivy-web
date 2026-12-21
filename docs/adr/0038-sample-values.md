# ADR 0038: Ukázkové hodnoty s cedulkou, návrhy bez červeného textu

Datum: 2026-12-21. Stav: přijato. Rozhodl majitel: termín a cena smí být vymyšlené, když u nich stojí „ukázka“.

## Kontext

Bez termínu a ceny není vidět, jak bude karta tábora vypadat. Smyšlené číslo ale rodič nesmí vzít vážně. Poznámka „Návrh, čeká na potvrzení“ u každého odstavce zároveň přebíjela stránku.

## Rozhodnutí

- Událost smí mít `ukazka` (termín, cena, kapacita). Laboratorní sestavení a náhled ji ukážou s cedulkou „ukázka“ (`components/Sample.astro`), produkce ji nečte (`withoutSamples` v `lib/load.ts`).
- Popisy, datové bloky, RSS a tlačítka čtou jen skutečné hodnoty.
- Návrh textu nese neviditelnou značku `data-draft` (`components/DraftNote.astro`) a patička laboratorního sestavení jednu větu. Viditelná poznámka zůstává u ochrany osobních údajů a u příběhu ročníku.
- Produkční sestavení s `data-draft` nebo `data-ukazka` spadne (`tools/site-check.ts`).

## Důsledky

- Seznam nepotvrzených textů je v obsahu (`draft: true`) a v `docs/obsah-chybi.md`, ne na stránce.
- Citace rodičů se nevymýšlejí ani jako ukázka.
