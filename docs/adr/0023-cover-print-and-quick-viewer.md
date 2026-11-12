# ADR 0023: Tisk na obálce a rychlý prohlížeč

Datum: 2026-11-12. Stav: přijato. Doplňuje ADR 0022 (bod 9, obálka) a mění `PRODUCT.md` § Fotogalerie (5B hotovo) a `DESIGN.md` § Components → Police. Rozhodl plán 5B za majitele a upravila ho rozhodnutí z provádění. Majitel chce, aby se pokračovalo bez ptaní, a každé z rozhodnutí se dá změnit. Bod 2 je věc vkusu a čeká na jeho oko.

## Kontext

ADR 0022 nechalo obálku alba jen s názvem a počtem fotek. Majitel chce na obálce fotku alba a u stovek fotek je proklikávání jednotlivých stránek moc pomalé, chce odlehčený prohlížeč. Přitom platí:

- `DESIGN.md` § Materials: nejvýš tři materiály na obrazovku, počítá se i logo v liště.
- `DESIGN.md` § Hardware: nejvýš 6 kusů a 4 špendlíky na obrazovku. Na polici stojí až osm obálek.
- ADR 0009: galerie nemá klientský JS.
- Lift 4–5 je vždy statický.
- Fotky jen z výběru majitele, koncepty (`draft: true`) jen v labu.

## Rozhodnutí

1. **Tisk na obálce** (`Shelf.astro`, `lib/shelf.ts`).
   - Je to první zveřejněná fotka alba jako čtvercový instax bez popisku.
   - Album jen s Rajčetem má místo fotky kresbu (pláž, stan, nebo oheň). Vybere ji seed z klíče alba, takže je na každém sestavení stejná. Sousedé vedle sebe v řadě se liší.
   - Tisk je přilepený, bez pásky a špendlíku, protože páska na každé z osmi obálek by přetekla strop hardwaru.
   - Leží na liftu 5 (`static`, `onLift={4}`) a není odkaz. Odkazem zůstává nadpis.
   - Pravidlo tří materiálů platí: papír (obálky), karton (police a logo v liště), tisk.
2. **Obálky smí na telefonu povyrůst.** Zůstávají aspoň 4 : 3 a u alba jen s Rajčetem dorostou na asi 1,6. Nadpis se vejde a tisk ho nikdy nepřekryje (hlídá test). **Je to věc vkusu pro majitele**; cena jsou vyšší obálky na telefonu.
3. **Tisk se naklání s obálkou** (stejný náklon, stejná strana). Tisky sousedních obálek se proto nikdy nenaklánějí stejně.
4. **Rychlý prohlížeč je svislý pás všech fotek alba** na `/galerie/<album>/prohlizec/`.
   - Je statický, bez JS.
   - Fotky leží pod sebou v pořadí alba jako klasické tisky ve svém poměru, bez filtru, náklonu a pásky, na liftu 1. Nejsou odkazy, jejich stránky zůstávají pro sdílení.
   - Pod tiskem je popisek (`popisek`).
   - **Výšku omezuje každá fotka**, ne jen ty na výšku: nejvýš tak vysoká, jak okno nechá pod lištou. Vejde se tak i krátké okno na šířku.
5. **Chování prohlížeče.**
   - Jen první fotka se načítá hned (`eager`), ostatní líně. `sizes` je u každé fotky podle jejího poměru a šířky sloupce, takže telefon nestahuje obrázek pro počítač.
   - Každá fotka má kotvu `#<id>`: `…/prohlizec/#<id>` otevře prohlížeč na ní.
   - **Kam kotva dojede, řídí jedna vlastnost `--sheet-stop`**, která krmí `scroll-padding` na `html` (`styles/base.css`; s otevřeným oznámením ji zvětší `NoticeBar.astro`). Plán chtěl `scroll-margin-top` na fotce. Ten by se k `scroll-padding` sčítal a fotku by vytlačil dolů, a tak ho prohlížeč nemá. Zastavení kotev na ostatních stránkách se nemění.
   - Stránka má `noindex` a v mapě webu není (fotky dětí, album v ní už je).
6. **Vyhrazená jména režimů** (`ALBUM_MODES` v `lib/photo-id.ts`) jsou na jednom místě. Bere je schéma (fotka se tak jmenovat nesmí), `routes.mode(album, režim)` a mapa webu (code review Z37). Mapa webu vynechává dvě věci výslovně a každou ze svého důvodu: stránky fotek (`isPhotoPage`) a stránky režimů (`isModePage`). Vzor stránky fotky by jinak vzal i `/prohlizec/` a `/kino/`.
7. **Pořadí štítků režimů:** Album, Rychlý prohlížeč, (Kino v 5C), Stáhnout. Prohlížeč má štítek jen album se stránkou a na jeho stránce je aktivní on (`aria-current="page"`).
8. **Produkce zatím nemá stránku alba ani prohlížeč**, dokud majitel nepotvrdí aspoň jednu fotku. Obě stránky existují jen pro album se zveřejněnou fotkou (ADR 0022, bod 3).

## Důsledky

- Kresba se mění jen s klíčem alba nebo se sousedem před ním. Dvě stejné vedle sebe by vypadaly jako jedna kresba vytištěná dvakrát, a to váží víc než kresba, která svůj motiv drží. Hlídá se sousedství v pořadí police (i poslední album řady a první další); kresby nad sebou se shodovat mohou.
- Prohlížeč s 48 fotkami stáhne při otevření jen první a `sizes` mírně přeceňuje, když je otevřené oznámení (asi o 8 % na 900 px vysokém okně, na nižším víc), nikdy nepodceňuje.
- Šířka 48 rem a zastavení kotvy jsou ve CSS i v `QuickViewer.astro` dvakrát. Rozejít se mohou jen při ruční změně jedné z nich.
- Fotka, jejíž `id` je zároveň `id` prvku stránky (například `site-menu`), by rozbila svou kotvu.
- Kino (5C) bere už vyhrazené jméno `kino` a svůj štítek mezi Prohlížeč a Stáhnout.
