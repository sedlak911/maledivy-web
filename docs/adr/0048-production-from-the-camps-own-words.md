# ADR 0048: Produkce stojí na slovech tábora a nemá prázdná místa

Datum: 2026-12-26. Stav: přijato. Doplňuje ADR 0027 (web slibuje jen to, co ukáže), 0038 (ukázkové hodnoty) a 0042 (pořadí hlavní stránky).

## Kontext

Produkční sestavení zahodí všechno, co má `draft: true`. V prosinci to byla většina nových textů: den na táboře, kroky přihlášení, seznam věcí, mapa tábořiště a skoro celá stránka Pro rodiče. Hotový web tak v produkci vypadal jako polovina webu a texty slibovaly, co na něm nebylo.

Velkou část těch vět přitom tábor sám dávno zveřejnil: v přihlášce 2026, v propozicích 2022 a na starém webu. Podklady i se zdroji jsou v `research/oficialni-dokumenty-tabora-2026-12.md`. Několik našich návrhů jim dokonce odporovalo (platba po částech, spacák do 5 °C, tábor v červenci).

## Rozhodnutí

**Co tábor zveřejnil, je potvrzené.** Text podle jeho dokumentů nemá `draft`. Říká-li věta něco z jednoho ročníku, řekne ze kterého. Platí-li dokumenty a návrh něco jiného, platí dokumenty.

**Návrhem zůstává jen to, co doložené není:** hodiny denního programu a program za deště, pojištění, loučení, stesk, ztráty, potvrzení o platbě a šest odpovědí v častých otázkách. Uvnitř jednoho celku může být návrhem jen jeho část: `den.hodiny` a `den.dest` mají vlastní `draft`, den bez nich drží pohromadě.

**Osobní údaje z přihlášky na web nepatří.** Telefon zdravotnice, soukromá poštovní adresa ani přesné místo tábořiště se nepřebírají, ani do repozitáře, který je veřejný. V `frontend/src/content/` smí být jediné telefonní číslo, to z kontaktu; hlídá to test.

**Kontakty mají kartu pro rodiče dítěte na táboře vždycky.** Schválený návrh ji ukazoval až s číslem, které jede na tábor. Do té doby na ní je číslo tábora: dokumenty říkají, že se s dítětem mluví přes hlavního vedoucího.

**Když něco chybí, stránka se přeskládá, díra nezůstane:**

- Nástěnka: zbude-li v roce lichý kus, leží přes celou řadu (`wideItems` v `frontend/src/lib/board.ts`).
- Police galerie: v prvním volném místě stojí foťák (`room` v `frontend/src/lib/shelf.ts`).
- Galerie na hlavní stránce: bez vlastních fotek tři kreslené instaxy s názvy alb, které vedou na Rajče.
- Krátce o táboře: odkaz Více o nás je řádek pod důvody, ne osamělý lísteček.
- Patička: břeh s lesem pokračuje pod vodu a les je položený třikrát vedle sebe, takže na širokém okně neroste a neztrácí špičky.

## Důsledky

- Majitel dostal k přečtení texty, které už v produkci jsou. Co chce jinak, změní v obsahu; seznam je v `docs/obsah-chybi.md`.
- Fakta z dokumentů drží test (`frontend/src/lib/content-files.test.ts`): storno 30 %, spacák do −10 °C, celá částka předem, počty prádla.
- Den bez hodin říká části dne, ne časy. Po potvrzení hodin stačí smazat jeden `draft`.
