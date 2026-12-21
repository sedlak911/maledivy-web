# Finální podoba obyčejných stránek: plán

**Stav:** rozpracováno

Návrh: `docs/superpowers/specs/2026-12-21-finalni-podoba-stranek-design.md`. Pracuje se na `feat/foundation`, bez commitů, dokud o ně majitel neřekne. Po každém kroku: test kroku, laboratorní sestavení, fotka stránky na 390 a 1440 px ve dne i v noci. Celé kontroly až na konci (krok 12).

## 1. Chyby z review

- [x] R1 Vite a `cross-spawn`; R2, R3 písma (`frontend/tools/font-variables.test.ts`); R4 tlačítko; R8 vlna patičky; R9 dráha hera 112 svh; R11 hlediště na telefonu; R12, R13 jedenáctá věta filmu.
- [ ] Test pro R4 (střed textu v tlačítku) a R8 (patička leží nad listem) v `frontend/tests/shots/`.
- R5, R6 zmizí se scenériemi, R7 s novou stránkou Pro rodiče. R10 se nemění.

## 2. Ukázkový obsah

- [ ] `frontend/src/lib/schemas.ts`: `ukazka` u akce (`od`, `do`, `cena`, `kapacita`), stejná pravidla dat jako u skutečných.
- [ ] `frontend/src/lib/load.ts`: mimo laboratoř se `ukazka` zahodí. `frontend/src/lib/content.ts`: `sampleOf(event)` vrátí hodnotu a příznak.
- [ ] `frontend/src/components/DraftNote.astro`: jen `data-draft` bez textu, s `words` viditelná věta. Štítek hodnoty `Sample.astro` s `data-ukazka`.
- [ ] `frontend/tools/site-check.ts` odmítne `data-ukazka` v produkci. Patička má v laboratoři jednu větu.
- [ ] Strukturovaná data, popisy a RSS `ukazka` nečtou (test).

## 3. Motivy

- [ ] `frontend/src/lib/motifs.ts` a `frontend/src/components/props/Motif.astro`: slovník kreseb, každý motiv je pár výstřižků `Paper`. Test: cesty leží v boxu, nejvýš 8 kusů na motiv, barvy z `PaperColor`.
- [ ] Laboratorní katalog `lab/motivy`.

## 4. Hlavička a konec stránky

- [ ] `PageHead.astro` (nadpis, věta, scéna) a `NextSteps.astro` (Kam dál). Silueta lesa a stanů nad vlnou patičky.
- [ ] Pryč `Scene.astro`, `scenes.ts` a `PropRow` ze stránek.

## 5. Pro rodiče a Co sbalit

- [ ] Schéma: bloky dostanou `kdy` (pět částí), otázky čtyři skupiny, `baleni.json` s osmi hromádkami. Obsah z `research/obsah-pro-rodice-2026-12.md`.
- [ ] Rozcestník, stezka, otázky, lístek s telefonem. Kotvy platby a storna drží test.
- [ ] `/pro-rodice/co-sbalit/`: hromádky, skript na zapamatování, styly pro tisk, bez konceptu se nesestaví.

## 6. O nás

- [ ] Mapa tábořiště, den jako cestička, tým s postavičkami, ročníky na provázku.

## 7. Přihláška a Kontakty

- [ ] Čtyři kroky, časová osa roku, cena, doklady.
- [ ] Volby podle důvodu, mapa cesty, adresa pro dopisy.

## 8. Ke stažení

- [ ] Desky s náhledy, omalovánka a vystřihovánka z generátoru, logo dolů.

## 9. Hlavní stránka

- [ ] Pruh dne, lidé, upoutávka, kroky, otázky, závěrečná výzva. Měření HTML a CSS, případně strop v ADR.

## 10. Nástěnka a Galerie

- [ ] Hlavní zpráva, dělítka, štítek `denik`, tři koncepty.
- [ ] CC0 fotky se zdrojem, větší obálky, pás fotek.

## 11. Dokumenty

- [ ] ADR 0037 a další, `DESIGN.md`, `PRODUCT.md`, `CLAUDE.md`, `docs/obsah-chybi.md`, review.

## 12. Kontroly

- [ ] `make check`, celé `make shots` po částech, `make perf` samostatně, prohlídka všech stránek v obou sestaveních.
