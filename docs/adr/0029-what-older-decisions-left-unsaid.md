# ADR 0029: Co starší rozhodnutí nechala nevyřčené

Datum: 2026-11-15. Stav: přijato. Doplňuje ADR 0020 (jak se pozná „přišel zevnitř“) a ADR 0021 (cena rozhodnutí 3). Staré ADR se neupravují. Rozhodl plán 7D (rozhodnutí 6 a 9), dá se změnit.

## Kontext

Revize kroku 7 našla dvě místa, kde kód dělá něco, co žádné ADR nezapsalo. Obě jsou rozhodnutí, ne chyby. Chybí jen věta, která řekne, že je to záměr.

## Rozhodnutí

- **1. Jak se pozná „přišel zevnitř“ (doplňuje ADR 0020, Z24).** Hlavový skript (`head.source.ts`) nastaví `html[data-arrived-inside]`, a hlavní stránka pak nechá lištu a oznámení na očích. Platí to takto:
  - **Zpět nebo vpřed** (`back_forward`) se počítá vždy a uvnitř. Návštěvník už na stránce v tomhle záznamu historie byl, ať je odkazující stránka jakákoli.
  - **Odkaz** (`navigate`) se počítá jen se stejným původem v `document.referrer`.
  - **Znovunačtení** (`reload`) se nikdy nepočítá. Prohlížeč mu nechá původní odkazující stránku, ale stránka se otevře jako poprvé, se scénou a logem a lištou čekající nahoře.
  - **Předvykreslení** (`prerender`) se nepočítá, stejně jako neznámý typ navigace.
  - Chování ověřuje `frontend/tests/shots/hero.spec.ts`, shodu skriptu se zdrojem `frontend/tools/head-script.test.ts`.
- **2. Cena rozhodnutí 3 z ADR 0021: filtr nástěnky (Z28).** Filtr je bez JS, jen `input type="radio"` a `:has()`. Náklon kusů se proto střídá podle pořadí v plném výpisu, protože ten lidé vidí nejčastěji. Cena: když filtr nechá jen jeden druh (například Akce), můžou dva i tři sousední kusy mířit na stejnou stranu. CSS neumí střídat náklon uvnitř výběru, který ukazuje jen `:has()`. Střídat podle druhu by pokazilo plný výpis, kvůli kterému náklon vznikl. Zůstává to tak, dokud na tom nebude záležet.

## Důsledky

- Kdo mění pravidlo „přišel zevnitř“, mění `head.source.ts`, `make head` a tuhle větu.
- Kdo bude chtít správný náklon i ve filtru, musí buď přidat skript (ADR 0009 ho na nástěnce nechce), nebo střídat uvnitř druhu a smířit se s tím, že plný výpis pak nestřídá.
