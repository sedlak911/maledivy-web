# ADR 0027: Titulky, popisy a strukturovaná data

Datum: 2026-11-14. Stav: přijato. Doplňuje ADR 0026 (ten nechal titulky a popisy na krok 6B). Rozhodl plán 6B (rozhodnutí 1 až 6), dá se změnit.

## Kontext

Průzkum `research/hledana-slova.md` zjistil, že web staví na nápaditém hero a sloganu, kdežto vyhledávač potřebuje text, který říká, co stránka je a kde. Dnešní titulky a popisy proto přepisuje krok 6B. Strukturovaná data (`Organization`, `Event`) už web měl, ale bez adresy místa, loga a popisu a bez cesty k podstránkám.

## Rozhodnutí

- **Titulky.**
  - Jméno webu zůstává v příponě (`pageTitle` v `lib/title.ts` → „… — DT Maledivy“). Část před ním říká, co stránka je, frází z průzkumu. Texty jsou v `cs.json` → `pages.*.nazev`.
  - Pevné stránky mají celý titulek včetně přípony nejvýš 60 znaků.
  - Příklady: „Dětský tábor v Borači u Doubravníku — DT Maledivy“ (hlavní stránka), „Letní tábor 2027 pro děti 6–16 let — DT Maledivy“, „Informace pro rodiče: doprava, stany, strava — DT Maledivy“ (58 znaků).
- **Nadpisy H1 zůstávají.** Na hlavní stránce je H1 logo se jménem tábora (P8), ostatní stránky mají v H1 názvy z menu, které určil majitel. Fráze z průzkumu jdou do titulku, popisu a textu. Návrhy H1 z průzkumu § 5 se nepoužily.
- **Popisy jmenují jen to, co produkční stránka opravdu ukáže.**
  - Popis má 70 až 160 znaků. Pevné stránky jsou v `cs.json` → `pages.*.popis`, popisy, které visí na obsahu, skládá `lib/descriptions.ts`.
  - `campDescription(event)` skládá popis ročníku: název, místo, délka a věk, pak termín (jinak „Termín upřesníme.“) a cenu jen tehdy, když `cena.rok` je rok akce. Délku vynechá, když ji akce nemá.
  - `downloadsDescription(rok, maDokumenty)` jmenuje dokumenty roku až od chvíle, kdy vyjdou. Odkaz na logo, barvy a obrázky pro média je tam vždy.
  - `yearDescription(rok)` je popis roku, jehož akce ještě není zapsaná.
  - Neukáže se nic s `draft: true`, dokumenty, které nevyšly, ani cena z jiného roku.
  - Hlídají to testy Playwrightu nad `dist-prod` (`frontend/tests/shots/site.spec.ts`): délky, zástupné texty a chybějící hodnoty, jedinečnost titulků i popisů mezi stránkami a slib stránky („jeden den“, „zdravotnice“, „dopis“, „ke stažení“) jen tam, kde ho stránka ukazuje. Testy čtou sestavený `dist-prod`, takže potřebují čerstvé sestavení.
- **Co sbalit na tábor.** Je to nejsilnější praktická fráze, ale seznam věcí na webu není.
  - Koncept otázky v FAQ (`s-sebou`) se jmenuje „Co sbalit na tábor?“ a zůstává konceptem (`draft: true`).
  - Titulek Pro rodiče tuhle frázi neslibuje.
  - Seznam věcí čeká na majitele (`docs/obsah-chybi.md` § Hledání).
- **Strukturovaná data** jsou v `lib/structured-data.ts` a Layout je zapíše jako jediný blok `application/ld+json` na stránku (props `structured` a `crumbs`).
  - `Organization` má `@id` (`/#spolek`), `name` (název spolku), `alternateName` (jméno webu), `logo` (PNG z kitu pro média), `description` (popis hlavní stránky), `foundingDate` (z `poradatel.odRoku`), IČO jako `identifier`, adresu, telefon, e-mail a `sameAs` ze `site.json`.
  - `Event` dostane adresu místa (`PostalAddress` z `adresa` v `events/tabor-2027.json`: obec a PSČ), věk (`typicalAgeRange`), popis z `campDescription`, stav, způsob účasti (na místě) a obrázek. U nabídky má odkaz na přihlášku a dostupnost podle stavu (připravujeme `PreOrder`, přihlášky otevřené `InStock`, plno `SoldOut`); nabídka je jen s cenou téhož roku a po táboře žádná, aby výsledek hledání nenabízel plný nebo proběhlý tábor. Vypíše se jen s potvrzeným termínem a bez `draft`, takže dnes (2027 nemá termín) se nevypíše.
  - Podstránky dostanou `BreadcrumbList` od Úvodu; název kroku je H1 stránky. Hlavní stránka cestu nemá.
  - Stránka skrytá vyhledávačům (lab, stránky bez rámu, `noindex`) data nemá žádná.
  - `FAQPage` ani `Article` ne: FAQ výsledky Google už neukazuje (průzkum § 6) a články nepotřebují víc než titulek.
- **Co může udělat jen majitel**, je v `docs/obsah-chybi.md` § Hledání: seznam věcí s sebou, zápis do Firmy.cz a profil firmy na Googlu, ruční kontrola našeptávače Seznamu a termín, cena a sraz 2027 pro popisy.

## Rozhodnutí, která při práci změnila plán

Plán psal část textů z představ, které produkční stránka neukazovala. Kde text nebyl vidět v produkci nebo kde se neohýbal, změnil se.

- **Vynechané věty.** Zmizelo, co obsah nepotvrzuje:
  - Aktuality: „co se chystá“.
  - Galerie: „život ve stanech“.
  - O nás: „od roku 2022“ a „jeden den“.
  - Kontakty: „adresa pro dopisy“.
  - Přihláška: „jak dítě přihlásit“.
  - Přihláška v titulku Ke stažení.
  - Zdroj každé věty, která zůstala, je v obsahu bez `draft` a vidět v produkci.
- **Ke stažení: „Ke stažení: dokumenty k táboru a loga“.** Stránka má oddíl Dokumenty i dřív, než roku vyjdou dokumenty. „Přihláška“ se do titulku vrátí, až dokumenty dostanou druh. Do té doby je fráze slabší.
- **Popis Ke stažení s dokumenty** říká „Dokumenty k táboru {rok} ke stažení.“, bez slova „Přihláška“, protože dokument druh nemá.
- **Kontakty: jméno v prvním pádu.** „Zavolejte nebo napište: {jmeno}, telefon a e-mail.“ Plánované „na hlavního vedoucího {jmeno}“ se skloňovalo špatně.
- **Popis alba nejmenuje místo.** „Fotky z akce {album} dětského tábora Maledivy, vybrané a seřazené jako v albu.“ Alba jiných akcí než tábora nebyla v Borači.
- **Rok bez akce má vlastní popis.** `/tabor/<rok>/` bez zapsané akce dostane „Tábor DT Maledivy {rok}: {stav}. Termín, místo a cenu zveřejníme, jakmile je budeme znát.“ Nic neslibuje o místě ani věku a má aspoň 70 znaků. Dnes se taková stránka nestaví.
- **Organizace i na stránce ročníku.** `/tabor/<rok>/` dostane celé `structuredData` (organizaci i akci), aby se `organizer` s `@id` na stránce přeložil. Organizace je tak na dvou stránkách, což schema.org dovoluje.
- **Adresa místa.** `tabor-2027.json` nese pole `adresa` (obec, PSČ), schéma ho hlídá přísně (`.strict()`).

## Důsledky

- Až bude znám termín, cena a sraz 2027, popis ročníku i `Event` se doplní samy z obsahu; v popisech není nic natvrdo kromě popisu hlavní stránky (14 dní, 6–16, „neziskový“), ten se při změně akce musí přepsat ručně (odloženo, code review § 14).
- Neukázaná data zůstávají neukázaná: bez termínu je `Event` prázdný, bez ceny téhož roku není nabídka.
- Přesměrování 301 ze starých adres WordPressu přijde s verzí 1.0 (`research/hledana-slova.md` § 6). Do té doby nový web na doméně není a neindexuje se.
- Event rich result je podle průzkumu dostupný jen v některých zemích a jazycích, přínos je malý; data jsou levná a žádný text za ně nepřibyl.
- ADR 0026 se neupravuje.
