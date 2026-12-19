# ADR 0034: Galerie má dva režimy: soubory a skutečné kino

Datum: 2026-12-18. Stav: přijato. Mění ADR 0022 (album jako kniha) a ADR 0023 (rychlý prohlížeč), doplňuje ADR 0024 (kino).

## Kontext

Album šlo prohlížet čtyřmi způsoby: jako kniha, v rychlém prohlížeči, v kině a přes odkaz Stáhnout na Rajče. Majitel 2026-12-18 řekl, že tolik režimů je zbytečných. Chce jen dva: prohlížeč souborů, jaký má síťový disk, kde si fotku prohlédne a pohodlně stáhne, a kino. Kino má být skutečné: po kliknutí se stránka promění v sál, plátno je vpředu, sedaček je víc řad, po spuštění přijdou diváci a sednou si, ztlumí se světla, je vidět projektor, může být zvuk, fotky běží samy nebo šipkami a jdou pozastavit. Telefon může mít jednodušší podobu.

## Rozhodnutí

- **Dva režimy:** Soubory (stránka alba `/galerie/<album>/`) a Kino (`/galerie/<album>/kino/`). `ALBUM_MODES` je `kino` a `stahnout`; adresa `/prohlizec/` zanikla.
- **Soubory** (`frontend/src/components/album/Files.astro`): mřížka malých klasických tisků ve vlastním tvaru, pod každým jméno souboru, rozměr v pixelech a šipka ke stažení. Tisk vede na stránku fotky, kde je fotka velká, má sousedy a tlačítko Stáhnout fotku. Bez JS: stažení je odkaz s `download`.
- **Co se stahuje:** JPEG, který vyrobí sestavení, nejvýš 2 400 px na šířku (`frontend/src/lib/download.ts`). Originály na server nejdou (ADR 0010). Celé album v plné kvalitě zůstává na Rajčeti a soubory na něj odkazují. Stažení celého alba jedním souborem zatím není: archiv by se musel vyrobit při sestavení a ležet na serveru.
- **Stránka fotky** ukazuje prostý klasický tisk bez filtru, stejný jako náhled v souborech, takže přechod mezi stránkami zvedne tentýž tisk.
- **Hlediště v kině** (`Cinema.astro`, `cinema.css`): při promítání na okně od 48 × 32 rem stojí plátno vpředu a pod ním tři řady opěradel, vzadu malé, vpředu velké. Diváci jsou kreslené siluety bez tváře, přijdou ze stran podél řad a sednou si, každý o chvilku později. Přes zadní řady padá kužel projektoru. Vše je `aria-hidden` a nejde zaměřit.
- **Pohyb:** v sále směly cestovat jen závěsy; nově smějí i diváci (`translate`). Zbytek jen `opacity`, žádné smyčky. Hlídá to test v `frontend/tools/motion-audit.test.ts`. S omezeným pohybem a s Animací vypnuto sedí diváci hned.
- **Zvuk projektoru** (`frontend/src/scripts/kino-sound.ts`): šum a tikání z Web Audio, bez souboru a bez licence. Je vypnutý, dokud si ho návštěvník nezapne tlačítkem v liště, slyšet je jen při promítání a volba se nikam neukládá. Hudba dál čeká na majitele (`docs/obsah-chybi.md`).
- **Telefon** má sál jako dřív: fotka přes celé okno, bez hlediště.

## Důsledky

- `QuickViewer`, jeho styl, `lib/quick-viewer.ts` a stránka `prohlizec.astro` jsou pryč i s testy.
- Album jako kniha (`Album.astro`, `AlbumPage.astro`, `lib/album.ts`) web už neukazuje; zůstalo jako prototyp v `lab/album`, kde ho drží testy. Majitel rozhodne, jestli ho smazat úplně.
- Staré odkazy na `/galerie/<album>/prohlizec/` vrátí 404; stránka měla `noindex` a v mapě webu nebyla.
- Zbývá: stažení celého alba, ověření zvuku a celé obrazovky na skutečném iPhonu.

## Doplněk 2026-12-18 večer

- **Kino bez mezikroku.** Štítek Kino vede na `/galerie/<album>/kino/#promitani` a promítání začne samo: okno je tmavé už před skriptem, pak se otevřou závěsy a přijdou diváci. Celá obrazovka potřebuje stisk, takže takové promítání běží v okně. Po odchodu se návštěvník vrátí do alba. Sál na adrese bez kotvy zůstal s tlačítkem Spustit promítání; bez skriptu je to řada fotek.
- **Šipky na stránce fotky** (`frontend/src/scripts/photo-keys.ts`): ← a → listují, Esc vrací do alba. Klávesa jen stiskne odkaz stránky, takže bez skriptu funguje všechno jako dřív. Je to druhá stránka galerie se skriptem (ADR 0009). Tisk je větší, do 68 rem.
- **Celé album najednou** (`frontend/src/lib/album-zip.ts`, `frontend/src/lib/zip.ts`): sestavení udělá ZIP ze stejných JPEGů, jaké dává stažení po jedné (nejvýš 2400 px, bez EXIF), na adrese `/galerie/<album>/stahnout.zip`. Soubory se jen ukládají, nekomprimují. Originály na server dál nejdou (ADR 0010).

