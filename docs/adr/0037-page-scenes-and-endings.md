# ADR 0037: Každá stránka má svou scénu a svůj konec

Datum: 2026-12-21. Stav: přijato. Schválil majitel (varianta B, `docs/superpowers/specs/2026-12-21-finalni-podoba-stranek-design.md`). Upravuje ADR 0035: scenérie a rekvizity mezi částmi stránek.

## Kontext

Stránky pod hlavní stránkou začínaly nadpisem na prázdném listu a mezi částmi se opakovalo stejné moře a náhodná hrst pastelek (ADR 0035). Vypadaly stejně, rodič nepoznal, kde je, a končily do ztracena.

## Rozhodnutí

- **Záhlaví se scénou** (`components/PageHead.astro`, `lib/page-scenes.ts`): slova vlevo, vpravo vystřihovaná scéna toho, o čem stránka je. Na telefonu je scéna pruh pod slovy.
- **Kresby z výstřižků** (`lib/motifs.ts`, `components/props/Motif.astro`, `components/props/Cutting.astro`): motiv je pár kousků papíru v barvách tokenů. Stejný kousek mnoha motivů se slije do jedné cesty (`lay`), takže les nestojí víc než strom.
- **Jedna velká věc na stránku:** O nás má mapu tábořiště, Kontakty cestu vlakem, Přihláška čtyři kroky, Pro rodiče cestu od přihlášky po návrat.
- **Konec stránky:** „Kam dál“ (`components/NextSteps.astro`) se třemi cestami a břeh s lesem a stany v patičce.
- **Vedoucí bez fotky** mají papírovou postavičku podle role (`lib/people.ts`), ne prázdný rámeček. Nikoho nezpodobňuje; fotka v `team.json` ji nahradí.
- Mapa tábořiště i cesty je kresba, ne plán. Přesnou polohu tábořiště web neuvádí, odkaz na mapu vede do obce.

## Důsledky

- `lib/pictograms.ts` a `Pictogram.astro` končí, obrázky bloků pro rodiče určuje `lib/parents.ts`.
- Nový blok pro rodiče potřebuje `kdy` a motiv, hlídá to `lib/motifs.test.ts`.
