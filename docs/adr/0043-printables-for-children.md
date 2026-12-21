# ADR 0043: Omalovánka a papírový stan se kreslí při sestavení

Datum: 2026-12-21. Stav: přijato. Vychází ze schváleného návrhu finální podoby stránek.

## Kontext

Stránka Ke stažení mluvila jen k rodičům a k médiím. Děti si z ní neměly co odnést.

## Rozhodnutí

- Část **Pro děti** nabízí dvě kresby na A4: mapu tábora k vybarvení a papírový stan k vystřižení a slepení.
- PDF se vyrobí při sestavení z těch samých kreseb, které má web (`frontend/src/lib/printables.ts`). Změní-li se mapa, změní se i omalovánka.
- Soubor píše vlastní krátký modul `frontend/src/lib/pdf.ts`: jedna stránka, jen čáry a plochy. Knihovna by kvůli dvěma kresbám byla zbytečná závislost.
- V kresbách není text, protože by s ním muselo cestovat písmo.

## Důsledky

- Stan je v milimetrech a vyjde jen při tisku ve skutečné velikosti.
- Přesné místo tábora z omalovánky poznat nejde, je to kresba, ne plán.
