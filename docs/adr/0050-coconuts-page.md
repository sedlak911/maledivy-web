# ADR 0050: Kokosy mají vlastní stránku se skriptem

Datum: 2026-12-26. Stav: přijato. Doplňuje ADR 0009 (skript jen na stránce, která ho potřebuje) a 0039 (seznam k odškrtávání).

## Kontext

Kokosy jsou deset tábornických zkoušek a jméno, které mají jen Maledivy. Starý web jim dal stránku `/kokosy/` v hlavním menu s kartami k tréninku, vždycky jako obrázek 1080 × 1080 s textem uvnitř. Nový web z nich nechal jeden článek na Nástěnce se seznamem jmen. Dítě, druhý čtenář webu, tu nemělo co dělat.

## Rozhodnutí

- Stránka **Kokosy** na staré adrese `/kokosy/`: deset kokosů k odškrtnutí a trénink k pěti z nich, ke kterým má tábor karty. K ostatním pěti stránka říká jen jméno, protože co se u nich dělá, tábor nikde nenapsal.
- **Obrázky jsou kreslené a text je text.** Uzel je provaz složený z úseků (`frontend/src/lib/knots.ts`) a test čte zpátky, co leží nad čím: kresba, která se kříží naopak, by učila uzel, který se rozváže. Pomocná slova morseovky drží s kódem test po slabikách.
- **Bez skriptu je stránka celá**, i se vzorem obou šifer. Skript (`frontend/src/scripts/kokosy.ts`) pamatuje, co dítě umí, a převede vlastní zprávu do morseovky a velkého polského kříže. Zprávu přehraje tónem z Web Audio, bez souboru, a bliká baterkou.
- Odškrtnuté zůstává jen v prohlížeči, klíč `kokosy`. Zpráva se nikam neposílá ani neukládá.
- Baterka bliká nejvýš 2,8× za sekundu a při vypnutých animacích vůbec (WCAG 2.3.1).
- Odkaz na stránku je v nabídce Informace, u otázky Co jsou to kokosy, v části Pro děti na Ke stažení a v článku na Nástěnce.

## Důsledky

- Popisky ohňů, buzoly, stop a rostlin jsou obecné táborové vědomosti, ne slova tábora. Zdroje jsou v podkladech, majitel je dostane k přečtení.
- Nabídka Informace má čtyři kartony, na telefonu osm řádků; řádek menu je proto o něco nižší.
- První pomoc je opsaná z karet tábora. Mění se jen podle nich nebo podle zdravotnice.
