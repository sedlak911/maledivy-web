# ADR 0046: Promítání má začátek, konec a světlo fotek

Datum: 2026-12-22. Stav: přijato. Mění ADR 0024 (body 4 a 7) a doplňuje ADR 0034. Přál si majitel: vylepšit kino pro fotografie.

## Kontext

Kino mělo sál, diváky a závěsy, ale promítání samo bylo prosté: fotky se točily pořád dokola, nic je neuvedlo ani neukončilo, na telefonu nešly posouvat prstem a ovládání leželo na papírové liště přes obraz.

## Rozhodnutí

- **Začátek:** než se závěsy rozjedou, je na plátně titulek se jménem alba v kruhu filmového pásu, kterým jednou oběhne ručička. Zmizí 1,6 s po otevření závěsů. Šipka vpravo ho přeskočí.
- **Konec:** po poslední fotce přijde karta „Konec“, světla se napůl rozsvítí a jde pustit album znovu nebo odejít. Fotky už nejdou dokola: před první nic není a za poslední je konec.
- **Světlo:** každá fotka přinese do sálu svůj převažující odstín. Zbarví tmu kolem obrazu, paprsek projektoru a hrany sedaček. Barva se spočítá z fotky při sestavení (`frontend/src/lib/photo-light.ts`).
- **Přiblížení:** po dobu promítání se fotka pomalu zvětší nejvýš o dvacetinu, uvnitř svého rámečku. Na začátku je vidět celá. Pozastavení ji zastaví.
- **Prst:** tah do stran listuje, tah dolů odejde.
- **Ovládání jsou jen znaky** jako u příběhu ročníku (ADR 0045), pod nimi je jemné ztmavení, aby šly přečíst na každé fotce. Rychlost zůstává na papírovém lístku.

## Důsledky

- V sále se smí hýbat dvě věci navíc: `scale` jen na promítané fotce a `rotate` jen na ručičce titulku. Hlídá to pojmenované pravidlo v `frontend/tools/motion-audit.test.ts`; smyčky v sále dál nejsou.
- S omezeným pohybem a s Animací vypnutou titulek ani přibližování není, konec ano.
- Bez JS se nic nemění: plátno je řada celých fotek.
- Album 2026 má deset ukázkových fotek přírody pod CC0 (`frontend/src/assets/lab/SOURCES.md`), všechny `draft: true`. Produkce je neukáže.
