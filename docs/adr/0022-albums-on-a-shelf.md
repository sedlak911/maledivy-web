# ADR 0022: Alba na polici, fotky podle jména

Datum: 2026-11-12. Stav: přijato. Mění `PRODUCT.md` § Fotogalerie (dosud galerie po letech) a § Pořadí prací a upřesňuje `DESIGN.md` § Components → Fotka (adresa fotky) a § Colors (kdo je textová plocha). Rozhodl plán 5A za majitele a upravila ho rozhodnutí z provádění. Majitel chce, aby se pokračovalo bez ptaní, a každé z rozhodnutí se dá změnit.

## Kontext

`/galerie/` byla dosud řada ročníků a každá fotka měla adresu `/galerie/<rok>/<n>/`, kde `n` bylo její pořadí po vyřazení konceptů (code review A3). Potvrzení nebo přidání jedné fotky by přečíslovalo všechny další a sdílený odkaz by ukázal jiné dítě. Kontrola soukromí navíc hlídala jen EXIF (S8). Majitel chce fotoalbum: police s jedním albem na akci a v albu nalepené tisky.

Přitom platí:

- `DESIGN.md` § Materials: nejvýš tři materiály na obrazovku, počítá se i logo v liště.
- `DESIGN.md` § Hardware: nejvýš 2 druhy, 6 kusů a 4 špendlíky na obrazovku.
- ADR 0009: galerie nemá klientský JS.
- Interaktivní kus leží nejvýš na liftu 2, lift 4–5 je vždy statický.
- Fotky jen z výběru majitele, koncepty (`draft: true`) jen v labu.

## Rozhodnutí

1. **Album je akce.** Klíč alba v `gallery.json` je `<typ>-<rok>` (`tabor-2026`, `vikendovka-2025`) a album má `nazev`, `typ`, `rok`, nepovinné `externi` (Rajče) a `fotky`. Dnešní roky jsou `tabor-2026`, `tabor-2025` a `tabor-2024`.
   - **Špatný klíč zastaví sestavení.** Klíč, který nesedí na `typ` a `rok`, a článek, který jmenuje neznámé album, hlásí `albumProblems` přes `assertContent`.
   - **Článek se štítkem Fotky jmenuje své album** v poli `album`. Dnešní články ho jmenují (hlídá to test obsahu). Článek bez pole `album` bere `tabor-<rok z data>`, jako dosud.
2. **Stabilní adresa fotky** je `/galerie/<album>/<id>/`.
   - **`photoId`** je jméno souboru bez složky a přípony, malými písmeny, s češtinou bez diakritiky (`oheň` → `ohen`) a s každým shlukem znaků mimo `a-z0-9` nahrazeným jednou pomlčkou. Ručně napsané `id` vyhrává. Nezávisí na pořadí ani na konceptech, takže zveřejnění další fotky nezmění adresu ostatních (`frontend/src/lib/photo-id.ts`). Dvě fotky se stejným `id` v albu zastaví sestavení.
   - **Vyhrazená `id`:** `prohlizec`, `kino`, `stahnout`. Patří stránkám režimů 5B a 5C na `/galerie/<album>/<režim>/`. Fotka s takovým jménem se musí přejmenovat.
   - Jméno view transition skládá jediná funkce `photoTransitionName(album, id)`.
3. **Stránka alba je jen s fotkami.** `/galerie/<album>/` existuje jen pro album se zveřejněnou fotkou. Album jen s `externi` stojí na polici a vede přímo na Rajče. Album bez obojího se na polici neukáže. Mapa stránek a sitemap to následují.
4. **V albu jsou jen tisky:** instax a klasická fotka 10 × 15 (`Instax` s `format="classic"`). Kinofilm do alba nejde, byl by čtvrtý materiál; patří do kina (5C). Přístroje (dron, GoPro, zrcadlovka) do alba nejdou, majitel je chce mimo sbírku fotek, a `ramecek` je proto jen `instax` nebo `classic`.
5. **Filtry mají jen klasické tisky:** `zadny`, `teply`, `vybledly`, `cb`. Instax se nefiltruje nikdy, ani s ručně zvoleným `filtr`. Filtr je statický CSS `filter` na `<img>`. `teply` je sepie se sytostí a **bez posunu odstínu**: plán chtěl posun, ale modrá obloha z něj zezelenala do tyrkysu. Volí ho `albumPages` ze seedu a fotka ho smí přepsat.
6. **Stránky alba** rozkládá čistá funkce `albumPages` v `frontend/src/lib/album.ts`, komponenty v `components/album/` jen kreslí.
   - **Stránky jsou `sand` `Paper` na liftu 1.** Od krémového listu se tím ve dne i v noci odliší. Tisky na nich jsou odkazy na liftu 2.
   - **Páska:** nejvýš jeden proužek na stránku a nejvýš dva na dvoustranu. Tablet 1024 × 1366 ukáže tři dvoustrany najednou a rozpočet je 6 kusů hardwaru.
   - **Poznámka o konceptech** je v albu jednou, nad stránkami, ne u každé fotky (červená na nočním `sand` má 4,0 : 1).
   - Na počítači leží dvoustrany pod sebou a listuje se scrollem, na telefonu je jedna stránka. Otáčení listů nebude.
7. **Token `ink-on-gloss`** barví popisek na bradě instaxu na celém webu. `ink-soft` v noci na lesklém papíru, který zůstává světlý, zmizel. Token má noční hodnotu (`DESIGN.md` § Colors, hlídá `tools/night-contrast.test.ts`).
8. **Police** (`lib/shelf.ts`, `components/album/Shelf.astro`).
   - Police jsou `Cardboard` s `edge="straight"` na liftu 3. Alba jsou statické `Paper` obálky na liftu 4 jen v barvách `deep` a `wine`, protože jen ty dvě povoluje `DESIGN.md` jako plochu pro světlý text, a mají stínovaný hřbet.
   - **Sousedé se liší barvou**, takže starší album může změnit barvu, když přibude novější. Dvě stejné vedle sebe by byly horší než album, které svou barvu nedrží.
   - **Nadpis je odkaz** (`tap-link`), jako na nástěnce. Obálka se nehýbe.
   - Nejnovější album je vlevo nahoře. Na telefonu stojí na polici dvě alba, jinde tři a čtyři podle šířky police (container query, bez JS).
9. **Obálka zatím nese jen název a počet fotek** (album jen s Rajčetem místo počtu větu „Album na Rajčeti“). Rozhodnutí 8 plánu, tedy první fotka alba jako instax na obálce a bez fotek kresba, platí dál. Kvůli rozsahu se odkládá do plánu 5B jako jeho první úkol. Pravidlo tří materiálů ho dovoluje: na stránce police je papír (obálky), karton (police i logo v liště) a tisk by byl třetí.
10. **Štítky režimů** (`ModeTabs.astro`) jsou odkazy a sdílejí s filtrem nástěnky jeden styl `components/paper-tag.css`; nástěnka vypadá stejně jako dřív. Album má `aria-current="page"`. Stáhnout vede na Rajče a je jen tam, kde album `externi` má. Prohlížeč a Kino se ukážou až s 5B a 5C.
11. **Kontrola metadat** hlídá i XMP a IPTC, ne jen EXIF (S8). Originál s GPS v některém z nich zastaví produkční sestavení.

## Důsledky

- Zveřejnění nebo přidání fotky nemění adresy ostatních. Sdílený odkaz drží.
- Dnes má `tabor-2026` jen koncepty, takže produkce zatím nemá stránku alba, dokud majitel nepotvrdí aspoň jednu fotku. Police na něj přesto ukáže odkaz na Rajče.
- Přejmenování souboru fotky mění její adresu. U fotky, jejíž odkaz už je venku, je třeba napsat `id` ručně.
- Rozpočet hardwaru je v datech: víc fotek znamená víc nalepených tisků, ne víc pásek.
- Přestavba klíčů alb přerušuje staré adresy `/galerie/<rok>/`. Web ještě neběží, tak se to nepočítá; `ops/redirects.map` proto žádné přesměrování galerie nemá.
- Do 5B je obálka prostší, než plán chtěl (bod 9). Fotku nebo kresbu na ni přidá 5B podle rozhodnutí 8 plánu; nový ADR to nepotřebuje.
- Kino (5C) a Rychlý prohlížeč (5B) mají už vyhrazená jména stránek a štítky, jen se zapnou.
