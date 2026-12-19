# ADR 0035: Rekvizity na listu, vzdušnější stránky a úvod hlavní stránky

Datum: 2026-12-18. Stav: přijato. Mění ADR 0016 (na listu neleží předměty) a rozhodnutí majitele z 2026-11-12 u P30 (lišta se sama neukáže).

## Kontext

Majitel 2026-12-18 prošel web a řekl tři věci. Stránky mimo hlavní jsou „na sebe naňahňané“ a krátké, chce je vzdušnější, delší a s víc obrázky, ne s víc textem. Na prázdných místech mají ležet rekvizity dětského stolu: pastelky, nůžky, lepidlo a další. A první otevření hlavní stránky má mít úvod: nejdřív scenérie, pak se objeví nápis, pak lísteček, a teprve nakonec lišta, do té doby je ovládání zamčené.

ADR 0016 předměty ze stránky odstranil, když zmizel stůl. Tohle rozhodnutí je vrací v jiné podobě: neleží na stole kolem listu, leží na listu mezi částmi stránky.

## Rozhodnutí

- **Rekvizity** (`frontend/src/lib/props.ts`, `frontend/src/components/props/`): jedenáct druhů (pastelka, tužka, nůžky, lepidlo, guma, pravítko, papírová loďka, mušle, knoflík, ořezávátko, hvězda). Každá je složená z výstřižků `Paper`, takže má zrno papíru, stín podle světla a noční barvy jako všechno ostatní. Nic neříkají, nehýbou se, nejsou pro čtečku (`aria-hidden`) ani pro ukazatel.
- **Hrst** (`PropRow`): tři až pět rekvizit v řadě mezi dvěma částmi stránky. Které, v jaké barvě a jak leží, určuje `seed` (`handful`), takže stránka vypadá při každém sestavení stejně. V hrsti se druh neopakuje, jen pastelky (nejvýš tři, každá jiné barvy). Telefon ukáže první tři.
- **Nejsou hardware.** Rozpočet hardwaru (nejvýš dva druhy a šest kusů na obrazovku) platí dál jen pro špendlíky, sponky a pásky. Rekvizita nic nedrží.
- **Vzduch.** Mezera mezi částmi listu (`Sheet`) je `space-xl` místo `space-l` a hrst má nad sebou i pod sebou další `space-xl`. Kontakty dostaly pohlednici s kresbou tábora.
- **Úvod hlavní stránky** (`frontend/src/scripts/bar-arrived.ts`, styly v `frontend/src/components/Hero.astro`): při prvním otevření a po obnovení (ne po prokliku zevnitř webu a ne po Zpět) se nejdřív ukáže scenérie, po 1,2 s se prolne nápis, po 3 s lísteček s tlačítky a po 5 s od prvního vykreslení přijde lišta (majitel chtěl úvod pomalý, kolem pěti vteřin). Do té doby stránka nescrolluje a myš ani ťuknutí lištu nepřivolají. Klávesa, fokus a scroll úvod ukončí hned. Po úvodu se lišta chová dál jako ovládání přehrávače (tři vteřiny klidu ji odnesou).
- **Bez pohybu není úvod.** S omezeným pohybem, s vypnutými Animacemi a bez skriptu je všechno vidět hned a nic se nezamyká.

## Důsledky

- Stránky jsou delší. Na telefonu přibylo scrollování, proto tam hrst ukáže jen tři kusy.
- Každá rekvizita jsou dva až pět výstřižků `Paper` v HTML. Hrsti jsou na stránce nejvýš tři, aby HTML zůstalo v rozpočtu.
- Úvod vrací časovač, který majitel 2026-11-12 zrušil. Rozdíl: lišta po něm nezůstane, odejde po třech vteřinách klidu jako dřív.
- Zamčený scroll je vůči návštěvníkovi tvrdý. Trvá nejvýš 5 s od vykreslení a klávesnice ho odemkne hned.
- Vyhledávači úvod nevadí: nápis, lísteček i lišta jsou v HTML od začátku, úvod je jen prolnutí v CSS a zámek scrollu nastavený skriptem. Nápis je ale největší prvek nad ohybem, takže jeho zpoždění posouvá LCP; hlídá to `make perf`.

## Doplněk 2026-12-18 v noci

- **Lišta je vždy utržená.** Dřív se utržený okraj lišty nahoře na stránce a na stránce, která se nescrolluje, schoval za rovnou hranu. Majitel chce okraj utržený všude. Schová se jen pod otevřeným oznámením, které nese utržený okraj samo.
- **Tapety** (`frontend/src/components/sections/Wallpapers.astro`): Ke stažení nabízí scenérii hlavní stránky bez slov, letní den s pár mraky, na šířku pro počítač (2560 × 1440) a na výšku pro telefon (1290 × 2796). Jsou to fotky hera z prohlížeče (`make wallpapers`). Pohyblivá tapeta se nedělá: Windows, macOS, iOS ani Android neumí webovou stránku jako tapetu bez aplikace třetí strany.
- **Film se scrolluje pomaleji:** výška filmu je 1750 svh místo 1150 a obraz dobíhá za scrollem vteřinu.

## Doplněk 2026-12-19

Recenze webu (jiný model s prohlížečem) i majitel řekli totéž: řady rekvizit vypadají jako lišta ikon a stránky jsou jen řidší, ne bohatší.

- **Scenérie** (`frontend/src/components/props/Scene.astro`, `frontend/src/lib/scenes.ts`): pruh nebeského papíru nalepený na listu a na něm moře s papírovou loďkou, nebo pláž s palmou, stanem a ohněm, z výstřižků `Paper`. Podle `seed` se mění strana slunce, mraky a místo loďky. Leží na Kontaktech, v Galerii, O nás, Pro rodiče a na Přihlášce. Telefon vidí prostředek scenérie ve stejné velikosti.
- **Hromádka místo řady:** rekvizity leží těsně u sebe a přes sebe, výchozí počet jsou tři, a každá stránka má svoje (Ke stažení nůžky, lepidlo a pravítko; Přihláška tužku, gumu a ořezávátko).
- **Tapety mají logo tábora.**
- **Hero na telefonu má tábor:** stan s ohněm stojí malý vlevo na písku a loďka pluje vlevo na moři. Na telefonu se nehýbou, aby se scenérie vešla do 25 pohyblivých vrstev.
- **Stránka fotky na širokém okně:** šipky Předchozí a Další leží po stranách fotky, stažení vedle nadpisu a cesta zpět do alba pod levou šipkou; nic není pod ohybem. Telefon má pořadí pod sebou jako dřív.
- **Pro rodiče:** každá karta má u jména malý papírový obrázek (`frontend/src/lib/pictograms.ts`, `frontend/src/components/props/Pictogram.astro`): mince, list kalendáře, vlak, stan, miska, lékárnička, přeškrtnutý telefon, dopis. Obrázek nic neříká, mluví nadpis vedle něj.

