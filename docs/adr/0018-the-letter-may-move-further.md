# ADR 0018: Obálka se smí hýbat dál

Datum: 2026-11-12. Stav: přijato. Jediná výjimka z pravidel „přechodný pohyb nejvýš 2° a 3 px od klidu“ a „reduced motion jde přes tokeny `--dur-*`, ne přes zvláštní pravidla“ (`DESIGN.md` § Motion, `CLAUDE.md`). Doplňuje ADR 0016 a 0017.

## Kontext

Majitel chce adresu pro dopisy dětem jako skutečnou obálku s napsanou adresou a poštovní známkou (P40). Po najetí myší se obálka posune níž, aby udělala místo, otevře se chlopeň a nahoru z ní vyjedou věci, které rodiče dětem posílají: instax s kresbou rodičů na dovolené (nikdy skutečná fotka), pohled, dopis a sladkosti. Na telefonu a z klávesnice ji otevře srdíčko na chlopni. Předlohou je prototyp `lab/velky-list`, který se majiteli líbil. Obálka leží v bloku Během tábora vedle modrého lístečku a vykreslí se, jen když `site.behemTabora.adresa` existuje.

S dnešními pravidly by obálka obálkou nebyla:

- Posun o 3 px místo neudělá a chlopeň se o 2° neotevře.
- Omezený pohyb jde přes tokeny `--dur-*`, které zkrátí každý přechod na 0,01 ms. Dlouhá dráha v nulovém čase je ale pořád skok: obálka by poskočila o 5,5 rem a věci o celou výšku obálky.
- „Klávesnicový fokus dělá totéž co hover“: kdyby fokus na pečeti obálku otevřel, Escape by ji nezavřel a pečeť by neměla co přepínat.

## Rozhodnutí

- **Výjimka platí jen pro `.letter`** (`components/sections/Letter.astro`) a jen na hover (pod `@media (hover: hover) and (pointer: fine)`) nebo po stisku pečeti. Hýbe se jen `translate`, `rotate` a `scale`; stín, maska ani filtr se neanimují. Trvání je `--dur-slow`.
  - Obálka se posune dolů nejvýš o `--letter-drop` (5,5 rem).
  - Chlopeň se otočí kolem pantu nejvýš o 180°. Jsou to dvě vrstvy papíru na jednom pantu, které se jen škálují po svislé ose: zavřená se sklopí do čáry (`scale` 1 → 0), potom se otevřená rozloží nad obálku (0 → −1). Otočená vrstva má zrcadlené světlo (`--light-dy`), aby její stín padal pořád od světla.
  - Pečeť jde se špičkou chlopně, posun o 1,12 výšky obálky.
  - Věci vyjedou nahoru nejvýš o 1,12 výšky obálky, stranou nejvýš o 11 % její šířky a otočí se nejvýš o 10°. Rozestoupí se kolem špičky chlopně, takže srdíčko zůstane vidět.
- **Místo je rezervované v rozložení:** obálka má pod sebou okraj `--letter-drop` a nad sebou tolik, kolik vyjede nad její klidovou polohu (0,72 výšky obálky bez `--letter-drop`). Otevřená obálka nepohne sousedy, nesahá na sousední lísteček ani přes horní hranu velkého listu a nic nevyčnívá z okna.
- **Omezený pohyb je vědomé zvláštní pravidlo**, výjimka z pravidla o tokenech. S `prefers-reduced-motion: reduce` je `--letter-drop` nula, obálka zůstává na místě, chlopeň se jen prolne (`opacity`) a věci leží rovnou tam, kam by vyjely, a jen se objeví (`opacity`).
- **Klávesnice a prst:** pečeť je `button` se srdíčkem a názvem „Otevřít obálku“, přepíná `data-open` na `.letter` a své `aria-expanded` spolu (`scripts/letter.ts`). Escape obálku zavře a fokus nechá na pečeti. Fokus sám obálku neotevře: hover je pro myš zkratka k tomu, co klávesnici a prstu dává pečeť (Enter, mezerník, klepnutí).
- **Papír a obsah:** přední strana s adresou, vnitřek i obě vrstvy chlopně jsou `Paper` (masky ve tvaru kapsy a chlopně, ne `clip-path`: Chromium kreslil oříznutou kapsu celou, když se hýbalo, co v ní leží). Adresa je text na papíře, jako u `DocumentEnvelope`, v roli `.note` a inkoustem `ink-navy`. Papír je `paper-note-white`: ve dne bílý jako `paper-gloss`, v noci tón bílého lístečku, takže adresa čte ve dne i v noci (kontrast hlídá ADR 0017). Známka, razítko a věci jsou vektorové kresby přímo ve stránce (`aria-hidden`), z tokenů barev, bez textu a bez skutečné fotky. Obálka nepřidává hardware.
- Bez JavaScriptu je blok Během tábora skrytý, a s ním i obálka.

## Důsledky

- `DESIGN.md` § Motion a `CLAUDE.md` zmiňují výjimku s odkazem na tento ADR. Jiný pohyb nad 2° a 3 px potřebuje vlastní ADR.
- `tools/motion-audit.test.ts` se nemění: hlídá vlastnosti, ne vzdálenosti, a obálka animuje jen povolené. Výjimku hlídají testy obálky v `tests/shots/site.spec.ts` (posun o `--letter-drop`, sousedé na místě, omezený pohyb bez posunu, pečeť z klávesnice a prstem, žádná fotka).
- Rezervované místo dělá blok Během tábora vyšší: od 62 rem zhruba o 150 px (obálka s místem 455 px vedle lístečku 300 px), na telefonu je mezi modrým lístečkem a obálkou v klidu asi 137 px.
- Styly obálky jdou s hlavní stránkou, i když ji dnes nevykreslí (zhruba 1,1 kB gzip z rozpočtu 25 000 B). Kresby leží v HTML, ne v CSS.
- Stylelint zná předponu vlastních vlastností `letter`.
- Jestli má obálka ležet natrvalo i na Pro rodiče nebo na Kontaktech, rozhodne majitel později; komponenta to umí sama, potřebuje jen adresu.
