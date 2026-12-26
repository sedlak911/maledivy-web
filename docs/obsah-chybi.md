# Co na webu chybí

Co musí dodat nebo potvrdit majitel. Web si nic nevymýšlí: co tu chybí, se nezobrazí, a co je označené `draft: true`, vidíš jen ve vývoji se štítkem „Návrh, čeká na potvrzení“. Produkční build to vynechá.

Od 26. 12. 2026 je v produkci bez návrhů všechno, co tábor sám zveřejnil v přihlášce 2026, v propozicích 2022 a na starém webu (ADR 0048, zdroje v `research/oficialni-dokumenty-tabora-2026-12.md`).

## Než web nahradí ten starý

| Co | Proč |
|---|---|
| **Kde web poběží a kde se sestaví** | Návrh je v `docs/adr/0049-where-production-is-built.md`, postup v `docs/ops/deploy.md`. |
| **Ochrana osobních údajů** | Text je připravený, chybí v něm hosting a dvě doby uchování (níž). Zveřejni ji nejpozději s přepnutím domény: hlášení chyb stránek běží od prvního dne a vysvětluje je jen ona. |
| **Termín a cena 2027** | Bez nich karta říká „Termín upřesníme“ a cenu 2026. Web s tím může ven, rodič se ale ptá právě na tohle. |
| **Fotogalerie 2023** | Je jen v úložišti starého WordPressu. Než se vypne, zachraň ji. |

## Tábor 2027 (`frontend/src/content/events/tabor-2027.json`)

| Co | Pole | Dnes |
|---|---|---|
| **Termín** | `od`, `do` | „Termín upřesníme“ |
| **Cena** | `cena` | 5 000 Kč s rokem 2026 |
| **Kapacita** a volná místa | `kapacita`, `volnaMista` | nezobrazuje se; štítek „zbývá X míst“ jen s pravdivým číslem |
| Nástupní místo | `nastup` | nádraží Brno-Královo Pole s rokem 2026 |
| Odkaz na přihlášku a stav | `prihlaskaUrl`, `stav` | `pripravujeme`, tlačítko říká „Zeptat se na termín“. Po změně na `prihlasky-otevreny` řekne „Přihlásit dítě“. |
| Co je v ceně | `zahrnuje` | podle přihlášky 2026: strava, doprava, tábořiště, materiál a program |
| Zpráva v pruhu | `site.json`, `notice` | „Přihlášky na tábor 2027 připravujeme.“ |

Ukázkový termín, cena a kapacita (`ukazka`) jsou vidět jen v labu, produkce je zahodí.

## Přečti si, co už na webu je

Tyhle texty jsou v produkci. Drží se dokumentů tábora, formuloval je ale Claude. Co má být jinak, oprav v obsahu nebo mi řekni.

| Stránka | Na co se podívat |
|---|---|
| Hlavní stránka | Den na táboře po částech dne (ráno, dopoledne, v poledne, odpoledne, večer) a čtyři kroky přihlášení. |
| Pro rodiče | Platba, storno, léky, kapesné 200 až 500 Kč (z pokynů 2022), návštěvy, telefony, klíšťata. |
| Co sbalit (`/pro-rodice/co-sbalit/`) | Seznam věcí je z propozic 2022, počty taky. |
| Kontakty | Karta „Dítě je na táboře a potřebuji ho sehnat“ má číslo hlavního vedoucího, protože jiné není. |
| Kokosy (`/kokosy/`) | Deset kokosů, uzly, šifry a první pomoc jsou z karet starého webu. Popisky ohňů, buzoly, stop a rostlin napsal Claude podle zdrojů v podkladech. |
| O nás | Popis míst na mapě tábořiště. Přesné souřadnice nikde nejsou a být nemají. |
| Po táboře (na webu až v létě) | Karta „Tábor 2027 je za námi“ na hlavní stránce a tlačítko „Fotky z tábora“ na stránce ročníku. Uvidíš je dnes po `make rehearse`; na konci vypíše, jak stránky otevřít. |
| Ikona v záložce prohlížeče | Krémová palma na vínovém kartonu. Dosud tam bylo výchozí logo Astra, starý web měl černou palmu. |

## Návrhy textu ke kontrole (`draft: true`)

Produkce je neukáže. Po potvrzení stačí `draft: true` smazat.

| Soubor | Co potvrdit |
|---|---|
| `landing.json`, `den.hodiny` | Hodiny denního programu od budíčku v 7:30 po večerku ve 22:00. Bez nich den ukazuje části dne. |
| `landing.json`, `den.dest` | Věta, že program za deště pokračuje. |
| `landing.json`, `proRodice` | `pojisteni`, `louceni`, `stesk`, `ztraty`, `potvrzeni`. |
| `faq.json` | `prispevek`, `kamarad`, `skody`, `stesk`, `balicky`, `dest`, `myti`. |
| `gallery.json`, 2026 | Deset ukázkových fotek přírody pod CC0 místo fotek z tábora (popisek „Ukázka“). |
| `landing.json`, `momentky` | Pět ukázek rámečků, viz § Momentky na O nás. |
| `privacy.md` | Celý text, viz § Ochrana osobních údajů. |

## Rozhodni

- **Telefony na web:** v přihlášce 2026 je i číslo na zdravotnici. Na web jsem ho nedal, dnes je na něm jen číslo hlavního vedoucího. Má-li tam být další, patří do `team.json`.
- **Poštovní adresa na přihlášky:** přihláška 2026 uvádí soukromou adresu. Na webu není, stránka říká jen „naskenovanou e-mailem nebo poštou“.
- **Variabilní symbol:** starý web chtěl rodné číslo dítěte, přihláška 2026 jen jméno v poznámce. Web o něm mlčí. Rodné číslo je citlivý údaj, doporučuju ho nechtít.
- **Kapesné:** 200 až 500 Kč je z roku 2022, ověř, jestli to ještě stačí.

## Lidé (`frontend/src/content/team.json`)

- **Dopis** rodičům od hlavního vedoucího (`dopis` u `marek`): bez něj se nezobrazí.
- Vedoucí jsou na webu jako kreslené postavičky, portréty jsi nechtěl. Fotku (`foto`) jde přidat kdykoli; zapiš ji poprvé s `fotoDraft: true`, produkce ji neukáže a lab ano.
- **Role podle majitele (9. 11. 2026):** Marek Holčák hlavní vedoucí, Dominik Sedlák program, Kateřina Čerteková účetní a kuchařka, Vendy Poláčková zdravotnice, Michal Sedlák hospodář, ostatní oddíloví vedoucí. Čiči je oddílová vedoucí a výtvarnice, kreslí pamětní listy (půjdou do Ke stažení). `team.json` má ze starého webu Dominika a Kateřinu jako zástupce hlavního vedoucího, přihláška 2026 uvádí jen Kateřinu: potvrdit role a složení týmu 2027.
- **Portréty z obrazů na stanech 2026** (malované, v kostýmech) jsou v `media/tym/obrazy-2026/` pro obraz v O nás, kdybys je na webu chtěl.
- Fotka pro obraz v O nás (P27): svislá společná fotka z tábora; soubor do `media/`, název a popis do `landing.json` → `obraz`.
- Instruktoři jsou uvedení přezdívkou (`Mazel`, `Viki`…), protože dvě Kateřiny by se slily. Stačí změnit `jmeno`.
- Doba, kdy volat (`site.json`, `kontakt.doba`).

## Během tábora (blok pod hero)

Blok „Během tábora“ (modrý lísteček s Instagramem a odkazem na Kontakty) se ukáže jen od prvního do posledního dne tábora a čeká na:

| Co | Pole | Dnes |
|---|---|---|
| **Termín tábora 2027** | `od`, `do` v `events/tabor-2027.json` | chybí, blok se na stránce nevykreslí vůbec |
| **Telefon během tábora** | `site.json`, `behemTabora.telefon` | chybí, lísteček telefon neukáže; Kontakty mají zatím číslo hlavního vedoucího |
| **Adresa pro dopisy dětem** (po řádcích) | `site.json`, `behemTabora.adresa` | chybí, obálka s adresou se nevykreslí; adresu z roku 2022 má Pro rodiče v části Pošta pro děti |

Ukázkový termín, telefon a adresa jsou jen v `lab/behem-tabora`, nikdy v `src/content/`.

## Když se otevřou přihlášky

Stav v `events/tabor-2027.json` řídí tlačítka, kartu i pruh se zprávou, próza se ale sama nepřepíše:

1. V `events/tabor-2027.json` doplň `od`, `do`, `cena` s rokem 2027, `prihlaskaUrl`, zkontroluj `nastup` a `zahrnuje` a změň `stav` na `prihlasky-otevreny`. Pruh „připravujeme“ tím zmizí sám.
2. Do `documents.json` přidej přihlášku roku pod klíčem `prihlaska-2027` (`rocnik: 2027`, `velikost`). Stránka `/prihlaska/` ji pak nabídne ke stažení vedle odkazu; přihlášku jiného roku nikdy.
3. V `site.json` napiš novou zprávu do `notice`, nebo ji smaž.
4. V `landing.json` přepiš věty, které uvádějí rok 2026: v `proRodice` `platba` (i účet), `storno` a `doprava`, v `prihlaska` první krok a poznámku pod kroky. Cena je jen na kartě tábora, na stránce Pro rodiče ji nepiš.
5. V `faq.json` totéž u `doprava`, `v-cene`, `zaloha` a `storno`.
6. Web se musí znovu sestavit, ať se změna projeví.

Tábor, jehož poslední den uplynul, přestane být hlavní akcí i bez změny stavu, ale až po dalším sestavení.

## Ochrana osobních údajů (`frontend/src/content/privacy.md`)

Návrh stránky `/ochrana-osobnich-udaju/` je hotový a má `draft: true`. Vidíš ho jen v labu se štítkem „Návrh, čeká na potvrzení“. Produkce stránku nesestaví, nemá ji v mapě webu a patička ani lišta o cookies na ni neodkazují. Text píše jen fakta o webu, u každého právního tvrzení je v souboru komentář se zdrojem v `research/pravo-prihlasky-a-tabory.md`. Správce a kontakt bere stránka sama ze `site.json`.

Po potvrzení smaž `draft: true` a přepiš `aktualizovano`. Odkazy v patičce a v liště se pak objeví samy.

Zástupné texty v hranatých závorkách:

| Zástupný text | Co doplnit | Kdy |
|---|---|---|
| `[hosting]` | kdo web hostuje. Je to zpracovatel, takže s ním spolek potřebuje smlouvu o zpracování. | s výběrem serveru (`docs/ops/kapacita-serveru.md`) |
| `[doba uchování logů]` | jak dlouho se drží záznamy serveru (logy nginx s adresou IP). Šablona compose drží tři soubory po 10 MB (`docs/ops/security.md`), jak dlouho to vydrží, záleží na návštěvnosti; pevnou dobu určíš až na serveru. | s nasazením |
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

- **Firmy.cz** (Seznam): zápis je zdarma, stačí jméno, adresa sídla, telefon a odkaz na web. Pomáhá hlavně na Seznamu. Zapisuje majitel.
- **Profil firmy na Googlu:** chce fyzickou adresu nebo oblast působení a tábor je sezónní bez provozovny, takže se neví, zda ho Google schválí. Zkusit se dá s adresou sídla spolku (průzkum § 6). Zapisuje majitel.
- **Našeptávač Seznamu:** průzkum k němu nemá data. Napsat asi 10 frází z průzkumu § 3 do `search.seznam.cz` v anonymním okně a zapsat, co se našeptává (průzkum § 4). Podle toho se případně upraví titulky.
- **Termín, cena a sraz 2027:** popisy je doplní samy, jakmile je zapíšeš (`od`, `do`, `cena`, `nastup`). Do té doby popis ročníku říká „Termín upřesníme“, cenu neuvádí a `Event` ve strukturovaných datech chybí.

## Téma ročníku a film (`frontend/src/theme/2027/`)

Dokud je téma `draft` (`index.ts`), produkce ukazuje jen dílnu a z příběhu nic neprozradí.

- Název tématu a slovo do hero.
- Třináct vět filmu v `story.ts`. Napsal je Claude podle tvého Dopisu od Jacka a končí náborem v Tortuze; z tábora samotného neprozrazují nic. **Potřebuju od tebe:** potvrdit je, nebo přepsat.
- Kdy se má téma odhalit.

## Reference (`frontend/src/content/references.json`)

- **Reference** rodičů se jménem a rokem: dnes žádné a sekce se nezobrazují. Nevymýšlím je ani jako návrh.

## Dokumenty (`frontend/src/content/documents.json`)

- Dokumenty na rok 2027: posudek o zdravotní způsobilosti, bezinfekčnost, souhlas s léky, propozice, přihláška. Zobrazí se jen dokument s ročníkem 2027, dnes tedy žádný.

### Jak přidat dokument

1. **Soubor ulož do `frontend/public/dokumenty/`** (složku založ) pod jménem bez diakritiky a mezer, třeba `prihlaska-2027.pdf`. Neodkazuj na starý web: s přepnutím domény soubory z WordPressu zmizí a sestavení takový odkaz odmítne.
2. **Řádek v `documents.json`**: klíč `prihlaska-2027`, dál `nazev`, `soubor` (`/dokumenty/prihlaska-2027.pdf`), `rocnik` (2027) a `velikost` (`236 kB`). Když velikost nesedí, test řekne správnou.
3. Přihláška má klíč vždy `prihlaska-<rok>`: podle něj ji web nabídne i na stránce Přihláška.
4. Opravený dokument ulož pod stejným jménem, rodič dostane nový hned.

### Až otevřeš přihlášky

V `events/tabor-2027.json` vyplň `od`, `do`, `cena` s rokem 2027, `prihlaskaUrl` (formulář, nebo `/dokumenty/prihlaska-2027.pdf`) a změň `stav` na `prihlasky-otevreny`. Zbytek web přepne sám: tlačítka, kartu, zprávu v pruhu, dokumenty i měsíc tábora v kalendáři. Jak to bude vypadat, ukáže předem `make rehearse`: na konci vypíše příkaz, kterým si stránky kteréhokoli stavu otevřeš.

### Po táboře

Po posledním dni tábora web při nejbližším sestavení sám řekne, že tábor proběhl: nabídka mluví o dalším roce, stránka ročníku vede na fotky a na hlavní stránce leží karta „Tábor 2027 je za námi“. Až znáš další tábor, založ `events/tabor-2028.json` podle letošního; karta s termínem se vrátí. Album do `gallery.json` přidej, jakmile je na Rajčeti: karta pak místo „přibudou“ řekne, že fotky už jsou.

## Jak přidat fotku

Vybíráš ty, nic jiného se na web nedostane. Originál zůstává jen u tebe: na web jdou zmenšeniny ze sestavení bez EXIF, GPS, XMP a IPTC a sestavení se zastaví, kdyby je některý obrázek ještě nesl. Fotka ve složce, kterou nikde nezapíšeš, se na web nedostane.

1. **Nejdřív album** v `frontend/src/content/gallery.json`. Klíč je `<typ>-<rok>` (`tabor-2026`, `vikendovka-2025`) a album má `nazev`, `typ`, `rok` a případně `externi` (odkaz na Rajče). Špatný klíč nebo článek s neznámým albem zastaví sestavení.
2. **Fotku dej do `media/<album>/`**, u týmu do `media/tym/`. Složka `media/` je vedle `frontend/` a není v gitu, takže **si ji zálohuj**.
3. **Řádek do `fotky`** u alba: `soubor` (`tabor-2026/nazev.jpg`) a `alt` (popis pro nevidomé), případně `ramecek` (`instax` nebo `classic`) a `filtr` (`zadny`, `teply`, `vybledly`, `cb`; instax se nefiltruje). Bez nich rozhodne web sám. Novou fotku je dobré zapsat s `draft: true`; na web jde, až ji potvrdíš (smažeš `draft`). Fotka na výšku v rozložení `ctyri` (čtyři fotky na stránce) se jinak vloží do čtverce a třetina se ořízne; chceš-li ji celou, zapiš u ní `ramecek: classic`.
4. Adresa fotky je podle jména souboru (`/galerie/tabor-2026/nazev/`), takže přejmenování souboru adresu změní. Jméno souboru je veřejná adresa, proto do něj nepiš jméno dítěte. Kde ho soubor už má, zapiš u fotky vlastní `id`. Jména `kino` a `stahnout` jsou vyhrazená.
5. Pořadí určuje JSON.

**Dnes** má `tabor-2026` jen koncepty. Dokud nepotvrdíš aspoň jednu fotku, produkce nemá stránku alba: na polici je album jen s odkazem na Rajče.

Formáty: `.jpg`, `.jpeg`, `.png`, `.webp`, i velkými písmeny. HEIC z iPhonu převeď na `.jpg`, sestavení ti to řekne. Zapsaná fotka, která ve složce není, sestavení zastaví a zpráva řekne, kam patří.

## Momentky na O nás

Mezi textem o táboře a týmem může ležet až šest fotek, každá v rámečku podle toho, čím vznikla: `instax`, `classic` (tisk 10 × 15), `film` (kinofilm), `phone` (telefon, hodí se fotka na výšku), `gopro`, `dslr`, `drone`. Zapisují se do `momentky` v `frontend/src/content/landing.json`: `soubor`, `alt`, případně `popisek` a `ramecek`. Dnes je tam pět ukázek s `draft: true`; produkce je neukáže. **Potřebuju od tebe:** vybrat skutečné fotky (do `media/momentky/`) a napsat k nim popisky, nebo říct, že sekci nechceš.

## Články, galerie a kino

- **Fotogalerie 2023** se nepřevedla: je to 241 obrázků v úložišti WordPressu, bez textu a bez alba na Rajčeti. Než se WordPress vypne, je potřeba je odtamhle zachránit.
- Fotogalerie 2022 je samostatná stránka starého webu a taky se nepřevedla. V `gallery.json` jsou jen roky s ověřeným albem na Rajčeti: 2024, 2025, 2026.
- **Výběr fotek:** nejvýš asi 50 upravených na akci a odkaz na kompletní sadu. Ověřím, jestli jde album na Rajčeti zamknout heslem.
- **Kino, hudba:** kino je hotové a hraje zatím potichu. Vybereš jednu skladbu pro každý ročník tábora a jednu výchozí pro ostatní alba. Najdu kandidáty s volnou licencí z Openverse, můžeš přidat i vlastní. U každé potřebuju název, autora, adresu zdroje a licenci; skladba bude uložená u nás. Stažení musíš nejdřív schválit. Hlasitost přibude do pultu v kině (ADR 0024).
- `zmena-ceny` (2022) mluví o ceně 4 800 Kč. Je datovaný, ale zvaž, jestli ho na novém webu chceš.
- Autoři článků nejsou uvedení: WEDOS.protection seznam autorů nevydal.
