# ADR 0015: Loď v hero vyplouvá před tématem

Datum: 2026-11-10. Stav: přijato. Mění jeden bod tematické vrstvy (`DESIGN.md` § Theme Layer): rekvizita v hero už nemusí čekat, až téma přestane být `draft`. Zbytek tematické vrstvy platí.

## Kontext

Tematická vrstva ročníku žije ve slotech a dokud je `draft`, ukazuje se jen s `LAB_ENABLED`; produkční build ji odmítne (`tools/site-check.ts`). Do produkce tak nešlo nic z tématu, ani loď v hero. Majitel v připomínce P14 chce, aby hlavní stránka vždy nesla malý náznak tématu ročníku. Rozhodl, že loď jde do produkce už teď jako upoutávka, bez slova o tématu, a smí vypadat jako loď z filmu: černý trup, hnědý stožár, černé potrhané plachty, děla. Druhá loďka v hero má být obchodní plachetnice se světlými plachtami a bez děl.

## Rozhodnutí

- Téma ročníku může mít `teaser: true` (`src/theme/types.ts`). Jeho rekvizita v hero se pak ukazuje i v produkci, zatímco slovo pod logem, font tématu, sekce Příběh a drobnosti zůstávají `draft`. Rozhoduje `propShown()` v `src/theme/year.ts`. Rekvizita upoutávky nenese `data-theme-sample`, takže ji kontrola sestavení pustí.
- Upoutávka nemá žádné slovo: žádný text, font tématu ani `alt`. Hero o tématu nic neříká, dokud ho majitel neodhalí.
- Loď ročníku 2027 je vystřižená ze tří papírů: trup a plachty z černého papíru `paper-logo`, stěžně, ráhna, koš a pás s pěti děly z `paper-wood`. Plachty mají roztřepený spodní okraj a díry. Nové barvy nepřibyly. V noci zůstává černý papír černý (`film-base`), protože noční záměna `paper-logo` za světlou platí jen pro logo. Plachty v noci trochu chytí měsíc, stejně jako plachty obchodní lodi.
- Lodička, která pluje každý rok (`HeroBoat`), je obchodní plachetnice: dřevěný trup se zvýšenou zádí a přídí, dvě světlé plachty a vlaječka z `paper-cream`, náklad (bedny a sud) z `paper-kraft`, žádná děla. Vedle černé lodi se tak nikdy nesplete s lodí ročníku.
- Obě lodě dál plují s mořem (review P15) a na telefonu nejsou: nemají tam místo a rozpočet 25 pohyblivých vrstev (ADR 0006) by přetekl.

## Důsledky

- Nové téma dalšího ročníku si samo vybere, jestli má upoutávku. Bez `teaser` se jeho rekvizita chová jako dřív.
- Test „the production build shows no theme“ dál hlídá, že do produkce nejde slovo, font ani ukázka. Nový test hlídá, že loď v produkci je.
- Na telefonu náznak tématu není. Jestli ho tam majitel chce, je to otázka místa a rozpočtu vrstev, ne tohoto rozhodnutí.
