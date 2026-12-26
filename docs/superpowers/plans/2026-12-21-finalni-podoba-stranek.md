# Finální podoba obyčejných stránek: plán

**Stav:** rozpracováno

Návrh: `docs/superpowers/specs/2026-12-21-finalni-podoba-stranek-design.md`. Pracuje se na `feat/foundation`, bez commitů, dokud o ně majitel neřekne. Po každém kroku: test kroku, laboratorní sestavení, fotka stránky na 390 a 1440 px ve dne i v noci. Celé kontroly až na konci (krok 12).

## 1. Chyby z review

- [x] R1 Vite a `cross-spawn`; R2, R3 písma (`frontend/tools/font-variables.test.ts`); R4 tlačítko; R8 vlna patičky; R9 dráha hera 112 svh; R11 hlediště na telefonu; R12, R13 jedenáctá věta filmu.
- [x] Test pro R4 (střed textu v tlačítku) a R8 (patička leží nad listem) v `frontend/tests/shots/`.
- R5, R6 zmizí se scenériemi, R7 s novou stránkou Pro rodiče. R10 se nemění.

## 2. Ukázkový obsah

- [x] `frontend/src/lib/schemas.ts`: `ukazka` u akce (`od`, `do`, `cena`, `kapacita`), stejná pravidla dat jako u skutečných.
- [x] `frontend/src/lib/load.ts`: mimo laboratoř se `ukazka` zahodí. `frontend/src/lib/content.ts`: `sampleOf(event)` vrátí hodnotu a příznak.
- [x] `frontend/src/components/DraftNote.astro`: jen `data-draft` bez textu, s `words` viditelná věta. Štítek hodnoty `Sample.astro` s `data-ukazka`.
- [x] `frontend/tools/site-check.ts` odmítne `data-ukazka` v produkci. Patička má v laboratoři jednu větu.
- [x] Strukturovaná data, popisy a RSS `ukazka` nečtou (test).

## 3. Motivy

- [x] `frontend/src/lib/motifs.ts` a `frontend/src/components/props/Motif.astro`: slovník kreseb, každý motiv je pár výstřižků `Paper`. Test: cesty leží v boxu, nejvýš 8 kusů na motiv, barvy z `PaperColor`.
- [x] Laboratorní katalog `lab/motivy`.

## 4. Hlavička a konec stránky

- [x] `PageHead.astro` (nadpis, věta, scéna) a `NextSteps.astro` (Kam dál). Silueta lesa a stanů nad vlnou patičky.
- [x] Pryč `Scene.astro`, `scenes.ts` a `PropRow` ze stránek (zůstaly jen v katalogu `lab/rekvizity`).

## 5. Pro rodiče a Co sbalit

- [x] Schéma: bloky dostanou `kdy` (pět částí), otázky čtyři skupiny, `baleni.json` s osmi hromádkami. Obsah z `research/obsah-pro-rodice-2026-12.md`.
- [x] Rozcestník, stezka, otázky, lístek s telefonem. Kotvy platby a storna drží test.
- [x] `/pro-rodice/co-sbalit/`: hromádky, skript na zapamatování, styly pro tisk, bez konceptu se nesestaví.

## 6. O nás

- [x] Mapa tábořiště, den jako cestička, tým s postavičkami, ročníky na provázku.

## 7. Přihláška a Kontakty

- [x] Čtyři kroky, časová osa roku, cena, doklady.
- [x] Volby podle důvodu, mapa cesty, adresa pro dopisy.

## 8. Ke stažení

- [x] Desky s náhledy, omalovánka a vystřihovánka z generátoru, logo dolů.

## 9. Hlavní stránka

- [x] Pruh dne, lidé, upoutávka, kroky, otázky, závěrečná výzva. Měření HTML a CSS, případně strop v ADR.

## 10. Nástěnka a Galerie

- [x] Hlavní zpráva a dělítka roků.
- [ ] Štítek `denik` a tři ukázkové zprávy (odloženo, zprávy píše majitel).
- [x] CC0 fotky se zdrojem (deset, `frontend/src/assets/lab/SOURCES.md`).
- [ ] Větší obálky a pás fotek (odloženo, až budou skutečné fotky).
- [x] Na přání majitele 2026-12-22: plynulý scroll a jen znaky v příběhu ročníku (ADR 0045), kino se začátkem a koncem (ADR 0046).

## 11. Dokumenty

- [x] ADR 0037 a další, `DESIGN.md`, `PRODUCT.md`, `CLAUDE.md`, `docs/obsah-chybi.md`, review.

## 12. Kontroly

- [x] `make check` (1 468 testů) a `make perf` (26 z 26) nad `54e2ffc`.
- [ ] Celá prohlížečová sada nad `54e2ffc`: zastavená zhruba v půlce, 1 343 testů prošlo, 1 376 se nespustilo (zbytek tabletu a počítač). Čtyři pády: tři při zátěži, samostatně prošly, čtvrtý byl zastaralý test ceny a je opravený.
- [ ] Zkouška v Safari na iPhonu a ve Firefoxu.
- [x] Retrospektiva: `docs/review/2026-12-22-retrospektiva.md`.
