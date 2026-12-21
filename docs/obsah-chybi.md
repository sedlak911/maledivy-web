# Co na webu chybí

Co musí dodat nebo potvrdit majitel. Web si nic nevymýšlí: co tu chybí, se nezobrazí, a co je označené `draft: true`, vidíš jen ve vývoji se štítkem „Návrh, čeká na potvrzení“. Produkční build to vynechá.

## Tábor 2027 (`frontend/src/content/events/tabor-2027.json`)

| Co | Pole | Dnes |
|---|---|---|
| **Termín** | `od`, `do` | „Termín upřesníme“ |
| **Cena** | `cena` | 5 000 Kč s rokem 2026 |
| **Kapacita** a volná místa | `kapacita`, `volnaMista` | nezobrazuje se; štítek „zbývá X míst“ jen s pravdivým číslem |
| Nástupní místo | `nastup` | nádraží Brno-Královo Pole s rokem 2026 |
| Odkaz na přihlášku a stav | `prihlaskaUrl`, `stav` | `pripravujeme`, tlačítko říká „Zeptat se na termín“. Po změně na `prihlasky-otevreny` řekne „Přihlásit dítě“. |
| Co je opravdu v ceně | `zahrnuje` | popisek karty je zatím neutrální „Na táboře“, starý web to neříká |
| Zpráva v pruhu | `site.json`, `notice` | „Přihlášky na tábor 2027 připravujeme.“ |

## Lidé (`frontend/src/content/team.json`)

- **Dopis** rodičům od hlavního vedoucího (`dopis` u `marek`): bez něj se nezobrazí.
- Fotky hlavního vedoucího, zdravotnice a instruktorů (`foto`): dnes papírový štítek se jménem. Vybíráš je ty (GDPR). Fotku hlavního vedoucího zapiš poprvé s `fotoDraft: true`. Produkce ji neukáže, lab ano, s poznámkou Návrh, čeká na potvrzení.
- **Role podle majitele (9. 11. 2026):** Marek Holčák hlavní vedoucí, Dominik Sedlák program, Kateřina Čerteková účetní a kuchařka, Vendy Poláčková zdravotnice, Michal Sedlák hospodář, ostatní oddíloví vedoucí. Čiči je oddílová vedoucí a výtvarnice, kreslí pamětní listy (půjdou do Ke stažení). `team.json` má ze starého webu Dominika a Kateřinu jako zástupce hlavního vedoucího: potvrdit, jestli platí i to, a složení týmu 2027. Dořeší se v kroku s obrazy (review P27).
- **Portréty z obrazů na stanech 2026** (malované, v kostýmech) jsou v `media/tym/obrazy-2026/` jako zástupné pro obrazy v O nás. Skutečnou fotku hlavního vedoucího na kartu tábora dodá majitel.
- Fotka pro obraz v O nás (P27): svislá společná fotka z tábora; soubor do `media/`, název a popis do `landing.json` → `obraz`.
- Instruktoři jsou uvedení přezdívkou (`Mazel`, `Viki`…), protože dvě Kateřiny by se slily. Stačí změnit `jmeno`.
- Doba, kdy volat (`site.json`, `kontakt.doba`).

## Během tábora (blok pod hero)

Blok „Během tábora“ (modrý lísteček s Instagramem a odkazem na Kontakty) se ukáže jen od prvního do posledního dne tábora a čeká na:

| Co | Pole | Dnes |
|---|---|---|
| **Termín tábora 2027** | `od`, `do` v `events/tabor-2027.json` | chybí, blok se na stránce nevykreslí vůbec |
| **Telefon během tábora** | `site.json`, `behemTabora.telefon` | chybí, lísteček telefon neukáže |
| **Adresa pro dopisy dětem** (po řádcích) | `site.json`, `behemTabora.adresa` | chybí, obálka s adresou se nevykreslí |

Ukázkový termín, telefon a adresa jsou jen v `lab/behem-tabora`, nikdy v `src/content/`.

## Když se otevřou přihlášky

Stav v `events/tabor-2027.json` řídí tlačítka, kartu i pruh se zprávou, próza se ale sama nepřepíše:

1. V `events/tabor-2027.json` doplň `od`, `do`, `cena` s rokem 2027, `prihlaskaUrl` a změň `stav` na `prihlasky-otevreny`. Pruh „připravujeme“ tím zmizí sám.
2. Do `documents.json` přidej přihlášku roku pod klíčem `prihlaska-2027` (`rocnik: 2027`, `velikost`). Stránka `/prihlaska/` ji pak nabídne ke stažení vedle odkazu; přihlášku jiného roku nikdy.
3. V `site.json` napiš novou zprávu do `notice`, nebo ji smaž.
4. V `landing.json`, `proRodice`: v blocích `platba`, `doprava` a `storno` přepiš rok a účet na nový ročník. Cena je jen na kartě tábora, na stránce Pro rodiče ji nepiš.
5. V `faq.json` totéž u `doprava`.
6. Web se musí znovu sestavit, ať se změna projeví.

Tábor, jehož poslední den uplynul, přestane být hlavní akcí i bez změny stavu, ale až po dalším sestavení.

## Ochrana osobních údajů (`frontend/src/content/privacy.md`)

Návrh stránky `/ochrana-osobnich-udaju/` je hotový a má `draft: true`. Vidíš ho jen v labu se štítkem „Návrh, čeká na potvrzení“. Produkce stránku nesestaví, nemá ji v mapě webu a patička ani lišta o cookies na ni neodkazují. Text píše jen fakta o webu, u každého právního tvrzení je v souboru komentář se zdrojem v `research/pravo-prihlasky-a-tabory.md`. Správce a kontakt bere stránka sama ze `site.json`.

Po potvrzení smaž `draft: true` a přepiš `aktualizovano`. Odkazy v patičce a v liště se pak objeví samy.

Zástupné texty v hranatých závorkách:

| Zástupný text | Co doplnit | Kdy |
|---|---|---|
| `[hosting]` | kdo web hostuje. Je to zpracovatel, takže s ním spolek potřebuje smlouvu o zpracování. | s výběrem serveru (`docs/ops/kapacita-serveru.md`) |
| `[doba uchování logů]` | jak dlouho se drží záznamy serveru (logy nginx s adresou IP). Dnes logy Dockeru rostou bez limitu (code review, provoz). | s nasazením |
| `[doba uchování přihlášek]` | jak dlouho spolek drží přihlášky. Rešerše navrhuje 5 let od konce roku tábora (§ 2 a otázka 9), rozhoduje spolek, případně s účetní. | před zveřejněním |

Potvrdit nebo rozhodnout:

- **Co text slibuje za spolek:**
  - fotky dětí jen se svolením rodičů a na odvolání je stáhneme;
  - posudek po táboře vracíme;
  - prohlášení o bezinfekčnosti a výpis z posudku držíme 6 měsíců. Zákon to ukládá zotavovací akci, tedy při 30 a více dětech do 15 let; rešerše doporučuje postupovat tak vždy.
- **Pověřenec pro ochranu osobních údajů:** text píše, že ho spolek nejmenoval (malý spolek ho mít nemusí, rešerše § 3, otázka 7, Výklad h). Potvrdit, že je to tak.
- **Právní základ záznamů serveru** rešerše neřeší. Text ho proto neuvádí; ověřit u advokáta.
- **Měření návštěvnosti ze serveru** (ADR 0011): nástroj se vybere s nasazením. Kdyby údaje zpracovával ještě někdo další, musí do textu.
- **Kontaktní e-mail je Gmail.** Google je pak zpracovatel a údaje můžou jít mimo EU (rešerše § 4.9, osnova bod 5, a § 5, Rozhoduje majitel, bod 5). Text to zatím neříká.
- **Přihláška online (0.2):** až přibude, text se rozšíří podle osnovy v rešerši § 4.9.

## Hledání (ADR 0027)

Titulky, popisy a strukturovaná data jsou hotové. Tohle může udělat jen majitel.

- **Seznam věcí na tábor.** „Co sbalit na tábor“ je nejsilnější praktická fráze z průzkumu (`research/hledana-slova.md`). Seznam na webu není, otázka „Co sbalit na tábor?“ je v `faq.json` (`s-sebou`) jako koncept a titulek Pro rodiče ji neslibuje. Až seznam napíšeš, dostane vlastní text na `/pro-rodice/` a koncept se potvrdí.
- **Firmy.cz** (Seznam): zápis je zdarma, stačí jméno, adresa sídla, telefon a odkaz na web. Pomáhá hlavně na Seznamu. Zapisuje majitel.
- **Profil firmy na Googlu:** chce fyzickou adresu nebo oblast působení a tábor je sezónní bez provozovny, takže se neví, zda ho Google schválí. Zkusit se dá s adresou sídla spolku (průzkum § 6). Zapisuje majitel.
- **Našeptávač Seznamu:** průzkum k němu nemá data. Napsat asi 10 frází z průzkumu § 3 do `search.seznam.cz` v anonymním okně a zapsat, co se našeptává (průzkum § 4). Podle toho se případně upraví titulky.
- **Termín, cena a sraz 2027:** popisy je doplní samy, jakmile je zapíšeš. Už jsou v tabulce Tábor 2027 nahoře (`od`, `do`, `cena`, `nastup`). Do té doby popis ročníku říká „Termín upřesníme“, cenu neuvádí a `Event` ve strukturovaných datech chybí.

## Téma ročníku (`frontend/src/theme/`)

Bez tohoto web téma neukazuje. Piráti v `theme/2027/` jsou jen ukázka slotů a vidět jsou jen s `LAB_ENABLED`.

- Název tématu.
- Slovo do hero (název příběhu nebo ročník).
- Text sekce Příběh.
- 6–10 prvků koláže (obrysy nebo aspoň popis: co na obrázku má být).

## Reference (`frontend/src/content/references.json`)

- **Reference** rodičů se jménem a rokem: dnes žádné a sekce se nezobrazují. Nevymýšlím je ani jako návrh.

## Návrhy textu ke kontrole (`draft: true`)

| Soubor | Co potvrdit |
|---|---|
| `landing.json`, `den` | **Jeden den a déšť:** starý web má jen pořadí jídel, zbytek je obecný návrh bez časů. |
| `landing.json`, `proRodice`, `telefony` | **Telefony** a jak se rodič dovolá. |
| `landing.json`, `proRodice`, `zdravotnik` | Léky a nemoc. |
| `faq.json`, `telefon`, `stesk`, `dest`, `s-sebou` | Odpovědi, které starý web neobsahuje. |
| `gallery.json`, 2026 | Deset ukázkových fotek přírody pod CC0 místo fotek z tábora (`draft: true`, popisek „Ukázka“). |
| `privacy.md` | **Ochrana osobních údajů:** celý text, viz § Ochrana osobních údajů. |

Po potvrzení stačí `draft: true` smazat.

## Fakta z roku 2026 ke kontrole na rok 2027

- Storno, účet a platba v `landing.json`, `proRodice`. Texty uvádějí rok 2026.
- Variabilní symbol je rodné číslo dítěte. Přebral jsem to ze starého webu; zvaž, jestli to tak má zůstat, rodné číslo je citlivý údaj.
- Záloha a její splatnost, pojištění, pokyny k odjezdu a seznam věcí starý web neuvádí (PRODUCT.md je chce v sekci Pro rodiče).

## Dokumenty (`frontend/src/content/documents.json`)

- Dokumenty na rok 2027: posudek o zdravotní způsobilosti, bezinfekčnost, souhlas s léky, propozice, přihláška. Zobrazí se jen dokument s ročníkem 2027, dnes tedy žádný. Oddíl Pro média pod nimi na `/ke-stazeni/` je hotový a dokumenty nepotřebuje.

## Nové stránky (verze 0.1, PRODUCT.md § Struktura webu)

- **Texty k tématu 2027:** monolog a texty čtyř scén napíšu jako návrh, uvidíš je jen v labu. Přepíšeš je na hotovém webu. Jména postav budou v jednom souboru.
- **O nás:** popisky vedoucích a celotáborová fotka.
- **Fotogalerie:** výběr nejvýš asi 50 upravených fotek na akci a odkaz na kompletní sadu. Ověřím, jestli jde album na Rajčeti zamknout heslem.
- **Kino, hudba:** kino je hotové a hraje zatím potichu. Vybereš jednu skladbu pro každý ročník tábora a jednu výchozí pro ostatní alba. Najdu kandidáty s volnou licencí z Openverse, můžeš přidat i vlastní. U každé skladby potřebuji:
  - název,
  - autora,
  - adresu zdroje,
  - licenci.
  Skladbu uložím u nás i se zdrojem a licencí. Stažení musíš nejdřív schválit, bez toho se nic nestahuje. Hlasitost přibude do pultu v kině (ADR 0024).
- **Pro rodiče:** jak dítě připravit na tábor. Starý web to neuvádí.
- **Během tábora:** kdo je na táboře k zastižení, na jakém čísle a kam posílat dopisy a balíčky.
- **Přihláška (`/prihlaska/`):** co si rodič má připravit a co se stane po odeslání přihlášky. Starý web to neuvádí. V `frontend/src/content/landing.json` (`prihlaska.pripravit`, `prihlaska.potom`) jsou návrhy od Clauda s `draft: true`: uvidíš je ve vývoji jako dva lístečky pod tlačítkem, produkce je neukáže. **Potřebuju od tebe:** řádky opravit podle toho, jak přihlašování opravdu probíhá, a u potvrzených smazat `draft`.
- **Kontakty (`/kontakty/`):** další lidé s telefonem (zdravotnice, zástupce hlavního vedoucího), pokud mají být na webu. Dnes má telefon jen hlavní vedoucí.

## Jak přidat fotku

Vybíráš ty, nic jiného se na web nedostane. Originál zůstává jen u tebe: na web jdou zmenšeniny ze sestavení bez EXIF, GPS, XMP a IPTC a sestavení se zastaví, kdyby je některý obrázek ještě nesl. Fotka ve složce, kterou nikde nezapíšeš, se na web nedostane.

1. **Nejdřív album** v `frontend/src/content/gallery.json`. Klíč je `<typ>-<rok>` (`tabor-2026`, `vikendovka-2025`) a album má `nazev`, `typ`, `rok` a případně `externi` (odkaz na Rajče). Špatný klíč nebo článek s neznámým albem zastaví sestavení.
2. **Fotku dej do `media/<album>/`**, u týmu do `media/tym/`. Složka `media/` je vedle `frontend/` a není v gitu, takže **si ji zálohuj**.
3. **Řádek do `fotky`** u alba: `soubor` (`tabor-2026/nazev.jpg`) a `alt` (popis pro nevidomé), případně `ramecek` (`instax` nebo `classic`) a `filtr` (`zadny`, `teply`, `vybledly`, `cb`; instax se nefiltruje). Bez nich rozhodne web sám. Novou fotku je dobré zapsat s `draft: true`; na web jde, až ji potvrdíš (smažeš `draft`). Fotka na výšku v rozložení `ctyri` (čtyři fotky na stránce) se jinak vloží do čtverce a třetina se ořízne; chceš-li ji celou, zapiš u ní `ramecek: classic`.
4. Adresa fotky je podle jména souboru (`/galerie/tabor-2026/nazev/`), takže přejmenování souboru adresu změní. Jméno souboru je veřejná adresa, proto do něj nepiš jméno dítěte. Kde ho soubor už má, zapiš u fotky vlastní `id`. Jména `kino` a `stahnout` jsou vyhrazená.
5. Pořadí určuje JSON.

**Dnes** má `tabor-2026` jen koncepty. Dokud nepotvrdíš aspoň jednu fotku, produkce nemá stránku alba: na polici je album jen s odkazem na Rajče.

Formáty: `.jpg`, `.jpeg`, `.png`, `.webp`, i velkými písmeny. HEIC z iPhonu převeď na `.jpg`, sestavení ti to řekne. Zapsaná fotka, která ve složce není, sestavení zastaví a zpráva řekne, kam patří.

## Film na stránce ročníku 2027

Třináct vět filmu je v `frontend/src/theme/2027/story.ts`. Napsal je Claude podle tvého Dopisu od Jacka a končí náborem v Tortuze; z tábora samotného neprozrazují nic. **Potřebuju od tebe:** potvrdit je, nebo přepsat. Film se na webu ukáže, až téma přestane být `draft` (`frontend/src/theme/2027/index.ts`).

## Momentky na O nás

Mezi textem o táboře a týmem může ležet až šest fotek, každá v rámečku podle toho, čím vznikla: `instax`, `classic` (tisk 10 × 15), `film` (kinofilm), `phone` (telefon, hodí se fotka na výšku), `gopro`, `dslr`, `drone`. Zapisují se do `momentky` v `frontend/src/content/landing.json`: `soubor`, `alt`, případně `popisek` a `ramecek`. Dnes je tam pět ukázek s `draft: true`; produkce je neukáže. **Potřebuju od tebe:** vybrat skutečné fotky (do `media/momentky/`) a napsat k nim popisky, nebo říct, že sekci nechceš.

## Články a galerie

- **Fotogalerie 2023** se nepřevedla: je to 241 obrázků v úložišti WordPressu, bez textu a bez alba na Rajčeti. Než se WordPress vypne, je potřeba je odtamhle zachránit.
- Fotogalerie 2022 je samostatná stránka starého webu a taky se nepřevedla. V `gallery.json` jsou jen roky s ověřeným albem na Rajčeti: 2024, 2025, 2026.
- `zmena-ceny` (2022) mluví o ceně 4 800 Kč. Je datovaný, ale zvaž, jestli ho na novém webu chceš.
- Autoři článků nejsou uvedení: WEDOS.protection seznam autorů nevydal.
