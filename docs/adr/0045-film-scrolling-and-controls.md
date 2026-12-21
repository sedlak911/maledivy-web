# ADR 0045: Příběh jde plynule za prstem a ovládá se jen znaky

Datum: 2026-12-22. Stav: přijato. Mění chování filmu z ADR 0033. Přál si majitel: ovládání příběhu spíš minimalistické, scrollovat má jít dál, ale nesmí to být sekané.

## Kontext

Od 19. 12. 2026 přehrál jeden pohyb kolečka film k další větě a zbytek pohybu zahodil. Chránilo to před přeskočením vět, ale působilo to trhaně: obraz nereagoval na prst, jen se po chvíli sám rozjel, a každá další jízda začínala od nuly. Dole ležela dvě papírová tlačítka, která na mapě a pod mořem překážela.

## Rozhodnutí

- **Obraz jde za prstem i kolečkem od prvního pixelu.** U další věty měkce doběhne a zastaví se. Pohyb nikdy neskočí v rychlosti a další pohyb ho může kdykoli převzít (`frontend/src/scripts/film-scroll.ts`, funkce `glide`).
- **Jeden pohyb je pořád nejvýš jedna věta**, ať je jakkoli prudký. Kdo točí kolečkem bez přestávky, jde od věty k větě a u každé se obraz na chvíli zastaví. Drobný dotyk se vrátí zpět.
- **Ovládání jsou jen znaky** bez papíru pod nimi: tečkovaná trasa s lodičkou, která ukazuje, jak daleko příběh je, na začátek, přehrát a dál. Na světlé mapě jsou tmavé, jinde světlé. Jména mají pro čtečku i jako popisek.
- **Přehrát** pustí příběh sám. U každé věty počká tak dlouho, aby šla přečíst nahlas, a jakýkoli pohyb návštěvníka ho zastaví.
- Kamera se k lodi přibližuje a zase vzdaluje, v noci ztmavne i moře a mapa má rámeček, přístav a delší plavbu.

## Důsledky

- Text v obraze a znaky bez papíru jsou výjimka z pravidla „text jen na papíře“, stejně jako věty filmu v ADR 0033.
- Doby a rychlosti jsou konstanty nahoře v `film-scroll.ts` a drží je testy.
