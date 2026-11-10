# ADR 0013: Deska stolu je zase papír

Datum: 2026-11-10. Stav: přijato. Mění jednu část ADR 0012 (deska stolu), zbytek ADR 0012 platí.

## Kontext

ADR 0012 položil stránku na dětský stůl z březové překližky. Kresba dřeva se generovala ze šumu (`wood-1024.webp`, krok 3A). Na prototypu lístečků (krok 3B, `lab/listecky`) majitel řekl, že pozadí je špatné. Kresba vypadala jako rozmazané vodorovné pruhy bez let a pórů a v noci jako hnědá kaše. Zvažovali jsme skutečnou fotku překližky pod CC0 a barevnou laminátovou desku. Majitel zvolil papírový stůl, jaký měl web před krokem 3A.

## Rozhodnutí

- Deska stolu je hrubý kreslicí papír jako před krokem 3A: `paper-table #F8EED6`, v noci `night-paper-table #121B27`, formace `formation-1024` na síle 0,15 a reliéf papíru.
- Všechno ostatní z ADR 0012 zůstává: stránka vyjede mezi mořem a pláží, v noci svítí lampička, po okrajích leží předměty a obsah hlavní stránky leží na lístečcích.
- Deska zůstává vyměnitelná čtyřmi tokeny v `tokens.css` a barvou v `DESIGN.md`.
- Generovaná dlaždice dřeva i její generátor z repa odcházejí, nic je nečte.

## Důsledky

- Noční papírový stůl kritizovala připomínka P24. Teď nad ním svítí lampička. Jestli to stačí, posoudí majitel okem.
- Bílý lísteček (`paper-cream`) leží na skoro stejně světlém stole. Krok 3B musí lístečky od stolu oddělit tónem, stínem nebo jinou bílou.
- Testy, které se při 3A přizpůsobily tmavšímu dřevu, se vracejí k papíru: dírky filmu znovu svítí aspoň na 180 a test reliéfu stolu zase měří skutečný stůl, ne zálohu.
