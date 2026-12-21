# ADR 0039: Seznam Co sbalit s odškrtáváním

Datum: 2026-12-21. Stav: přijato. Upravuje ADR 0009: další stránka s vlastním skriptem.

## Kontext

Seznam věcí je to, co si rodiče táborů nejčastěji tisknou. Balí se několik dní, takže odškrtnuté věci musí přežít zavření stránky.

## Rozhodnutí

- Stránka `/pro-rodice/co-sbalit/` je z dat `content/baleni.json`. Bez potvrzeného seznamu v produkci není.
- Věci jsou obyčejná zaškrtávací políčka. Skript `scripts/packing.ts` jen pamatuje odškrtnuté v `localStorage` (klíč `packing`), počítá sbalené a umí smazat a vytisknout.
- Bez skriptu jde seznam odškrtávat i vytisknout z prohlížeče. Nic neodchází na server.

## Důsledky

- Do `localStorage` přibyl jeden klíč jen s identifikátory věcí. Stránka o ochraně údajů ho musí jmenovat, než vyjde.
