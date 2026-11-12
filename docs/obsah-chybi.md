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
- Fotky hlavního vedoucího, zdravotnice a instruktorů (`foto`): dnes papírový štítek se jménem. Vybíráš je ty (GDPR).
- **Role podle majitele (9. 11. 2026):** Marek Holčák hlavní vedoucí, Dominik Sedlák program, Kateřina Čerteková účetní a kuchařka, Vendy Poláčková zdravotnice, Michal Sedlák hospodář, ostatní oddíloví vedoucí. Čiči je oddílová vedoucí a výtvarnice, kreslí pamětní listy (půjdou do Ke stažení). `team.json` má ze starého webu Dominika a Kateřinu jako zástupce hlavního vedoucího: potvrdit, jestli platí i to, a složení týmu 2027. Dořeší se v kroku s obrazy (review P27).
- **Portréty z obrazů na stanech 2026** (malované, v kostýmech) jsou v `media/tym/obrazy-2026/` jako zástupné pro obrazy v O nás. Skutečnou fotku hlavního vedoucího na kartu tábora dodá majitel.
- Fotka pro obraz v O nás (P27): svislá společná fotka z tábora; soubor do `media/`, název a popis do `landing.json` → `obraz`.
- Instruktoři jsou uvedení přezdívkou (`Mazel`, `Viki`…), protože dvě Kateřiny by se slily. Stačí změnit `jmeno`.
- Doba, kdy volat (`site.json`, `kontakt.doba`).
- Od kterého roku spolek funguje (`site.json`, `poradatel.odRoku`).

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

## Pořadatel (`frontend/src/content/site.json`)

- Text o ochraně osobních údajů (GDPR) do patičky: starý web ho spravuje pluginem a znění neznám. Patička zatím říká jen, že web nepoužívá cookies.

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
| `gallery.json`, 2026 | Tři ukázkové obrázky místo fotek. |

Po potvrzení stačí `draft: true` smazat.

## Fakta z roku 2026 ke kontrole na rok 2027

- Storno, účet a platba v `landing.json`, `proRodice`. Texty uvádějí rok 2026.
- Variabilní symbol je rodné číslo dítěte. Přebral jsem to ze starého webu; zvaž, jestli to tak má zůstat, rodné číslo je citlivý údaj.
- Záloha a její splatnost, pojištění, pokyny k odjezdu a seznam věcí starý web neuvádí (PRODUCT.md je chce v sekci Pro rodiče).

## Dokumenty (`frontend/src/content/documents.json`)

- Dokumenty na rok 2027: posudek o zdravotní způsobilosti, bezinfekčnost, souhlas s léky, propozice, přihláška. Zobrazí se jen dokument s ročníkem 2027, dnes tedy žádný.

## Nové stránky (verze 0.1, PRODUCT.md § Struktura webu)

- **Texty k tématu 2027:** monolog a texty čtyř scén napíšu jako návrh, uvidíš je jen v labu. Přepíšeš je na hotovém webu. Jména postav budou v jednom souboru.
- **O nás:** popisky vedoucích a celotáborová fotka.
- **Fotogalerie:** výběr nejvýš asi 50 upravených fotek na akci a odkaz na kompletní sadu. Ověřím, jestli jde album na Rajčeti zamknout heslem.
- **Kino:** skladby. Najdu kandidáty s volnou licencí, vybereš a můžeš přidat vlastní.
- **Pro rodiče:** jak dítě připravit na tábor. Starý web to neuvádí.
- **Během tábora:** kdo je na táboře k zastižení, na jakém čísle a kam posílat dopisy a balíčky.
- **Přihláška (`/prihlaska/`):** co si rodič má připravit a co se stane po odeslání přihlášky. Starý web to neuvádí, stránka zatím ukáže jen stav přihlášek a tlačítko.
- **Kontakty (`/kontakty/`):** další lidé s telefonem (zdravotnice, zástupce hlavního vedoucího), pokud mají být na webu. Dnes má telefon jen hlavní vedoucí.

## Jak přidat fotku

Vybíráš ty, nic jiného se na web nedostane. Originál zůstává jen u tebe: na web jdou zmenšeniny ze sestavení bez EXIF a GPS a sestavení se zastaví, kdyby je některý obrázek ještě nesl. Fotka ve složce, kterou nikde nezapíšeš, se na web nedostane.

1. Fotku dej do `media/<rok>/`, u týmu do `media/tym/`. Složka `media/` je vedle `frontend/` a není v gitu, takže **si ji zálohuj**.
2. Zapiš ji do `frontend/src/content/gallery.json` jako `2026/nazev.jpg`, u týmu do `team.json`. Fotka v galerii potřebuje `ramecek` a `alt`.
3. Pořadí určuje JSON: prvních šest instaxů visí na šňůrách, ostatní fotky leží pod nimi ve stejném pořadí.

Formáty: `.jpg`, `.jpeg`, `.png`, `.webp`, i velkými písmeny. HEIC z iPhonu převeď na `.jpg`, sestavení ti to řekne. Zapsaná fotka, která ve složce není, sestavení zastaví a zpráva řekne, kam patří.

## Články a galerie

- **Fotogalerie 2023** se nepřevedla: je to 241 obrázků v úložišti WordPressu, bez textu a bez alba na Rajčeti. Než se WordPress vypne, je potřeba je odtamhle zachránit.
- Fotogalerie 2022 je samostatná stránka starého webu a taky se nepřevedla. V `gallery.json` jsou jen roky s ověřeným albem na Rajčeti: 2024, 2025, 2026.
- `zmena-ceny` (2022) mluví o ceně 4 800 Kč. Je datovaný, ale zvaž, jestli ho na novém webu chceš.
- Autoři článků nejsou uvedení: WEDOS.protection seznam autorů nevydal.
