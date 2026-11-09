# Přihlášky na tábor, zdravotní dokumenty a osobní údaje: co říká právo

> **Nejde o právní radu.** Tento dokument je rešerše primárních pramenů pro návrh webu a nového procesu přihlašování. Citace jsou doslovné, výklad je vždy výslovně označen jako výklad. Před nasazením by závěry označené jako nejisté měl potvrdit advokát, KHS Jihomoravského kraje nebo MMR (viz „Otevřené otázky“).

- **Stav práva:** k 9. 11. 2026. U každého předpisu je uvedeno znění (účinnost od–do) a novely z let 2022–2026. Budoucí změny, které už jsou vyhlášené (např. od 1. 1. 2027), jsou uvedeny zvlášť.
- **Pořadatel:** Dětský tábor MaléDivy, z.s., IČO 14185946, Brno. 14denní letní tábor pro 6–16leté za 5 000 Kč, stany, doprava vlakem, strava 5× denně. Účet 2402166539/2010 (Fio banka).
- **Prameny:**
  - České předpisy pocházejí z e-Sbírky (e-sbirka.gov.cz). Text byl stažen přes její datové rozhraní (`e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/…`), které vrací stejná data, jaká zobrazuje web e-Sbírky. Zrcadlo zakonyprolidi.cz nebylo potřeba.
  - Unijní předpisy pocházejí z EUR-Lex (české znění).
  - Úřední výklady pocházejí z webů ÚOOÚ, MMR, MZČR a KHS, technické údaje z webů Fio banky a ČBA.
  - Komentáře a blogy byly použity jen jako vodítko a jsou tak označené.
- **Citace:** horní indexy poznámek pod čarou jsou psané jako „11)“, vynechávky jako „[…]“.

## 1. Shrnutí

1. **Online může proběhnout celá závazná přihláška.** Zákon pro smlouvu o táboře nevyžaduje písemnou formu ani vlastnoruční podpis (OZ § 559, § 1725), stačí potvrzení kliknutím.
2. **Smlouvu je bezpečnější brát jako spotřebitelskou distanční smlouvu** (OZ § 420 odst. 2, § 1810 a násl.): informace předem (§ 1811, § 1820), tlačítko „Objednávka zavazující k platbě“, jinak je smlouva neplatná (§ 1826a), potvrzení e-mailem (§ 1824a, § 1827).
3. **Na papír patří posudek a prohlášení o bezinfekčnosti, předávané při převzetí dítěte za účasti zdravotníka** (§ 9 odst. 3, § 11 odst. 1 zák. 258/2000 Sb.). Posudek platí 2 roky a po táboře se vrací. Prohlášení „nesmí být starší než jeden den“, takže **ho nelze odevzdat „během roku“**.
4. **Zdravotní údaje online nesbírat je v pořádku.** Žádný předpis to nevyžaduje a vzor posudku (příloha č. 3 vyhl. 106/2001 Sb.) už obsahuje alergie, dlouhodobé léky a očkování. Vlastní anamnéza tábora je dobrovolná.
5. **RČ nesbírat a nepoužívat jako variabilní symbol.** Žádný táborový předpis ho nevyžaduje a spolek ho smí využívat prakticky jen se souhlasem (§ 13c zák. 133/2000 Sb.). VS má být generované číslo přihlášky.
6. **„Individuální“ vratka smí být jen vyšší než stupnice ve smlouvě, nikdy nižší** (OZ § 1812, § 1814). Rozhodný den storna je den, kdy žádost spolku dojde (§ 570), ne den potvrzení vedoucím.
7. **Zákonné 14denní odstoupení u tábora neplatí** (§ 1837 písm. j), rodič to ale musí vědět předem (§ 1820 odst. 1 písm. l).
8. **Tábor má věcné znaky zájezdu, ale zájezdem není, pokud se nenabízí „podnikatelským způsobem“** (zák. 159/1999 Sb. § 1 odst. 2 písm. b), OZ § 2548). Pak odpadá koncese CK i pojištění proti úpadku. Riziko: směrnice vyjímá jen akce pro „omezenou skupinu“, proto doporučujeme dotaz na MMR.
9. **GDPR:** rezervace stojí na smlouvě (čl. 6 odst. 1 písm. b), „souhlas se zpracováním“ nežádat. Lékařské potvrzení ke stornu přijímat bez diagnózy a po vyřízení smazat. Záznamy o činnostech zpracování vést (čl. 30), pověřence spolek nepotřebuje.
10. **Platby ověřovat přes Fio API s tokenem jen pro čtení, ne parsováním e-mailů.** Fio e-mailová upozornění označuje za „čistě informativního charakteru“ a e-mail lze podvrhnout. O uvolnění místa ať rozhodne člověk (čl. 22 GDPR, výklad).
11. **Zotavovací akcí je tábor jen při 30 a více dětech do 15 let** (§ 8 odst. 1 zák. 258/2000 Sb.). Počet je potřeba ověřit každý rok.

## 2. Přehled: dokument / údaj → kde a jak

Lhůty v posledním sloupci jsou u zákonných povinností převzaté ze zákona, ostatní jsou návrh (výklad).

| Dokument / údaj | Online, nebo papír | Právní důvod (§) | Kdy | Kdo přebírá | Jak dlouho uchovat |
|---|---|---|---|---|---|
| Závazná přihláška = smlouva: rodič jako objednatel (jméno, adresa, e-mail, telefon), dítě jako účastník (jméno, datum narození, bydliště), potvrzení smlouvy, storno podmínek a informace o zpracování | **Online** (klik, bez podpisu) | OZ § 559, § 1725, § 1758, § 1767; § 1810–1827 (zejm. § 1820, § 1824a, § 1826, § 1826a, § 1827); GDPR čl. 6 odst. 1 písm. b); OZ § 3019 (identifikace bez RČ) | při rezervaci | systém spolku; potvrzení e-mailem rodiči | návrh: 5 let od konce roku tábora (pokrývá 3letou promlčecí lhůtu § 629 i § 31 zák. 563/1991, pokud je smlouva podkladem účetního dokladu) |
| Předsmluvní informace, obchodní a storno podmínky (uložená verze) | **Online** před tlačítkem + PDF e-mailem | OZ § 1811, § 1820, § 1822, § 1824a, § 1827 odst. 2; zák. 634/1992 § 14 (mimosoudní řešení sporů) | před odesláním / hned po uzavření | rodič | jako smlouva |
| Informace o zpracování osobních údajů | **Online** před odesláním + **papír** u zdravotních formulářů | GDPR čl. 13, čl. 21 odst. 4 | při získání údajů | — | — |
| Variabilní symbol | **Online**, generované číslo přihlášky (max. 10 číslic), ne RČ | zák. 133/2000 § 13a písm. g), § 13c; GDPR čl. 5 odst. 1 písm. c) | při rezervaci | systém | s platebními záznamy |
| QR platba, příchozí platby, párování, vratky | **Online** (Fio API, ruční vratka v bankovnictví) | GDPR čl. 6 odst. 1 písm. b), c); zák. 563/1991 § 31 odst. 2 písm. b), § 32 odst. 3 | průběžně | hospodář | 5 let od konce účetního období |
| Žádost o storno a rozhodnutí o vratce | **Online** v profilu (doporučeno přijímat i e-mail a dopis) | OZ § 570, § 2001, § 1992, § 1812–1815 | kdykoli před táborem; rozhodný je den doručení | hlavní vedoucí | rozhodnutí a vratka 5 let (účetnictví); volný text žádosti jako smlouva |
| Lékařské potvrzení ke stornu (bez diagnózy) | **E-mail** hlavnímu vedoucímu, ne do aplikace (příp. papír) | smluvní storno podmínky (OZ § 1725); GDPR čl. 6 odst. 1 písm. b) + čl. 9 odst. 2 písm. f), čl. 5 odst. 1 písm. c) | se žádostí o storno | hlavní vedoucí | návrh: smazat po vyplacení vratky (cca do 30 dnů), v systému jen záznam „doloženo potvrzením ze dne …“ |
| Posudek o zdravotní způsobilosti dítěte | **Papír**, originál (kopie nebo elektronický posudek jen po ověření u KHS) | zák. 258/2000 § 9 odst. 2–3, § 11 odst. 1 písm. b), c); vyhl. 106/2001 příl. č. 3; zák. 373/2011 § 44 | nejpozději při předání dítěte; platí 2 roky od vystavení | pořádající osoba za účasti zdravotníka | neuchovávat: po táboře vrátit zákonnému zástupci |
| Výpis z posudku (závěr + kdo posudek vydal) | pořizuje zdravotník (forma neurčena) | zák. 258/2000 § 11 odst. 1 písm. b), e) | při převzetí posudku | zdravotník | 6 měsíců od skončení tábora |
| Písemné prohlášení o bezinfekčnosti | **Papír** s podpisem (bezpečná varianta; elektronicky jen po ověření u KHS) | zák. 258/2000 § 9 odst. 1 písm. b), c), § 9 odst. 3 věta šestá a sedmá | v den odjezdu, nesmí být starší než 1 den | pořádající osoba za účasti zdravotníka | 6 měsíců od skončení tábora (§ 11 odst. 1 písm. e) |
| Písemné zmocnění osoby, která dítě předává za rodiče | **Papír** | zák. 258/2000 § 9 odst. 3 | při předání | pořádající osoba | návrh: spolu s prohlášením 6 měsíců |
| Táborová anamnéza (plavání, krátkodobé léky, strava, aktuální potíže) | **Papír**, dobrovolná | žádný předpis ji nevyžaduje; opora zák. 258/2000 § 11 odst. 1 písm. a), vyhl. 106/2001 § 8 odst. 4; GDPR čl. 9 odst. 2 písm. a) | při předání dítěte | zdravotník | návrh: po táboře vrátit nebo do 6 měsíců skartovat |
| Souhlas se společným ubytováním chlapců a dívek (jen pokud se nespí odděleně) | písemně (může být i online) | vyhl. 106/2001 § 4 odst. 1 | před táborem | pořádající osoba | návrh: tábor + 6 měsíců |
| Zdravotnický deník, seznam účastníků | vede tábor (forma neurčena) | zák. 258/2000 § 11 odst. 1 písm. e); vyhl. 106/2001 § 3 odst. 6 | během tábora | zdravotník / pořádající osoba | 6 měsíců od skončení tábora; záznam o úrazu dítěte déle, návrh do 3 let po zletilosti dítěte (OZ § 622, § 636 odst. 3; GDPR čl. 9 odst. 2 písm. f) |
| Ohlášení tábora KHS | elektronicky nebo písemně | zák. 258/2000 § 8 odst. 3–4 | 1 měsíc před zahájením | místně příslušná KHS | — |
| RČ dítěte, pojišťovna, kopie průkazu pojištěnce | **nesbírat** | žádný táborový předpis je nevyžaduje; zák. 133/2000 § 13 odst. 9, § 13c | — | — | — |
| Kontakt rodiče pro přednostní oslovení příště | **Online** (možnost odmítnout už při rezervaci) | GDPR čl. 6 odst. 1 písm. f), recitál 47, čl. 21 odst. 2–4; zák. 480/2004 § 7 odst. 3–4 | při rezervaci, oslovení před dalším ročníkem | systém | návrh: nejvýš 2 ročníky po poslední účasti; po námitce smazat (na seznamu odhlášených zůstane jen e-mail) |
| Svolení s fotografováním a zveřejněním fotek | **Online**, samostatné, nepovinné, odvolatelné v profilu | OZ § 84, § 85, § 87; GDPR čl. 6 odst. 1 písm. a) jen při napojení na evidenci nebo u sociálních sítí | při rezervaci | systém | po dobu zveřejnění + doložitelnost svolení |
| Výpis z rejstříku trestů pro práci s dětmi (vedoucí, od 1. 1. 2027) | papír nebo elektronický výpis | zák. 258/2000 § 10 odst. 4 ve znění zák. 270/2025 Sb. | před táborem, ne starší než 3 měsíce | pořádající osoba | zákon lhůtu neurčuje |

## 3. Rozbor po otázkách

Každá otázka má tři části: „Citace“ (doslovné znění), „Výklad“ (výslovně označený jako výklad) a „Novely 2022–2026“.

### Použitá znění předpisů

Všechny prameny jsou ve stavu k 9. 11. 2026, přístup 9. 11. 2026.

| Předpis | Znění (URL) | Účinné od – do |
|---|---|---|
| Zákon č. 258/2000 Sb., o ochraně veřejného zdraví | https://e-sbirka.gov.cz/sb/2000/258/2026-11-01 | 1. 11. 2026 – 31. 12. 2026 (další znění od 1. 1. 2027 podle zák. č. 270/2025 Sb.) |
| Vyhláška č. 106/2001 Sb., o hygienických požadavcích na zotavovací akce pro děti | https://e-sbirka.gov.cz/sb/2001/106/2026-01-01 | od 1. 1. 2026 (ve znění vyhl. č. 400/2025 Sb.), konec neurčen |
| Zákon č. 373/2011 Sb., o specifických zdravotních službách | https://e-sbirka.gov.cz/sb/2011/373/2026-11-01 | od 1. 11. 2026, konec neurčen |
| Zákon č. 89/2012 Sb., občanský zákoník (OZ) | https://e-sbirka.gov.cz/sb/2012/89/2026-01-01 | 1. 1. 2026 – 31. 12. 2026 (další znění od 1. 1. 2027 podle zák. č. 159/2026 Sb.) |
| Zákon č. 159/1999 Sb., o některých podmínkách podnikání a o výkonu některých činností v oblasti cestovního ruchu | https://e-sbirka.gov.cz/sb/1999/159/2021-03-01 | od 1. 3. 2021, bez novely 2022–2026 |
| Zákon č. 297/2016 Sb., o službách vytvářejících důvěru pro elektronické transakce | https://e-sbirka.gov.cz/sb/2016/297/2023-04-01 | od 1. 4. 2023 |
| Zákon č. 634/1992 Sb., o ochraně spotřebitele | https://e-sbirka.gov.cz/sb/1992/634/2025-08-20 | 20. 8. 2025 – 31. 12. 2026 |
| Zákon č. 455/1991 Sb., živnostenský zákon | https://e-sbirka.gov.cz/sb/1991/455/2026-07-01 | 1. 7. 2026 – 31. 12. 2026 |
| Zákon č. 110/2019 Sb., o zpracování osobních údajů | https://e-sbirka.gov.cz/sb/2019/110/2026-11-01 | od 1. 11. 2026 |
| Zákon č. 133/2000 Sb., o evidenci obyvatel a rodných číslech | https://e-sbirka.gov.cz/sb/2000/133/2025-01-01 | od 1. 1. 2025, budoucí znění neevidováno |
| Zákon č. 563/1991 Sb., o účetnictví | https://e-sbirka.gov.cz/sb/1991/563/2026-01-01 | 1. 1. 2026 – 9. 1. 2028 |
| Zákon č. 480/2004 Sb., o některých službách informační společnosti | https://e-sbirka.gov.cz/sb/2004/480/2023-03-23 | od 23. 3. 2023 |
| Zákon č. 198/2009 Sb., antidiskriminační zákon | https://e-sbirka.gov.cz/sb/2009/198/2018-01-01 | od 1. 1. 2018 |
| Nařízení (EU) 2016/679 (GDPR), konsolidované znění s opravami z let 2018 a 2021 | https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:02016R0679-20160504 (recitály: CELEX:32016R0679) | bez pozměňujícího aktu k 9. 11. 2026 |
| Nařízení (EU) č. 910/2014 (eIDAS) ve znění nařízení 2024/1183 | https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:02014R0910-20241018 | konsolidace k 18. 10. 2024 |
| Směrnice (EU) 2015/2302 o souborných cestovních službách | https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32015L2302 | změněna směrnicí (EU) 2026/1024 (provést do 29. 9. 2028) |
| Směrnice 2011/83/EU o právech spotřebitelů | https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:02011L0083-20260927 | konsolidace k 27. 9. 2026 |

### 1. Zákon č. 258/2000 Sb., o ochraně veřejného zdraví, § 8–12 (zotavovací akce)

Znění: zákon č. 258/2000 Sb., ve stavu k 9. 11. 2026, znění účinné od 1. 11. 2026 do 31. 12. 2026 (poslední novela 197/2026 Sb.). URL: https://e-sbirka.gov.cz/sb/2000/258/2026-11-01 (ELI části: `/eli/cz/sb/2000/258/2026-11-01/dokument/norma/cast_1/hlava_2/dil_2/par_8` až `par_12`). Od 1. 1. 2027 platí další znění (novela 270/2025 Sb.), viz „Novely“.

#### Citace

**§ 8 odst. 1** (definice):
> „Zotavovací akcí je organizovaný pobyt 30 a více dětí ve věku do 15 let na dobu delší než 5 dnů, jehož účelem je posílit zdraví dětí, zvýšit jejich tělesnou zdatnost, popřípadě i získat specifické znalosti nebo dovednosti. Zotavovací akce se může skládat z více běhů. Pro účely účasti na zotavovací akci se za dítě ve věku do 15 let považuje i dítě, které v kalendářním roce, kdy je zotavovací akce pořádána, dovrší věk 15 let. […]“

**§ 8 odst. 2** (věta první):
> „Osoba, která přijala děti na zotavovací akci (dále jen „pořádající osoba“), je povinna zajistit její umístění, zásobování vodou a odstraňování odpadků a splaškových vod v souladu s hygienickými požadavky upravenými prováděcím právním předpisem. […]“

**§ 8 odst. 3** (ohlášení):
> „Pořádající osoba nebo škola, která vysílá děti na školu v přírodě na dobu delší než 5 dnů, je povinna jeden měsíc před zahájením zotavovací akce nebo školy v přírodě ohlásit příslušnému orgánu ochrany veřejného zdraví
> a) termín a místo jejího konání, a to s uvedením adresy nebo názvu katastrálního území a zeměpisných souřadnic,
> b) počet zúčastněných dětí; jedná-li se o zotavovací akci, počet dětí zúčastněných v každém běhu s uvedením data jeho zahájení a ukončení,
> c) způsob jejího zabezpečení pitnou vodou,
> d) způsob zajištění stravování účastníků a
> e) jméno a příjmení odpovědné osoby přítomné na škole v přírodě nebo zotavovací akci, a to pro každý běh zotavovací akce, a telefonní číslo na ni.“

**§ 8 odst. 4** (věta první a třetí):
> „Jako součást ohlášení podle odstavce 3 předloží pořádající osoba […] v případě, že pitná voda není zabezpečena osobami uvedenými v § 3 odst. 2, protokol o kráceném rozboru jakosti pitné vody. […] Protokol nesmí být starší než 3 měsíce.“

**§ 9** (celý; nadpis „Podmínky účasti dětí ve škole v přírodě a na zotavovací akci“):
> „(1) Škola může na školu v přírodě na dobu delší než 5 dnů vyslat jen dítě, které
> a) je zdravotně způsobilé k účasti na ní,
> b) nejeví známky akutního onemocnění (například horečky nebo průjmu), a
> c) ve 14 kalendářních dnech před odjezdem do školy v přírodě nepřišlo do styku s fyzickou osobou nemocnou infekčním onemocněním nebo podezřelou z nákazy ani mu není nařízeno karanténní opatření.“

> „(2) Pořádající osoba může na zotavovací akci přijmout jen dítě, které splňuje požadavky stanovené v odstavci 1 a podrobilo se stanoveným pravidelným očkováním nebo má doklad, že je proti nákaze imunní nebo že se nemůže očkování podrobit pro kontraindikaci.“

> „(3) Zdravotní způsobilost dítěte pro účast na škole v přírodě na dobu delší než 5 dnů nebo zotavovací akci posuzuje a posudek vydává registrující poskytovatel zdravotních služeb v oboru praktické lékařství pro děti a dorost11). Nemá-li dítě registrujícího poskytovatele, vydává posudek poskytovatel v oboru praktické lékařství pro děti a dorost. V případě zotavovací akce tento poskytovatel zdravotních služeb v posudku dále uvede, zda se dítě podrobilo stanoveným pravidelným očkováním nebo má doklad, že je proti nákaze imunní nebo že se nemůže očkování podrobit pro kontraindikaci. Vzor posudku upraví prováděcí právní předpis. Posudek o zdravotní způsobilosti dítěte má platnost po dobu dvou let od data vystavení, pokud během této doby nedošlo ke změně zdravotní způsobilosti dítěte. Skutečnosti uvedené v odstavci 1 písm. b) a c) potvrzuje v písemném prohlášení zákonný zástupce dítěte12) nebo fyzická osoba, kterou k tomu zákonný zástupce dítěte písemně zmocnil; toto potvrzení nesmí být starší než jeden den. Posudek o zdravotní způsobilosti dítěte a písemné prohlášení předá zákonný zástupce nebo fyzická osoba, kterou k tomu zákonný zástupce dítěte písemně zmocnil pořádající osobě nebo vysílající škole pro účely podle § 11 odst. 1 písm. b) a e).“

Poznámky pod čarou (jsou v datech e-Sbírky jako fragmenty `poznamkypodcarou/ppc_11` a `ppc_12`):
> „11) Zákon č. 372/2011 Sb., o zdravotních službách a podmínkách jejich poskytování (zákon o zdravotních službách).“
> „12) Zákon č. 94/1963 Sb., o rodině, ve znění pozdějších předpisů.“

(Poznámka 12 stále odkazuje na zrušený zákon o rodině; dnes upravuje rodičovskou odpovědnost občanský zákoník. To je postřeh, ne citace.)

**§ 10** (podmínky pro osoby činné na akci; stručně):
> „(1) Fyzické osoby činné při škole v přírodě nebo zotavovací akci jako dozor nebo zdravotník musejí být k této činnosti zdravotně způsobilé.“

> „(2) […] Tento posudek má platnost do doby, dokud nedošlo ke změně zdravotní způsobilosti fyzické osoby. Posudek o zdravotní způsobilosti předají fyzické osoby činné při škole v přírodě nebo zotavovací akci, s výjimkou pedagogických13) a zdravotnických pracovníků,14) vysílající škole nebo pořádající osobě pro účely podle § 11 odst. 1 písm. b) a e).“

> „(3) Fyzické osoby činné při stravování musí splňovat požadavky stanovené pro výkon činností epidemiologicky závažných v § 19 odst. 2 a odst. 3 větě první. […]“

**§ 11 odst. 1** (celý; nadpis „Povinnost školy, která vysílá děti na školu v přírodě, a pořádající osoby“):
> „(1) Škola, která vysílá děti na školu v přírodě na dobu delší než 5 dnů, a pořádající osoba jsou povinny zajistit
> a) základní péči o zdraví všech účastníků po dobu konání zotavovací akce nebo školy v přírodě, kontrolu dodržování hygienických požadavků stanovených tímto zákonem a prováděcím právním předpisem a kontrolu dodržování zásad osobní hygieny fyzickými osobami uvedenými v § 10 odst. 3 způsobilou fyzickou osobou (zdravotníkem); za způsobilou se pro účely tohoto zákona považuje fyzická osoba, která získala způsobilost k výkonu zdravotnického povolání lékaře, zubního lékaře, všeobecné sestry, porodní asistentky, zdravotnického záchranáře nebo zdravotnického asistenta, fyzická osoba, která absolvovala kurs první pomoci se zaměřením na zdravotnickou činnost při škole v přírodě nebo zotavovací akci, a student studijního programu v oblasti vzdělávání Všeobecné lékařství a zubní lékařství po úspěšném ukončení třetího ročníku; náplň kursu první pomoci upraví prováděcí právní předpis,
> b) účast pouze fyzických osob, které splňují podmínky stanovené v § 10; účast zdravotníka při převzetí posudků a prohlášení podle § 9 odst. 3 a § 10 odst. 2, při sestavování jídelníčku a režimu dne; dosažitelnost zdravotníka 24 hodin denně po celou dobu konání zotavovací akce nebo školy v přírodě; pořízení výpisu z posudků o zdravotní způsobilosti (§ 9 odst. 3 a § 10 odst. 2) zdravotníkem; ve výpisu zdravotník uvede závěr posudku a který poskytovatel zdravotních služeb posudek vydal,
> c) vrácení posudků o zdravotní způsobilosti po ukončení školy v přírodě nebo zotavovací akce zákonným zástupcům dětí a fyzickým osobám činným při škole v přírodě nebo zotavovací akci,
> d) vybavení lékárničky pro školu v přírodě nebo zotavovací akci podle druhu akce; nejmenší obsah lékárničky pro školy v přírodě a zotavovací akce upraví prováděcí právní předpis,
> e) vedení zdravotnického deníku a seznamu účastníků, prohlášení podle § 9 odst. 3 věty páté, výpisů z posudků o zdravotní způsobilosti dětí a fyzických osob činných při škole v přírodě nebo zotavovací akci a následné uchovávání těchto dokumentů po dobu 6 měsíců od skončení školy v přírodě nebo zotavovací akce,
> f) informovanost osoby, která má dítě v péči, o zdravotních potížích, které dítě v průběhu školy v přírodě nebo zotavovací akce prodělalo, a o případném kontaktu s infekcí.“

**§ 11 odst. 2**:
> „(2) Pořádající osoba je dále povinna zajistit instruktáž všech fyzických osob činných na zotavovací akci, s výjimkou zdravotníka, o hygienických požadavcích na tyto akce a o předcházení vzniku a šíření infekčních onemocnění a jiných poškození zdraví včetně základů první pomoci, pokud se takové instruktáže dosud nezúčastnily.“

**§ 12** (nadpis „Jiné podobné akce pro děti a škola v přírodě na kratší dobu“), věta první:
> „Při organizovaném pobytu dětí v počtu menším nebo po dobu kratší, než stanoví § 8 odst. 1 věta první, s výjimkou akcí pořádaných pro děti v poměru rodinném a obdobném, musí osoba, která akci pořádá, zajistit hygienicky nezávadný stav zařízení, zásobování akce pitnou vodou v rozsahu stanoveném prováděcím právním předpisem pro zotavovací akce a účast pouze fyzických osob, které splňují podmínky stanovené v § 10 odst. 1 a 3. […]“

**§ 2 odst. 8** (pojem „mladistvý“):
> „(8) Mladistvým se pro účely tohoto zákona rozumí fyzická osoba, která dovršila patnáctý rok a nepřekročila osmnáctý rok svého věku.“

**§ 92d odst. 3 a odst. 8 písm. b)** (přestupky; ELI `…/cast_1/hlava_5/dil_2/par_92d`):
> „(3) Škola vysílající děti na školu v přírodě na dobu delší než 5 dnů, fyzická, právnická nebo podnikající fyzická osoba jako pořádající osoba uvedená v § 8 odst. 2 se dopustí přestupku tím, že
> a) nesplní ohlašovací povinnost podle § 8 odst. 3 a 4,
> b) vyšle nebo přijme dítě v rozporu s § 9 odst. 1, 2 nebo 3, nebo
> c) nesplní povinnost podle § 11 odst. 1.“

> „(8) Za přestupek lze uložit pokutu do […] b) 30 000 Kč, jde-li o přestupek podle odstavce 1, 3, 4, odstavce 5 písm. a) nebo odstavce 6, […]“

#### Výklad

*Výklad, ne text zákona.*

- **Je tábor MaléDivy zotavovací akcí?** Délka 14 dní splňuje podmínku „delší než 5 dnů“. Rozhoduje počet dětí: musí jich být **30 a více ve věku do 15 let**, přičemž se započítává i dítě, které v daném kalendářním roce 15 let dovrší (§ 8 odst. 1 věta třetí). Šestnáctiletí účastníci (a patnáctiletí, kteří 15 dovršili už dřív) se do třicítky nepočítají. Počet přihlášených dětí neznáme, takže to musí ověřit pořadatel pro každý ročník (a pro každý běh, § 8 odst. 3 písm. b). Akce se 30 a více dětmi do 15 let je zotavovací akce a platí pro ni § 8–11 a vyhláška 106/2001.
- **Pokud je dětí méně než 30**, jde o „jinou podobnou akci“ podle § 12. Zákon pak vyžaduje jen hygienicky nezávadné zařízení, pitnou vodu a zdravotní způsobilost dozoru, zdravotníka a osob činných při stravování (§ 10 odst. 1 a 3; od 1. 1. 2027 i odst. 4). Posudek dítěte, prohlášení o bezinfekčnosti, zdravotník, deník ani ohlášení KHS se podle zákona nevyžadují. Doporučení: postupovat stejně jako u zotavovací akce, protože počet dětí se do poslední chvíle mění a postup pak bude stejný každý rok.
- **Děti nad 15 let.** Zákon v § 2 odst. 8 vymezuje „mladistvého“ (15–18 let) odděleně a § 9 mluví o „dítěti“. Zda se § 9 vztahuje i na šestnáctileté účastníky, zákon výslovně neříká. Dřívější § 11a výslovně počítal s účastí mladistvých jen u výchovně rekreačních táborů. Bezpečnější je vybírat posudek a prohlášení od všech účastníků. Je to otevřená otázka pro KHS.
- **Co musí zákonný zástupce předat:**
  1. **Posudek o zdravotní způsobilosti** dítěte k účasti na zotavovací akci. Vydává ho registrující praktický lékař pro děti a dorost, obsahuje údaj o očkování a platí 2 roky od vystavení, pokud se zdravotní způsobilost nezměnila (§ 9 odst. 3).
  2. **Písemné prohlášení** zákonného zástupce (nebo osoby, kterou zákonný zástupce písemně zmocnil), že dítě nejeví známky akutního onemocnění a ve 14 kalendářních dnech nepřišlo do styku s infekcí ani nemá nařízenou karanténu. Prohlášení **nesmí být starší než jeden den** (§ 9 odst. 3 věta šestá).
  3. Splnění očkování nebo doklad o imunitě či kontraindikaci (§ 9 odst. 2). Podle § 9 odst. 3 věty třetí to lékař uvádí v posudku, takže samostatný doklad zákon nevyžaduje, pokud je údaj v posudku.
- **Kdy:** Prohlášení se kvůli lhůtě jednoho dne prakticky podepisuje a předává v den odjezdu (nejdříve den předem). U posudku zákon termín neurčuje. Musí ale být předán nejpozději při přijetí dítěte, protože pořadatel smí přijmout jen dítě, které podmínky splňuje (§ 9 odst. 2), a zdravotník musí být při převzetí přítomen (§ 11 odst. 1 písm. b). Odevzdání posudku „během roku“ zákon nezakazuje, ale zdravotník by měl být u převzetí a pořadatel posudek po akci vrací.
- **Komu:** Předává se **pořádající osobě** (§ 9 odst. 3 věta poslední) za **účasti zdravotníka** (§ 11 odst. 1 písm. b). Zdravotník pořídí **výpis z posudku** (závěr posudku a který poskytovatel ho vydal).
- **Forma:** Zákon výslovně požaduje „písemné prohlášení“ a „písemné“ zmocnění. Zda lze písemnou formu splnit elektronicky (OZ § 562), řeší otázka 4. Táborové předpisy podobu podpisu ani formulář prohlášení nepředepisují. Vzor prohlášení ve vyhlášce 106/2001 **není**. U posudku zákon formu předání neurčuje, viz otázka 3.
- **Průkaz pojištěnce:** § 8–12 ani vyhláška 106/2001 kopii průkazu pojištěnce ani číslo pojištěnce **nevyžadují**. Plnotextové hledání v celém zákoně 258/2000 a ve vyhlášce 106/2001 našlo slovo „průkaz“ jen u očkovacího průkazu (§ 46 zákona), služebního průkazu a vzdělávací osnovy zdravotníka („Práce s očkovacím průkazem“). Kopie průkazu je tedy dobrovolná praktická věc, zdravotní služby lze poskytnout i bez kartičky. Zda je její vybírání přiměřené z hlediska GDPR, řeší otázka 7.
- **Uchování a vrácení:**
  - **Posudky** (originály, které pořadatel převzal) se **po skončení akce vracejí** zákonným zástupcům (§ 11 odst. 1 písm. c). Pořadatel si je tedy neponechává.
  - **Pořadatel 6 měsíců od skončení akce uchovává** (§ 11 odst. 1 písm. e) zdravotnický deník, seznam účastníků, prohlášení o bezinfekčnosti a výpisy z posudků dětí i personálu.
  - Po šesti měsících zákon další uchování nepřikazuje. Zda je delší uchování přípustné, řeší GDPR (otázka 7 a 9).
- **Odkaz na „větu pátou“:** § 11 odst. 1 písm. e) odkazuje na „prohlášení podle § 9 odst. 3 věty páté“. V dnešním textu § 9 odst. 3 je ale prohlášení o bezinfekčnosti až větou šestou (pátá věta je o platnosti posudku). Jde zjevně o nepřesný odkaz v zákoně. Smysl (uchovat prohlášení 6 měsíců) je jasný. Jde o postřeh, ne o citaci.
- **Sankce:** Přijetí dítěte v rozporu s § 9 odst. 1–3 nebo nesplnění povinnosti podle § 11 odst. 1 je přestupek pořádající osoby s pokutou do 30 000 Kč (§ 92d odst. 3 a odst. 8 písm. b). Podle zprávy KHS JMK k 31. 8. 2026 našly kontroly v Jihomoravském kraji „3x ve zdravotní dokumentaci nedoložen doklad o povinném očkování“ a že sankce „se týkaly stravovacího provozu a dále za nedostatky ve zdravotnické dokumentaci“. Údaj o očkování v posudku se tedy při kontrolách skutečně ověřuje.

#### Novely 2022–2026

Porovnal jsem text § 8–12 ve znění k 1. 1. 2022 (`/sb/2000/258/2022-01-01`) se zněním od 1. 11. 2026, mezilehlá znění jsem prošel podle historie verzí. Novelizační body jsem ověřil v textu novel na e-Sbírce.

- **§ 8, § 9, § 12:** od 1. 1. 2022 do 9. 11. 2026 **beze změny**. Podmínky pro děti (posudek, 2 roky, prohlášení ne starší jednoho dne) se nezměnily.
- **§ 11 odst. 1 písm. b):** vypuštěna slova „při kontrole zdravotních průkazů fyzických osob uvedených v § 10 odst. 3,“. Provedl to zákon č. 167/2023 Sb., čl. I bod 45 (účinnost 15. dnem po vyhlášení 16. 6. 2023, znění od 1. 7. 2023).
- **§ 11a (výchovně rekreační tábory) zrušen** zákonem č. 242/2024 Sb., čl. III bod 3, s účinností od 1. 1. 2025.
- **§ 10 odst. 2:** posudek dozoru a zdravotníka už **neplatí 2 roky**, platí „do doby, dokud nedošlo ke změně zdravotní způsobilosti“. Posudek může nově vydat i pediatr. Provedl to zákon č. 290/2025 Sb., čl. VII bod 3, s účinností od 1. 1. 2026. Posudku dítěte (§ 9 odst. 3) se změna **netýká**, ten platí dál 2 roky.
- **Budoucí změna od 1. 1. 2027** (zákon č. 270/2025 Sb., čl. XIX; znění `/sb/2000/258/2027-01-01`). Doplňuje se § 10 odst. 4:
  > „(4) Fyzická osoba může být činná při škole v přírodě nebo zotavovací akci pouze tehdy, nemá-li záznam v evidenci skutečností důležitých pro práci s dětmi vedené Ministerstvem spravedlnosti. Fyzická osoba, s výjimkou pedagogického a zdravotnického pracovníka, předá vysílající škole nebo pořádající osobě výpis z rejstříku trestů vydávaný pro práci s dětmi ne starší než 3 měsíce.“

  V § 12 se odkaz mění na „§ 10 odst. 1, 3 a 4“, takže povinnost platí i pro menší akce. Týká se vedoucích, ne dětí, ale pro tábor 2027 je to nová povinnost.

### 2. Vyhláška č. 106/2001 Sb., o hygienických požadavcích na zotavovací akce pro děti

Znění: vyhláška č. 106/2001 Sb., ve stavu k 9. 11. 2026, znění účinné od 1. 1. 2026 (poslední novela vyhláška č. 400/2025 Sb.), konec účinnosti není stanoven. URL: https://e-sbirka.gov.cz/sb/2001/106/2026-01-01. Vyhláška provádí § 8 odst. 2, § 23 odst. 3 a § 24 odst. 1 písm. d) zákona (úvodní věta).

#### Citace

**§ 1** (předmět):
> „Tato vyhláška upravuje hygienické požadavky na umístění, prostorové podmínky a funkční členění staveb a zařízení, včetně jejich vybavení, a na ubytování, osvětlení, úklid, zásobování vodou, odstraňování odpadů a odpadních vod, stravování a režim dne zotavovacích akcí. V příloze č. 1 k této vyhlášce se dále stanoví podmínky pro podávání a použití některých potravin a přípravu pokrmů, v příloze č. 2 k této vyhlášce náplň kurzu první pomoci pro zdravotníka zotavovacích akcí a škol v přírodě, v příloze č. 3 k této vyhlášce vzor posudku o zdravotní způsobilosti dítěte k účasti na zotavovací akci a škole v přírodě a v příloze č. 4 k této vyhlášce minimální rozsah vybavení lékárničky pro zotavovací akce pro děti a pro školy v přírodě.“

**§ 3 odst. 6** (věta poslední):
> „Léky a zdravotnická dokumentace musí být zajištěny tak, aby k nim neměly přístup děti ani jiné nepovolané osoby.“

**§ 4 odst. 1** (věta první):
> „Ubytování dětí se zajišťuje odděleně podle pohlaví s výjimkou případů, kdy se společným ubytováním vysloví souhlas zákonný zástupce dítěte.“

**§ 7 odst. 5** (věta poslední) a **odst. 7**:
> „Na sestavování jídelního lístku se podílí zdravotník.“

> „(7) Děti se mohou podílet na přípravě a výdeji stravy. Zdravotní stav dětí, které se podílejí na přípravě a výdeji stravy, musí být posouzen zdravotníkem.“

**§ 8 odst. 4** (koupání):
> „(4) Koupání dětí musí být přizpůsobeno počasí, fyzické zdatnosti dětí a jejich plaveckým schopnostem. Děti se mohou koupat jen za dohledu osoby činné při zotavovací akci jako dozor. Dohled může vykonávat jen osoba, která je schopna poskytnout záchranu tonoucímu. Koupat se děti smějí nejdříve 1 hodinu po hlavním jídle nebo po intenzivním cvičení.“

**Příloha č. 2, bod 5** (osnova kurzu zdravotníka, „Základy zdravotnické dokumentace“):
> „5.1. Evidence bezinfekčnosti
> 5.2. Evidence lékařských potvrzení
> 5.3. Vedení zdravotnického deníku
> 5.4. Práce s očkovacím průkazem“

**Příloha č. 3**, „Vzor posudku o zdravotní způsobilosti dítěte k účasti na zotavovací akci a škole v přírodě“. V e-Sbírce je vložen jako PDF (souborový dokument č. 1649233, stažen z `https://e-sbirka.gov.cz/sbr-cache/souborove-dokumenty/1649233/ORIGINAL/STAHNI/…`, 3 strany, text ověřen vizuálně). Doslovné položky vzoru:
> „1. Identifikační údaje
> Název poskytovatele zdravotních služeb vydávajícího posudek:
> Adresa sídla nebo místa podnikání poskytovatele:
> IČO:
> Jméno, popřípadě jména, a příjmení posuzovaného dítěte:
> Datum narození posuzovaného dítěte:
> Adresa místa trvalého pobytu nebo jiného bydliště na území České republiky posuzovaného dítěte:“

> „3. Posudkový závěr
> A) Posuzované dítě k účasti na škole v přírodě nebo zotavovací akci
> a) je zdravotně způsobilé*)
> b) není zdravotně způsobilé*)
> c) je zdravotně způsobilé s omezením*) **) …
> B) Posuzované dítě
> a) se podrobilo stanoveným pravidelným očkováním: ANO - NE
> b) je proti nákaze imunní (typ/druh):
> c) má kontraindikaci proti očkování (typ/druh):
> d) je alergické na:
> e) dlouhodobě užívá léky (typ/druh, dávka):“

> „4. Poučení
> Proti bodu 3. části A) tohoto posudku lze podle § 46 odst. 1 zákona č. 373/2011 Sb., o specifických zdravotních službách, ve znění pozdějších předpisů, podat návrh na jeho přezkoumání do 10 pracovních dnů ode dne jeho prokazatelného předání poskytovatelem zdravotních služeb, který posudek vydal. Práva na přezkoumání lékařského posudku se lze vzdát. […]“

> „5. Oprávněná osoba
> Jméno, popřípadě jména, a příjmení oprávněné osoby:
> Vztah k posuzovanému dítěti (zákonný zástupce, opatrovník, pěstoun popř. další příbuzný dítěte):
> Oprávněná osoba převzala posudek do vlastních rukou dne:
> […] Podpis oprávněné osoby
> […] Datum vydání posudku […] Jméno, příjmení a podpis lékaře razítko poskytovatele zdravotních služeb.“

Vzor dále obsahuje „Evidenční číslo posudku“ a „2. Účel vydání posudku“.

#### Výklad

*Výklad, ne text předpisu.*

- **Zdravotnický deník a seznam účastníků:** Povinnost je v zákoně (§ 11 odst. 1 písm. e), vyhláška 106/2001 je ale **neupravuje**. Nemá pro ně vzor, předepsaný obsah ani formu (papír nebo elektronicky). Deník se objevuje jen jako téma kurzu zdravotníka (příloha č. 2 bod 5.3). Co se o dětech zapisuje, předpis neurčuje. Podle účelu (§ 11 odst. 1 písm. a, f) půjde o zdravotní potíže, ošetření, podané léky a kontakt s infekcí. Zákonný požadavek zapisovat RČ nebo číslo pojištěnce **neexistuje**. Vzor deníku od MZČR nebo KHS jsem v primárních zdrojích nenašel.
- **Zdravotnická dokumentace** (§ 3 odst. 6 vyhlášky) musí být chráněna před dětmi a nepovolanými osobami. Jde o fyzické zabezpečení na táboře, které odpovídá i čl. 32 GDPR.
- **Vyhláška obsahuje další body, které ospravedlní sběr některých údajů nad rámec posudku:**
  - plavecké schopnosti (§ 8 odst. 4),
  - souhlas zákonného zástupce se společným ubytováním chlapců a dívek (§ 4 odst. 1); u stanového tábora je dobré mít ho písemně, pokud se ve stanech nespí odděleně,
  - posouzení zdravotního stavu dětí, které pomáhají v kuchyni (§ 7 odst. 7).
- **RČ ve vzoru posudku není.** Dítě identifikuje jméno, datum narození a adresa.

#### Novely 2022–2026

- Od 1. 1. 2014 do 31. 12. 2025 platilo stejné znění (novela 422/2013 Sb.), v letech 2022–2025 tedy beze změny.
- **Vyhláška č. 400/2025 Sb.** (vyhlášena 13. 10. 2025, účinnost od 1. 1. 2026) zmírnila hygienické požadavky:
  - ruší počty umyvadel, sprch a záchodů i oddělení záchodů podle pohlaví,
  - izolace se zřizuje jen v případě potřeby,
  - s prádlem smí při infekci manipulovat i poučená osoba nad 18 let,
  - děti mohou pomáhat s přípravou a výdejem stravy bez ohledu na velikost akce.

  Ve vzoru posudku (příloha č. 3) provedla jen dvě změny. V bodě B) písm. c) vypustila slovo „trvalou“ (bod 41). Do poučení doplnila větu „Práva na přezkoumání lékařského posudku se lze vzdát.“ a přeformulovala větu o odkladném účinku (bod 42). Z osnovy kurzu zdravotníka vypadly body „Evidence zdravotních průkazů pracovníků tábora“ a „Spolupráce s patronátním lékařem“. Přechodné ustanovení (čl. II) se týká jen kurzu první pomoci. O posudcích vydaných na starém vzoru neříká nic. *Výklad:* posudek vydaný podle staršího vzoru zůstává platný 2 roky, protože platnost určuje zákon (§ 9 odst. 3), ne vzor.

### 3. Posudek o zdravotní způsobilosti

#### Citace

Zákon č. 373/2011 Sb., o specifických zdravotních službách, ve stavu k 9. 11. 2026, znění účinné od 1. 11. 2026 (poslední novela 197/2026 Sb.), konec účinnosti není stanoven. URL: https://e-sbirka.gov.cz/sb/2011/373/2026-11-01 (ELI `…/dokument/norma/hlava_4/dil_1/par_41` až `par_46`).

**§ 41 písm. a)** (posudková péče):
> „Součástí posudkové péče je posuzování
> a) zdravotní způsobilosti ke vzdělávání a v průběhu vzdělávání (dále jen „vzdělávání“) pro potřeby škol a školských zařízení nebo k tělesné výchově a sportu nebo k jiným činnostem podle tohoto zákona nebo jiných právních předpisů, […]“

**§ 42 odst. 1** (úvodní část):
> „(1) Lékařský posudek o zdravotní způsobilosti nebo o zdravotním stavu (dále jen „lékařský posudek“) vydává poskytovatel na žádost pacienta, který je posuzovanou osobou, nebo jiné k tomu oprávněné osoby po posouzení zdravotní způsobilosti, popřípadě zdravotního stavu posuzované osoby, posuzujícím lékařem, a to na základě zhodnocení […]“

**§ 44 odst. 1–3** (předání posudku):
> „(1) Poskytovatel, který lékařský posudek vydal, zajistí neprodleně jeho prokazatelné předání
> a) posuzované osobě a
> b) osobě, která o posouzení zdravotní způsobilosti posuzované osoby za účelem vydání posudku oprávněně požádala, není-li posuzovanou osobou.“

> „(2) Prokazatelným předáním lékařského posudku podle odstavce 1 se rozumí jeho převzetí
> a) osobou uvedenou v odstavci 1 stvrzené podpisem této osoby, s uvedením data převzetí, […]
> b) na základě doručení provozovatelem poštovních služeb; doručení musí být doloženo doručenkou, nebo
> c) na základě elektronického doručení podepsaného způsobem, se kterým jiný právní předpis spojuje při právním jednání vůči státu v souvislosti s výkonem jeho působnosti účinky vlastnoručního podpisu22), do schránky uvedené posuzovanou osobou a osobou, která o posouzení zdravotní způsobilosti požádala. […]“

Poznámka pod čarou 22 (`ppc_22`, na kterou odkaz v písm. c skutečně vede):
> „22) § 18 odst. 2 zákona č. 300/2008 Sb., o elektronických úkonech a autorizované konverzi dokumentů. § 6 odst. 1 zákona č. 297/2016 Sb., o službách vytvářejících důvěru pro elektronické transakce.“

> „(3) Osobě, která není osobou uvedenou v odstavci 1 písm. b) a které uplatněním lékařského posudku vznikají práva nebo povinnosti, předává lékařský posudek posuzovaná osoba, pokud tento zákon nebo jiný právní předpis nestanoví jinak.“

**§ 44 odst. 5** (90denní lhůta neplatí pro zotavovací akce):
> „(5) Lékařský posudek lze uplatnit pro účely, pro které byl vydán, do 90 dnů ode dne jeho vydání, není-li v něm nebo jiném právním předpise stanovena kratší lhůta. […] Věty první a druhá se nepoužijí, jde-li o posudek o zdravotní způsobilosti posuzované osoby pro účast na škole v přírodě nebo na zotavovací akci podle zákona o ochraně veřejného zdraví. […]“

**§ 46 odst. 1** (přezkum; věty první až třetí):
> „(1) Má-li posuzovaná osoba nebo osoba, které uplatněním lékařského posudku vznikají práva nebo povinnosti, za to, že lékařský posudek je nesprávný, může do 10 pracovních dnů ode dne jeho prokazatelného předání podat návrh na jeho přezkoumání poskytovateli, který posudek vydal. Osoba, které uplatněním posudku vznikají práva nebo povinnosti a které byl posudek předán posuzovanou osobou, může návrh na přezkoumání lékařského posudku podat do 10 pracovních dnů ode dne jeho předání, a to poskytovateli uvedenému ve větě první. Práva na přezkoumání lékařského posudku se lze vzdát. […]“

Platnost posudku dítěte stanoví zvláštní předpis, zákon 258/2000 § 9 odst. 3 (citováno výše): „platnost po dobu dvou let od data vystavení, pokud během této doby nedošlo ke změně zdravotní způsobilosti dítěte“. Vzor stanoví vyhláška 106/2001, příloha č. 3 (citováno výše).

#### Výklad

*Výklad, ne text zákona.*

- **Právní základ:**
  - Povinnost a platnost: § 9 odst. 2 a 3 zák. 258/2000.
  - Obecná pravidla posudků (vydání, prokazatelné předání, přezkum): § 41–47 zák. 373/2011. Posudek pro tábor spadá pod § 41 písm. a) („k jiným činnostem podle […] jiných právních předpisů“).
  - Vzor: příloha č. 3 vyhl. 106/2001 ve znění vyhl. 400/2025.
  - Platí **2 roky** od vystavení, pokud se zdravotní způsobilost nezměnila. Obecná 90denní lhůta pro uplatnění posudku (§ 44 odst. 5 zák. 373/2011) se na tábory výslovně **nevztahuje**.
  - Posudek tábor obvykle žádá v originále, nebo v kopii, protože jeden posudek pokryje víc akcí během dvou let.
- **Originál, kopie, nebo elektronický posudek?**
  - Žádný předpis výslovně neříká, zda pořadatel musí převzít originál. § 9 odst. 3 zák. 258/2000 mluví o předání „posudku“, § 11 odst. 1 písm. c) ukládá pořadateli posudky po akci „vrátit“ a § 11 odst. 1 písm. b) ukládá zdravotníkovi pořídit z nich výpis. Z toho plyne, že zákon počítá s předáním posudku jako dokumentu, tedy originálu nebo jeho stejnopisu, který pořadatel po akci vrátí. Kopii zákon výslovně nezakazuje ani nepovoluje.
  - Stanovisko MZČR nebo KHS ke kopiím jsem v primárních zdrojích **nenašel**. VZP (zdravotní pojišťovna, ne regulátor) na stránce „Posudek o zdravotní způsobilosti dítěte“ z 30. 6. 2025 uvádí: „Po skončení akce by měl organizátor tábora originál posudku vrátit rodičům nebo zákonnému zástupci dítěte.“ a „V praxi se tak ale často nestane, proto je vhodnější pořadateli předložit kopii posudku namísto originálu.“ Jde jen o vodítko, ne o právní stanovisko.
  - Elektronický posudek: § 44 odst. 2 písm. c) zák. 373/2011 dovoluje lékaři doručit posudek elektronicky, podepsaný způsobem s účinky vlastnoručního podpisu (kvalifikovaný elektronický podpis podle § 6 odst. 1 zák. 297/2016). Takový posudek je originálem v elektronické podobě. Jak ho rodič „předá“ pořadateli, nikde upraveno není. Vytištěný elektronicky podepsaný PDF je fakticky kopie. Přijímat kopii nebo elektronický posudek je proto **otázka pro KHS JMK**.
  - Prakticky bezpečná varianta: při předání dítěte zdravotník převezme originál nebo kopii papírového posudku, pořídí výpis podle § 11 odst. 1 písm. b) a posudek po akci vrátí.
- **Co posudek obsahuje:** alergie (bod B d), dlouhodobě užívané léky včetně dávky (bod B e), očkování, imunitu a kontraindikace (bod B a–c) a případné omezení (bod A c). Posudek tak pokrývá většinu zdravotních údajů, které se dnes ptá strana 2 přihlášky (alergie, trvalé léky, omezení). Neobsahuje váhu, plavání, krátkodobé léky, aktuální potíže, stravovací omezení ani pojišťovnu.
- **Je vlastní anamnéza tábora právně nutná?** Žádný z prozkoumaných předpisů ji nevyžaduje. Zákon vyžaduje jen posudek a prohlášení. Vlastní dotazník je dobrovolný doplněk. Lze ho opřít o povinnost zajistit „základní péči o zdraví všech účastníků“ (§ 11 odst. 1 písm. a zák. 258/2000) a o povinnost přizpůsobit koupání plaveckým schopnostem (§ 8 odst. 4 vyhl. 106/2001). Měl by ale obsahovat jen to, co posudek neřeší a co tábor opravdu potřebuje (minimalizace, viz otázka 7). Váhu potřebuje nanejvýš zdravotník k dávkování volně prodejných léků, pokud ji vůbec potřebuje. Pojišťovnu ani RČ táborové předpisy nevyžadují.
- **RČ:** Zákon 258/2000 (§ 8–12), vyhláška 106/2001 ani vzor posudku RČ nevyžadují. Vzor identifikuje dítě jménem, datem narození a adresou. Pro tábor proto není potřeba zjišťovat RČ (další otázky k RČ v otázce 8).

#### Novely 2022–2026

- Zákon 373/2011, § 41–47: porovnal jsem znění k 1. 1. 2022 se zněním od 1. 11. 2026. Mezitím přibyl § 42 odst. 4 (posudky v pracovněprávních vztazích), z § 43 odst. 4 vypadla věta o státní službě a do § 44 odst. 5 přibyla věta o posudku pro přijímací řízení na střední školu. **Pravidel pro posudek k zotavovací akci se žádná změna netýká.** Věta o vyjmutí zotavovacích akcí z 90denní lhůty byla v textu už k 1. 1. 2022. Které novely jednotlivé změny provedly, jsem samostatně neověřoval, protože pro tábor nejsou podstatné.
- Vzor posudku: změněn vyhl. 400/2025 od 1. 1. 2026 (viz otázka 2).
- § 9 odst. 3 zák. 258/2000 (platnost 2 roky): beze změny. Na posudky dozoru zákon 290/2025 změnil platnost od 1. 1. 2026 na neurčitou (viz otázka 1).

### 4. Forma podpisu

#### Citace

**OZ § 559** (https://e-sbirka.gov.cz/sb/2012/89/2026-01-01, ve stavu k 9. 11. 2026, znění účinné od 1. 1. 2026 do 31. 12. 2026):

> „Každý má právo zvolit si pro právní jednání libovolnou formu, není-li ve volbě formy omezen ujednáním nebo zákonem.“

**OZ § 560** (tamtéž):

> „Písemnou formu vyžaduje právní jednání, kterým se zřizuje nebo převádí věcné právo k nemovité věci, jakož i právní jednání, kterým se takové právo mění nebo ruší.“

**OZ § 561 odst. 1** (tamtéž):

> „K platnosti právního jednání učiněného v písemné formě se vyžaduje podpis jednajícího. Podpis může být nahrazen mechanickými prostředky tam, kde je to obvyklé. Jiný právní předpis stanoví, jak lze při právním jednání učiněném elektronickými prostředky písemnost elektronicky podepsat.“

**OZ § 562 odst. 1 a 2** (tamtéž):

> „(1) Písemná forma je zachována i při právním jednání učiněném elektronickými nebo jinými technickými prostředky umožňujícími zachycení jeho obsahu a určení jednající osoby.
> (2) Má se za to, že záznamy údajů o právních jednáních v elektronickém systému jsou spolehlivé, provádějí-li se systematicky a posloupně a jsou-li chráněny proti změnám. Byl-li záznam pořízen při provozu závodu a dovolá-li se jej druhá strana k svému prospěchu, má se za to, že záznam je spolehlivý.“

**OZ § 564** (tamtéž):

> „Vyžaduje-li zákon pro právní jednání určitou formu, lze obsah právního jednání změnit projevem vůle v téže nebo přísnější formě; vyžaduje-li tuto formu jen ujednání stran, lze obsah právního jednání změnit i v jiné formě, pokud to ujednání stran nevylučuje.“

(§ 563 upravuje jen jednání osoby, která nemůže číst a psát; pro přihlášku není relevantní.)

**OZ § 1725** (tamtéž):

> „Smlouva je uzavřena, jakmile si strany ujednaly její obsah. V mezích právního řádu je stranám ponecháno na vůli svobodně si smlouvu ujednat a určit její obsah.“

**OZ § 1758** (tamtéž):

> „Dohodnou-li se strany, že pro uzavření užijí určitou formu, má se za to, že nechtějí být vázány, nebude-li tato forma dodržena. To platí i tehdy, projeví-li jedna ze stran vůli, aby smlouva byla uzavřena v písemné formě.“

**Zákon č. 297/2016 Sb., § 5, § 6 odst. 1 a 2, § 7** (https://e-sbirka.gov.cz/sb/2016/297/2023-04-01, ve stavu k 9. 11. 2026, znění účinné od 1. 4. 2023):

> „§ 5 K podepisování elektronickým podpisem lze použít pouze kvalifikovaný elektronický podpis, podepisuje-li elektronický dokument, kterým
> a) činí úkon nebo právně jedná stát, územní samosprávný celek, právnická osoba zřízená zákonem nebo právnická osoba zřízená nebo založená státem, územním samosprávným celkem nebo právnickou osobou zřízenou zákonem nebo jejich orgán anebo jiná jejich součást (dále jen „veřejnoprávní podepisující“), nebo
> b) činí úkon osoba neuvedená v písmenu a) při výkonu své působnosti.“

> „§ 6 (1) K podepisování elektronickým podpisem lze použít pouze uznávaný elektronický podpis, podepisuje-li se elektronický dokument, kterým se činí úkon vůči veřejnoprávnímu podepisujícímu nebo jiné osobě v souvislosti s výkonem jejich působnosti.
> (2) Uznávaným elektronickým podpisem se rozumí zaručený elektronický podpis založený na kvalifikovaném certifikátu pro elektronický podpis nebo kvalifikovaný elektronický podpis.“

> „§ 7 K podepisování elektronickým podpisem lze použít zaručený elektronický podpis, uznávaný elektronický podpis, případně jiný typ elektronického podpisu, podepisuje-li se elektronický dokument, kterým se právně jedná jiným způsobem než způsobem uvedeným v § 5.“

**Nařízení eIDAS (EU) č. 910/2014, čl. 3 body 10–12** (konsolidované znění k 18. 10. 2024, CELEX 02014R0910-20241018; body 10–12 jsou v původním znění, nařízení 2024/1183 je neměnilo):

> „10) „elektronickým podpisem“ data v elektronické podobě, která jsou připojena k jiným datům v elektronické podobě nebo jsou s nimi logicky spojena a která podepisující osoba používá k podepsání;
> 11) „zaručeným elektronickým podpisem“ elektronický podpis, který splňuje požadavky stanovené v článku 26;
> 12) „kvalifikovaným elektronickým podpisem“ zaručený elektronický podpis, který je vytvořen kvalifikovaným prostředkem pro vytváření elektronických podpisů a který je založen na kvalifikovaném certifikátu pro elektronické podpisy;“

**eIDAS čl. 2 odst. 3** (tamtéž, ve znění nařízení 2024/1183):

> „3. Tímto nařízením nejsou dotčeny právo Unie ani vnitrostátní právo týkající se uzavírání a platnosti smluv, jiné právní nebo procesní povinnosti týkající se formy nebo požadavky pro konkrétní odvětví týkajících se formy.“

**eIDAS čl. 25 odst. 1 a 2** (tamtéž):

> „1. Elektronickému podpisu nesmějí být upírány právní účinky a nesmí být odmítán jako důkaz v soudním a správním řízení pouze z toho důvodu, že má elektronickou podobu nebo že nesplňuje požadavky na kvalifikované elektronické podpisy.
> 2. Kvalifikovaný elektronický podpis má právní účinek rovnocenný vlastnoručnímu podpisu.“

**Zákon č. 258/2000 Sb., § 9 odst. 3 věta šestá a sedmá** (https://e-sbirka.gov.cz/sb/2000/258/2026-11-01, ve stavu k 9. 11. 2026, znění účinné od 1. 11. 2026 do 31. 12. 2026; celé ustanovení cituje otázka 1):

> „Skutečnosti uvedené v odstavci 1 písm. b) a c) potvrzuje v písemném prohlášení zákonný zástupce dítěte12) nebo fyzická osoba, kterou k tomu zákonný zástupce dítěte písemně zmocnil; toto potvrzení nesmí být starší než jeden den. Posudek o zdravotní způsobilosti dítěte a písemné prohlášení předá zákonný zástupce nebo fyzická osoba, kterou k tomu zákonný zástupce dítěte písemně zmocnil pořádající osobě nebo vysílající škole pro účely podle § 11 odst. 1 písm. b) a e).“

**Jednání jednoho rodiče – OZ § 876, § 877 odst. 2, § 892 odst. 1 a 2** (OZ, znění od 1. 1. 2026):

> „§ 876 (1) Rodičovskou odpovědnost vykonávají rodiče ve vzájemné shodě.
> (2) Hrozí-li při rozhodování o záležitosti dítěte nebezpečí z prodlení, může jeden z rodičů rozhodnout nebo dát přivolení sám; je ale povinen neprodleně sdělit druhému rodiči, jaký je stav věcí.
> (3) Jedná-li jeden z rodičů v záležitosti dítěte sám vůči třetí osobě, která je v dobré víře, má se za to, že jedná se souhlasem druhého rodiče.“

> „§ 877 […] (2) Za významnou záležitost se považují zejména nikoli běžné léčebné a obdobné zákroky, určení místa bydliště a volba vzdělání nebo pracovního uplatnění dítěte.“

> „§ 892 (1) Rodiče mají povinnost a právo zastupovat dítě při právních jednáních, ke kterým není právně způsobilé.
> (2) Rodiče zastupují dítě společně, jednat však může každý z nich; ustanovení § 876 odst. 3 platí obdobně.“

**OZ § 31** (tamtéž):

> „Má se za to, že každý nezletilý, který nenabyl plné svéprávnosti, je způsobilý k právním jednáním co do povahy přiměřeným rozumové a volní vyspělosti nezletilých jeho věku.“

**OZ § 1767 odst. 1 a 2** (smlouva ve prospěch třetí osoby; tamtéž):

> „(1) Má-li podle smlouvy dlužník plnit třetí osobě, může věřitel požadovat, aby jí dlužník splnil.
> (2) Podle obsahu, povahy a účelu smlouvy se posoudí, zda a kdy také třetí osoba nabyla přímé právo požadovat splnění. Má se za to, že třetí osoba takové právo nabyla, má-li být plnění hlavně k prospěchu právě jí.“

#### Výklad

*Následující text je výklad, ne znění zákona.*

1. **Přihláška ani smlouva o táboře nemusí mít zákonem písemnou formu.** OZ vychází ze svobody formy (§ 559); povinnou písemnou formu stanoví § 560 jen pro věcná práva k nemovitostem. Žádné nalezené ustanovení OZ ani zákona 258/2000 Sb. nevyžaduje pro smlouvu o táboře písemnou formu nebo vlastnoruční podpis. Smlouva vzniká shodou o obsahu (§ 1725), tedy i potvrzením na webu (kliknutím).
2. **Pozor na vlastní ujednání o formě (§ 1758).** Když spolek ve formuláři nebo podmínkách napíše, že „přihláška je platná až po podpisu“ nebo „smlouva vzniká doručením podepsané přihlášky“, má se za to, že strany do té doby nejsou vázány. V novém procesu to z textů vyhoďte, jinak online „závazná přihláška“ nebude závazná.
3. **Kdyby spolek písemnou formu chtěl,** § 562 odst. 1 ji považuje za zachovanou i u elektronického jednání, které zachytí obsah a určí jednající osobu. Pro soukromoprávní jednání spolku a rodiče stačí podle § 7 zákona č. 297/2016 Sb. „jiný typ elektronického podpisu“. Kvalifikovaný nebo uznávaný podpis (§ 5 a § 6) se vyžaduje jen u veřejnoprávních podepisujících nebo u úkonů vůči nim. Spolek ani rodič mezi ně v tomto vztahu nepatří. eIDAS (čl. 2 odst. 3) nechává formu smluv národnímu právu, čl. 25 odst. 1 jen zakazuje odmítnout elektronický podpis jen proto, že je elektronický. Zda je samotné kliknutí „podpisem“ ve smyslu § 561, z citovaných textů jednoznačně neplyne. Pro přihlášku na tábor to ale není rozhodující, protože písemná forma není nutná. Důležitá je prokazatelnost: přihlášený účet, ověřený e-mail, časové razítko a uložená verze podmínek, které rodič odsouhlasil. K důkazní síle záznamů viz § 562 odst. 2.
4. **Prohlášení o bezinfekčnosti** je podle § 9 odst. 3 zákona 258/2000 Sb. „písemné prohlášení“, které „nesmí být starší než jeden den“ a které zákonný zástupce „předá“ pořádající osobě. Slovo „vlastnoruční“ zákon nepoužívá. Jde ale o veřejnoprávní doklad pro účely § 11 a pravidla OZ o formě (§ 561–562) se na něj nemusí vztahovat přímo. Zda KHS při kontrole přijme elektronicky učiněné prohlášení, z textu zákona neplyne (otevřená otázka). Bezpečná praxe je papírové prohlášení podepsané v den odjezdu, nebo den před ním, a předané zdravotníkovi při převzetí dítěte (§ 11 odst. 1 písm. b). Podrobněji otázka 1.
5. **Stačí jeden rodič.** Každý z rodičů může jednat sám (§ 892 odst. 2). Vůči spolku v dobré víře se souhlas druhého rodiče předpokládá (§ 876 odst. 3). Letní tábor nepatří mezi příkladmo uvedené „významné záležitosti“ v § 877 odst. 2, ale výčet je jen demonstrativní („zejména“). Dobrá víra spolku padá, jakmile ví o nesouhlasu druhého rodiče (např. ho dostane e-mailem). Pak je rozumné přihlášku pozastavit a nechat rodiče, ať se dohodnou nebo jdou k soudu (§ 877 odst. 1). Formulář má proto žádat údaje jen o rodiči, který jedná. Kontakt na druhého zákonného zástupce může být nepovinný.
6. **Kdo je smluvní stranou.** Doporučuji, aby smlouvu uzavíral rodič svým jménem (on platí a je spotřebitelem) ve prospěch dítěte jako účastníka (§ 1767). Smlouvu by tedy neuzavíral jménem dítěte jako jeho zástupce (§ 892), protože pak by smluvní stranou bylo dítě. Přihláška by to měla říct výslovně („Objednatel: zákonný zástupce …; účastník: dítě …“).

#### Novely 2022–2026

- OZ § 31, 559–564, 876–878, 892–893, 1725, 1758, 1767: znění k 1. 1. 2022 a k 9. 11. 2026 jsem porovnal fragment po fragmentu a texty jsou totožné.
- Zákon č. 297/2016 Sb.: od 2022 jediná novela 471/2022 Sb. (účinná od 1. 4. 2023). Text § 5–7 je ve znění k 1. 1. 2022 a ve znění od 1. 4. 2023 totožný (ověřeno porovnáním).
- eIDAS: nařízení (EU) 2024/1183 (M2) nahradilo mimo jiné čl. 2 odst. 1 a 3 a zrušilo čl. 25 odst. 3. Čl. 3 body 10–12 a čl. 25 odst. 1–2 zůstaly v původním znění (označení ▼B v konsolidovaném textu).
- Zákon 258/2000 Sb. § 9: viz otázka 1.

### 5. Spotřebitelská smlouva (OZ č. 89/2012 Sb.)

#### Citace

**OZ § 419** (https://e-sbirka.gov.cz/sb/2012/89/2026-01-01, ve stavu k 9. 11. 2026, znění účinné od 1. 1. 2026 do 31. 12. 2026):

> „Spotřebitelem je každý člověk, který mimo rámec své podnikatelské činnosti nebo mimo rámec samostatného výkonu svého povolání uzavírá smlouvu s podnikatelem nebo s ním jinak jedná.“

**OZ § 420 odst. 1 a 2** (tamtéž):

> „(1) Kdo samostatně vykonává na vlastní účet a odpovědnost výdělečnou činnost živnostenským nebo obdobným způsobem se záměrem činit tak soustavně za účelem dosažení zisku, je považován se zřetelem k této činnosti za podnikatele.
> (2) Pro účely ochrany spotřebitele a pro účely § 1963 se za podnikatele považuje také každá osoba, která uzavírá smlouvy související s vlastní obchodní, výrobní nebo obdobnou činností či při samostatném výkonu svého povolání, popřípadě osoba, která jedná jménem nebo na účet podnikatele.“

**OZ § 421** (tamtéž):

> „(1) Za podnikatele se považuje osoba zapsaná v obchodním rejstříku. Za jakých podmínek se osoby zapisují do obchodního rejstříku, stanoví jiný zákon.
> (2) Má se za to, že podnikatelem je osoba, která má k podnikání živnostenské nebo jiné oprávnění podle jiného zákona.“

**OZ § 217** (spolek; tamtéž):

> „(1) Hlavní činností spolku může být jen uspokojování a ochrana těch zájmů, k jejichž naplňování je spolek založen. Podnikání nebo jiná výdělečná činnost hlavní činností spolku být nemůže.
> (2) Vedle hlavní činnosti může spolek vyvíjet též vedlejší hospodářskou činnost spočívající v podnikání nebo jiné výdělečné činnosti, je-li její účel v podpoře hlavní činnosti nebo v hospodárném využití spolkového majetku.
> (3) Zisk z činnosti spolku lze použít pouze pro spolkovou činnost včetně správy spolku.“

**Zákon č. 634/1992 Sb., § 2 odst. 1 písm. a), b) a g)** (https://e-sbirka.gov.cz/sb/1992/634/2025-08-20, ve stavu k 9. 11. 2026, znění účinné od 20. 8. 2025 do 31. 12. 2026):

> „a) spotřebitelem fyzická osoba, která nejedná v rámci své podnikatelské činnosti nebo v rámci samostatného výkonu svého povolání,
> b) prodávajícím podnikatel,4) který spotřebiteli prodává výrobky nebo poskytuje služby,
> […]
> g) službou jakákoliv podnikatelská činnost, včetně práv a závazků s touto činností souvisejících,“

**Směrnice 2011/83/EU (CRD), čl. 2 bod 2** (konsolidované znění k 27. 9. 2026, CELEX 02011L0083-20260927):

> „2) „obchodníkem“ fyzická nebo právnická osoba bez ohledu na to, zda je v soukromém či veřejném vlastnictví, která jedná, i prostřednictvím jiné osoby jednající jejím jménem nebo v jejím zastoupení, za účelem, který lze považovat za její obchodní činnost, podnikání, řemeslo nebo povolání v souvislosti se smlouvami, na které se vztahuje tato směrnice;“

**Rozsudek SDEU C‑147/16 Karel de Grote – Hogeschool, 17. 5. 2018, bod 51 a 55 a výrok 2** (https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:62016CJ0147; jde o směrnici 93/13/EHS o zneužívajících ujednáních):

> „Z toho vyplývá, že článek 2 písm. c) směrnice 93/13 nevylučuje ze své oblasti působnosti subjekty plnící úkoly ve veřejném zájmu ani ty, které mají veřejnoprávní status […]. Jak navíc uvedla generální advokátka v bodě 57 svého stanoviska, jelikož jsou úkoly ve veřejném zájmu často neziskové povahy, není zisková nebo nezisková povaha dané organizace relevantní pro definici „prodávajícího nebo poskytovatele“ ve smyslu tohoto ustanovení.“ (bod 51)

> „Z toho vyplývá, že pojem „prodávající nebo poskytovatel“ ve smyslu článku 2 písm. c) směrnice 93/13 je funkčním pojmem vyžadujícím posouzení, zda smluvní vztah spadá do rámce obchodní nebo výrobní činnosti nebo povolání dané osoby […].“ (bod 55)

> „2) S výhradou ověření, které musí provést předkládající soud, musí být čl. 2 písm. c) směrnice 93/13 vykládán v tom smyslu, že takové svobodné vzdělávací zařízení, jako je vzdělávací zařízení dotčené ve věci v původním řízení, které se na základě smlouvy uzavřené s jednou ze svých studentek dohodlo na příznivějších způsobech úhrady částek studijních poplatků a příspěvků na studijní cestu, které dotyčná studentka dluží, musí být v rámci této smlouvy považováno za „prodávajícího nebo poskytovatele“ ve smyslu tohoto ustanovení, takže uvedená smlouva spadá do působnosti této směrnice.“

(Obdobně pro směrnici o nekalých obchodních praktikách rozsudek C‑59/12 BKK Mobil Oil, 3. 10. 2013, https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:62012CJ0059, výrok: „[…] veřejnoprávní subjekt pověřený plněním takových úkolů v obecném zájmu, jako je správa zákonného zdravotního pojištění, spadá do její osobní působnosti.“)

**OZ § 1810** (OZ, znění od 1. 1. 2026):

> „Ustanovení tohoto dílu se použijí na smlouvy, které se spotřebitelem uzavírá podnikatel (dále jen „spotřebitelské smlouvy“) a na závazky z nich vzniklé.“

**OZ § 1811 odst. 1 a 2** (tamtéž):

> „(1) Veškerá sdělení vůči spotřebiteli musí podnikatel učinit jasně a srozumitelně v jazyce, ve kterém se uzavírá smlouva.
> (2) Směřuje-li jednání stran k uzavření smlouvy a tyto skutečnosti nejsou zřejmé ze souvislostí, sdělí podnikatel spotřebiteli v dostatečném předstihu před uzavřením smlouvy nebo před tím, než spotřebitel učiní závaznou nabídku
> a) údaje o své totožnosti, adresu sídla, telefonní číslo a, existuje-li, pak adresu pro doručování elektronické pošty,
> b) označení zboží nebo služby a popis jejich hlavních vlastností v rozsahu odpovídajícím použitému prostředku komunikace a povaze zboží nebo služby,
> c) celkovou cenu zboží nebo služby včetně všech daní, poplatků a jiných obdobných peněžitých plnění, a pokud povaha zboží nebo služby neumožňuje tuto cenu rozumně určit předem, způsob jejího výpočtu,
> d) způsob platby, způsob a čas dodání nebo plnění a případně pravidla vyřizování stížností,
> e) náklady na dodání, a pokud tyto náklady nelze stanovit předem, údaj, že mohou být dodatečně účtovány,
> f) údaj o existenci práv z vadného plnění, případně také o záruce za jakost, poprodejním servisu a jejich podmínkách,
> g) údaj o době trvání závazku a podmínky ukončení závazku, má-li být smlouva uzavřena na dobu neurčitou, nebo má-li být závazek automaticky prodlužován,
> […]“

(Písm. h) a i) se týkají digitálního obsahu. Odst. 3 vylučuje mimo jiné smlouvu „b) o zájezdu“.)

**OZ § 1812** (tamtéž):

> „(1) Lze-li obsah smlouvy vyložit různým způsobem, použije se výklad pro spotřebitele nejpříznivější.
> (2) K ujednáním odchylujícím se v neprospěch spotřebitele od ustanovení zákona stanovených k ochraně spotřebitele se nepřihlíží. To platí i v případě, že se spotřebitel vzdá zvláštního práva, které mu zákon poskytuje.“

**OZ § 1813** (tamtéž):

> „(1) Zneužívající jsou ujednání, která zakládají v rozporu s požadavkem poctivosti významnou nerovnováhu práv nebo povinností stran v neprospěch spotřebitele. To neplatí pro ujednání o hlavním předmětu závazku ani pro posouzení přiměřenosti vzájemného plnění, pokud jsou spotřebiteli poskytnuty jasným a srozumitelným způsobem.
> (2) Zneužívající povaha ujednání se posoudí zejména s ohledem na povahu předmětu závazku, na ostatní smluvní ujednání a na všechny okolnosti při uzavření smlouvy, i s ohledem na ujednání obsažená v jiné smlouvě, na které dané ujednání závisí.“

**OZ § 1814** (tamtéž; vybraná písmena, celý výčet viz e-Sbírka):

> „(1) Zneužívající jsou vždy ujednání, která
> […]
> b) spotřebitele zavazují plnit, zatímco podnikateli vznikne povinnost plnit splněním podmínky závislé na jeho vůli,
> c) umožňují, aby podnikatel nevydal spotřebiteli, co mu spotřebitel vydal, i v případě, že spotřebitel smlouvu neuzavře nebo nesplní závazek, aniž má spotřebitel právo na přiměřenou náhradu, pokud smlouvu neuzavře nebo závazek nesplní podnikatel,
> d) zakládají podnikateli právo odstoupit od smlouvy bez důvodu, zatímco spotřebiteli nikoli,
> e) umožňují, aby si podnikatel v případě, že ze své vůle ukončí závazek, ponechal peněžitá plnění uhrazená za plnění, které dosud neposkytl,
> f) zavazují spotřebitele neodvolatelně k plnění za podmínek, s nimiž neměl možnost seznámit se před uzavřením smlouvy,
> g) dovolují podnikateli, aby ze své vůle změnil práva či povinnosti stran,
> […]
> j) umožňují podnikateli určovat, zda je zboží nebo služba v souladu se smlouvou, nebo mu svěřují výlučné právo vykládat kterékoli smluvní ujednání,
> […]
> l) ukládají spotřebiteli pro případ porušení povinnosti nepřiměřenou sankci,
> m) vylučují nebo omezují právo spotřebitele podat žalobu nebo použít jiný procesní prostředek, omezují důkazní prostředky, které má spotřebitel k dispozici, nebo ukládají spotřebiteli povinnost prokázat skutečnosti, které by podle zákona měl prokázat podnikatel,
> […]
> (2) Má se za to, že zneužívající jsou ujednání, která
> a) zakládají podnikateli právo vypovědět závazek bez důvodu hodného zvláštního zřetele bez přiměřené výpovědní doby,
> b) odkládají určení ceny až na dobu plnění, nebo
> c) vylučují nebo omezují právo spotřebitele vůči podnikateli v případě nesplnění povinnosti ze strany podnikatele, včetně možnosti započtení pohledávky spotřebitele proti pohledávce podnikatele.“

**OZ § 1815** (tamtéž):

> „Ke zneužívajícímu ujednání se nepřihlíží, ledaže se jej spotřebitel dovolá.“

**OZ § 1819** (textová podoba = trvalý nosič; tamtéž):

> „Textová podoba je zachována, jsou-li údaje poskytnuty na listině nebo na jiném trvalém nosiči dat, který umožňuje adresátovi uchovat jemu určené údaje tak, aby mohly být využívány po dobu přiměřenou jejich účelu, a který umožňuje jejich nezměněnou reprodukci.“

**OZ § 1820 odst. 1** (smlouvy distanční; tamtéž; vybraná písmena):

> „(1) Směřuje-li jednání stran k uzavření smlouvy a používá-li při něm podnikatel výhradně alespoň jeden komunikační prostředek, který umožňuje uzavřít smlouvu bez současné fyzické přítomnosti stran (dále jen „prostředek komunikace na dálku“), nebo směřuje-li takové jednání k uzavření smlouvy mimo prostor obvyklý pro podnikatelovo podnikání, sdělí podnikatel spotřebiteli v dostatečném předstihu před uzavřením smlouvy nebo před tím, než spotřebitel učiní závaznou nabídku,
> a) údaje o hlavních vlastnostech zboží nebo služby v rozsahu odpovídajícím použitému prostředku komunikace na dálku a povaze zboží nebo služby,
> b) údaje o své totožnosti,
> c) adresu sídla, telefonní číslo a adresu pro doručování elektronické pošty, případně i údaje o jiném prostředku on-line komunikace, který podnikatel též poskytuje za účelem rychlé a účinné komunikace a který spotřebiteli umožňuje uchovat písemnou komunikaci s podnikatelem v textové podobě, včetně data a času jejího uskutečnění; […]
> […]
> e) celkovou cenu a náklady na dodání podle § 1811 odst. 2 písm. c) a e); […]
> f) údaj o přizpůsobení ceny osobě spotřebitele na základě automatizovaného rozhodování, byla-li cena takto přizpůsobena,
> […]
> h) způsob platby, způsob a čas dodání nebo plnění a případně pravidla vyřizování stížností,
> i) podmínky, lhůtu a postup pro uplatnění práva na odstoupení od smlouvy, jakož i vzorový formulář pro odstoupení od smlouvy, pokud lze tohoto práva využít; náležitosti vzorového formuláře stanoví prováděcí právní předpis,
> […]
> l) údaj, že spotřebitel nemá právo odstoupit od smlouvy, je-li tomu tak, nebo údaj o tom, za jakých podmínek mu právo na odstoupení od smlouvy zanikne,
> m) údaj o existenci práv z vadného plnění, případně také o záruce za jakost, poprodejním servisu a jejich podmínkách,
> […]
> q) údaj o povinnosti zaplatit zálohu nebo obdobnou platbu, je-li vyžadována, a o jejích podmínkách,
> […]
> s) údaj o existenci, způsobu a podmínkách mimosoudního vyřizování sporů spotřebitelů včetně údaje, zda se lze obrátit se stížností na orgán dohledu nebo státního dozoru.“

**OZ § 1822** (tamtéž):

> „Údaje o obsahu závazku, které podnikatel sdělil spotřebiteli před uzavřením smlouvy, se stávají obsahem smlouvy, ledaže si strany výslovně ujednaly určitou náležitost jinak.“

**OZ § 1824 odst. 1** (tamtéž):

> „(1) Sjednává-li se smlouva prostřednictvím prostředku komunikace na dálku, sdělí podnikatel spotřebiteli údaje podle § 1820 odst. 1 nebo mu je zpřístupní vhodným způsobem vzhledem k použitému prostředku komunikace na dálku. Údaje poskytované v textové podobě musí být čitelné.“

**OZ § 1824a odst. 1** (potvrzení na trvalém nosiči; tamtéž):

> „(1) Podnikatel vydá spotřebiteli potvrzení o uzavřené smlouvě v textové podobě v přiměřené době po jejím uzavření, nejpozději však v okamžiku dodání zboží nebo před tím, než začne poskytovat službu. Potvrzení musí obsahovat údaje podle § 1820 odst. 1, pokud je podnikatel spotřebiteli neposkytl v textové podobě již před uzavřením smlouvy.“

**OZ § 1826** (tamtéž):

> „(1) Při použití elektronických prostředků uvede podnikatel i údaje
> a) zda uzavřená smlouva bude u něho uložena a zda k ní umožní spotřebiteli přístup,
> b) o jazycích, ve kterých lze smlouvu uzavřít,
> c) o jednotlivých technických krocích vedoucích k uzavření smlouvy a
> d) o možnostech zjištění a opravování chyb vzniklých při zadávání dat před podáním objednávky.
> (2) Před podáním objednávky musí být při použití elektronických prostředků spotřebiteli umožněno zkontrolovat a měnit vstupní údaje, které do objednávky vložil.
> (3) Odstavce 1 a 2 se nepoužijí, pokud se smlouva uzavírá výlučně výměnou elektronické pošty nebo obdobnou individuální komunikací.“

**OZ § 1826a** (tamtéž):

> „(1) Uzavírá-li se za použití elektronických prostředků úplatná smlouva, podnikatel upozorní spotřebitele bezprostředně před tím, než učiní objednávku, jasným a výrazným způsobem na údaje podle § 1820 odst. 1 písm. a), e), o) a p).
> (2) Podnikatel zajistí, aby spotřebitel vzal při objednávce výslovně na vědomí, že se zavazuje k zaplacení. Je-li objednávka činěna použitím tlačítka nebo obdobného ovládacího prvku, musejí být označeny snadno čitelným nápisem „Objednávka zavazující k platbě“ nebo jinou odpovídající jednoznačnou formulací. Nesplní-li podnikatel tuto povinnost, je smlouva neplatná, ledaže se jí spotřebitel dovolá.“

**OZ § 1827** (tamtéž):

> „(1) Podá-li spotřebitel objednávku prostřednictvím některého prostředku komunikace na dálku, je podnikatel povinen prostřednictvím některého prostředku komunikace na dálku neprodleně potvrdit její obdržení; to neplatí při uzavírání smlouvy výlučně výměnou elektronické pošty nebo obdobnou individuální komunikací.
> (2) Uzavírá-li se smlouva za použití elektronických prostředků, poskytne podnikatel spotřebiteli v textové podobě kromě znění smlouvy i znění všeobecných obchodních podmínek.“

**OZ § 1829 odst. 1** (tamtéž):

> „(1) Spotřebitel může odstoupit od smlouvy uzavřené distančním způsobem nebo od smlouvy uzavřené mimo obchodní prostory ve lhůtě čtrnácti dnů. Není-li dále stanoveno jinak, končí lhůta uplynutím čtrnácti dnů ode dne uzavření smlouvy.“

**OZ § 1837** (celý výčet; tamtéž):

> „Spotřebitel nemůže odstoupit od smlouvy
> a) o poskytování služeb, jestliže byly v plném rozsahu poskytnuty; v případě plnění za úplatu, pouze pokud započalo s předchozím výslovným souhlasem spotřebitele před uplynutím lhůty pro odstoupení od smlouvy a podnikatel před uzavřením smlouvy poučil spotřebitele, že poskytnutím plnění zaniká právo odstoupit od smlouvy,
> b) o dodávce zboží nebo služby, jejichž cena závisí na výchylkách finančního trhu nezávisle na vůli podnikatele a k němuž může dojít během lhůty pro odstoupení od smlouvy,
> c) o dodání alkoholických nápojů, jejichž cena byla ujednána v době uzavření smlouvy s tím, že dodání je možné uskutečnit až po uplynutí třiceti dnů a jejichž skutečná hodnota závisí na výchylkách trhu nezávislých na vůli podnikatele,
> d) o dodávce zboží vyrobeného podle požadavků spotřebitele nebo přizpůsobeného jeho osobním potřebám,
> e) o dodávce zboží, které podléhá rychlé zkáze, nebo zboží s krátkou dobou spotřeby, jakož i zboží, které bylo po dodání vzhledem ke své povaze nenávratně smíseno s jiným zbožím,
> f) o neodkladné opravě nebo údržbě, která má být provedena v místě určeném spotřebitelem na jeho výslovnou žádost; to však neplatí pro provedení jiných než vyžádaných oprav či dodání jiného zboží než náhradních dílů nutných k provedení opravy nebo údržby,
> g) o dodávce zboží v zapečetěném obalu, které z důvodu ochrany zdraví nebo z hygienických důvodů není vhodné vrátit poté, co jej spotřebitel porušil,
> h) o dodávce zvukové nebo obrazové nahrávky nebo počítačového programu v zapečetěném obalu, pokud jej spotřebitel porušil,
> i) o dodávce novin, periodik nebo časopisů s výjimkou smluv o předplatném na jejich dodávání,
> j) o ubytování, přepravě zboží, nájmu dopravního prostředku, stravování nebo využití volného času, pokud má být podle smlouvy plněno k určitému datu nebo v určitém období,
> k) uzavírané na základě veřejné dražby podle jiného zákona, které může být spotřebitel fyzicky přítomen, nebo
> l) o dodání digitálního obsahu, který není dodán na hmotném nosiči, poté, co bylo započato s plněním; v případě plnění za úplatu, pokud započalo s předchozím výslovným souhlasem spotřebitele před uplynutím lhůty pro odstoupení od smlouvy, spotřebitel byl poučen, že tím právo odstoupit od smlouvy zaniká, a podnikatel mu poskytl potvrzení podle § 1824a odst. 1 a 2 nebo § 1828 odst. 3 a 4.“

**OZ § 1840 písm. a), h) a l)** (rozsah pododdílu o distančních smlouvách, § 1820–1840; tamtéž):

> „Ustanovení tohoto pododdílu se nepoužijí na smlouvu
> a) jejímž předmětem je poskytování sociálních služeb, sociálního bydlení, péče o děti a podpora osob, které se trvale nebo dočasně nacházejí v nouzové situaci,
> […]
> h) o přepravě osoby s výjimkou § 1817 a 1826a,
> […]
> l) o zájezdu s výjimkou § 1825 a 1826a, nebo
> […]“

**CRD čl. 3 odst. 3 písm. a)** (konsolidované znění k 27. 9. 2026):

> „3. Tato směrnice se nevztahuje na smlouvy:
> a) týkající se sociálních služeb, včetně oblasti sociálního bydlení, péče o děti a podpory rodin a osob, které se trvale nebo dočasně nacházejí v nouzové situaci, a to včetně dlouhodobé péče;“

**CRD bod odůvodnění 29** (původní znění, Úř. věst. L 304, 22. 11. 2011):

> „Sociální služby mají velice charakteristické rysy, které se odrážejí v příslušných odvětvových předpisech, z nichž část je stanovena na úrovni Unie a část na úrovni jednotlivých členských států. Sociální služby na jedné straně zahrnují služby pro zvlášť znevýhodněné osoby či osoby s nízkým příjmem a dále služby pro osoby a rodiny, které potřebují pomoc při provádění běžných, každodenních úkolů, a na straně druhé zahrnují služby pro všechny osoby, které mají v určité životní fázi zvláštní potřebu pomoci, podpory, ochrany či povzbuzení. K sociálním službám patří mimo jiné služby pro děti a mládež, služby na pomoc rodinám, rodičům samoživitelům a starším osobám a služby pro migrující osoby. […]“

**CRD čl. 16 písm. l)** (konsolidované znění k 27. 9. 2026):

> „Členské státy nestanoví právo odstoupit od smlouvy vymezené v článcích 9 až 15 v případě smluv uzavřených na dálku a smluv uzavřených mimo obchodní prostory, pokud jde o:
> […]
> l) poskytování ubytování k jiným než obytným účelům, přepravu zboží, pronájem vozidel, stravování nebo služby související s rekreační činností, pokud příslušná smlouva stanoví konkrétní datum nebo lhůtu plnění;“

**CRD bod odůvodnění 49** (původní znění; výňatek):

> „[…] Uplatňování práva odstoupit od smlouvy by mohlo být nevhodné také v případě určitých služeb, u nichž je na základě uzavření smlouvy vyhrazena určitá kapacita, u které by obchodník v případě uplatnění práva odstoupit od smlouvy mohl mít problémy s jejím naplněním. To by platilo například v případě provádění rezervací v hotelech nebo rezervací týkajících se rekreačních objektů, kulturních nebo sportovních akcí.“

**Zákon č. 634/1992 Sb., § 14 odst. 1 a § 20e písm. d)** (znění od 20. 8. 2025):

> „§ 14 (1) Prodávající informuje spotřebitele jasným, srozumitelným a snadno dostupným způsobem o subjektu mimosoudního řešení spotřebitelských sporů, který je pro daný typ nabízeného, prodávaného, poskytovaného nebo zprostředkovaného výrobku nebo služby věcně příslušný. Informace musí zahrnovat též internetovou adresu tohoto subjektu. Jestliže prodávající provozuje internetové stránky, uvede tyto informace i na těchto internetových stránkách. Pokud smlouva uzavřená mezi prodávajícím a spotřebitelem odkazuje na obchodní podmínky, uvede informace podle věty první a druhé rovněž v těchto obchodních podmínkách.“

> „§ 20e Subjektem mimosoudního řešení spotřebitelských sporů ve smyslu tohoto zákona je […] d) v případech, kdy není dána působnost orgánů uvedených v písmenech a) až c), Česká obchodní inspekce nebo jiný subjekt pověřený Ministerstvem průmyslu a obchodu; […]“

**Odstupné a odstoupení – OZ § 1992, § 2001, § 2005 odst. 1** (OZ, znění od 1. 1. 2026):

> „§ 1992 Odstupné. Ujednají-li si strany, že jedna z nich může závazek zrušit zaplacením odstupného, ruší se závazek zaplacením odstupného obdobně jako při odstoupení od smlouvy. Právo zrušit závazek zaplacením odstupného však nemá strana, která již, byť i jen zčásti, plnění druhé strany přijala nebo druhé straně sama plnila.“

> „§ 2001 Od smlouvy lze odstoupit, ujednají-li si to strany, nebo stanoví-li tak zákon.“

> „§ 2005 (1) Odstoupením od smlouvy zanikají v rozsahu jeho účinků práva a povinnosti stran. Tím nejsou dotčena práva třetích osob nabytá v dobré víře.“

**Smluvní pokuta – OZ § 2048 odst. 1, § 2050, § 2051** (tamtéž):

> „§ 2048 (1) Ujednají-li strany pro případ porušení smluvené povinnosti smluvní pokutu v určité výši nebo způsob, jak se výše smluvní pokuty určí, může věřitel požadovat smluvní pokutu bez zřetele k tomu, zda mu porušením utvrzené povinnosti vznikla škoda. Smluvní pokuta může být ujednána i v jiném plnění než peněžitém.“

> „§ 2050 Je-li ujednána smluvní pokuta, nemá věřitel právo na náhradu škody vzniklé z porušení povinnosti, ke kterému se smluvní pokuta vztahuje.“

> „§ 2051 Nepřiměřeně vysokou smluvní pokutu může soud na návrh dlužníka snížit s přihlédnutím k hodnotě a významu zajišťované povinnosti až do výše škody vzniklé do doby rozhodnutí porušením té povinnosti, na kterou se vztahuje smluvní pokuta. K náhradě škody, vznikne-li na ni později právo, je poškozený oprávněn do výše smluvní pokuty.“

**Podmínka a doručení – OZ § 548 odst. 1 a 2, § 570 odst. 1** (tamtéž):

> „§ 548 (1) Vznik, změnu nebo zánik práv lze vázat na splnění podmínky. Je-li zánik práva nebo povinnosti vázán na nemožnou podmínku, nepřihlíží se k ní.
> (2) Podmínka je odkládací, závisí-li na jejím splnění, zda právní následky jednání nastanou. Podmínka je rozvazovací, závisí-li na jejím splnění, zda právní následky již nastalé pominou.“

> „§ 570 (1) Právní jednání působí vůči nepřítomné osobě od okamžiku, kdy jí projev vůle dojde; zmaří-li vědomě druhá strana dojití, platí, že řádně došlo.“

**Budoucí znění (od 1. 1. 2027, novela 159/2026 Sb.) – nový OZ § 1830a odst. 1 a 2** (https://e-sbirka.gov.cz/sb/2012/89/2027-01-01; zákon č. 159/2026 Sb., „kterým se mění některé zákony v souvislosti se smlouvami o finančních službách uzavíranými na dálku“):

> „(1) Má-li spotřebitel právo odstoupit od smlouvy uzavřené distančním způsobem prostřednictvím on-line rozhraní, umožní podnikatel spotřebiteli odstoupit od smlouvy také prohlášením učiněným v on-line rozhraní použitím tlačítka nebo obdobného ovládacího prvku pro odstoupení od smlouvy.
> (2) Tlačítko nebo obdobný ovládací prvek pro odstoupení od smlouvy musí být v on-line rozhraní zobrazeny výrazným způsobem, snadno přístupné, dostupné nepřetržitě po celou lhůtu pro odstoupení od smlouvy a musí být označeny snadno čitelným nápisem „Odstoupit od smlouvy“ nebo jinou odpovídající jednoznačnou formulací.“

#### Výklad

*Výklad, ne znění zákona.*

**a) Je spolek ve vztahu k rodiči „podnikatel“?**

- Podle § 420 odst. 1 je podnikatelem ten, kdo jedná „se záměrem činit tak soustavně za účelem dosažení zisku“. Spolek nesmí mít podnikání jako hlavní činnost (§ 217 odst. 1). Tábor za cenu pokrývající náklady pořádaný dobrovolníky tak podle odst. 1 podnikáním být nemusí.
- Pro ochranu spotřebitele je ale rozhodující širší § 420 odst. 2: „každá osoba, která uzavírá smlouvy související s vlastní obchodní, výrobní nebo obdobnou činností“. Unijní pojem obchodníka (CRD čl. 2 bod 2) je podle SDEU „funkční“. Zisková nebo nezisková povaha organizace podle SDEU „není relevantní“ (C‑147/16, bod 51; rozsudek se týká směrnice 93/13, kterou provádějí § 1813–1815). Spolek, který každý rok veřejně nabízí placenou službu (14 dní pobytu, doprava, strava) neurčitému okruhu rodičů za 5000 Kč, tedy podle mého výkladu **s vysokou pravděpodobností** spadá pod § 420 odst. 2. Smlouva s rodičem pak je spotřebitelská smlouva (§ 1810).
- Doporučení: navrhnout proces tak, jako by spotřebitelská smlouva byla. Náklady jsou malé (texty a jedno tlačítko) a riziko opačného posouzení je vysoké (neplatnost smlouvy podle § 1826a odst. 2, nepřihlížení ke stornu jako zneužívajícímu ujednání).
- § 421 odst. 1 se na spolek nevztahuje (zápis má ve spolkovém rejstříku, ne v obchodním). Domněnka podle § 421 odst. 2 by platila, kdyby měl spolek živnostenské oprávnění. To jsem neověřoval (otevřená otázka).

**b) Distanční smlouva, informační povinnosti a e‑commerce.**

- Online rezervace je smlouva uzavřená „prostředkem komunikace na dálku“ (§ 1820). Před odesláním musí rodič vidět údaje podle § 1811 odst. 2 a § 1820 odst. 1. Prakticky jde o: totožnost a kontakty spolku, popis služby, celkovou cenu, způsob platby a splatnost, termín plnění, storno podmínky, údaj, že zákonné právo odstoupit do 14 dnů nemá (§ 1820 odst. 1 písm. l), existenci práv z vadného plnění a ADR (ČOI).
- Dále technické kroky, uložení smlouvy a možnost opravit chyby (§ 1826). Bezprostředně před odesláním musí rodič vidět shrnutí služby, ceny a doby (§ 1826a odst. 1). Tlačítko musí být označeno „Objednávka zavazující k platbě“ nebo jednoznačným ekvivalentem, jinak je smlouva neplatná, ledaže se jí spotřebitel dovolá (§ 1826a odst. 2). Takovým ekvivalentem může být podle mého výkladu „Závazně přihlásit a zaplatit 5 000 Kč“; slovo „Rezervovat“ samo nestačí.
- Po odeslání: neprodlené potvrzení o obdržení (§ 1827 odst. 1) a potvrzení o uzavřené smlouvě v textové podobě (§ 1824a odst. 1). E‑mail s PDF smlouvy a obchodních podmínek splní i § 1827 odst. 2, protože e‑mail i PDF jsou trvalý nosič podle § 1819. Zobrazení v profilu samo o sobě textovou podobou být nemusí.
- Informace o ADR (§ 14 zákona 634/1992 Sb.): ČOI podle § 20e písm. d), s internetovou adresou, na webu i v obchodních podmínkách. Konkrétní URL ADR stránky ČOI jsem neověřoval.
- Sdělené údaje se stávají obsahem smlouvy (§ 1822). Texty na webu proto musí odpovídat smlouvě.

**c) Právo odstoupit do 14 dnů (§ 1829) a výjimka (§ 1837 písm. j).**

- Tábor je smlouva o „ubytování […], stravování nebo využití volného času“, která má být plněna „v určitém období“ (např. 1.–14. 8.). Podle § 1837 písm. j) proto rodič **nemá** zákonné právo odstoupit do 14 dnů bez udání důvodu. Odpovídá to CRD čl. 16 písm. l) a bodu odůvodnění 49 (rezervovaná kapacita). Spolek o tom musí rodiče předem informovat (§ 1820 odst. 1 písm. l).
- Smluvní storno podmínky jsou proto jediným „odstoupením“, které rodič má (vedle obecných důvodů, např. podstatného porušení smlouvy spolkem podle § 2002).
- Nové tlačítko „Odstoupit od smlouvy“ podle § 1830a (od 1. 1. 2027) se podle textu („Má-li spotřebitel právo odstoupit …“) týká jen zákonného práva na odstoupení. Na tábor se podle mého výkladu nevztahuje. Funkci v profilu je ale lepší pojmenovat např. „Zrušit přihlášku (storno)“, aby nevznikal dojem, že jde o zákonné odstoupení bez poplatku.

**d) Nejasnost § 1840 písm. a) („péče o děti“).**

- Pododdíl o distančních smlouvách (§ 1820–1840) se podle § 1840 písm. a) nepoužije na smlouvy o „péči o děti“. Ta výjimka pochází z CRD čl. 3 odst. 3 písm. a), kde jde o „sociální služby, včetně […] péče o děti“. Bod odůvodnění 29 mezi sociální služby řadí i „služby pro děti a mládež“ a výslovně i služby „poskytované soukromými subjekty“.
- Zda je letní tábor „péčí o děti“ v tomto smyslu, nebo spíš službou „využití volného času“ (§ 1837 písm. j), z textů jednoznačně neplyne. Podle mého výkladu je pravděpodobnější druhé, protože jde o rekreační pobyt, ne o sociální službu. Tento výklad jsem neověřil v judikatuře.
- Prakticky na tom nezáleží, pokud spolek splní povinnosti podle § 1820–1827 dobrovolně. Obecná ustanovení § 1810–1819 (informace, zneužívající ujednání) platí v každém případě.

**e) Jak právně uchopit storno.**

- Storno podmínky jsou smluvní právo rodiče odstoupit (§ 2001) a sjednaná částka, kterou si spolek ponechá, je odstupné. Smluvní pokuta podle § 2048 je sankce „pro případ porušení smluvené povinnosti“. Rodič, který přihlášku zruší podle storno podmínek, ale nic neporušuje. Pojem „smluvní pokuta“ proto na storno nesedí a není vhodné ho ve smlouvě používat.
- § 1992 věta druhá říká, že právo zrušit závazek odstupným nemá strana, která už „byť i jen zčásti […] druhé straně sama plnila“, tedy rodič, který zaplatil. Jak se toto pravidlo uplatní na storno podmínky, kde se běžně platí předem, z textu zákona neplyne. Podle mého výkladu je ustanovení dispozitivní (§ 1 odst. 2) a smlouva má výslovně říct, že rodič může odstoupit kdykoli před zahájením tábora **i po zaplacení**. Ověřit s právníkem.
- Odstoupení je jednostranné právní jednání. Působí, jakmile dojde spolku (§ 570 odst. 1). **Rozhodný den pro výši vratky je proto den, kdy žádost dojde** (časové razítko v aplikaci nebo doručení e‑mailu), ne den, kdy ji hlavní vedoucí „potvrdí“ v administraci.

**f) Přiměřenost a zakázaná ujednání.**

- Výše odstupného není „hlavní předmět závazku“, takže podléhá testu § 1813 (významná nerovnováha v rozporu s poctivostí). Stupnice 100 / 50 / 25 / 0 % vratky je jasná a předem známá, což je dobře. Riziko vidím u 0 % od 1. 7. v situaci, kdy spolek místo obsadí náhradníkem nebo ušetří náklady (strava, jízdenka): spolek by pak dostal zaplaceno dvakrát. Doporučuji doplnit pravidlo o náhradníkovi (viz návrh znění v části 4.9).
- Pro zájezdy zákon přiměřenost výslovně váže na „očekávané úspory nákladů“ a „příjmy z náhradního využití“ (§ 2533 odst. 2, otázka 6). I mimo režim zájezdu je to podle mého výkladu rozumné měřítko pro § 1813.
- Pokud spolek tábor zruší, musí vrátit vše zaplacené (§ 1814 odst. 1 písm. c, e). Spolek nesmí mít právo odstoupit „bez důvodu“, pokud ho rodič nemá (písm. d). Zánik přihlášky při nezaplacení nebo při nedodání zdravotních dokladů je odstoupení **z důvodu**, takže je v pořádku. Musí ale být ve smlouvě.
- Současný text storno podmínek je nejasný v tom, zda „30 % při vážných zdravotních důvodech“ znamená vratku 30 %, nebo storno poplatek 30 %. Nejasnost se vyloží ve prospěch rodiče (§ 1812 odst. 1). Ve smlouvě proto pište vždy „vrátíme X % ceny“.

**g) Smí být vratka „individuální“ podle uvážení vedoucího vedle pevné stupnice?**

- Pevná stupnice ve smlouvě je **minimum, na které má rodič nárok**. Od ustanovení na ochranu spotřebitele se nelze odchýlit v jeho neprospěch (§ 1812 odst. 2). Ujednání, které by vedoucímu dovolilo vrátit **méně**, než říká stupnice, nebo určit vratku „podle uvážení“ bez dolní hranice, by podle mého výkladu bylo zneužívající. Rodič by byl vázán, zatímco plnění spolku by záviselo na jeho vůli (§ 1814 odst. 1 písm. b, g, j), a ke klauzuli by se nepřihlíželo (§ 1815).
- Vrátit dobrovolně **více**, než říká stupnice (např. u nemoci, náhradníka nebo jiné vážné situace), spolek může vždy, protože je to ve prospěch spotřebitele.
- Z toho plyne pro text smlouvy:
  1. pevná stupnice jako garantované minimum vratky;
  2. samostatný řádek pro zdravotní důvody s garantovaným minimem (dnes 30 %) a s tím, jak se dokládají;
  3. výslovná věta, že spolek může v jednotlivých případech vrátit víc a že vratka nikdy nebude nižší než podle stupnice;
  4. lhůta pro vrácení peněz a způsob vrácení (na účet, ze kterého platba přišla).
- Rozhodnutí „víc než minimum“ je dobrovolné plnění nad rámec smlouvy. Kvůli rovnému přístupu a důvěře doporučuji zveřejnit kritéria (nemoc, náhradník, sourozenec), i když to zákon podle nalezených textů nevyžaduje.

#### Novely 2022–2026

- **Zákon č. 374/2022 Sb.** (mění zákon o ochraně spotřebitele a OZ; vyhlášen 7. 12. 2022, účinný od 6. 1. 2023) přepsal téměř celý spotřebitelský díl OZ. Ověřil jsem to porovnáním znění k 1. 1. 2022, 5. 1. 2023, 6. 1. 2023 a 9. 11. 2026. Všechny změny citovaných ustanovení nastaly ke dni 6. 1. 2023. Mezi 6. 1. 2023 a 9. 11. 2026 se citovaná ustanovení OZ už nezměnila. Hlavní změny:
  - § 1811 odst. 2 rozšířen (adresa sídla, telefon, celková cena, čas plnění, stížnosti). Odst. 3 nově vylučuje mimo jiné smlouvu o zájezdu a o přepravě osoby.
  - § 1812 odst. 2: doplněno „v neprospěch spotřebitele“.
  - § 1813–1815: místo „zakázaných/nepřiměřených“ ujednání nově „zneužívající“ ujednání. Nový § 1813 odst. 2 a rozšířený výčet § 1814 (nově písm. e, i–p a odst. 2).
  - § 1817 (výslovný souhlas s další platbou nelze dovodit z předvyplněné volby), § 1819 (definice textové podoby jako trvalého nosiče).
  - § 1820 přepsán (nový výčet písm. a–s, včetně písm. f o personalizované ceně a písm. l o neexistenci práva na odstoupení).
  - § 1822 a § 1824 změněny. Nový § 1824a (potvrzení o smlouvě v textové podobě) a nový § 1826a (tlačítko „Objednávka zavazující k platbě“, neplatnost smlouvy).
  - § 1828–1837 změněny. § 1837 písm. j) dříve zněl: „o ubytování, dopravě, stravování nebo využití volného času, pokud podnikatel tato plnění poskytuje v určeném termínu“. Dnes zní: „o ubytování, přepravě zboží, nájmu dopravního prostředku, stravování nebo využití volného času, pokud má být podle smlouvy plněno k určitému datu nebo v určitém období“.
  - § 1840: dříve odst. 2 (zájezd s výjimkou § 1824 a 1827), dnes písm. l) „o zájezdu s výjimkou § 1825 a 1826a“. Písm. a) („péče o děti“) zůstalo beze změny.
- **Zákon č. 429/2022 Sb.** (autorský zákon a související) je ve stejných verzích, citovaná ustanovení nemění.
- **Budoucí změna – zákon č. 159/2026 Sb.** (účinný od 1. 1. 2027): nový § 1830a (tlačítko „Odstoupit od smlouvy“, jen kde spotřebitel má právo odstoupit) a nové znění § 1820 odst. 1 písm. i). § 1840 písm. f) („o finanční službě s výjimkou § 1830a“) se tábora netýká.
- OZ § 217, 419–421, 548, 570, 1725, 1758, 1767, 1992, 2001–2005, 2048–2052: beze změny 2022–2026 (ověřeno).
- Zákon 634/1992 Sb. § 2 odst. 1 písm. g): mezi zněním účinným od 1. 7. 2020 a současným zněním se změnil (dříve „…činnost, která je určena k nabídce spotřebiteli…“). Kterou novelou, jsem neověřoval. Podle historie verzí zákona připadá v úvahu 374/2022 Sb. (6. 1. 2023).

### 6. Zájezd / cestovní služby

#### Citace

**OZ § 2521** (https://e-sbirka.gov.cz/sb/2012/89/2026-01-01, ve stavu k 9. 11. 2026, znění účinné od 1. 1. 2026 do 31. 12. 2026):

> „(1) Smlouvou o zájezdu se pořadatel zavazuje obstarat pro zákazníka zájezd a zákazník se zavazuje zaplatit celkovou cenu.
> (2) Zájezdem je soubor služeb cestovního ruchu podle zákona upravujícího některé podmínky podnikání a výkon některých činností v oblasti cestovního ruchu.“

**OZ § 2523 odst. 1** (tamtéž):

> „(1) Za pořadatele se považuje ten, kdo nabízí zájezd veřejnosti nebo skupině osob podnikatelským způsobem, a to i prostřednictvím třetí osoby. Za pořadatele se považuje také podnikatel, který předává údaje o zákazníkovi dalšímu podnikateli podle zákona upravujícího některé podmínky podnikání a výkon některých činností v oblasti cestovního ruchu.“

**OZ § 2548** (tamtéž):

> „Zájezdem podle tohoto dílu není soubor služeb cestovního ruchu poskytnutý podnikateli za účelem jeho dalšího podnikání ani soubor služeb cestovního ruchu, jehož nabídka a poskytnutí není podnikáním.“

**Zákon č. 159/1999 Sb., § 1 odst. 2** (https://e-sbirka.gov.cz/sb/1999/159/2021-03-01, ve stavu k 9. 11. 2026, znění účinné od 1. 3. 2021, bez konce):

> „(2) Tento zákon se nevztahuje na zájezdy nebo spojené cestovní služby
> a) na dobu kratší než 24 hodin, jestliže nezahrnují nocleh,
> b) jejichž nabízení, prodej nebo zprostředkování není činností vykonávanou podnikatelským způsobem, nebo
> c) zakoupené osobou na základě rámcové smlouvy o pořádání pracovních cest souvisejících s její obchodní činností, podnikáním nebo povoláním.“

**Zákon č. 159/1999 Sb., § 1a** (tamtéž):

> „Službou cestovního ruchu je
> a) doprava zákazníka,
> b) ubytování, které není součástí dopravy a není určeno k účelům bydlení,
> c) nájem automobilu, motocyklu nebo jiného motorového vozidla, nebo
> d) jiná služba z oblasti cestovního ruchu, která není ze své podstaty součástí některé ze služeb cestovního ruchu uvedených v písmenu a), b) nebo c), zejména prodej vstupenek na kulturní nebo sportovní události, pořádání výletů, prohlídek s průvodcem, prodej skipasů nebo nájem sportovního vybavení.“

**Zákon č. 159/1999 Sb., § 1b odst. 1 (úvod a písm. a) a odst. 2** (tamtéž):

> „(1) Zájezdem je soubor alespoň dvou různých typů služeb cestovního ruchu podle § 1a pro účely téže cesty nebo pobytu, pokud
> a) soubor těchto služeb je nabízen jediným podnikatelem, případně je sestaven na žádost nebo podle výběru zákazníka ještě před uzavřením jediné smlouvy o zájezdu, nebo
> […]
> (2) Zájezdem není soubor jednoho typu služby cestovního ruchu uvedené v § 1a písm. a), b) nebo c) s jednou nebo více službami cestovního ruchu uvedenými v § 1a písm. d), pokud tyto služby
> a) nepředstavují významnou část zájezdu, přičemž se má za to, že významnou část zájezdu představují v případě, kdy tvoří alespoň 25 % celkové ceny zájezdu, a nejsou inzerovány jako podstatná část zájezdu a ani ji jiným způsobem nepředstavují, nebo
> b) jsou vybrány a zakoupeny až po zahájení poskytování některého z typů služeb cestovního ruchu uvedených v § 1a písm. a), b) nebo c).“

**Zákon č. 159/1999 Sb., § 2 odst. 1 a § 6 odst. 1** (tamtéž):

> „§ 2 (1) Cestovní kanceláří je podnikatel, který je na základě státního povolení k provozování živnosti (dále jen „koncese“)4) oprávněn sestavovat služby cestovního ruchu pro účely zájezdu, nabízet a prodávat zájezdy podle § 1b odst. 1 nebo zprostředkovávat spojené cestovní služby podle § 1c odst. 1.“

> „§ 6 (1) Cestovní kancelář je povinna sjednat pojištění záruky pro případ úpadku nebo bankovní záruku pro případ úpadku, na základě kterých vzniká zákazníkovi cestovní kanceláře právo na plnění v případech, kdy cestovní kancelář z důvodu svého úpadku
> a) neposkytne zákazníkovi repatriaci,
> b) nevrátí zákazníkovi zaplacenou zálohu nebo cenu zájezdu včetně ceny zaplacené za poukaz na zájezd v případě neuskutečnění zájezdu, nebo
> c) nevrátí zákazníkovi rozdíl mezi zaplacenou cenou zájezdu a cenou částečně poskytnutého zájezdu v případě, že se zájezd uskutečnil pouze zčásti.“

**Zákon č. 455/1991 Sb., živnostenský zákon, § 2** (https://e-sbirka.gov.cz/sb/1991/455/2026-07-01, ve stavu k 9. 11. 2026, znění účinné od 1. 7. 2026 do 31. 12. 2026):

> „Živností je soustavná činnost provozovaná samostatně, vlastním jménem, na vlastní odpovědnost, za účelem dosažení zisku a za podmínek stanovených tímto zákonem.“

**Směrnice (EU) 2015/2302, čl. 2 odst. 2** (https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32015L2302, Úř. věst. L 326, 11. 12. 2015; české znění používá pro „zájezd“ pojem „souborné služby“):

> „2. Tato směrnice se nepoužije na souborné služby a spojené cestovní služby:
> a) na dobu kratší než 24 hodin, jestliže nezahrnují nocleh;
> b) nabízené nebo zprostředkovávané příležitostně, na neziskovém základě a pouze omezené skupině cestujících;
> c) zakoupené na základě obecné smlouvy o pořádání pracovních cest mezi obchodníkem a jinou fyzickou či právnickou osobou, která jedná za účelem souvisejícím s její obchodní činností, podnikáním, řemeslem nebo povoláním.“

**Směrnice (EU) 2015/2302, čl. 3 body 7 a 8** (tamtéž):

> „7) „obchodníkem“ fyzická nebo právnická osoba, bez ohledu na to, zda je v soukromém nebo veřejném vlastnictví, která jedná, i prostřednictvím jiné osoby jednající jejím jménem nebo v její prospěch, za účelem, který lze považovat za její obchodní činnost, podnikání, řemeslo nebo povolání v souvislosti se smlouvami, na které se vztahuje tato směrnice, ať už vystupuje jako pořadatel, prodejce, obchodník zprostředkovávající spojené cestovní služby nebo poskytovatel cestovních služeb;
> 8) „pořadatelem“ obchodník, který kombinuje a prodává nebo nabízí k prodeji souborné služby, ať už bezprostředně, či prostřednictvím jiného obchodníka, anebo společně s jiným obchodníkem, nebo obchodník, který předává údaje o cestujícím jinému obchodníkovi v souladu s bodem 2 písm. b) podbodem v);“

**Směrnice (EU) 2015/2302, bod odůvodnění 19** (tamtéž):

> „Vzhledem k tomu, že u krátkodobých cest potřeba ochrany cestujících tolik nevyvstává, a aby byli obchodníci ušetřeni zbytečné zátěže, neměla by se směrnice vztahovat na cesty trvající méně než 24 hodin, které nezahrnují ubytování, ani na souborné služby či spojené cestovní služby nabízené nebo zprostředkované příležitostně a na neziskovém základě pouze omezenému počtu cestujících. Do druhé jmenované skupiny mohou spadat například cesty, které pouze několikrát ročně organizují charitativní organizace, sportovní kluby nebo školy pro své členy a nejsou nabízeny široké veřejnosti. Náležité informace o této výjimce by měly být veřejně zpřístupněny, aby se zajistilo, že obchodníci a cestující budou řádně informováni o skutečnosti, že se tato směrnice na uvedené souborné služby nebo spojené cestovní služby nevztahuje.“

**Směrnice (EU) 2026/1024, čl. 1 bod 3 písm. b) a čl. 3 odst. 1** (https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32026L1024, Úř. věst. L, 8. 5. 2026):

> „b) odstavec 2 se nahrazuje tímto:
> „2. Tato směrnice se nevztahuje na:
> a) souborné služby na dobu kratší než 24 hodin, jestliže nezahrnují nocleh;
> b) souborné služby nabízené příležitostně, na neziskovém základě a pouze omezené skupině cestujících;
> c) souborné služby zakoupené na základě obecné smlouvy o pořádání pracovních cest […].““

> „1. Členské státy do 29. září 2028 přijmou a zveřejní právní a správní předpisy nezbytné pro dosažení souladu s touto směrnicí. Neprodleně o nich uvědomí Komisi.
> Použijí tyto předpisy ode dne 29. března 2029.“

**Důvodová zpráva k vládnímu návrhu, z něhož vznikl zákon č. 111/2018 Sb.** (sněmovní tisk 12/0, VIII. volební období, s. 46, „K bodu 1 (§ 1)“, https://www.psp.cz/sqw/text/orig2.sqw?idd=132902):

> „Vymezuje se působnost zákona negativním způsobem. Stanovení toho, na co se zákon nevztahuje, vyplývá z požadavků čl. 2 směrnice. Tak jako v platné právní úpravě jsou z působnosti zákona vyjmuty zájezdy (a nově i SCS) na dobu kratší 24 hodin, jestliže nezahrnují nocleh, a zájezdy (SCS), jejichž nabízení, prodej nebo zprostředkování není prováděno podnikatelským způsobem.“

**MMR – časté dotazy „Zájezd, spojené cestovní služby – Modelové příklady“, otázka „Je pořádání dětských táborů zájezdem?“** (https://mmr.gov.cz/cs/caste-dotazy/cestovni-ruch/zajezd,-spojene-cestovni-sluzby-–-modelove-priklad, datum vydání na stránce neuvedeno, přístup 9. 11. 2026):

> „Aby se jednalo o zájezd, musí vždy jít o soubor (kombinaci) alespoň dvou různých služeb cestovního ruchu podle § 1a zákona č. 159/1999 Sb. Přitom není rozhodné místo pobytu (zda v ČR nebo v zahraničí). […]“

> „V praxi pak půjde o nepřeberné množství služeb, které se mohou týkat relaxace, sportu, zábavy či zdraví (např. wellness pobyty). Sportovní či kulturní program či pořádání výletů včetně průvodcovské činnosti, které jsou v rámci táborů realizovány, pak představují významnou část zájezdu (tj. tvoří alespoň 25 % celkové ceny zájezdu) nebo jsou inzerovány jako podstatná část zájezdu nebo ji jiným způsobem představují. Potom kombinací ubytování a uváděných služeb cestovního ruchu vzniká zájezd.“

> „Bude-li činnost spočívající v pořádání dětských táborů vykazovat jak znaky zájezdu ve smyslu § 1b odst. 1 zákona č. 159/1999 Sb. (bude se jednat o soubor alespoň dvou různých typů služeb cestovního ruchu – v posuzovaném případě je to ubytování a další služby cestovního ruchu, kterými jsou sportovní či kulturní program či pořádání výletů včetně průvodcovské činnosti), tak i znaky živnostenského podnikání ve smyslu § 2 živnostenského zákona, bude nezbytné pro provozování takové činnosti disponovat živnostenským oprávněním pro provozování koncesované živnosti "Provozování cestovní kanceláře – pořádání zájezdů".“

Na téže stránce, otázka „Vztahuje se zákon na všechny zájezdy (SCS)?“:

> „Zákon č. 159/1999 Sb. se nevztahuje na zájezdy nebo spojené cestovní služby v případě, že jsou poskytnuty na dobu kratší než 24 hodin, jestliže nezahrnují nocleh, pokud jejich nabízení, prodej nebo zprostředkování není činností vykonávanou podnikatelským způsobem, nebo jsou zakoupené osobou na základě rámcové smlouvy o pořádání pracovních cest souvisejících s její obchodní činností, podnikáním nebo povoláním.“

**Pokud by šlo o zájezd: OZ § 2533, § 2535, § 2536a, § 2525 odst. 1, § 2526, § 2549** (OZ, znění od 1. 1. 2026):

> „§ 2533 (1) Zákazník může před zahájením zájezdu od smlouvy odstoupit vždy, avšak pořadatel jen tehdy, byl-li zájezd zrušen, anebo porušil-li zákazník svou povinnost.
> (2) Je-li ujednáno odstupné, musí být jeho výše přiměřená. Přiměřenost odstupného se odvíjí od doby mezi okamžikem odstoupení od smlouvy a okamžikem zahájení zájezdu s ohledem na očekávané úspory nákladů a na příjmy z náhradního využití služeb cestovního ruchu. Není-li ujednáno odstupné, odpovídá jeho výše ceně zájezdu snížené o úspory nákladů a o příjmy z náhradního využití služeb cestovního ruchu. Na žádost zákazníka pořadatel výši odstupného odůvodní.“

> „§ 2535 Zákazník má právo odstoupit od smlouvy před zahájením zájezdu bez zaplacení odstupného, jestliže v místě určení cesty nebo pobytu nebo jeho bezprostředním okolí nastaly nevyhnutelné a mimořádné okolnosti, které mají významný dopad na poskytování zájezdu nebo na přepravu osob do místa určení cesty nebo pobytu. V takovém případě má zákazník právo na vrácení veškerých uhrazených plateb za zájezd, nemá však právo na náhradu škody.“

> „§ 2536a Při odstoupení od smlouvy pořadatel vrátí bez zbytečného odkladu, nejpozději do čtrnácti dnů po ukončení závazku ze smlouvy, veškeré platby uhrazené zákazníkem nebo v jeho prospěch za zájezd, v případech stanovených tímto zákonem pak snížené o odstupné za předčasné ukončení závazku ze smlouvy.“

> „§ 2525 (1) Pořadatel vydá zákazníkovi při uzavření smlouvy či bezprostředně po jejím uzavření doklad o smlouvě (potvrzení o zájezdu) v textové podobě.“

> „§ 2526 Spolu s potvrzením o zájezdu vydá pořadatel zákazníkovi doklad o sjednaném pojištění pro případ úpadku vystavený pojistitelem nebo doklad o bankovní záruce pro případ úpadku vystavený bankou nebo zahraniční bankou.“

> „§ 2549 K ujednáním odchylujícím se od ustanovení tohoto dílu v neprospěch zákazníka se nepřihlíží. To platí i v případě, že se zákazník vzdá práva.“

**MMR a ČOI, „Práva spotřebitelů v oblasti zájezdů a dalších služeb cestovního ruchu v souvislosti s onemocněním COVID-19“, aktualizace 16. 9. 2020, s. 5** (https://mmr.gov.cz/getmedia/6f61a177-eebd-4e78-a18e-a0f67d29d422/Prava-spotrebitelu-v-oblasti-zajezdu-a-dalsich-sluzeb-cestovniho-ruchu_16092020.aspx; dokument sám uvádí, že „[d]oporučení obsažená v tomto materiálu vyjadřují právní názor ČOI a MMR, nejsou však právně závazná“):

> „Příklad: Zákazník zájezd zruší z důvodu nemoci, úrazu, neočekávaných pracovních povinností, či pouze z toho důvodu, že se mu na dovolenou přestane chtít jet. V takovém případě je zákazník povinen odstupné zaplatit.“

#### Výklad

*Výklad, ne znění zákona.*

1. **Tábor MaléDivy má věcné znaky zájezdu.** Je to soubor alespoň dvou typů služeb cestovního ruchu (§ 1a): doprava vlakem (písm. a), ubytování ve stanech (písm. b) a podle MMR i program a výlety (písm. d). Jde o tentýž pobyt za jednu cenu. MMR výslovně píše, že kombinací ubytování a táborového programu „vzniká zájezd“.
2. **Rozhodující je, zda spolek jedná „podnikatelským způsobem“.** Zákon č. 159/1999 Sb. se nevztahuje na zájezdy, jejichž nabízení „není činností vykonávanou podnikatelským způsobem“ (§ 1 odst. 2 písm. b). OZ za zájezd nepovažuje soubor služeb, „jehož nabídka a poskytnutí není podnikáním“ (§ 2548). Za pořadatele považuje jen toho, kdo nabízí zájezd „podnikatelským způsobem“ (§ 2523 odst. 1). Definice v § 1b odst. 1 písm. a) navíc mluví o souboru nabízeném „jediným podnikatelem“. Povinnost mít koncesi CK MMR váže na to, zda činnost vykazuje „znaky živnostenského podnikání ve smyslu § 2 živnostenského zákona“, tedy mimo jiné „za účelem dosažení zisku“.
3. **Pro MaléDivy z toho podle mého výkladu plyne:** pokud spolek tábor pořádá bez záměru dosáhnout zisku (cena pokrývá náklady, přebytky jdou jen na spolkovou činnost podle § 217 odst. 3, vedoucí jsou dobrovolníci), **nejde o zájezd podle zákona 159/1999 Sb. ani podle OZ**. Spolek pak nepotřebuje koncesi CK a nemusí mít pojištění proti úpadku (§ 6). Storno se neřídí § 2533 a násl., ale obecnou úpravou smluv a ochrany spotřebitele (otázka 5). Aby to šlo doložit, doporučuji mít kalkulaci ceny (náklady/účastník) a účetnictví, ze kterého je vidět, že tábor není ziskový.
4. **Riziko a nejistota.** Směrnice vyjímá jen akce, které jsou nabízeny „příležitostně, na neziskovém základě **a** pouze omezené skupině cestujících“. Bod odůvodnění 19 jako příklad uvádí akce „pro své členy“, které „nejsou nabízeny široké veřejnosti“. Tábor MaléDivy je ale každoročně veřejně nabízen na webu komukoli. Česká transpozice používá jiné kritérium („podnikatelským způsobem“), které podmínku omezené skupiny neobsahuje. Důvodová zpráva tvrdí, že výjimka „vyplývá z požadavků čl. 2 směrnice“. Soud by mohl český pojem vykládat eurokonformně a užší výjimku směrnice do něj promítnout. Z nalezených pramenů neplyne, jak by rozhodl. Judikaturu k táborům jsem nehledal a neověřoval. Pro jistotu: ověřit u MMR (odbor cestovního ruchu, info@mmr.gov.cz) nebo u právníka a nenazývat tábor v nabídce „zájezdem“.
5. **Pokud by šlo o zájezd,** spolek by potřeboval koncesi CK (§ 2 odst. 1 zák. 159/1999 Sb.), pojištění záruky pro případ úpadku (§ 6) a potvrzení o zájezdu se všemi náležitostmi (§ 2525–2528) a s dokladem o pojištění (§ 2526). Musel by používat formuláře podle vyhlášky č. 122/2018 Sb. (zmiňuje ji MMR; text vyhlášky jsem neověřoval). Storno by se řídilo § 2533: odstupné musí být přiměřené s ohledem na úspory a náhradní využití a na žádost se musí odůvodnit. Při nevyhnutelných a mimořádných okolnostech (§ 2535) se vrací vše a peníze je nutné vrátit do 14 dnů (§ 2536a). Od těchto pravidel se nelze odchýlit v neprospěch zákazníka (§ 2549). Ani zájezdové právo ale nemoc dítěte nepovažuje za důvod k odstoupení zdarma (MMR/ČOI 2020: při nemoci „je zákazník povinen odstupné zaplatit“). Zvýhodnění nemoci je tedy dobrovolný bonus spolku.
6. Nezávisle na tom, zda jde o zájezd, je smlouva podle otázky 5 pravděpodobně spotřebitelská. Pojmy „podnikatel pro účely ochrany spotřebitele“ (§ 420 odst. 2) a „podnikatelským způsobem“ (§ 2523, § 2548, zák. 159/1999 Sb.) nejsou totožné. Ten první je širší. Jak přesně se k sobě vztahují u neziskového pořadatele, je otevřená otázka pro právníka.

#### Novely 2022–2026

- Zákon č. 159/1999 Sb.: od 1. 3. 2021 žádná novela, žádné budoucí znění v e-Sbírce. Znění § 1, § 1a, § 1b, § 2 a § 6 k 1. 1. 2022 je totožné se současným (ověřeno). V Poslanecké sněmovně leží poslanecký návrh novely (sněmovní tisk 106/0, předložen 10. 2. 2026; vláda vyslovila nesouhlas, tisk 106/1, 10. 3. 2026; stav k 9. 11. 2026 před 1. čtením, https://www.psp.cz/sqw/historie.sqw?o=10&t=106). Podle textu návrhu se týká hlavně sdílení údajů o krátkodobém ubytování. Výjimku pro nepodnikatelské zájezdy podle prohledání textu neupravuje.
- OZ § 2521–2549: novela 374/2022 Sb. (od 6. 1. 2023) změnila mimo jiné § 2524 (nový odst. 2 o tom, že sdělené údaje jsou obsahem smlouvy), § 2525 odst. 5, § 2530 (zrušen odst. 3 o pozdním oznámení zvýšení ceny; lhůtu dnes upravuje jen § 2530a odst. 1), § 2531 („nevýznamná změna“), § 2534 a § 2549 (dříve „jsou neplatná“, dnes „se nepřihlíží“; § 2549a zrušen a sloučen). § 2521, 2523, 2533, 2535, 2536, 2536a a 2548 se 2022–2026 nezměnily (ověřeno).
- Živnostenský zákon § 2: beze změny 2022–2026 (ověřeno).
- Směrnice 2015/2302 byla změněna směrnicí **(EU) 2026/1024** (vyhlášena 8. 5. 2026). Výjimka v čl. 2 odst. 2 písm. b) zůstává věcně stejná (jen přeformulována na „souborné služby nabízené příležitostně, na neziskovém základě a pouze omezené skupině cestujících“). Členské státy ji musí provést do 29. 9. 2028 a použít od 29. 3. 2029. EUR-Lex u směrnice 2015/2302 uvádí ještě změnu směrnicí (EU) 2025/2647 (nahrazení čl. 7 odst. 2 písm. g); obsah jsem neověřoval, výjimky se podle seznamu změn netýká.

### 7. GDPR (nařízení (EU) 2016/679) a zákon č. 110/2019 Sb.

#### Citace

**GDPR čl. 2 odst. 1** (konsolidované znění, stav k 9. 11. 2026):
> „Toto nařízení se vztahuje na zcela nebo částečně automatizované zpracování osobních údajů a na neautomatizované zpracování těch osobních údajů, které jsou obsaženy v evidenci nebo do ní mají být zařazeny.“

**GDPR čl. 4 bod 1:**
> „„osobními údaji“ veškeré informace o identifikované nebo identifikovatelné fyzické osobě (dále jen „subjekt údajů“); identifikovatelnou fyzickou osobou je fyzická osoba, kterou lze přímo či nepřímo identifikovat, zejména odkazem na určitý identifikátor, například jméno, identifikační číslo, lokační údaje, síťový identifikátor nebo na jeden či více zvláštních prvků fyzické, fyziologické, genetické, psychické, ekonomické, kulturní nebo společenské identity této fyzické osoby;“

**GDPR čl. 4 bod 2** (ve znění opravy C1 z roku 2018):
> „„zpracováním“ jakákoliv operace nebo soubor operací, které jsou prováděny s osobními údaji nebo soubory osobních údajů pomocí či bez pomoci automatizovaných postupů, jako je shromáždění, zaznamenání, uspořádání, strukturování, uložení, přizpůsobení nebo pozměnění, vyhledání, nahlédnutí, použití, zpřístupnění přenosem, šíření nebo jakékoliv jiné zpřístupnění, seřazení či zkombinování, omezení, výmaz nebo zničení;“

**GDPR čl. 4 bod 6:**
> „„evidencí“ jakýkoliv strukturovaný soubor osobních údajů přístupných podle zvláštních kritérií, ať již je centralizovaný, decentralizovaný, nebo rozdělený podle funkčního či zeměpisného hlediska;“

**GDPR čl. 4 bod 11:**
> „„souhlasem“ subjektu údajů jakýkoli svobodný, konkrétní, informovaný a jednoznačný projev vůle, kterým subjekt údajů dává prohlášením či jiným zjevným potvrzením své svolení ke zpracování svých osobních údajů;“

**GDPR čl. 4 bod 15:**
> „„údaji o zdravotním stavu“ osobní údaje týkající se tělesného nebo duševního zdraví fyzické osoby, včetně údajů o poskytnutí zdravotních služeb, které vypovídají o jejím zdravotním stavu;“

**GDPR čl. 5 odst. 1 písm. b), c), e):**
> „b) shromažďovány pro určité, výslovně vyjádřené a legitimní účely a nesmějí být dále zpracovávány způsobem, který je s těmito účely neslučitelný; […] („účelové omezení“);
> c) přiměřené, relevantní a omezené na nezbytný rozsah ve vztahu k účelu, pro který jsou zpracovávány („minimalizace údajů“);
> […]
> e) uloženy ve formě umožňující identifikaci subjektů údajů po dobu ne delší, než je nezbytné pro účely, pro které jsou zpracovávány; osobní údaje lze uložit po delší dobu, pokud se zpracovávají výhradně pro účely archivace ve veřejném zájmu, pro účely vědeckého či historického výzkumu nebo pro statistické účely podle čl. 89 odst. 1, a to za předpokladu provedení příslušných technických a organizačních opatření požadovaných tímto nařízením s cílem zaručit práva a svobody subjektu údajů („omezení uložení“);“

**GDPR čl. 5 odst. 2:**
> „Správce odpovídá za dodržení odstavce 1 a musí být schopen toto dodržení souladu doložit („odpovědnost“).“

**GDPR čl. 6 odst. 1 písm. a), b), c), f)** (písm. b ve znění opravy C2 z roku 2021):
> „Zpracování je zákonné, pouze pokud je splněna nejméně jedna z těchto podmínek a pouze v odpovídajícím rozsahu:
> a) subjekt údajů udělil souhlas se zpracováním svých osobních údajů pro jeden či více konkrétních účelů;
> b) zpracování je nezbytné pro splnění smlouvy, jejíž smluvní stranou je subjekt údajů, nebo za účelem přijetí opatření na žádost subjektu údajů před uzavřením smlouvy;
> c) zpracování je nezbytné pro splnění právní povinnosti, která se na správce vztahuje;
> […]
> f) zpracování je nezbytné pro účely oprávněných zájmů příslušného správce či třetí strany, kromě případů, kdy před těmito zájmy mají přednost zájmy nebo základní práva a svobody subjektu údajů vyžadující ochranu osobních údajů, zejména pokud je subjektem údajů dítě.“

**GDPR čl. 7 odst. 4:**
> „Při posuzování toho, zda je souhlas svobodný, musí být důsledně zohledněna skutečnost, zda je mimo jiné plnění smlouvy, včetně poskytnutí služby, podmíněno souhlasem se zpracováním osobních údajů, které není pro plnění dané smlouvy nutné.“

**GDPR čl. 8 odst. 1 a 3:**
> „1. Pokud se použije čl. 6 odst. 1 písm. a) v souvislosti s nabídkou služeb informační společnosti přímo dítěti, je zpracování osobních údajů dítěte zákonné, je-li dítě ve věku nejméně 16 let. Je-li dítě mladší 16 let, je takové zpracování zákonné pouze tehdy a do té míry, pokud byl tento souhlas vyjádřen nebo schválen osobou, která vykonává rodičovskou zodpovědnost k dítěti.
> Členské státy mohou pro uvedené účely právním předpisem stanovit nižší věk, ne však nižší než 13 let.
> […]
> 3. Odstavcem 1 není dotčeno obecné smluvní právo členských států, například pravidla týkající se platnosti, uzavírání nebo účinků smlouvy vzhledem k dítěti.“

**Zákon č. 110/2019 Sb., § 7** (znění účinné od 1. 11. 2026; text paragrafu je shodný se zněním z roku 2019):
> „Dítě nabývá způsobilosti k udělení souhlasu se zpracováním osobních údajů v souvislosti s nabídkou služeb informační společnosti přímo jemu dovršením patnáctého roku věku.“

**GDPR čl. 9 odst. 1:**
> „Zakazuje se zpracování osobních údajů, které vypovídají o rasovém či etnickém původu, politických názorech, náboženském vyznání či filozofickém přesvědčení nebo členství v odborech, a zpracování genetických údajů, biometrických údajů za účelem jedinečné identifikace fyzické osoby a údajů o zdravotním stavu či o sexuálním životě nebo sexuální orientaci fyzické osoby.“

**GDPR čl. 9 odst. 2 písm. a), c), f), h), i)** (písm. h ve znění opravy C2: odkaz na „odstavci 3“ místo původního „odstavci 4“):
> „Odstavec 1 se nepoužije, pokud jde o některý z těchto případů:
> a) subjekt údajů udělil výslovný souhlas se zpracováním těchto osobních údajů pro jeden nebo více stanovených účelů, s výjimkou případů, kdy právo Unie nebo členského státu stanoví, že zákaz uvedený v odstavci 1 nemůže být subjektem údajů zrušen;
> […]
> c) zpracování je nutné pro ochranu životně důležitých zájmů subjektu údajů nebo jiné fyzické osoby v případě, že subjekt údajů není fyzicky nebo právně způsobilý udělit souhlas;
> […]
> f) zpracování je nezbytné pro určení, výkon nebo obhajobu právních nároků nebo pokud soudy jednají v rámci svých soudních pravomocí;
> […]
> h) zpracování je nezbytné pro účely preventivního nebo pracovního lékařství, pro posouzení pracovní schopnosti zaměstnance, lékařské diagnostiky, poskytování zdravotní nebo sociální péče či léčby nebo řízení systémů a služeb zdravotní nebo sociální péče na základě práva Unie nebo členského státu nebo podle smlouvy se zdravotnickým pracovníkem a při splnění podmínek a záruk uvedených v odstavci 3;
> i) zpracování je nezbytné z důvodů veřejného zájmu v oblasti veřejného zdraví, jako je ochrana před vážnými přeshraničními zdravotními hrozbami nebo zajištění přísných norem kvality a bezpečnosti zdravotní péče a léčivých přípravků nebo zdravotnických prostředků, na základě práva Unie nebo členského státu, které stanoví odpovídající a zvláštní opatření pro zajištění práv a svobod subjektu údajů, zejména služebního tajemství;“

**GDPR čl. 9 odst. 3** (ve znění opravy C2):
> „Osobní údaje uvedené v odstavci 1 mohou být zpracovávány pro účely uvedené v odst. 2 písm. h), jsou-li tyto údaje zpracovány pracovníkem vázaným služebním tajemstvím podle práva Unie nebo členského státu nebo pravidel stanovených příslušnými vnitrostátními orgány nebo na jeho odpovědnost nebo jinou osobou rovněž vázanou povinností mlčenlivosti podle práva Unie nebo členského státu nebo pravidel stanovených příslušnými vnitrostátními orgány.“

**GDPR čl. 13 odst. 1 a 2** (odst. 2 písm. c–e ve znění opravy C2):
> „1. Pokud se osobní údaje týkající se subjektu údajů získávají od subjektu údajů, poskytne správce v okamžiku získání osobních údajů subjektu údajů tyto informace:
> a) totožnost a kontaktní údaje správce a jeho případného zástupce;
> b) případně kontaktní údaje případného pověřence pro ochranu osobních údajů;
> c) účely zpracování, pro které jsou osobní údaje určeny, a právní základ pro zpracování;
> d) oprávněné zájmy správce nebo třetí strany v případě, že je zpracování založeno na čl. 6 odst. 1 písm. f);
> e) případné příjemce nebo kategorie příjemců osobních údajů;
> f) případný úmysl správce předat osobní údaje do třetí země nebo mezinárodní organizaci a existenci či neexistenci rozhodnutí Komise o odpovídající ochraně nebo, v případech předání uvedených v článcích 46 nebo 47 nebo čl. 49 odst. 1 druhém pododstavci, odkaz na vhodné záruky a prostředky k získání kopie těchto údajů nebo informace o tom, kde byly tyto údaje zpřístupněny.
> 2. Vedle informací uvedených v odstavci 1 poskytne správce subjektu údajů v okamžiku získání osobních údajů tyto další informace, jsou-li nezbytné pro zajištění spravedlivého a transparentního zpracování:
> a) doba, po kterou budou osobní údaje uloženy, nebo není-li ji možné určit, kritéria použitá pro stanovení této doby;
> b) existence práva požadovat od správce přístup k osobním údajům týkajícím se subjektu údajů, jejich opravu nebo výmaz, popřípadě omezení zpracování, a vznést námitku proti zpracování, jakož i práva na přenositelnost údajů;
> c) pokud je zpracování založeno na čl. 6 odst. 1 písm. a) nebo čl. 9 odst. 2 písm. a), existence práva odvolat kdykoli souhlas, aniž je tím dotčena zákonnost zpracování založeného na souhlasu před jeho odvoláním;
> d) existence práva podat stížnost u dozorového úřadu;
> e) skutečnost, zda poskytování osobních údajů je zákonným či smluvním požadavkem, nebo požadavkem, který je nutný pro uzavření smlouvy, a zda má subjekt údajů povinnost osobní údaje poskytnout, a ohledně možných důsledků neposkytnutí těchto údajů;
> f) skutečnost, že dochází k automatizovanému rozhodování, včetně profilování, uvedenému v čl. 22 odst. 1 a 4, a přinejmenším v těchto případech smysluplné informace týkající se použitého postupu, jakož i významu a předpokládaných důsledků takového zpracování pro subjekt údajů.“

**GDPR čl. 21 odst. 2, 3 a 4:**
> „2. Pokud se osobní údaje zpracovávají pro účely přímého marketingu, má subjekt údajů právo vznést kdykoli námitku proti zpracování osobních údajů, které se ho týkají, pro tento marketing, což zahrnuje i profilování, pokud se týká tohoto přímého marketingu.
> 3. Pokud subjekt údajů vznese námitku proti zpracování pro účely přímého marketingu, nebudou již osobní údaje pro tyto účely zpracovávány.
> 4. Subjekt údajů je na právo uvedené v odstavcích 1 a 2 výslovně upozorněn a toto právo je uvedeno zřetelně a odděleně od jakýchkoli jiných informací, a to nejpozději v okamžiku první komunikace se subjektem údajů.“

**GDPR čl. 22 odst. 1, 2 a 3** (relevantní pro automatické propadnutí rezervace):
> „1. Subjekt údajů má právo nebýt předmětem žádného rozhodnutí založeného výhradně na automatizovaném zpracování, včetně profilování, které má pro něho právní účinky nebo se ho obdobným způsobem významně dotýká.
> 2. Odstavec 1 se nepoužije, pokud je rozhodnutí:
> a) nezbytné k uzavření nebo plnění smlouvy mezi subjektem údajů a správcem údajů;
> […]
> 3. V případech uvedených v odst. 2 písm. a) a c) provede správce údajů vhodná opatření na ochranu práv a svobod a oprávněných zájmů subjektu údajů, alespoň práva na lidský zásah ze strany správce, práva vyjádřit svůj názor a práva napadnout rozhodnutí.“

**GDPR čl. 28 odst. 1** (ve znění opravy C1):
> „Pokud má být zpracování provedeno za správce, využije správce pouze ty zpracovatele, kteří poskytují dostatečné záruky zavedení vhodných technických a organizačních opatření tak, aby dané zpracování splňovalo požadavky tohoto nařízení a aby byla zajištěna ochrana práv subjektu údajů.“

**GDPR čl. 30 odst. 1 a 5** (odst. 5 ve znění opravy C2):
> „1. Každý správce a jeho případný zástupce vede záznamy o činnostech zpracování, za něž odpovídá. Tyto záznamy obsahují všechny tyto informace:
> a) jméno a kontaktní údaje správce a případného společného správce, zástupce správce a pověřence pro ochranu osobních údajů;
> b) účely zpracování;
> c) popis kategorií subjektů údajů a kategorií osobních údajů;
> d) kategorie příjemců, kterým byly nebo budou osobní údaje zpřístupněny, včetně příjemců ve třetích zemích nebo mezinárodních organizacích;
> e) informace o případném předání osobních údajů do třetí země nebo mezinárodní organizaci, včetně identifikace této třetí země či mezinárodní organizace, a v případě předání podle čl. 49 odst. 1 druhého pododstavce doložení vhodných záruk;
> f) je-li to možné, plánované lhůty pro výmaz jednotlivých kategorií údajů;
> g) je-li to možné, obecný popis technických a organizačních bezpečnostních opatření uvedených v čl. 32 odst. 1.
> […]
> 5. Povinnosti uvedené v odstavcích 1 a 2 se nepoužijí pro podnik nebo organizaci zaměstnávající méně než 250 osob, ledaže zpracování, které provádí, pravděpodobně představuje riziko pro práva a svobody subjektů údajů, zpracování není příležitostné, nebo zahrnuje zpracování zvláštních kategorií údajů uvedených v čl. 9 odst. 1 nebo osobních údajů týkajících se odsouzení v trestních věcech a trestných činů uvedených v článku 10.“

**GDPR čl. 32 odst. 1** (písm. d ve znění opravy C2):
> „S přihlédnutím ke stavu techniky, nákladům na provedení, povaze, rozsahu, kontextu a účelům zpracování i k různě pravděpodobným a různě závažným rizikům pro práva a svobody fyzických osob, provedou správce a zpracovatel vhodná technická a organizační opatření, aby zajistili úroveň zabezpečení odpovídající danému riziku, případně včetně:
> a) pseudonymizace a šifrování osobních údajů;
> b) schopnosti zajistit neustálou důvěrnost, integritu, dostupnost a odolnost systémů a služeb zpracování;
> c) schopnosti obnovit dostupnost osobních údajů a přístup k nim včas v případě fyzických či technických incidentů;
> d) procesu pravidelného testování, posuzování a hodnocení účinnosti zavedených technických a organizačních opatření pro zajištění zabezpečení zpracování.“

**GDPR čl. 35 odst. 1, 3 a 4** (odst. 1 a 4 ve znění opravy C1, odst. 3 písm. b ve znění opravy C2):
> „1. Pokud je pravděpodobné, že určitý druh zpracování, zejména při využití nových technologií, bude mít s přihlédnutím k povaze, rozsahu, kontextu a účelům zpracování za následek vysoké riziko pro práva a svobody fyzických osob, provede správce před zpracováním posouzení vlivu zamýšlených operací zpracování na ochranu osobních údajů. Pro soubor podobných operací zpracování, které představují podobné riziko, může stačit jedno posouzení.
> […]
> 3. Posouzení vlivu na ochranu osobních údajů podle odstavce 1 je nutné zejména v těchto případech:
> a) systematické a rozsáhlé vyhodnocování osobních aspektů týkajících se fyzických osob, které je založeno na automatizovaném zpracování, včetně profilování, a na němž se zakládají rozhodnutí, která vyvolávají ve vztahu k fyzickým osobám právní účinky nebo mají na fyzické osoby podobně závažný dopad;
> b) rozsáhlé zpracování zvláštních kategorií údajů uvedených v čl. 9 odst. 1 nebo osobních údajů týkajících se odsouzení v trestních věcech a trestných činů uvedených v článku 10; nebo
> c) rozsáhlé systematické monitorování veřejně přístupných prostorů.
> 4. Dozorový úřad sestaví a zveřejní seznam druhů operací zpracování, které podléhají požadavku na posouzení vlivu na ochranu osobních údajů podle odstavce 1. Dozorový úřad uvedené seznamy předá sboru uvedenému v článku 68.“

**Zákon č. 110/2019 Sb., § 10** (znění účinné od 1. 11. 2026; shodné se zněním z roku 2019):
> „Správce nemusí provádět posouzení vlivu zpracování na ochranu osobních údajů před jeho zahájením, pokud mu právní předpis stanoví povinnost takové zpracování osobních údajů provést.“

**GDPR čl. 37 odst. 1** (písm. c ve znění opravy C2):
> „Správce a zpracovatel jmenují pověřence pro ochranu osobních údajů v každém případě, kdy:
> a) zpracování provádí orgán veřejné moci či veřejný subjekt, s výjimkou soudů jednajících v rámci svých soudních pravomocí;
> b) hlavní činnosti správce nebo zpracovatele spočívají v operacích zpracování, které kvůli své povaze, svému rozsahu nebo svým účelům vyžadují rozsáhlé pravidelné a systematické monitorování subjektů údajů; nebo
> c) hlavní činnosti správce nebo zpracovatele spočívají v rozsáhlém zpracování zvláštních kategorií údajů uvedených v článku 9 nebo osobních údajů týkajících se odsouzení v trestních věcech a trestných činů uvedených v článku 10.“

**GDPR recitál 38** (Úř. věst. L 119, 4. 5. 2016):
> „Děti zasluhují zvláštní ochranu osobních údajů, protože si mohou být méně vědomy dotčených rizik, důsledků a záruk a svých práv v souvislosti se zpracováním osobních údajů. Tato zvláštní ochrana by se měla zejména vztahovat na používání osobních údajů dětí pro účely marketingu nebo vytváření osobnostních či uživatelských profilů a shromažďování osobních údajů týkajících se dětí při využívání služeb nabízených přímo dětem. […]“

**GDPR recitál 75 (výňatek):**
> „Různě pravděpodobná a závažná rizika pro práva a svobody fyzických osob mohou vyplynout ze zpracování osobních údajů, které by mohlo vést k fyzické, hmotné nebo nehmotné újmě, zejména v případech, kdy […] jsou zpracovávány genetické údaje či údaje o zdravotním stavu […], kdy jsou zpracovávány osobní údaje zranitelných osob, především dětí, nebo kdy je zpracováván velký objem osobních údajů a zpracování se dotýká velkého počtu subjektů údajů.“

**GDPR recitál 91 (výňatek):**
> „[…] Zpracování osobních údajů by nemělo být považováno za zpracování velkého rozsahu, pokud se jedná o zpracování osobních údajů pacientů nebo klientů jednotlivými lékaři, zdravotníky nebo právníky. V takových případech by posouzení vlivu na ochranu osobních údajů nemělo být povinné.“

**ÚOOÚ, Seznam druhů operací zpracování (ne)podléhajících požadavku na posouzení vlivu na ochranu osobních údajů, verze 1.0** (PDF bez data vydání; pozitivní seznam „upraven a schválen na základě stanoviska Sboru pro ochranu osobních údajů ze dne 25. září 2018“, negativní seznam na základě stanoviska „ze dne 10. července 2019“), https://uoou.gov.cz/media/profesional/seznam-operaci-zpracovani-nepodlehajicich-pozadavku-na-dpia.pdf. Stránka ÚOOÚ k DPIA (https://uoou.gov.cz/profesional/metodiky-a-doporuceni-pro-spravce/posouzeni-vlivu-na-ochranu-osobnich-udaju) ho k 9. 11. 2026 stále uvádí jako platný materiál.

Pravidlo vyhodnocení (s. 6):
> „Zařazení mezi zpracování s vysokým rizikem pro práva a svobody subjektů údajů se stanoví tak, že:
> ▪ pokud úroveň dvou a více charakteristik zasáhne mezi kritické, potom se DPIA zpracovává,
> ▪ pokud jedna úroveň zasáhne mezi kritické a zároveň nejméně pět charakteristik dosáhne úrovně významné, potom se DPIA rovněž zpracovává,
> ▪ každá charakteristika se započítává jen jednou (nejvyšší dosaženou) úrovní“

Charakteristika 2 (s. 8–9), úroveň „KRITICKÉ ÚDAJE“ (v PDF červeně):
> „2.1.2 Zpracování zahrnuje vedení osobních údajů o rasovém nebo etnickém původu, o politických názorech, o náboženském vyznání, o filozofickém přesvědčení, o členství v odborech, o zdravotním stavu, o sexuálním životě a sexuální orientaci fyzické osoby, […]“

úroveň „VÝZNAMNÉ ÚDAJE“ (v PDF modře):
> „2.2.3 Jedinečné identifikační údaje (zpracování zahrnuje údaje: jméno subjektu (společně jméno, příjmení, tituly, datum narození), RČ, číslo sociálního pojištění, číslo zdravotního pojištění, číslo OP, číslo pasu, číslo ŘP, AIFO apod.).“

Charakteristika 3 (s. 9), úroveň „OMEZENÁ ZRANITELNOST“ (v PDF modře, tj. významná; „STÁLÁ ZRANITELNOST“ je červeně):
> „3.2.1 Časově omezená zranitelnost (subjekty jsou zařaditelné jako členové vymezené skupiny podle toho, zda jde o migranty, nemocné, staré lidi, děti, mladistvé apod.).“

Charakteristika 4, malý rozsah (s. 11):
> „o do 5000 subjektů údajů nebo méně než 0,5 ‰ populace ČR nebo dotčených států,
> o a/nebo do 2 přistupujících osob/zaměstnanců správce,
> o a/nebo s 1-4 místy zpracování/pobočkami,
> o a úroveň nejméně obce z hlediska původu/umístění subjektů údajů.“

Obecné pravidlo z Pokynů WP248, jak ho ÚOOÚ shrnuje (s. 2):
> „Dle Pokynů ve většině případů může správce údajů zpracování, které splňuje dvě z výše uvedených obecných kritérií, považovat za zpracování, pro něž se vyžaduje posouzení vlivu na ochranu osobních údajů.“

(Mezi 9 kritérii WP248 jsou podle téhož dokumentu mimo jiné „4. provádí se zpracování citlivých údajů nebo údajů vysoce osobní povahy“ a „7. provádí se zpracování údajů týkajících se zranitelných subjektů údajů“.)

Negativní seznam, bod 3 (s. 4):
> „Zpracování (operace zpracování) osobních údajů zákazníků prováděné v celém rozsahu na území České republiky, týkající se obchodní činnosti (prodeje a poskytování služeb, včetně pořádání soutěží a zasílání newsletterů), prováděné pouze v českém jazyce2, pokud neobsahuje zpracování zvláštních kategorií osobních údajů, hodnocení, bodování nebo systematické monitorování subjektů údajů (s výjimkou dle bodu 4 seznamu).“

Poznámka pod negativním seznamem (s. 5):
> „Správce také nemusí provádět posouzení vlivu na ochranu osobních údajů před zahájením zpracování, pokud mu právní předpis stanoví povinnost konkrétní zpracování osobních údajů provést (§ 10 zákona č. 110/2019 Sb., o zpracování osobních údajů).“

**ÚOOÚ, Q&A „DPIA – Posouzení vlivu na ochranu osobních údajů“** (https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/posouzeni-vlivu-na-ochranu-osobnich-udaju, bez data), k vztahu § 10 zák. 110/2019 a čl. 35 odst. 10 GDPR:
> „Podle zásady nadřazenosti, kdy má evropské právo vyšší váhu než vnitrostátní právní předpisy členských států, lze dovodit, že výjimka na zpracování Posouzení vlivu u některých právních předpisů omezena dikcí obecného nařízení tak, že platí pouze v případech, kdy posouzení vlivu na ochranu osobních údajů bylo součástí návrh předpisu, v jiných případech je správce povinen posouzení vlivu na ochranu osobních údajů i u zpracování osobních údajů upravených právním předpisem vypracovat.“

a k oprávněnému zájmu:
> „Doporučené u zpracování osobních údajů na základě oprávněného zájmu.“

**ÚOOÚ, Q&A „Činnosti spolků, sportovních klubů a obdobných zájmových sdružení“** (https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/cinnosti-spolku-sportovnich-klubu-a-obdobnych-zajmovych-sdruzeni, bez data):
> „Ne, poskytování služeb osobám, které nejsou členy spolku (např. charita), se děje na smluvním základě, bez ohledu na to, zda je sjednáno písemně či nikoliv, jedná se o zpracování dle GDPR. Souhlas se zpracováním údajů proto nelze vyžadovat. Náplni poskytované služby však vždy musí obsahově odpovídat zpracování údajů (např. vedení evidence a záznamů o klientech), klienty je třeba o zpracování řádným a přiměřeným způsobem informovat (zejména důvodech vyžadování a způsobech zpracování, vč. předávání údajů).“

> „Činnost malého spolku nebude spadat pod činnosti uvedené v článku 37 odst. 1 písm. a), b) a c) GDPR, na základě kterých vzniká správci povinnost jmenovat pověřence pro ochranu osobních údajů. Takový spolek není orgánem veřejné moci ani veřejným subjektem ani zpravidla neprovádí zpracování vyžadující rozsáhlé pravidelné a systematické monitorování subjektů údajů ani rozsáhlé zpracování zvláštních kategorií údajů uvedených v článku 9 a osobních údajů týkajících se rozsudků v trestních věcech a trestných činů uvedených v článku 10 GDPR.“

**ÚOOÚ, Q&A „Vyžadování souhlasu“** (https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/vyzadovani-souhlasu, bez data):
> „Souhlas se zpracováním osobních údajů není potřebný v řadě životních situací, nemůže být právním důvodem pro zpracování údajů ve všech následujících případech:
> smluvní vztah se subjektem údajů (typicky prodej zboží, poskytování služeb),
> plnění právní povinnosti správce nebo realizace jeho oprávněného zájmu,
> plnění úkolu prováděného ve veřejném zájmu.
> V těchto případech je zpracování osobních údajů prováděno bez souhlasu subjektu údajů a souhlas nesmí být vyžadován.“

> „Souhlas se zpracováním osobních údajů tak lze udělit i přes internet, ovšem za podmínky, že bude zpětně prokazatelný, tj. správce bude schopen dostát své povinnosti uvedené v GDPR, která mu stanovuje povinnost doložit udělení souhlasu subjektu údajů se zpracováním jeho osobních údajů.“

**ÚOOÚ, novinka „Praxe s nadbytečným vyžadováním souhlasů ve školství přetrvává“** (2. 10. 2019, https://uoou.gov.cz/praxe-s-nadbytecnym-vyzadovanim-souhlasu-ve-skolstvi-pretrvava); týká se škol, ale jmenuje i přihlášky na akce a potvrzení o bezinfekčnosti:
> „Běžným důvodem zpracování osobních údajů může také být plnění smlouvy. V těchto případech je potřebné věnovat pozornost přihlašovacím formulářům, tiskopisům a přiloženým informacím, určeným rodičům a dalším zákonným zástupcům dětí. Informace musí být formulovány jasným a srozumitelným způsobem, osvětlujícím, k čemu budou osobní údaje používány. Jedná se zejména o případy:
> […]
> Přihlašování do kroužků, na akce školy (výlety apod.)
> […]
> Doložení potvrzení o bezinfekčnosti a evidence“

**Stanovisko nebo FAQ ÚOOÚ přímo k přihláškám na tábory a ke zdravotním údajům dětí na táborech:** nenalezeno (hledání na uoou.gov.cz, Q&A sekce „Činnosti spolků…“, „Školství“, „Zdravotnictví“, „Vyžadování souhlasu“, „DPIA“). K táborům ÚOOÚ výslovně publikuje jen odpověď k fotografiím (viz bod 12b).

#### Opravy českého znění (corrigenda) a citovaná místa

| Citované místo | Oprava | Co se změnilo |
|---|---|---|
| čl. 4 bod 2 | C1 (Úř. věst. L 127, 23. 5. 2018, s. 2) | stylistické přeformulování definice „zpracování“ (původně „operace nebo soubor operací s osobními údaji …, který je prováděn …“) |
| čl. 6 odst. 1 písm. b) | C2 (Úř. věst. L 74, 4. 3. 2021, s. 35) | původně „nebo pro provedení opatření přijatých před uzavřením smlouvy na žádost tohoto subjektu údajů“ |
| čl. 7 odst. 3; čl. 9 odst. 2 písm. h) a odst. 3; čl. 13 odst. 2 písm. c)–e); čl. 30 odst. 5; čl. 32 odst. 1 písm. d) a odst. 2–3; čl. 35 odst. 3 písm. b) a odst. 9; čl. 37 odst. 1 písm. c) | C2 | mj. v čl. 9 odst. 2 písm. h) odkaz „odstavci 4“ → „odstavci 3“; v čl. 30 odst. 5 a čl. 37 „rozsudků v trestních věcech“ → „odsouzení v trestních věcech“ |
| čl. 28 odst. 1; čl. 35 odst. 1 a 4; čl. 37 odst. 1 písm. c) | C1 | znění opraveno opravou C1 (jednotlivé změny jsem nerozebíral, citace jsou v opraveném znění) |
| recitály 38, 47, 75, 91; čl. 2, 4 body 1, 6, 11, 15, čl. 5, čl. 6 odst. 1 písm. a, c, f, čl. 8, čl. 9 odst. 1 a odst. 2 písm. a, c, f, i, čl. 13 odst. 1, čl. 21, čl. 22 | žádná | — |

Citace výše jsou vždy v opraveném znění.

#### Výklad

*Následující text je výklad, ne citace zákona.*

**a) Je přechodné držení údajů v paměti serveru kvůli vygenerování PDF „zpracováním“?** Ano. Čl. 4 bod 2 zahrnuje „jakoukoliv operaci“, výslovně „shromáždění“, „použití“ i „uložení“, bez jakékoli minimální doby. Čl. 2 odst. 1 se vztahuje na „zcela nebo částečně automatizované zpracování“. Jakmile tedy rodič odešle údaje (např. alergie) na server spolku, aby z nich server vytiskl PDF, spolek je shromažďuje a používá jako správce, i když je hned nezapíše do databáze. Platí pak všechny povinnosti včetně čl. 9 (údaje o zdravotním stavu), čl. 13 (informace) a čl. 32 (zabezpečení; logy, chybová hlášení, reverzní proxy a zálohy mohou údaje nechtěně uchovat). Kdyby se PDF generovalo jen v prohlížeči rodiče a data by server nikdy neopustila, spolek by je podle mého výkladu nezískal ani nezpracoval. Rodič by si je jen sám vytiskl a spolek by je dostal až na papíře. To je technicky nejčistší varianta, pokud se „předvyplněné PDF“ bude vůbec dělat. Navržený proces zdravotní údaje online nesbírá, takže tato otázka vzniká jen u případného předvyplňování anamnézy.

**b) Papírové dokumenty spadají pod GDPR také.** Šanon s přihláškami, anamnézami a prohlášeními seřazený podle jmen dětí je „evidence“ (čl. 4 bod 6), takže GDPR se na něj vztahuje (čl. 2 odst. 1). Přesun na papír neodstraňuje povinnosti podle čl. 9, 13, 30 a 32, jen snižuje technická rizika online systému.

**c) Právní tituly (výklad, přiřazení podle údajů):**

| Údaje | Titul čl. 6 | Výjimka čl. 9 | Poznámka |
|---|---|---|---|
| Rodič: jméno, kontakt, adresa, potvrzení smlouvy a storno podmínek, log souhlasu se smlouvou | 6/1/b | — | Rodič je smluvní stranou. Souhlas podle čl. 6/1/a se nevyžaduje a podle ÚOOÚ „nesmí být vyžadován“. |
| Dítě: jméno, datum narození, bydliště | 6/1/b, pokud rodič uzavírá smlouvu jménem dítěte jako zákonný zástupce; jinak 6/1/f (plnění smlouvy s rodičem). Pro seznam účastníků a ohlášení počtu dětí také 6/1/c (§ 8 odst. 3, § 11 odst. 1 písm. e) zák. 258/2000) | — | Kdo je smluvní stranou, musí určit text smlouvy (otázka 4, výklad bod 6: doporučeno rodič jako objednatel). ÚOOÚ u přihlášek na akce a kroužky uvádí jako běžný titul „plnění smlouvy“. |
| Platby (jméno a účet plátce, VS, částka, datum), vratky | 6/1/b a 6/1/c (zák. 563/1991) | — | Banka (Fio) je vůči plátci samostatný správce, ne zpracovatel spolku. |
| Prohlášení o bezinfekčnosti, posudek, výpis z posudku, zdravotnický deník | 6/1/c (§ 9 odst. 3, § 11 odst. 1 písm. b, c, e zák. 258/2000) | Nejspíš 9/2/i (veřejné zdraví na základě zákona 258/2000) nebo 9/2/h ve spojení s čl. 9 odst. 3. Výklad je nejistý, viz níže. | Žádné ustanovení zákona 258/2000 výslovně neříká, která výjimka čl. 9 platí. Výklad by měl potvrdit právník. |
| Dobrovolná táborová anamnéza nad rámec posudku (alergie, léky, plavání, „jiné sdělení“) | 6/1/a nebo 6/1/b | 9/2/a, výslovný souhlas rodiče | Souhlas musí být svobodný (čl. 7 odst. 4). Pokud tábor anamnézu podmiňuje účastí, musí umět vysvětlit, proč je pro plnění smlouvy nutná (otázka 3: žádný předpis ji nevyžaduje). Pro předání údajů lékaři nebo záchrance v akutní situaci také 9/2/c. |
| Lékařské potvrzení u storna | 6/1/b (smluvní storno ujednání) | 9/2/f („určení, výkon nebo obhajobu právních nároků“), případně 9/2/a | I potvrzení bez diagnózy je údaj o zdravotním stavu (čl. 4 bod 15: „vypovídají o jejím zdravotním stavu“), takže čl. 9 platí i pro ně. |
| Kontakty loňských rodičů a přednostní oslovení | 6/1/f (recitál 47) | — | Viz bod 10. Podle čl. 21 odst. 2–4 je nutné výslovné upozornění na právo námitky. |
| Fotografie | viz 12b | — | — |

K čl. 9 u posudku a prohlášení: písm. h) předpokládá „poskytování zdravotní … péče“ a podle odst. 3 zpracování osobou vázanou služebním tajemstvím nebo povinností mlčenlivosti „podle práva Unie nebo členského státu“. Táborový „zdravotník“ podle § 11 odst. 1 písm. a) zák. 258/2000 může být i absolvent kurzu první pomoci, který zdravotnickým pracovníkem není. Písm. i) (veřejné zdraví) vyžaduje právo, které „stanoví odpovídající a zvláštní opatření“. Zákon 258/2000 stanoví účel, rozsah (výpis „závěru posudku“), vrácení a lhůtu 6 měsíců, což lze za taková opatření považovat. Jde o výklad a měl by ho potvrdit právník.

**d) Čl. 8 GDPR a § 7 zák. 110/2019 se na rezervaci nevztahují.** Oba se týkají jen *souhlasu* (čl. 6/1/a) u služby informační společnosti nabízené *přímo dítěti*. Rezervace je smlouva s rodičem a nestojí na souhlasu. Věková hranice 15 let tedy pro rezervaci nehraje roli. Čl. 8 odst. 3 navíc výslovně ponechává smluvní právo stranou. Pokud by spolek někdy chtěl, aby si dítě samo (např. 15leté) založilo účet a souhlasilo s něčím online, hranice 15 let podle § 7 by se uplatnila.

**e) Informační povinnost (čl. 13).** Informace se dávají „v okamžiku získání“: online před odesláním rezervace a na papíře jako příloha formulářů (anamnéza, prohlášení), pokud je rodič ještě nemá (čl. 13 odst. 4). Osnovu obsahu navrhuje část 4.9.

**f) Záznamy o činnostech zpracování (čl. 30).** Výjimka pro organizace pod 250 osob podle čl. 30 odst. 5 se nepoužije, pokud zpracování „není příležitostné“ nebo „zahrnuje zpracování zvláštních kategorií údajů“. Tábor se pořádá každý rok a spolek pracuje s údaji o zdravotním stavu (prohlášení, výpisy z posudků, anamnéza, zdravotnický deník, lékařská potvrzení u storna). Podle mého výkladu tedy spolek záznamy o činnostech zpracování vést musí, stačí krátký písemný nebo elektronický dokument.

**g) DPIA (čl. 35).** Jde o výklad a výsledek není jednoznačný:
- Online část bez zdravotních údajů a bez RČ: žádná charakteristika ze seznamu ÚOOÚ nedosahuje kritické úrovně. Děti jsou podle bodu 3.2.1 „významné“, malý rozsah podle bodu 4.3 „nízký“. **DPIA nevychází jako povinná.** Pokud by se ponechalo RČ, je podle bodu 2.2.3 také jen „významné“.
- Papírová část se zdravotními údaji dětí: zdravotní údaje jsou podle bodu 2.1.2 „kritické“, děti podle bodu 3.2.1 „významné“, rozsah je malý. Podle parametrického seznamu ÚOOÚ to je jedna kritická charakteristika a méně než pět významných, takže **DPIA povinná není**. Podle obecného pravidla WP248 („dvě kritéria“: citlivé údaje + zranitelné subjekty) by se ale DPIA „ve většině případů“ dělala. Čl. 35 odst. 3 písm. b) nedopadá, protože nejde o „rozsáhlé“ zpracování (srov. recitál 91).
- U zpracování, které ukládá zákon (výpis z posudku, prohlášení, zdravotnický deník podle § 11 zák. 258/2000), lze použít § 10 zák. 110/2019. ÚOOÚ však v Q&A zastává užší výklad: výjimka platí jen tehdy, pokud bylo DPIA součástí legislativního procesu (čl. 35 odst. 10). U zákona z roku 2000 to zjevně neplatí.
- **Doporučení:** sepsat krátké (1–2 strany) posouzení rizik zdravotních údajů dětí na papíře i v e-mailu, včetně balančního testu pro 6/1/f (ÚOOÚ to u oprávněného zájmu doporučuje). Náklad je malý a pokryje obě čtení.

**h) Pověřenec (čl. 37).** Podle ÚOOÚ malý spolek pověřence jmenovat nemusí. Tábor pro desítky dětí není „rozsáhlé“ zpracování zvláštních kategorií jako *hlavní činnost* (srov. recitál 91). Pověřenec tedy není potřeba.

**i) Minimalizace u lékařského potvrzení pro storno.** Účel je doložit, že storno má „vážný zdravotní důvod“ podle smlouvy. Podle čl. 5 odst. 1 písm. c) stačí potvrzení bez diagnózy, např.: *„Potvrzuji, že [jméno dítěte], nar. [datum], se ze zdravotních důvodů nemůže zúčastnit akce v termínu [od–do]. Datum, razítko a podpis lékaře.“* Diagnóza, léčba ani zpráva z vyšetření pro tento účel nezbytné nejsou. I takové potvrzení je ale údaj o zdravotním stavu (čl. 4 bod 15), takže platí čl. 9 (9/2/f) a čl. 32: posílat ho na schránku s kontrolovaným přístupem, nepřeposílat, po rozhodnutí smazat. Do administrace stačí zapsat jen „storno ze zdravotních důvodů, doloženo lékařským potvrzením ze dne …, vratka … Kč“. Pokud rodič pošle zprávu s diagnózou, doporučuji ji neukládat a požádat o potvrzení bez diagnózy, případně uchovat jen zmíněný záznam.

**j) Automatické propadnutí rezervace (čl. 22).** Pravidlo „nezaplaceno do data splatnosti → rezervace propadne“, které vykoná skript bez člověka, je podle mého výkladu „rozhodnutí založené výhradně na automatizovaném zpracování“ s právními účinky (zánik rezervace nebo smlouvy). Je přípustné podle čl. 22 odst. 2 písm. a), ale čl. 22 odst. 3 pak vyžaduje „alespoň práva na lidský zásah …, práva vyjádřit svůj názor a práva napadnout rozhodnutí“ a čl. 13 odst. 2 písm. f) vyžaduje o tom informovat. **Jednodušší řešení:** skript jen označí rezervaci jako „po splatnosti“ a pošle upomínku, místo uvolní až hlavní vedoucí kliknutím (lidské rozhodnutí). Čl. 22 se pak nepoužije. Druhá možnost je ponechat automat a do smlouvy i informace o zpracování napsat, že rodič může do X dnů požádat o přezkum a že platbu přijatou po splatnosti spolek ručně posoudí.

#### Novely 2022–2026

- **GDPR:** žádná změna textu. EUR-Lex k 9. 11. 2026 neeviduje pozměňující akt, jen návrhy COM(2025) 501 (rozšíření úlev pro malé podniky se střední tržní kapitalizací, mění mj. nařízení 2016/679) a COM(2025) 837 (souhrnný balíček pro digitální oblast). Oprava C2 je z roku 2021, tedy mimo sledované období, ale je v citacích zohledněna. *Neověřeno:* zda některý z návrhů nebyl přijat a dosud nevyhlášen.
- **Zákon 110/2019 Sb.:** novely 448/2024 Sb. (od 1. 1. 2025), 218/2025 Sb. (od 1. 7. 2025), 230/2025 Sb. (od 1. 8. 2025) a 197/2026 Sb. (od 1. 11. 2026). Texty § 5, 6, 7 a 10 jsem porovnal se zněním z roku 2019 a jsou shodné. V období 2022–2024 zákon novelizován nebyl.

### 8. Rodné číslo (zákon č. 133/2000 Sb.)

#### Citace

**§ 13 odst. 1, 3 a 9** zák. č. 133/2000 Sb. (znění účinné od 1. 1. 2025):
> „(1) V informačním systému je rodné číslo identifikátorem fyzické osoby, která splňuje podmínky pro jeho přidělení podle tohoto zákona (dále jen „fyzická osoba“).“

> „(3) Rodné číslo je desetimístné číslo, které je dělitelné jedenácti beze zbytku. První dvojčíslí vyjadřuje poslední dvě číslice roku narození, druhé dvojčíslí vyjadřuje měsíc narození, u žen zvýšené o 50, třetí dvojčíslí vyjadřuje den narození. Čtyřmístná koncovka je rozlišujícím znakem fyzických osob narozených v tomtéž kalendářním dnu.“

> „(9) Rodné číslo je oprávněna užívat nebo rozhodovat o jeho využívání v mezích stanovených zákonem (dále jen „nakládat s rodným číslem“) výlučně fyzická osoba, které bylo rodné číslo přiděleno (dále jen „nositel rodného čísla“), nebo její zákonný zástupce; jinak lze rodné číslo využívat jen v případech stanovených v § 13c tohoto zákona.“

**§ 13a písm. g):**
> „Pro účely tohoto zákona se rozumí […] g) využíváním rodných čísel jejich shromažďování, vedení nebo zpracování jiným způsobem,“

**§ 13c (celý):**
> „(1) Rodná čísla lze využívat jen
> a) jde-li o činnost ministerstev, jiných správních úřadů, orgánů pověřených výkonem státní správy, soudů, vyplývající z jejich zákonem stanovené působnosti, nebo notářů pro potřebu vedení Centrální evidence závětí,
> b) stanoví-li tak zvláštní zákon,
> c) pokud je to nezbytné pro vymáhání soukromoprávních nároků nebo pro předcházení vzniku nesplácených pohledávek, jsou-li přijata konkrétní opatření k ochraně práv a svobod subjektu údajů, která odpovídají stavu techniky, nákladům na provedení, povaze, rozsahu, kontextu a účelům zpracování i různě pravděpodobným a závažným rizikům pro práva a svobody fyzických osob, nebo
> d) se souhlasem nositele rodného čísla nebo jeho zákonného zástupce.
> (2) Pro využívání rodných čísel se rodným číslem rozumí i jakákoliv kombinace čísel vyjadřující den, měsíc, rok narození a třímístnou nebo čtyřmístnou koncovku rodného čísla, z níž je možné dovodit identifikaci fyzické osoby.
> (3) Konkrétní opatření k ochraně práv a svobod subjektu údajů mohou zahrnovat zejména:
> a) technická a organizační opatření zaměřená na důsledné uplatnění povinnosti podle čl. 5 odst. 1 písm. c) nařízení Evropského parlamentu a Rady (EU) 2016/679,
> b) pořizování záznamů alespoň o všech operacích shromáždění, vložení, pozměnění a výmazu osobních údajů, které umožní určit a ověřit totožnost osoby provádějící operaci, a uchovávání těchto záznamů nejméně po dobu 2 let od provedení operace,
> c) informování osob zpracovávajících osobní údaje o povinnostech v oblasti ochrany osobních údajů,
> d) jmenování pověřence,
> e) zvláštní omezení přístupu k osobním údajům v rámci správce nebo zpracovatele,
> f) pseudonymizaci osobních údajů,
> g) šifrování osobních údajů,
> h) opatření k zajištění trvalé důvěrnosti, integrity, dostupnosti a odolnosti systémů a služeb zpracování,
> i) opatření umožňující obnovení dostupnosti osobních údajů a včasný přístup k těmto údajům v případě incidentů,
> j) proces pravidelného testování, posuzování a hodnocení účinnosti zavedených technických a organizačních opatření pro zajištění bezpečnosti zpracování, nebo
> k) zvláštní omezení přenosu osobních údajů do třetí země.“

**OZ § 3019** (zák. č. 89/2012 Sb., znění účinné od 1. 1. 2026):
> „Údaji, podle nichž lze člověka zjistit, jsou zejména jméno, bydliště a datum narození, popřípadě identifikující údaj podle jiného právního předpisu. Identifikujícím údajem právnické osoby nebo podnikatele je identifikační číslo osoby, bylo-li jim přiděleno.“

**ÚOOÚ, Q&A „Rodná čísla“** (https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/rodna-cisla, bez data):
> „Pro smlouvy uzavírané podle zákona č. 89/2012 Sb., např. pro kupní smlouvu, občanský zákoník použití rodného čísla pro identifikaci účastníka smluvního vztahu nevyžaduje. Na základě § 3019 občanského zákoníku by měla být identifikace v těchto případech provedena zejména souborem údajů: jméno, příjmení, bydliště a datum narození, popřípadě identifikujícím údajem podle jiného právního předpisu, což je nejen podle občanského zákoníku množina údajů, postačují ke zjištění identity člověka.“

> „Rodné číslo není v tomto výčtu uvedeno, do zvláštní kategorie osobních údajů v tomto smyslu nespadá. Je však nepochybně osobním údajem, o jehož důležitosti a zvláštním charakteru svědčí, že využití rodného čísla je upraveno v zákoně o evidenci obyvatel.“

#### Výklad

*Výklad, ne citace zákona.*

- **Kdo smí RČ využívat:** podle § 13 odst. 9 jen nositel nebo jeho zákonný zástupce, ostatní jen v případech podle § 13c. Spolek není orgánem veřejné moci, takže písm. a) nepřipadá v úvahu. Písm. b) by vyžadovalo zvláštní zákon. Žádný předpis o táborech RČ nevyžaduje (otázky 1–3: § 8–12 zák. 258/2000, vyhláška 106/2001 ani vzor posudku RČ neobsahují). Písm. c) se týká vymáhání nároků a předcházení nesplaceným pohledávkám. U tábora placeného předem není RČ k tomu „nezbytné“, protože identifikaci podle ÚOOÚ i OZ § 3019 zajistí jméno, bydliště a datum narození. **Jediný realistický titul je tedy písm. d), souhlas zákonného zástupce.**
- **Souhlas podle § 13c odst. 1 písm. d)** se posuzuje vedle GDPR. Aby byl svobodný (čl. 4 bod 11, čl. 7 odst. 4), nesmí být podmínkou přijetí přihlášky. Lze ho kdykoli odvolat. Spolek musí umět jeho udělení doložit (čl. 7 odst. 1).
- **RČ jako variabilní symbol:** podle § 13a písm. g) a § 13c odst. 2 jde o „využívání“ RČ, a to i tehdy, kdyby VS obsahoval jen datum narození a koncovku v jiném pořadí. RČ by se navíc šířilo bankovním systémem: banka plátce, Fio, výpisy, notifikační e-maily, skript, účetní. To je rozpor se zásadou minimalizace (čl. 5 odst. 1 písm. c). Rodič, který RČ jako VS nechce, by musel mít jinou možnost, takže systém stejně potřebuje náhradní VS. **Závěr: RČ jako VS nepoužívat. Generovat náhodný nebo pořadový VS pro každou rezervaci** (např. rok + číslo rezervace, nejvýše 10 číslic).
- **RČ v přihlášce (strana 1) a v anamnéze (strana 2):** pro rezervaci online RČ nepotřebujete, stačí jméno, datum narození a bydliště (OZ § 3019). RČ na papíře se stejně řídí § 13c. Pokud ho tábor chce mít kvůli zdravotní pojišťovně dítěte (číslo pojištěnce), je třeba titul buď v zákoně (táborové předpisy ho nedávají, viz otázky 1–3), nebo souhlas rodiče. Praktická alternativa: rodič předá při odjezdu kopii průkazu pojištěnce s tím, že ji tábor vrátí nebo zničí po akci. I to je ale využívání RČ se souhlasem.
- **Bezpečnost:** RČ není zvláštní kategorií podle čl. 9 (ÚOOÚ). Seznam ÚOOÚ ho řadí mezi „významné“ jedinečné identifikátory (bod 2.2.3). Když se RČ nesbírá, ubude rizik i povinností.

#### Novely 2022–2026

- Zákon 133/2000 Sb. se v období měnil novelami 270/2021 Sb. (od 1. 2. 2022), 412/2023 a 414/2023 Sb. (od 1. 1. 2024) a 123/2024 Sb. (od 1. 1. 2025). Text § 13, § 13a a § 13c je shodný se zněním z 2. 8. 2021. Změnil se jen § 13b (registr rodných čísel), který se spolku netýká.
- e-Sbírka k 9. 11. 2026 neeviduje žádné budoucí znění zákona 133/2000 Sb. **Koncepce RČ (struktura podle § 13 odst. 3, „u žen zvýšené o 50“) se tedy nemění.** Novelu o „nových“ nebo genderově neutrálních RČ jsem v e-Sbírce nenašel.

### 9. Uchování a výmaz

#### Citace

**Zákon č. 563/1991 Sb., § 1 odst. 2 písm. a)** (znění účinné od 1. 1. 2026 do 9. 1. 2028):
> „Tento zákon se vztahuje na účetní jednotky, kterými jsou
> a) právnické osoby, které mají sídlo na území České republiky,“

**§ 31 odst. 1 a 2:**
> „(1) Účetní jednotky jsou povinny uschovávat účetní záznamy pro účely vedení účetnictví po dobu stanovenou v odstavci 2 nebo 3. Nestanoví-li tento zákon jinak, platí pro nakládání s nimi zvláštní právní předpisy.
> (2) Účetní záznamy se uschovávají, pokud v § 32 není stanoveno jinak,
> a) účetní závěrka a výroční zpráva po dobu 10 let počínajících koncem účetního období, kterého se týkají,
> b) účetní doklady, účetní knihy, odpisové plány, inventurní soupisy, účtový rozvrh, přehledy po dobu 5 let počínajících koncem účetního období, kterého se týkají,
> c) účetní záznamy, kterými účetní jednotky dokládají vedení účetnictví (§ 33), po dobu 5 let počínajících koncem účetního období, kterého se týkají.“

**§ 32 odst. 1 a 3:**
> „(1) Použijí-li účetní jednotky účetní záznamy i pro jiný účel než uvedený v § 31 odst. 1, a to zejména pro účely trestního řízení, opatření proti legalizaci výnosů z trestné činnosti, správního řízení, občanského soudního řízení, daňového řízení, výběru archiválií ve skartačním řízení nebo mimo něj, nebo pro účely sociálního zabezpečení, veřejného zdravotního pojištění anebo pro účely ochrany autorských práv, postupují po uplynutí dob úschovy uvedených v § 31 odst. 2 dále tak, aby byly zajištěny požadavky vyplývající z jejich použití pro uvedené účely; v případě, kdy účetní jednotky použijí účetní záznamy k těmto účelům, platí všechna ustanovení tohoto zákona týkající se účetních záznamů obdobně.“

> „(3) Pokud záruční lhůta nebo reklamační řízení je delší než lhůta podle § 31 odst. 2, uschovává účetní jednotka doklady a jiné účetní záznamy po dobu, po kterou tato lhůta běží nebo toto řízení trvá; pokud se účetní záznam vztahuje k nezaplacené pohledávce či nesplněnému závazku ve lhůtě podle § 31 odst. 2, uschovává účetní jednotka tento účetní záznam do konce prvního účetního období následujícího po účetním období, v němž došlo k zaplacení pohledávky nebo ke splnění závazku.“

**§ 33 odst. 2** (formy účetního záznamu):
> „Účetní záznam může mít listinnou, technickou nebo smíšenou formu. […]“

**Zákon č. 258/2000 Sb., § 11 odst. 1 písm. c) a e)** (znění účinné od 1. 11. 2026, celý § 11 viz otázka 1):
> „c) vrácení posudků o zdravotní způsobilosti po ukončení školy v přírodě nebo zotavovací akce zákonným zástupcům dětí a fyzickým osobám činným při škole v přírodě nebo zotavovací akci,“

> „e) vedení zdravotnického deníku a seznamu účastníků, prohlášení podle § 9 odst. 3 věty páté, výpisů z posudků o zdravotní způsobilosti dětí a fyzických osob činných při škole v přírodě nebo zotavovací akci a následné uchovávání těchto dokumentů po dobu 6 měsíců od skončení školy v přírodě nebo zotavovací akce,“

**GDPR čl. 5 odst. 1 písm. e)** a **čl. 30 odst. 1 písm. f)**: citováno v otázce 7.

**Promlčení (OZ § 629 a související):** doslovně viz 9a níže.

#### Výklad: navržené lhůty

*Výklad, ne citace. Lhůty jsou návrh, který musí schválit spolek (a případně jeho účetní).*

Spolek je účetní jednotkou podle § 1 odst. 2 písm. a). „Účetní období“ je u spolku zpravidla kalendářní rok. Nebudu tvrdit, že to platí i zde, a nechávám to jako otevřenou otázku pro hospodáře. Ve všech případech platí čl. 5 odst. 1 písm. e) GDPR: po uplynutí lhůty smazat nebo skartovat a lhůty zapsat do záznamů o činnostech zpracování (čl. 30 odst. 1 písm. f).

| Záznam | Navržená lhůta | Opora |
|---|---|---|
| Rezervace / smlouva (údaje rodiče a dítěte, verze přijatých podmínek, čas a IP potvrzení) | do konce 3. kalendářního roku po roce konání tábora; pokud slouží jako podklad k účetnímu dokladu, 5 let od konce účetního období | promlčení OZ § 629 (viz 9a) + § 31 odst. 2 písm. b) zák. 563/1991. Pro jednoduchost lze sjednotit na 5 let od konce roku tábora. |
| Platební záznamy (příchozí platby, párování VS, vratky, bankovní výpisy, doklad o vratce) | 5 let od konce účetního období, kterého se týkají; u nevyřízené pohledávky nebo závazku do konce následujícího období po jejím vyřízení | § 31 odst. 2 písm. b), § 32 odst. 3 zák. 563/1991 |
| Žádost o storno a rozhodnutí o výši vratky | rozhodnutí (datum, důvod jako kategorie, výše vratky) se uchovává s platebními záznamy 5 let; volný text žádosti nejdéle do konce promlčení (3 roky) | § 31 zák. 563/1991; OZ § 629 |
| Lékařské potvrzení ke stornu | smazat nebo skartovat hned po rozhodnutí o vratce a jejím vyplacení (orientačně do 30 dnů). V systému zůstane jen záznam „doloženo potvrzením ze dne …“. Pokud rodič rozhodnutí rozporuje, uchovat do vyřešení sporu. | čl. 5 odst. 1 písm. c), e), čl. 9 odst. 2 písm. f) GDPR |
| Výpis z posudků, prohlášení o bezinfekčnosti, zdravotnický deník, seznam účastníků | 6 měsíců od skončení tábora, pak skartovat. Pokud během tábora došlo k úrazu nebo je uplatněn nárok, uchovat dotčené záznamy do vyřešení (9/2/f). | § 11 odst. 1 písm. e) zák. 258/2000 |
| Posudek o zdravotní způsobilosti (originál) | tábor si ho neponechává a po skončení ho vrací zákonnému zástupci | § 11 odst. 1 písm. c) zák. 258/2000 |
| Dobrovolná anamnéza (papír) | zákonná lhůta není. Navrhuji jako u zdravotnického deníku: po skončení tábora vrátit nebo do 6 měsíců skartovat. | čl. 5 odst. 1 písm. e) GDPR |
| „Loňští účastníci“ (kontakt rodiče, jméno dítěte, rok účasti, rok narození pro kontrolu věku) | do konce přihlašování příštího ročníku, nejvýše 2 ročníky po poslední účasti; okamžitě vyřadit při námitce nebo odhlášení. Na seznamu odhlášených ponechat jen e-mail, aby se znovu neposílalo. | čl. 6/1/f, recitál 47, čl. 21 odst. 3 GDPR; ÚOOÚ FAQ 480/2004 ot. 19 (seznam „robinsonů“) |
| Uživatelský účet rodiče (profil) | po dobu trvání smlouvy a nároků. Neaktivní účet bez rezervace smazat například po 2 letech. | čl. 5 odst. 1 písm. e) |
| Záznamy o souhlasech (RČ, fotky, anamnéza) | po dobu zpracování založeného na souhlasu + promlčecí lhůta, aby šlo souhlas doložit | čl. 7 odst. 1 GDPR |

#### Novely 2022–2026

- Zákon 563/1991 Sb.: změny 251/2021 Sb. (účinné 2022–2023), 349/2023 Sb. (od 1. 1. 2024), 263/2024 Sb. (od 1. 1. 2025) a 316/2025 Sb. (od 3. 9. 2025, resp. od 1. 1. 2026). Text § 31, § 32, § 33 a § 33a je shodný se zněním účinným od 1. 1. 2022. V § 1 se změnily jen odst. 3 (doplněny „veřejné kulturní instituce“) a nový odst. 5 (EHP). **K 9. 11. 2026 platí stále zákon 563/1991 Sb.; nový zákon o účetnictví v e-Sbírce účinný není.** Evidováno je jen budoucí znění od 10. 1. 2028 podle zák. č. 317/2025 Sb. (jednotné evropské přístupové místo). Porovnáním textu jsem ověřil, že v něm jsou § 31 a § 32 shodné a v § 1 se mění jen odst. 1 („předpisy“ v množném čísle).
- § 11 zák. 258/2000: změny viz otázka 1 (§ 11 odst. 1 písm. c, e se 2022–2026 neměnily).

### 9a. Promlčení (OZ)

#### Citace

Vše z OZ, https://e-sbirka.gov.cz/sb/2012/89/2026-01-01, ve stavu k 9. 11. 2026, znění účinné od 1. 1. 2026 do 31. 12. 2026.

**§ 609:**

> „Nebylo-li právo vykonáno v promlčecí lhůtě, promlčí se a dlužník není povinen plnit. Plnil-li však dlužník po uplynutí promlčecí lhůty, nemůže požadovat vrácení toho, co plnil.“

**§ 619:**

> „(1) Jedná-li se o právo vymahatelné u orgánu veřejné moci, počne promlčecí lhůta běžet ode dne, kdy právo mohlo být uplatněno poprvé.
> (2) Právo může být uplatněno poprvé, pokud se oprávněná osoba dozvěděla o okolnostech rozhodných pro počátek běhu promlčecí lhůty, anebo kdy se o nich dozvědět měla a mohla.“

**§ 620 odst. 1:**

> „(1) Okolnosti rozhodné pro počátek běhu promlčecí lhůty u práva na náhradu škody zahrnují vědomost o škodě a osobě povinné k její náhradě. To platí obdobně i pro odčinění újmy.“

**§ 622:**

> „Jedná-li se o újmu na zdraví nezletilého, který není plně svéprávný, počne promlčecí lhůta nejdříve běžet, až se nezletilý stane plně svéprávným. Nenabude-li plné svéprávnosti, nepočne promlčecí lhůta běžet, dokud mu po dovršení zletilosti nebude jmenován opatrovník.“

**§ 629:**

> „(1) Promlčecí lhůta trvá tři roky.
> (2) Majetkové právo se promlčí nejpozději uplynutím deseti let ode dne, kdy dospělo, ledaže zákon zvlášť stanoví jinou promlčecí lhůtu.“

**§ 630:**

> „(1) Strany si mohou ujednat kratší nebo delší promlčecí lhůtu počítanou ode dne, kdy právo mohlo být uplatněno poprvé, než jakou stanoví zákon, nejméně však v trvání jednoho roku a nejdéle v trvání patnácti let.
> (2) Je-li kratší nebo delší lhůta ujednána v neprospěch slabší strany, nepřihlíží se k ujednání. Nepřihlíží se ani k ujednání kratší promlčecí lhůty, jde-li o právo na plnění vyplývající z újmy na svobodě, životě nebo zdraví nebo o právo vzniklé z úmyslného porušení povinnosti.“

**§ 636:**

> „(1) Právo na náhradu škody nebo jiné újmy se promlčí nejpozději za deset let ode dne, kdy škoda nebo újma vznikla.
> (2) Byla-li škoda nebo újma způsobena úmyslně, promlčí se právo na její náhradu nejpozději za patnáct let ode dne, kdy škoda nebo újma vznikla. […]
> (3) Pro právo vzniklé z újmy na svobodě, životě nebo na zdraví se odstavce 1 a 2 nepoužijí.“

**§ 638:**

> „(1) Právo na vydání bezdůvodného obohacení se promlčí nejpozději za deset let ode dne, kdy k bezdůvodnému obohacení došlo.
> (2) Bylo-li bezdůvodné obohacení nabyto úmyslně, promlčí se právo na jeho vydání nejpozději za patnáct let ode dne, kdy k bezdůvodnému obohacení došlo.“

#### Výklad

*Výklad, ne znění zákona.*

- Spory ze smlouvy o táboře (zaplacení ceny, vrácení přeplatku nebo vratky, spor o výši odstupného) se promlčují v obecné **tříleté** lhůtě (§ 629 odst. 1). Ta běží od chvíle, kdy právo šlo uplatnit poprvé (§ 619). Typicky jde o den splatnosti ceny, den splatnosti vratky nebo den skončení tábora. Objektivní hranice je 10 let (§ 629 odst. 2, § 638 odst. 1).
- Podle mého výkladu je to rozumná opora pro lhůtu uchování smlouvy, přihlášky, storno žádosti a korespondence: **konec ročníku + 3 roky + rezerva** (např. do konce 4. roku po táboře). Účetní lhůty jsou delší (otázka 9).
- Pro **újmu na zdraví dítěte** (úraz na táboře) platí zvláštní pravidlo. Promlčecí lhůta začne běžet nejdříve dosažením zletilosti (§ 622) a desetiletá objektivní lhůta se nepoužije (§ 636 odst. 3). U šestiletého dítěte tak může nárok trvat i více než 15 let. Záznamy o úrazech a ošetřeních (výpis ze zdravotnického deníku, protokol o úrazu) má spolek oprávněný zájem uchovat déle než 6 měsíců podle § 11 odst. 1 písm. e) zák. 258/2000 Sb., ale jen v rozsahu potřebném k obhajobě nároků. Titul podle GDPR je čl. 9 odst. 2 písm. f) (viz otázka 7 a 9).
- Kratší promlčecí lhůtu v neprospěch rodiče nelze sjednat (§ 630 odst. 2).

#### Novely 2022–2026

- § 609, 619, 620, 622, 629, 630, 636, 638: beze změny mezi 1. 1. 2022 a 9. 11. 2026 (ověřeno porovnáním).

### 10. Přednostní oslovení loňských rodičů

#### Citace

**Zákon č. 480/2004 Sb., § 2 písm. f)** (znění účinné od 23. 3. 2023):
> „Pro účely tohoto zákona se rozumí […] f) obchodním sdělením všechny formy sdělení, včetně reklamy a vybízení k návštěvě internetových stránek, určeného k přímé či nepřímé podpoře zboží či služeb nebo image podniku osoby, která je podnikatelem3) nebo vykonává regulovanou činnost2).“

Poznámka pod čarou 3):
> „3) § 420 a 421 zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.“

**§ 7 (celý):**
> „(1) Obchodní sdělení lze šířit elektronickými prostředky jen za podmínek stanovených tímto zákonem.
> (2) Podrobnosti elektronického kontaktu lze za účelem šíření obchodních sdělení elektronickými prostředky využít pouze ve vztahu k uživatelům, kteří k tomu dali předchozí souhlas.
> (3) Nehledě na odstavec 2, pokud fyzická nebo právnická osoba získá od svého zákazníka podrobnosti jeho elektronického kontaktu pro elektronickou poštu v souvislosti s prodejem výrobku nebo služby podle požadavků ochrany osobních údajů upravených zvláštním právním předpisem5) nebo přímo použitelným předpisem Evropské unie6), může tato fyzická či právnická osoba využít tyto podrobnosti elektronického kontaktu pro potřeby šíření obchodních sdělení týkajících se jejích vlastních obdobných výrobků nebo služeb za předpokladu, že zákazník má jasnou a zřetelnou možnost jednoduchým způsobem, zdarma nebo na účet této fyzické nebo právnické osoby odmítnout souhlas s takovýmto využitím svého elektronického kontaktu i při zasílání každé jednotlivé zprávy, pokud původně toto využití neodmítl.
> (4) Zaslání elektronické pošty za účelem šíření obchodního sdělení je zakázáno, pokud
> a) tato není zřetelně a jasně označena jako obchodní sdělení,
> b) skrývá nebo utajuje totožnost odesílatele, jehož jménem se komunikace uskutečňuje, nebo
> c) je zaslána bez platné adresy, na kterou by mohl adresát přímo a účinně zaslat informaci o tom, že si nepřeje, aby mu byly obchodní informace odesílatelem nadále zasílány.“

**OZ § 420 a § 421** (znění účinné od 1. 1. 2026; podrobně viz otázka 5):
> „§ 420 (1) Kdo samostatně vykonává na vlastní účet a odpovědnost výdělečnou činnost živnostenským nebo obdobným způsobem se záměrem činit tak soustavně za účelem dosažení zisku, je považován se zřetelem k této činnosti za podnikatele.
> (2) Pro účely ochrany spotřebitele a pro účely § 1963 se za podnikatele považuje také každá osoba, která uzavírá smlouvy související s vlastní obchodní, výrobní nebo obdobnou činností či při samostatném výkonu svého povolání, popřípadě osoba, která jedná jménem nebo na účet podnikatele.
> § 421 (1) Za podnikatele se považuje osoba zapsaná v obchodním rejstříku. […]
> (2) Má se za to, že podnikatelem je osoba, která má k podnikání živnostenské nebo jiné oprávnění podle jiného zákona.“

**ÚOOÚ, Často kladené otázky k zákonu č. 480/2004 Sb.** (https://uoou.gov.cz/cinnost/obchodni-sdeleni/casto-kladene-otazky-k-zakonu-c-4802004-sb, bez data):

Ot. 3:
> „Obecně však lze říci, že za obchodní sdělení se považují pouze takové zprávy, které propagují činnosti ekonomických subjektů, tedy subjektů vykonávajících podnikatelskou činnost (v zákoně č. 480/2004 Sb. je odkaz na definici podnikatele, který je v současné právní úpravě definován v rámci § 420–422 zákona č. 89/2012 Sb., občanský zákoník).
> Nadace, politické strany apod. se za podnikatele nepovažují. Pokud však jejich sdělení obsahují propagaci podnikatelské činnosti (ať už se jedná např. o jejich vedlejší činnost nebo se jedná o propagaci jiného subjektu, který je podnikatelem), je takové sdělení již obchodním sdělením ve smyslu § 2 písm. f) zákona č. 480/2004 Sb.“

Ot. 6:
> „Pokud se jedná pouze o tento typ zprávy, není taková zpráva za obchodní sdělení považována, je-li zaslána vlastnímu zákazníkovi, a to i v případě, že příjem obchodních sdělení odmítl.“

Ot. 7:
> „Ano, v tomto případě se postupuje podle ustanovení § 7 odst. 3 zákona č. 480/2004 Sb. Je však třeba zmínit, že se musí jednat o vlastní obdobné výrobky nebo služby.“

Ot. 8:
> „Za zákazníka je považována osoba, která s obchodníkem vstoupila v závazkový vztah, uzavřela smlouvu. Není přitom rozhodující, zda je tento vztah úplatný nebo bezplatný. […] Za zákazníka ve smyslu § 7 odst. 3 zákona č. 480/2004 Sb. tedy není možno považovat potenciálního zákazníka nebo účastníka různých soutěží apod.“

Ot. 9:
> „Při získání kontaktu může být tato možnost odmítnutí splněna například prostřednictvím zaškrtávacího políčka, kde je uvedeno „nepřeji si zasílat obchodní sdělení“ a subjekt zaškrtnutím tohoto políčka projeví svou vůli odmítnout použití svého elektronického kontaktu pro zasílání obchodních sdělení. Pokud jde o možnost odmítnout zasílání obchodních sdělení v každé jednotlivé zprávě, může být tato povinnost splněna, při dodržení výše uvedených požadavků na formu, například prostřednictvím odkazu „ze zasílání obchodních sdělení se lze odhlásit zde“ nebo „v případě, že si nepřejete zasílat obchodní sdělení, klikněte zde“.“

Ot. 16:
> „Nejlépe je obchodní sdělení označit např. uvedením: „OS, newsletter, novinky, akce, sleva" apod., které jsou uvedeny před adresou odesílatele nebo v předmětu zprávy tak, aby zcela jasně evokovaly, že se jedná o obchodní nabídku.“

Ot. 19:
> „Za tímto účelem je třeba, aby si podnikatel vedl tzv. seznam robinsonů, tedy seznam e-mailových adres či telefonních čísel, které příjem obchodních sdělení odmítly. […] Právním titulem pro zpracování takových osobních údajů (u fyzických osob) je plnění právní povinnosti podle čl. 6 odst. 1 písm. c) obecného nařízení o ochraně osobních údajů, protože je zákonem zakázáno takovým osobám obchodní sdělení zasílat.“

**ÚOOÚ, Q&A „Činnosti spolků …“** (viz výše):
> „Vedení a použití dobrovolně sdělených čísel telefonů či e-mailů, např. pro zasílání pozvánek či nekomerčních sdělení, např. zpravodajů, je realizací oprávněného zájmu spolku.“

**GDPR recitál 47** (Úř. věst. L 119, 4. 5. 2016):
> „Oprávněné zájmy správce, včetně správce, jemuž mohou být osobní údaje poskytnuty, nebo třetí strany se mohou stát právním základem zpracování za předpokladu, že nepřevažují zájmy nebo základní práva a svobody subjektu údajů, a to při zohlednění přiměřeného očekávání subjektu údajů na základě jeho vztahu se správcem. Tento oprávněný zájem by mohl být dán například v situaci, kdy existuje relevantní a odpovídající vztah mezi subjektem údajů a správcem, například pokud je subjekt údajů zákazníkem správce nebo mu naopak poskytuje služby. Existenci oprávněného zájmu je v každém případě třeba pečlivě posoudit, včetně toho, zda subjekt údajů může v okamžiku a v kontextu shromažďování osobních údajů důvodně očekávat, že ke zpracování pro tento účel může dojít. Zájmy a základní práva subjektu údajů by mohly převážit nad zájmy správce údajů zejména tehdy, jestliže ke zpracování osobních údajů dochází za okolností, kdy subjekt údajů jejich další zpracování důvodně neočekává. […] Zpracování osobních údajů pro účely přímého marketingu lze považovat za zpracování prováděné z důvodu oprávněného zájmu.“

GDPR čl. 6 odst. 1 písm. f) a čl. 21 odst. 2–4 jsou citovány v otázce 7.

**Zákon č. 634/1992 Sb., § 2 odst. 1 písm. a), b)** (znění účinné od 20. 8. 2025 do 31. 12. 2026):
> „Pro účely tohoto zákona se rozumí:
> a) spotřebitelem fyzická osoba, která nejedná v rámci své podnikatelské činnosti nebo v rámci samostatného výkonu svého povolání,
> b) prodávajícím podnikatel,4) který spotřebiteli prodává výrobky nebo poskytuje služby,“

Poznámka pod čarou 4):
> „4) § 420 občanského zákoníku.“

**§ 6:**
> „Zákaz diskriminace spotřebitele
> Prodávající nesmí při prodeji výrobků nebo poskytování služeb spotřebitele diskriminovat.“

**Zákon č. 198/2009 Sb., § 1 odst. 1 písm. j)** (znění účinné od 1. 1. 2018):
> „[…] blíže vymezuje právo na rovné zacházení a zákaz diskriminace ve věcech […] j) přístupu ke zboží a službám, včetně bydlení, pokud jsou nabízeny veřejnosti nebo při jejich poskytování.“

**§ 2 odst. 3:**
> „Přímou diskriminací se rozumí takové jednání, včetně opomenutí, kdy se s jednou osobou zachází méně příznivě, než se zachází nebo zacházelo nebo by se zacházelo s jinou osobou ve srovnatelné situaci, a to z důvodu rasy, etnického původu, národnosti, pohlaví, sexuální orientace, věku, zdravotního postižení, náboženského vyznání, víry či světového názoru, a dále v právních vztazích, ve kterých se uplatní přímo použitelný předpis Evropské unie z oblasti volného pohybu pracovníků3), i z důvodu státní příslušnosti.“

#### Výklad

*Výklad, ne citace.*

**a) Je e-mail „přihlášky na nový ročník jsou otevřené, máte přednost“ obchodním sdělením?** Záleží na tom, zda je spolek ve vztahu k táboru „podnikatelem“ (§ 2 písm. f) → OZ § 420 a 421). ÚOOÚ (ot. 3) nepovažuje sdělení nepodnikatelských subjektů (nadace, strany) za obchodní sdělení, pokud nepropagují podnikatelskou činnost. Spolek není zapsán v obchodním rejstříku (§ 421 odst. 1). Zda má živnostenské oprávnění (§ 421 odst. 2), jsem neověřoval. Zda pořádání placeného tábora splňuje § 420 odst. 1 („za účelem dosažení zisku“), posuzuje otázka 5. Otázka 5 dochází k tomu, že spolek je s vysokou pravděpodobností podnikatelem pro účely ochrany spotřebitele (§ 420 odst. 2). Pro zákon 480/2004 to ale není automatický závěr, protože ten odkazuje na § 420 a 421 obecně a není předpisem na ochranu spotřebitele v užším smyslu. Situace je proto nejistá.

**b) Doporučení bez ohledu na odpověď:** nastavit oslovení tak, aby splnilo **§ 7 odst. 3** (výjimka pro vlastní zákazníky). Podmínky jsou v tomto případě splněné nebo snadno splnitelné:
- rodič je „zákazník“, protože uzavřel smlouvu (ÚOOÚ ot. 8);
- e-mail byl získán „v souvislosti s prodejem … služby“, tedy při rezervaci;
- další ročník tábora je „vlastní obdobná služba“;
- při rezervaci musí mít rodič možnost oslovení odmítnout, např. nezaškrtnuté políčko „Nepřeji si dostávat informace o dalších ročnících“ (ÚOOÚ ot. 9);
- každý e-mail musí být označen (např. „Novinky MaléDivy:“ nebo „OS“ v předmětu, ÚOOÚ ot. 16), uvádět odesílatele (název, IČO) a obsahovat odhlašovací odkaz nebo adresu (§ 7 odst. 4);
- odhlášené adresy je třeba vést na seznamu „robinsonů“ (ÚOOÚ ot. 19).

Alternativa je výslovný souhlas: nezaškrtnuté políčko „Chci dostat přednostní informaci o dalším ročníku“ (§ 7 odst. 2 + čl. 6/1/a). Je čistší, ale část rodičů ho nezaškrtne. Čistě provozní zprávy k probíhající smlouvě (platba, odjezd, změna podmínek) obchodním sdělením nejsou (ÚOOÚ ot. 6).

**c) Titul pro uchování kontaktů mezi ročníky:** čl. 6 odst. 1 písm. f), oprávněný zájem informovat stávající zákazníky o dalším ročníku. Recitál 47 výslovně uvádí vztah „zákazník správce“ i přímý marketing a ÚOOÚ to u spolků výslovně připouští („realizací oprávněného zájmu spolku“). Podmínky:
- sepsat balanční test (ÚOOÚ to u 6/1/f doporučuje);
- vést jen nezbytné údaje: e-mail a jméno rodiče, křestní jméno nebo iniciály dítěte, rok narození dítěte kvůli horní věkové hranici 16 let, rok poslední účasti;
- zdravotní údaje, RČ ani adresu nevést;
- omezit dobu uchování (viz bod 9);
- v informaci o zpracování výslovně a odděleně upozornit na právo vznést námitku (čl. 21 odst. 4);
- po námitce okamžitě přestat (čl. 21 odst. 3).

Opatrnost zvyšuje, že jde i o údaje dítěte (čl. 6/1/f „zejména pokud je subjektem údajů dítě“, recitál 38 o marketingu vůči dětem). Proto komunikovat jen s rodičem, nikdy ne přímo s dítětem.

**d) Zvýhodnění opakujících se účastníků (dřívější přístup, delší splatnost):**
- § 6 zák. 634/1992 zakazuje „prodávajícímu“ (podnikatel podle § 420 OZ, včetně odst. 2) spotřebitele „diskriminovat“, ale pojem diskriminace v tomto zákoně nedefinuje. Antidiskriminační zákon chápe diskriminaci jako horší zacházení z taxativních důvodů (rasa, etnický původ, národnost, pohlaví, sexuální orientace, věk, zdravotní postižení, víra…, § 2 odst. 3). Účast v minulém ročníku mezi nimi není. Věrnostní zvýhodnění podle objektivního a předem známého kritéria proto podle mého výkladu diskriminací není.
- Riziko vzniká u nepřímé diskriminace a u svévole. Pokud by „individuální nastavení pro každého rodiče“ vedlo k nahodilému zvýhodňování nebo znevýhodňování (např. podle národnosti nebo zdravotního stavu dítěte), mohl by to být problém podle § 6 zák. 634/1992 i podle zák. 198/2009, pokud je tábor „nabízen veřejnosti“ (§ 1 odst. 1 písm. j).
- **Doporučení:** zveřejnit pravidlo, např. „Rodiče účastníků ročníku 2026 mají přednostní přihlašování od 1. 2. do 28. 2. a splatnost 45 dní, ostatní od 1. 3. se splatností 30 dní“. Individuální výjimky (např. sociální důvody, splátky) zapisovat s důvodem a uplatňovat stejně ve srovnatelných případech.
- Z pohledu GDPR je per-rodič nastavení jen atribut účtu. Nejde o profilování ani o automatizované rozhodnutí podle čl. 22, pokud ho ručně nastavuje vedoucí.

#### Novely 2022–2026

- **Zákon 480/2004 Sb.:** jediná novela v období je 58/2023 Sb. (účinná od 23. 3. 2023). V § 7 odst. 3 doplnila odkaz „nebo přímo použitelným předpisem Evropské unie6)“ (GDPR) a v § 11 přepracovala přestupky (nový přestupek fyzické osoby s pokutou do 100 000 Kč; právnická osoba do 1 000 000 Kč nebo 10 000 000 Kč podle písmene). Zákon 374/2022 Sb. zákon 480/2004 **neměnil**; měnil zákon 634/1992 Sb. (účinnost 6. 1. 2023).
- **Zákon 634/1992 Sb.:** novely 374/2022, 303/2023, 412/2023, 124/2024, 180/2024, 387/2024, 218/2025 a 277/2025 Sb. Text § 6 je shodný se zněním z let 2020–2022. V § 2 se změnil výčet definic a přibyl nový odstavec 2. Definice „spotřebitele“ a „prodávajícího“ v odst. 1 písm. a) a b) jsou beze změny. Budoucí znění od 1. 1. 2027 (zák. 159/2026 Sb., finanční služby na dálku) § 2 ani § 6 nemění (ověřeno porovnáním textu).
- **Zákon 198/2009 Sb.:** od 1. 1. 2018 beze změny.

### 11. Platby (technické zdroje)

Tato sekce není o právu, ale o technických primárních zdrojích: dokumentaci Fio banky a standardu České bankovní asociace (ČBA). Citace jsou doslovné. Zalomení řádků z PDF jsou spojená do jednoho řádku, jinak je text beze změn. Výklad je oddělený v samostatných podsekcích.

#### Fio API – citace

**Dokument A:** Fio banka, *FIO API BANKOVNICTVÍ*, verze 1.9. V zápatí každé strany je „Verze 16. 10. 2025“, v tabulce změn je u verze 1.9 datum „15.10. 2025“. URL: https://www.fio.cz/docs/cz/API_Bankovnictvi.pdf (staženo 9. 11. 2026).

**A1 – kap. 1 Funkční popis (str. 4):**
> „Přístup k datům z účtu vytváří majitel nebo osoba s patřičnými právy ke zvolenému účtu. Ve svém internetovém bankovnictví musí oprávněná osoba vygenerovat token (64 znakový unikátní řetězec), po jehož vytvoření lze po 5 minutách podávat příkazy nebo stahovat data. Pro podání příkazů nebo stažení dat není nutné být přihlášen do internetového bankovnictví, odpovědi na požadavky se získávají prostřednictvím rozhraní https.“

**A2 – kap. 2 Získání tokenu (str. 4), kroky 2–4:**
> „2. Administrace tokenů je přístupná po stisku tlačítka „Nastavení“ (v pravém horním rohu obrazovky) na obrazovce „Nastavení“, poté na záložce „API“.
> 3. Požadavek na zřízení tokenu musí být silně autorizován (sms, push notifikace). V případě, že je na příslušném účtu nastavena autorizace více osobami, musí token podepsat všechny podepisující osoby. Po úspěšné autorizaci je token zobrazen v přehledu.
> 4. Po 5 minutách od úspěšné autorizace lze token použít v API.“

**A3 – kap. 2, Vlastnosti tokenu (str. 4):**
> „Každý token je platný pouze k jednomu účtu. Potřebujete-li přistupovat k více účtům, je nutné vygenerovat další token.“

> „Je možno volit mezi dvěma typy nastavení práv tokenu:
> o Sledování účtu – token pouze pro získání (export) dat z banky. Data z účtu je možné stahovat současně i v různých formátech. Např. pohyby v XML a oficiální výpisy v STA. Nedoporučujeme získávat data o pohybech v různých formátech na stejný token. Potřebujete-li dva formáty, vygenerujte si ke stejnému účtu nový token.
> o Sledování účtu a zadávání platebních a inkasních příkazů – token pro získání a zároveň i pro odeslání platebních příkazů a inkas (import) do banky“

> „Platnost tokenu – každý nově založený token musí mít nastavenou platnost, nelze založit token bez doby platnosti nebo platnosti delší jak 180 dní. Pokud je zvoleno automatické prodlužování, tak při každém přihlášení do Internetbankingu nebo Smartbankingu se platnost tokenu prodlouží na 180 dnů ode dne přihlášení.“

**A4 – kap. 3.1 GET, Poskytnutí dat starších více než 90 dní (str. 4):**
> „Pro získání dat mladších 90 dní není potřebná dodatečná silná autorizace v internetovém bankovnictví. Požadujete-li získat data starší 90 dní, tak je nutné dočasně odemknout přístup ke kompletní historii.“

> „Kliknutím na ikonku zámku se pro daný token vytvoří autorizační pokyn. Po úspěšné autorizaci budou historická data, po dobu 10 minut, přístupná.“

**A5 – kap. 5.1 Podporované formáty dat (str. 6):**
> „Pohyby: CSV, GPC, HTML, JSON, OFX, FIO XML“

> „Výpisy: CSV, GPC, HTML, JSON, OFX, XML (Fio), PDF, MT940, ČBA XML (CAMT.053), SBA XML (CAMT.053)“

Seznam typů pohybů obsahuje mimo jiné „10. Bezhotovostní příjem“, „32. Opravný pohyb“ a „41. Okamžitá příchozí platba“.

**A6 – kap. 5.2 Struktura URL dotazu (str. 7):**
> „Doporučený nejmenší interval dotazu na stejný token je 30 sekund bez ohledu na typ formátu. Pro účely reálného testování při vývoji je nutné mít zřízen skutečný účet. Všechny pohyby na účtech v bankovním systému jsou evidovány podle jedinečného klíče IDpohyb.“

**A7 – kap. 5.2.1–5.2.6, endpointy (str. 7–9). Tvary URL jsou převzaté přesně:**

| Účel (nadpis v dokumentu) | Struktura URL |
|---|---|
| Pohyby na účtu za určené období | `https://fioapi.fio.cz/v1/rest/periods/{token}/{datum od}/{datum do}/transactions.{format}` (datum „rrrr-mm-dd“) |
| Oficiální výpisy pohybů z účtu | `https://fioapi.fio.cz/v1/rest/by-id/{token}/{year}/{id}/transactions.{format}` |
| Pohyby na účtu od posledního stažení | `https://fioapi.fio.cz/v1/rest/last/{token}/transactions.{format}` |
| Nastavení zarážky na ID pohybu | `https://fioapi.fio.cz/v1/rest/set-last-id/{token}/{id}/` |
| Nastavení zarážky na datum | `https://fioapi.fio.cz/v1/rest/set-last-date/{token}/{rrrr-mm-dd}/` |
| Karetní transakce obchodníka | `https://fioapi.fio.cz/v1/rest/merchant/{token}/{datum od}/{datum do}/transactions.{format}` |
| Číslo posledního oficiálního výpisu | `https://fioapi.fio.cz/v1/rest/lastStatement/{token}/statement` |

K endpointu `last` (kap. 5.2.3):
> „Při každém dotazu bankovní systém automaticky zapíše novou zarážku posledního IDpohybu nebo data jestliže v odpovědi jsou pohyby na účtu. Pokud odpověď je prázdná, tak zarážka zůstává na serveru stejná a odpověď obsahuje pouze základní informace o účtu (hlavička).“

K zarážce (kap. 5.2.4):
> „Tato funkce je vhodná zejména při výskytu chyby na straně zpracování pohybů nebo potřebujete-li získat informace zpětně. Vlastní nastavení zarážky se provádí výjimečně.“

Změna adresy podle tabulky změn, verze 1.8 ze dne 17. 5. 2024: „Úprava původní struktury dotazů: „https://www.fio.cz/ib_api/““ → „Nová struktura: „https://fioapi.fio.cz/v1/““.

**A8 – kap. 5.3 Struktura formátu (str. 9):**
> „ID pohybu - jednoznačná unikátní číselná identifikace pohybu na účtu, neexistují dva pohyby se stejným ID“

> „ID pokynu - číselné označení příkazu bankovním systémem Fio banky, může se vyskytovat vícekrát“

> „Př. 2 Dojde-li ke stornu příchozí platby ze strany banky, bude mít platba a její storno rozdílné ID pohybu, ale stejné ID pokynu. Objem pohybu na účtu u storna bude uveden s opačným znaménkem, než byl původní duplicitní pohyb“

**A9 – kap. 5.3.1.6 JSON (str. 26), tabulka „Struktura TransactionList“.** Výběr řádků, převzatý přesně:

| ID sloupce | Atribut | Popis |
|---|---|---|
| Column22 | ID pohybu | „unikátní číslo pohybu - 10 numerických znaků“ |
| Column0 | Datum | „datum pohybu ve tvaru rrrr-mm-dd+GMT“ |
| Column1 | Objem | „velikost přijaté (odeslané) částky“ |
| Column14 | Měna | „měna přijaté (odeslané) částky dle standardu ISO 4217“ |
| Column2 | Protiúčet | „číslo protiúčtu“ |
| Column10 | Název protiúčtu | „název protiúčtu“ |
| Column3 | Kód banky | „číslo banky protiúčtu“ |
| Column4 | KS | „konstantní symbol“ |
| Column5 | VS | „variabilní symbol“ |
| Column6 | SS | „specifický symbol“ |
| Column16 | Zpráva pro příjemce | „zpráva pro příjemce“ |
| Column8 | Typ pohybu | „typ operace“ |
| Column17 | ID pokynu | „číslo příkazu“ |
| Column27 | Reference plátce | „bližší identifikace platby dle ujednání mezi účastníky platby“ |

Délky podle tabulky XML (kap. 5.3.1.1, str. 10): VS „10n“, SS „10n“, KS „4n“, Zpráva pro příjemce „140i“, Objem „18d“. Ve vzorovém JSONu je VS řetězec s úvodními nulami: `"column5":{"value":"0001","name":"VS","id":5}`. Datum je v JSONu číslo v milisekundách, například `"value":1340661600000`. Znaková sada je „UTF-8“.

**A10 – kap. 7 Upozornění na bezpečnostní rizika (str. 54), písm. a:**
> „Data obsažená v konfiguraci API jsou velmi citlivé údaje, a to zejména token k účtům. Chraňte svůj soubor nebo uložená data s konfigurací k API proti jejich zneužití, zejména proti odcizení, okopírování apod. Zneužitím Vašich konfiguračních údajů může jiná osoba předstírat Vaši identitu a zadávat pokyny Vaším jménem či získávat informace o pohybech. Zneužití souboru s konfigurací nebo dat Vám může způsobit škodu.“

**A11 – kap. 8 Známé chybové stavy (str. 54–55):**
> „Status Code:409 Conflict – Není dodržen minimální interval 30 sekund mezi stažením dat z banky / uploadem dat do banky u konkrétního tokenu (bez ohledu na typ formátu). Konkrétní token lze použít pouze 1x pro čtení nebo zápis během 30 sekund“

> „Status Code:500 Internal Server Error – Chyba indikuje neexistující nebo neaktivní token. Zkontrolujte si platnost a správnost tokenu v internetovém bankovnictví.“

> „Status Code: 413 Příliš mnoho položek – Stahujete velkou množinu dat. Limit pro stažení je nastaven na max 50 000 pohybů.“

> „Error: 422 – Jsou požadována data starší 90 dní, aniž byl přístup k historickým datům silně autorizován.“

Pomlčku za kódem chyby jsem doplnil já. V dokumentu je kód nadpisem a text následuje pod ním.

**Dokument B:** Fio banka, *Obchodní podmínky pro elektronickou správu účtů*. Čl. XVIII odst. 1: „Tyto Podmínky byly vyhlášeny dne 15. 5. 2026. Obchodní podmínky nabývají účinnosti dnem 18. 5. 2026“. Pro smlouvy uzavřené dříve platí od 20. 7. 2026. URL: https://www.fio.cz/docs/cz/VSP_IB.pdf (staženo 9. 11. 2026).

**B1 – čl. XIII odst. 1 (Uložení elektronického klíče a tokenu pro službu API):**
> „Prostřednictvím tokenu pro službu API je klient, resp. osoba disponující tokenem pro službu API, oprávněn získávat informace o účtu stanovené bankou (např. omezenou historii transakcí), zadávat pokyny k úhradě (ne však takové pokyny autorizovat) nebo činit jiné úkony bez přihlášení do internetového bankovnictví (bez uvedení uživatelského jména a přístupového hesla). Banka je oprávněna stanovit maximální dobu platnosti zřízeného tokenu pro službu API (např. na 180 dnů od zřízení), podmínky pro prodlužování doby platnosti (…) a další podmínky pro zřízení, fungování a zrušení tokenu pro službu API.“

**B2 – čl. XIII odst. 2:**
> „Klient má povinnost elektronický klíč a token pro službu API uchovávat pouze na zabezpečeném místě (např. počítač, server, přenosné médium atd.), na kterém si může být s dostatečnou mírou jist, že je chráněn proti možným hrozbám plynoucím z připojení k datové síti. (…) Klient nesmí uchovávat a používat elektronický klíč a token pro službu API na místě, které je volně (bez vědomí či povolení klienta) přístupné třetím osobám.“

**B3 – čl. XIII odst. 4:**
> „Klient je vždy odpovědný za způsobenou škodu v souvislosti s použitím tokenu pro službu API třetí osobou, zejména pokud klient třetí osobě token pro službu API zpřístupnil.“

**Dokument C:** stránka Fio banky *API Bankovnictví*, https://www.fio.cz/bankovni-sluzby/api-bankovnictvi (načteno 9. 11. 2026). Stránka nemá datum.
> „API je zdarma“

> „API Bankovnictví je vhodné zejména pro e-shopy a další společnosti, které potřebují stahovat výpisy přímo do svých účetních programů. Na základě informací o pohybech na účtu mohou okamžitě reagovat například automatickým odesláním zboží nebo poskytnutím služby svým zákazníkům.“

Samostatné „podmínky použití API“ jsem na fio.cz nenašel. Smluvní rámec tvoří Obchodní podmínky pro elektronickou správu účtů (dokument B) a samotná dokumentace (dokument A).

#### Fio notifikace – citace

**Dokument D:** stránka Fio banky *Oznámení*, https://www.fio.cz/bankovni-sluzby/oznameni. Na stejný obsah vede i https://www.fio.cz/bankovni-sluzby/internetbanking/hlasice. Načteno 9. 11. 2026, stránka nemá datum.
> „Oznámení posíláme zdarma notifikací z mobilní aplikace nebo e-mailem.“

> „Zasílání funguje v režimu 24/7 s možností omezit zasílání v noci (00:00 - 8:00 SEČ).“

Pod nadpisem „Pohyby“:
> „Příchozí / odchozí / všechny platby. Možnost zadat minimální částku, od které chcete být informováni, dále pohyb z/na konkrétní účet nebo s konkrétním variabilním symbolem.“

> „Internetbanking: v pravém horním rohu Nastavení > Oznámení.“

**Dokument B, čl. VIII odst. 10 (Obchodní podmínky pro elektronickou správu účtů, účinné od 18. 5. 2026):**
> „Elektronickou správou účtů lze zadat požadavek na založení nebo zrušení SMS upozornění, emailového upozornění a/nebo upozornění prostřednictvím zařízení s aplikací smartbanking o některých událostech na účtu. Klient bere na vědomí, že upozornění uvedená v předchozí větě jsou čistě informativního charakteru (závazné informace jsou klientovi dostupné v zabezpečeném prostředí internetbankingu či smartbankingu), přičemž Banka negarantuje jejich bezprostřední doručení po vzniku události rozhodné pro jejich odeslání (např. z technických důvodů na straně Banky či klienta).“

> „Banka je oprávněna (ne však povinna) i bez předchozího upozornění jednostranně zrušit upozornění, pokud dojde ke vzniku neoprávněného debetního zůstatku na účtu klienta“

**Formát e-mailu:** Oficiální popis formátu e-mailového oznámení o příchozí platbě jsem na fio.cz nenašel. Hledal jsem stránku Oznámení, dokumentaci API, obchodní podmínky a FAQ, jejíž obsah se načítá dynamicky a nepodařilo se ho stáhnout. Nevím proto, jaká pole e-mail obsahuje (VS, částka, protiúčet), v jaké struktuře je, z jaké adresy chodí, ani zda je podepsaný DKIM. Pro vodítko, ne jako pramen: návod Fakturoidu (https://www.fakturoid.cz/podpora/parovani/fio) popisuje nastavení „Nastavení → Oznámení → Uživatelská oznámení → Pohyby → Přidat oznámení“ s volbou „Informace v oznámení“ ve formátu „Fio banka - příjem na účtu“. Z toho plyne, že formát oznámení je volitelný. Text těla zprávy Fakturoid neuvádí.

**DNS záznamy domény fio.cz:** vlastní dotaz `dig` dne 9. 11. 2026 v 19:17 SEČ (resolvery 1.1.1.1 a 8.8.8.8). Nejde o citaci dokumentu.
- SPF `fio.cz`: `"v=spf1 include:_spf.fio.cz -all"`, kde `_spf.fio.cz` = `"v=spf1 include:_ip4.fio.cz -all"`.
- DMARC `_dmarc.fio.cz`: `"v=DMARC1; p=reject; sp=none; rua=mailto:dmarc@fio.cz; ruf=mailto:dmarc@fio.cz"`.
- Zda notifikace chodí přímo z domény `fio.cz` nebo ze subdomény, jsem neověřil. Na subdomény se vztahuje `sp=none`, tedy žádná politika.

#### QR Platba – citace

**Dokument E:** Česká bankovní asociace, *Formát pro sdílení platebních údajů v rámci tuzemského platebního styku v CZK prostřednictvím QR kódů*, „Praha, verze 1.2“, „Datum vydání: 1. června 2021“, „Datum účinnosti: 1. ledna 2022“. V záhlaví dokumentu je „v ČZK“ (sic). Stránka ČBA: https://www.cbaonline.cz/clanky/format-pro-sdileni-platebnich-udaju-v-czk-qr-kody (kategorie „Standard“). PDF: https://api.admin.cbaonline.cz/journal_files_storage/standard-qr-kody-2021.pdf (staženo 9. 11. 2026). Na stránce ČBA jsou také starší verze z let 2012 a 2015. Číslo standardu (často uváděné „č. 26“) v PDF ani na stránce ČBA není, proto ho neuvádím jako ověřené.

**E1 – kap. 5 Popis formátu řetězce (str. 6), znaková sada:**
> „Řetězec může obsahovat libovolné znaky ze znakové sady UTF-8. Pro efektivní uložení do QR kódu doporučujeme sestavit řetězec tak, aby obsahoval pouze následující znaky: 0–9, A–Z [pouze velká písmena], mezera, $, %, *, +, -, ., /, :“

> „QR kód by měl být pro tištěná media generován s úrovní kontroly chyb M (obnovitelnost 15%).“

**E2 – kap. 5.1 QR Platba (str. 6), hlavička a oddělovače:**
> „pro příkaz k úhradě (včetně požadavku na provedení platby jako „Okamžitá platba“, pokud je to možné, a daná banka zpracování „Okamžitých plateb“ podporuje) a pro trvalý příkaz k úhradě je použita hlavička SPD* (short payment descriptor)“

> „Následuje verze protokolu (dvě čísla oddělená tečkou) ukončená hvězdičkou, např. 1.0*. Následně řetězec obsahuje jednotlivé atributy platby ve formátu: ${klíč}:${hodnota}* Tedy klíč je od hodnoty oddělen dvojtečkou, hodnota je zakončena hvězdičkou. Pole ${hodnota} nesmí obsahovat hvězdičku (může být v hodnotě zakódována jako %2A).“

**E3 – kap. 5.1 (str. 7), klíč a hodnota:**
> „Klíč daného atributu je vždy zapsán velkými znaky z množiny znaků [A-Z-].“

> „Hodnota nesmí být obklopena bílými znaky (tj. za “:” a před “*” nesmí být bílé znaky) a nesmí obsahovat znak * (hvězdička). Hodnota může obsahovat znak : (dvojtečka). Hodnota může obsahovat speciální znaky kódované pomocí URL kódování, tj. např. hvězdičku je možno do hodnoty zahrnout pomocí zápisu %2A.“

> „Pokud bude hodnota obsahovat více znaků, než připouští formát, bude zpracován pouze formátem specifikovaný počet znaků zleva, ostatní budou ignorovány.“

**E4 – Tabulka 1 „základní atributy“ (str. 8–12).** Buňky tabulky jsou převzaté doslova, v pořadí Povinný | Délka | Formát | Popis:

| Klíč | Povinný | Délka | Formát | Popis |
|---|---|---|---|---|
| ACC | „ANO“ | „Max. 46 znaků (IBAN+BIC)“ | „IBAN, BIC“ | „Identifikace protistrany, která je složena ze dvou komponent oddělených znaménkem + Tyto komponenty jsou: číslo účtu ve formátu IBAN identifikace banky ve formátu SWIFT dle ISO 9362. Druhá komponenta (SWIFT) je přitom volitelná.“ |
| AM | „NE“ | „Max. 10 znaků Pozn.: Odpovídá částce 9 999 999,99“ | „Desetinné číslo. Max. 2 desetinné cifry. Tečka jako oddělovač desetinných míst.“ | „Výše částky platby“ |
| CC | „NE“ | „Právě 3 znaky“ | „ISO 4217 - délka 3 znaky, velká písmena.“ | „Měna platby – aktuálně povolena pouze měna CZK“ |
| RF | „NE“ | „Max. 16 znaků“ | „Celé číslo“ | „Identifikátor platby pro příjemce“ |
| RN | „NE“ | „Max. 35 znaků“ | „Všechny znaky z povolené množiny mimo ‘*’“ | „Jméno příjemce“ |
| DT | „NE“ | „Právě 8 znaků“ | „ISO 8601, tj. datum ve formátu YYYYMMDD. Pouze numerické znaky.“ | „Datum splatnosti“ |
| PT | „NE“ | „Max. 3 znaky“ | „Všechny znaky z povolené množiny mimo ‘*’“ | „Typ platby Hodnota „IP“ indikuje požadavek na provedení příkazu k úhradě formou okamžité platby, pokud je to v dané bance možné.“ |
| MSG | „NE“ | „Max. 60 znaků“ | „Všechny znaky z povolené množiny mimo ‘*’“ | „Zpráva pro příjemce“ |
| CRC32 | „NE“ | „Právě 8 znaků“ | „Znaky z množiny: [A-F0-9]“ | „Kontrolní součet. Hodnota vznikne propočtem CRC32 řetězce bez hodnoty CRC32 a převedením této číselné hodnoty do hexadecimálního zápisu.“ |

V řádku AM stojí navíc: „V případě neprázdného pole FRQ je pole DT interpretováno jako částka pravidelných plateb z trvalého příkazu.“ Text skutečně uvádí „DT“, ačkoli jde o řádek AM, takže jde nejspíš o chybu v dokumentu (sic). K DT: „V případě neprázdného pole FRQ je pole DT interpretováno jako datum první platby trvalého příkazu.“

Postup výpočtu CRC32 (str. 10–11): „Použijí se všechny atributy mimo atributu CRC32 • Sestaví se kanonický řetězec tak, že převezme hlavičku („SPD*1.0*”), ostatní atributy se setřídí dle klíče a sekundárně dle hodnoty, v tomto pořadí se zakódují do řetězce dle specifikace a sestaví se tak základ pro počítání CRC32. Výsledek se převede do šestnáctkové soustavy.“

**E5 – Tabulka 2 „Rozšířené atributy pro platební styk v rámci ČR“ (str. 13–14):**

| Klíč | Povinný | Délka | Formát | Popis |
|---|---|---|---|---|
| X-PER | „NE“ | „Max. 2 znaky“ | „Celé číslo Max. Hodnota 30“ | „Počet dní, po které se má provádět pokus o opětovné provedení neúspěšné platby (z důvodů např. nedostupných prostředků na účtu příkazce).“ |
| X-VS | „NE“ | „Max. 10 znaků“ | „Celé číslo“ | „Variabilní symbol“ |
| X-SS | „NE“ | „Max. 10 znaků“ | „Celé číslo“ | „Specifický symbol“ |
| X-KS | „NE“ | „Max. 10 znaků“ | „Celé číslo“ | „Konstantní symbol“ |
| X-ID | „NE“ | „Max. 20 znaků“ | „Všechny znaky z povolené množiny mimo ‘*’“ | „Identifikátor platby na straně příkazce. Jedná se o interní ID, jehož použití a interpretace závisí na bance příkazce.“ |
| X-SELF | „NE“ | „Max. 60 znaků“ | „Všechny znaky z povolené množiny mimo ‘*’“ | „Zpráva pro vlastní potřebu plátce.“ |

**E6 – Tabulka 3 (str. 15):**
> „Tabulka 3 – Atributy, které jsou schopny zpracovat všechny banky v ČR pro tuzemský platební styk – příkaz k úhradě. Uvedené atributy je schopna zpracovat kterákoliv banka v ČR v rámci tuzemského platebního styku. Atributy, které nejsou v této tabulce uvedené, jsou schopny zpracovat pouze některé banky.“

V tabulce jsou s hodnotou „ANO“ jen tyto klíče: ACC („ANO, vždy jen jeden účet“), AM, CC („ANO, pro tuzemský platební styk pouze CZK“), DT, MSG, X-VS, X-SS a X-KS. RN, RF, PT, X-PER a CRC32 v tabulce nejsou.

**E7 – kap. 5.2.1, vzorový příkaz k úhradě (str. 17):**
> „SPD*1.0*ACC:CZ3301000000000002970297*AM:555.55*CC:CZK*RF:7004139146*X-VS:0987654321*X-SS:1234567890*X-KS:0558*DT:20210430*MSG:PRISPEVEK NA NADACI“

**E8 – kap. 6 Ukládání a sdílení řetězce (str. 19):**
> „MIME-type: application/x-shortpaymentdescriptor Přípona souboru: *.spayd“

**E9 – Příloha č. 1 Velikost QR kódu (str. 20):**
> „Aby bylo možné QR kód rychle a správně načíst, měl by mít na displeji zařízení délku strany alespoň 1 cm.“

Podle tabulky v příloze má „Typický“ kód (účet, částka, měna, VS, datum splatnosti, zpráva) v alfanumerickém formátu „37 „teček““ a „délka strany 29,6 mm“.

**Co standard neříká:**
- Maximální délku celého řetězce standard neuvádí. Uvádí jen limity jednotlivých polí a doporučené fyzické velikosti kódu.
- Zda banka plátce příkaz s DT skutečně odešle k tomuto dni, nebo DT jen předvyplní, standard neříká. Uvádí pouze „Datum splatnosti“.
- Kdo provozuje web qr-platba.cz, na webu uvedeno není. Patička obsahuje jen „© 2026 QR Platba“. Podle registru domén CZ.NIC (whois, 9. 11. 2026) je doména registrována na fyzickou osobu, ne na ČBA. Web proto neberu jako primární zdroj. Autoritativní je PDF na cbaonline.cz.

**Výpočet IBAN pro účet 2402166539/2010** (vlastní skript, ISO 13616 mod 97):
- BBAN = kód banky `2010` + předčíslí `000000` + číslo účtu `2402166539` = `20100000002402166539`.
- Za BBAN se připojí `CZ` převedené na čísla (C = 12, Z = 35) a `00`, takže vznikne `20100000002402166539123500`. Zbytek po dělení 97 je 58 a kontrolní číslice jsou 98 − 58 = **40**.
- **IBAN: `CZ4020100000002402166539`.** Kontrola: přeskládaný IBAN mod 97 = 1, IBAN je tedy platný.
- Číslo účtu projde i kontrolou mod 11 s vahami 6, 3, 7, 9, 10, 5, 8, 4, 2, 1 (vážený součet 165, 165 mod 11 = 0).
- Doporučuji výsledek před nasazením porovnat s IBANem v internetbankingu nebo na výpisu. Dokumentace API vrací IBAN v hlavičce odpovědi (pole `iban`).

**Příklad řetězce SPAYD.** Řetězec je vygenerovaný mým skriptem, není citací. Předpoklady: VS = číslo přihlášky 2027001 (ne RČ), částka 5000 Kč, vystaveno 9. 11. 2026, splatnost +30 dní = 9. 12. 2026.

```
SPD*1.0*ACC:CZ4020100000002402166539*AM:5000.00*CC:CZK*X-VS:2027001*DT:20261209*MSG:TABOR 2027 PRIHLASKA 2027001*RN:DETSKY TABOR MALEDIVY Z.S.
```

Verze s CRC32. Kanonický řetězec má atributy seřazené podle klíče: ACC, AM, CC, DT, MSG, RN, X-VS.

```
SPD*1.0*ACC:CZ4020100000002402166539*AM:5000.00*CC:CZK*X-VS:2027001*DT:20261209*MSG:TABOR 2027 PRIHLASKA 2027001*RN:DETSKY TABOR MALEDIVY Z.S.*CRC32:0FA67B78
```

Délky polí: MSG má 28 znaků (limit 60), RN 26 (limit 35), AM 7 (limit 10) a VS 7 číslic (limit 10). Všechny znaky jsou z alfanumerické množiny (velká písmena bez diakritiky, číslice, mezera, tečka), kód tedy bude v alfanumerickém režimu. Hodnotu CRC32 jsem spočítal standardním CRC-32 (zlib) nad kanonickým řetězcem v UTF-8. Polynom standard výslovně neuvádí a výsledek jsem neověřoval proti validátoru ani bankovní aplikaci.

#### Výklad a porovnání API vs. e-mail

*Toto je výklad, ne citace.*

| Kritérium | Fio API (token „Sledování účtu“) | Parsování notifikačních e-mailů |
|---|---|---|
| Závaznost dat | Data z bankovního systému. Každý pohyb má unikátní „ID pohybu“ (A8). | Podle obchodních podmínek jsou upozornění „čistě informativního charakteru“, závazné informace jsou jen v internetbankingu (B, čl. VIII odst. 10). |
| Doručení a zpoždění | Pohyby se stahují, kdykoli o ně skript požádá, nejvýš jednou za 30 s na token (A6, A11). | Banka „negarantuje jejich bezprostřední doručení“ (B, čl. VIII odst. 10). E-mail se může ztratit ve spamu nebo ve frontě. Pokud se nedoručí, skript o platbě vůbec neví. |
| Ztráty a duplicity | Endpoint `last` vede zarážku na straně banky (A7). Po chybě zpracování lze zarážku vrátit (`set-last-id`). Duplicity jde vyloučit podle ID pohybu. | Ztracený e-mail se nedá znovu vyžádat. Duplicitní nebo přeposlaný e-mail se bez ID pohybu těžko rozpozná. Pokud e-mail ID pohybu obsahuje, je to neověřené (formát není zdokumentován). |
| Stabilita formátu | Formát je zdokumentovaný (JSON, XML, CSV…), změny se vedou v tabulce verzí (kap. 9). Poslední změna adresy byla oznámena ve verzi 1.8 (2024). | Formát těla e-mailu není veřejně zdokumentován (nenašel jsem ho). Může se změnit bez ohlášení, například po redesignu oznámení v roce 2026. |
| Podvržení | Odpověď přichází přes HTTPS z `fioapi.fio.cz`. Útočník by musel získat token (A10, B2). | Kdokoli může poslat e-mail, který vypadá jako od Fio. Doména `fio.cz` má DMARC `p=reject` a SPF `-all`, ale to chrání jen tehdy, když přijímající server DMARC vynucuje, skript kontroluje výsledek autentizace (hlavička `Authentication-Results` / DKIM zarovnaný na `fio.cz`) a e-mail nebyl přeposlán (přeposlání láme SPF). Subdomény mají `sp=none`. Bez těchto kontrol může podvodník „zaplatit“ rezervaci jedním e-mailem. |
| Oprávnění a bezpečnost | Token jen pro čtení nemůže zadávat platby. Varianta s příkazy je zbytečná a riskantní. Token musí ležet na zabezpečeném místě (B2). Odpovědnost za zneužití nese klient (B3). | Skript potřebuje přístup do schránky, což je další tajemství a další plocha útoku. Schránka navíc obsahuje údaje o všech plátcích. |
| Omezení | Platnost tokenu je max. 180 dní, s automatickým prodloužením při přihlášení do IB/Smartbankingu (A3). Data starší 90 dní jsou dostupná jen po ručním odemčení na 10 minut (A4, chyba 422). Neplatný token vrací HTTP 500 (A11). Testovat jde jen na skutečném účtu (A6). | Oznámení může banka zrušit při neoprávněném debetu (B, čl. VIII odst. 10). Při změně nastavení se tiše přestanou posílat. |
| Cena | „API je zdarma“ (C). | E-mailová oznámení jsou zdarma (D). |

**Závěr výkladu:** API je spolehlivější a bezpečnější zdroj pravdy. Parsování e-mailů bych nepoužíval jako jediný zdroj rozhodnutí „zaplaceno“. Kdyby se e-mail použil, pak jen jako spouštěč („přišel e-mail → zavolej API `last`“). O zaplacení má vždy rozhodnout odpověď API. Pak na obsahu e-mailu nezáleží a podvržený e-mail nic nezpůsobí.

### 12a. Podobizna (OZ § 84–90)

#### Citace

Vše z OZ, https://e-sbirka.gov.cz/sb/2012/89/2026-01-01, ve stavu k 9. 11. 2026, znění účinné od 1. 1. 2026 do 31. 12. 2026.

**§ 84:**

> „Zachytit jakýmkoli způsobem podobu člověka tak, aby podle zobrazení bylo možné určit jeho totožnost, je možné jen s jeho svolením.“

**§ 85:**

> „(1) Rozšiřovat podobu člověka je možné jen s jeho svolením.
> (2) Svolí-li někdo k zobrazení své podoby za okolností, z nichž je zřejmé, že bude šířeno, platí, že svoluje i k jeho rozmnožování a rozšiřování obvyklým způsobem, jak je mohl vzhledem k okolnostem rozumně předpokládat.“

**§ 86 (výňatek):**

> „Nikdo nesmí zasáhnout do soukromí jiného, nemá-li k tomu zákonný důvod. Zejména nelze bez svolení člověka narušit jeho soukromé prostory, sledovat jeho soukromý život nebo pořizovat o tom zvukový nebo obrazový záznam, využívat takové či jiné záznamy pořízené o soukromém životě člověka třetí osobou, nebo takové záznamy o jeho soukromém životě šířit. […]“

**§ 87:**

> „(1) Kdo svolil k použití písemnosti osobní povahy, podobizny nebo zvukového či obrazového záznamu týkajícího se člověka nebo jeho projevů osobní povahy, může svolení odvolat, třebaže je udělil na určitou dobu.
> (2) Bylo-li svolení udělené na určitou dobu odvoláno, aniž to odůvodňuje podstatná změna okolností nebo jiný rozumný důvod, nahradí odvolávající škodu z toho vzniklou osobě, které svolení udělil.“

**§ 88:**

> „(1) Svolení není třeba, pokud se podobizna nebo zvukový či obrazový záznam pořídí nebo použijí k výkonu nebo ochraně jiných práv nebo právem chráněných zájmů jiných osob.
> (2) Svolení není třeba ani v případě, když se podobizna, písemnost osobní povahy nebo zvukový či obrazový záznam pořídí nebo použijí na základě zákona k úřednímu účelu nebo v případě, že někdo veřejně vystoupí v záležitosti veřejného zájmu.“

**§ 89:**

> „Podobizna nebo zvukový či obrazový záznam se mohou bez svolení člověka také pořídit nebo použít přiměřeným způsobem též k vědeckému nebo uměleckému účelu a pro tiskové, rozhlasové, televizní nebo obdobné zpravodajství.“

**§ 90:**

> „Zákonný důvod k zásahu do soukromí jiného nebo k použití jeho podobizny, písemnosti osobní povahy nebo zvukového či obrazového záznamu nesmí být využit nepřiměřeným způsobem v rozporu s oprávněnými zájmy člověka.“

#### Výklad

*Výklad, ne znění zákona.*

- Fotografování dětí na táboře (§ 84) i jejich zveřejnění na webu, Rajčeti nebo sociálních sítích (§ 85) vyžaduje **svolení**. U dětí 6–16 let ho dává zákonný zástupce (§ 892). U starších dětí je vhodné respektovat i jejich vlastní názor (§ 31, přiměřenost věku). Svolení lze kdykoli odvolat (§ 87 odst. 1). Odvolání musí jít technicky provést (fotku stáhnout z webu).
- Výjimky v § 88 a 89 podle mého výkladu na propagační galerii spolku nesedí. Nejde o ochranu práv jiných osob, úřední účel, veřejné vystoupení ani zpravodajství nebo umělecký účel v pravém smyslu. I tam, kde by výjimka platila, ji nelze využít nepřiměřeně (§ 90). Spoléhat na § 89 („obdobné zpravodajství“) u fotek dětí z tábora nedoporučuji.
- § 85 odst. 2: když rodič svolí k fotografování „pro galerii na webu tábora“, platí svolení i pro obvyklé šíření v tomto rámci. Ne ale pro jiné účely (např. reklamní leták nebo předání médiím). Proto svolení formulujte konkrétně podle kanálu.
- Svolení podle OZ je samostatné vedle titulu podle GDPR (viz 12b). Nemá být podmínkou přihlášky. Má jít o samostatnou nepovinnou volbu, kterou rodič může později změnit v profilu.

#### Novely 2022–2026

- § 84–90: beze změny mezi 1. 1. 2022 a 9. 11. 2026 (ověřeno porovnáním).

### 12b. Fotky: GDPR titul

#### Citace

**ÚOOÚ, Q&A pro veřejnost „Obrazové a zvukové záznamy“** (https://uoou.gov.cz/verejnost/qa-otazky-a-odpovedi/obrazove-a-zvukove-zaznamy, bez data), odpověď přímo k táborům:
> „V případě, že se jedná o jednorázovou akci (např. pořízení fotografií z letního tábora nebo výletu), kdy cílem pořízení fotografií je informovat o prováděných činnostech a aktivitách, nikoliv osoby na fotografiích záměrně systematicky sledovat a fotografie následně umístěné na webové stránky (např. pořádající organizace) nejsou přirazeny k žádné vedené evidenci, pak se bude dotýkat pouze práva na ochranu soukromí. Veřejnoprávní kontrola (působnost ÚOOÚ) se v dané věci neuplatní (byť se jedná o fotografie dětí). […] Tedy pokud se např. pořadatel tábora nebo hromadného výletu apod. rozhodne zveřejnit fotografie na svých stránkách o fungování tábora či pořadatele výletu, kde bude rozpoznatelná podoba účastníků, musí od nich mít svolení dle občanského zákoníku.“

> „Ke zveřejnění by mělo docházet na internetových stránkách pořadatele dané akce, nikoli na sociálních sítích, kde je vyšší riziko možného následného zpracování jinými subjekty a profilování osobních údajů.“

**ÚOOÚ, „Vyžadování souhlasu pro činnost spolku“** (PDF, bez data, https://uoou.gov.cz/media/poradna/vyzadovani-souhlasu-pro-cinnost-spolku.pdf):
> „Pokud jde o zveřejňování fotografií, podléhá ustanovením o podobě a soukromí člověka podle § 84 – § 90 zákona č. 89/2012 Sb., občanský zákoník. […] Svolení k šíření podoby člověka je stejně jako souhlas se zpracováním osobních údajů rovněž svobodným a odvolatelným projevem vůle, který nemůže být vynucován.
> Podmiňování přijetí přihlášky do spolku souhlasem se zpracováním osobních údajů nebo souhlasem se zveřejňováním fotografií je proto nesprávné.“

**ÚOOÚ, Q&A „Školství“** (https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/skolstvi, bez data):
> „Pokud však škola hodlá zveřejňovat pořízené fotografie s dalšími strukturovanými údaji jednotlivých žáků, jejichž zdrojem by zpravidla byla školní matrika, musí získat od zákonných zástupců žáků souhlas se zpracováním osobních údajů podle GDPR. Tento souhlas musí škola získat i v případě, že hodlá fotografie dětí zveřejňovat na sociálních sítích, které umožňují sledování osob a profilování jejich osobních údajů.“

OZ § 84–90 viz 12a.

#### Výklad

*Výklad, ne citace.*

- Reportážní fotky z tábora na **vlastním webu spolku** (galerie ročníku, bez jmen, bez napojení na přihlášky): podle ÚOOÚ jde o ochranu podoby podle OZ, ne o GDPR. Titulem je **svolení zákonného zástupce podle OZ § 85**, pokud se neuplatní výjimky podle § 88–89 (viz 12a).
- GDPR se uplatní, jakmile jsou fotky **přiřazeny k evidenci**: např. označení jménem dítěte, galerie v profilu rodiče („fotky vašeho dítěte“), vyhledávání podle obličeje, nebo zveřejnění **na sociálních sítích**. Titulem je pak **čl. 6 odst. 1 písm. a), souhlas** rodiče (u sociálních sítí ho ÚOOÚ ve školství vyžaduje). Biometrické vyhledávání podle obličeje by bylo zpracováním podle čl. 9 a doporučuji ho nedělat.
- Svolení ani souhlas **nesmí být podmínkou rezervace** (ÚOOÚ, čl. 7 odst. 4). V rezervaci musí být samostatné, nepředzaškrtnuté a odvolatelné. Je potřeba mít postup pro odvolání (stažení fotky) a evidenci dětí „nefotit / nezveřejňovat“ pro vedoucí na táboře.

#### Novely 2022–2026

Netýká se. Q&A ÚOOÚ nejsou datované; k 9. 11. 2026 jsou na webu ÚOOÚ dostupné.

## 4. Dopady na navržený proces

*Celá tato část je výklad a doporučení, ne znění zákona. Odkazy v závorkách vedou na citace v části 3.*

### 4.1 Online jen rezervace / závazná přihláška

**V pořádku:**
- Smlouvu lze uzavřít online kliknutím. Zákon pro ni nevyžaduje písemnou formu ani podpis (OZ § 559, § 1725). Kdyby ji spolek písemnou chtěl, elektronické jednání ji splní (§ 562 odst. 1) a stačí jakýkoli elektronický podpis (§ 7 zák. 297/2016 Sb.).
- Stačí, když jedná jeden rodič (§ 892 odst. 2, § 876 odst. 3).
- Nesbírat online zdravotní údaje je v souladu s předpisy. Posudek a prohlášení se podle zákona předávají pořádající osobě za účasti zdravotníka (§ 9 odst. 3, § 11 odst. 1 písm. b) zák. 258/2000 Sb.). Online sběr by navíc přidal riziko podle čl. 9 a 32 GDPR.

**Upravit:**
- **Tlačítko:** „Závazně přihlásit – objednávka zavazující k platbě (5 000 Kč)“ nebo jiná jednoznačná formulace. Samotné „Rezervovat“ nestačí. Bez toho je smlouva neplatná, ledaže se jí rodič dovolá (§ 1826a odst. 2).
- **Shrnutí bezprostředně nad tlačítkem:** termín, místo, co je v ceně, celková cena, splatnost s konkrétním datem, storno a věta, že zákonné právo odstoupit do 14 dnů neexistuje (§ 1826a odst. 1, § 1820 odst. 1 písm. a, e, l). Před odesláním krok „Zkontrolujte údaje“ s možností opravy (§ 1826 odst. 2).
- **Hned po odeslání:** e-mail s potvrzením a PDF smlouvy a podmínek (§ 1827, § 1824a). Samotné zobrazení v profilu nestačí, e-mail a PDF jsou „trvalý nosič“ (§ 1819).
- **Strany smlouvy:** objednatelem je rodič svým jménem, dítě je účastník (§ 1767). Údaje druhého rodiče mají být nepovinné.
- **Údaje:** u dítěte jen jméno, datum narození a bydliště (OZ § 3019), bez RČ a bez pojišťovny.
- **Ujednání o formě:** z textů vypustit věty typu „přihláška platí až po podpisu“, jinak smlouva online nevznikne (§ 1758).
- **Zaškrtávací políčka:**
  - Ne „Souhlasím se zpracováním osobních údajů“, ale „Beru na vědomí informace o zpracování osobních údajů“ s odkazem na ně. Podle ÚOOÚ u služeb spolku souhlas „nelze vyžadovat“ (otázka 7).
  - Svolení s fotkami a volba ohledně informací o dalším ročníku jsou samostatná, nepovinná a nepředzaškrtnutá políčka (otázky 10 a 12).
- **Důkaz o uzavření:** uložit čas, účet, ověřený e-mail a verzi podmínek, se kterou rodič souhlasil (§ 562 odst. 2).
- **Předvyplněné PDF:** kdyby se někdy předvyplňovalo PDF anamnézy, má se generovat jen v prohlížeči rodiče. Už přechodné držení v paměti serveru je zpracování (čl. 4 bod 2 GDPR).

**Text do smlouvy nebo obchodních podmínek:**
- totožnost a kontakty spolku,
- popis služby, cena a splatnost, co se stane při nezaplacení,
- storno podmínky (návrh v 4.9),
- podmínky účasti: posudek a písemné prohlášení podle § 9 zák. 258/2000 Sb.; bez nich nelze dítě přijmout (§ 9 odst. 2),
- údaj, že 14denní odstoupení neplatí (§ 1837 písm. j),
- práva z vadného plnění a stížnosti,
- mimosoudní řešení sporů u ČOI s internetovou adresou (§ 14, § 20e zák. 634/1992 Sb.).

**Text do informace o zpracování:**
- účel „uzavření a plnění smlouvy o účasti na táboře“, titul čl. 6 odst. 1 písm. b),
- poskytnutí údajů je smluvním požadavkem a bez nich přihlášku nelze uzavřít (čl. 13 odst. 2 písm. e),
- doba uchování (návrh: 5 let od konce roku tábora).

### 4.2 QR platba se splatností 30 dní a propadnutí rezervace

**V pořádku:** splatnost 30 dní i zánik nezaplacené přihlášky jsou přípustné, pokud jsou ve smlouvě předem. Jde o odstoupení z důvodu (§ 2001) nebo o rozvazovací podmínku (§ 548 odst. 2), ne o zakázané odstoupení „bez důvodu“ (§ 1814 odst. 1 písm. d).

**Upravit:**
- **Pole QR kódu** (standard ČBA v1.2):
  - `ACC:CZ4020100000002402166539` (IBAN spočítaný a ověřený mod 97, před nasazením porovnat s internetbankingem),
  - `AM:5000.00`, `CC:CZK`, `X-VS:` číslo přihlášky,
  - `MSG` bez diakritiky a bez RČ,
  - `RN` jen informativně, protože ho nezpracují všechny banky,
  - `CRC32` vynechat.
- **Datum `DT`:** standard ho popisuje jen jako „Datum splatnosti“. Aplikace plátce ho může převzít jako den odeslání platby. Proto do DT nedávat poslední den lhůty: DT vynechat nebo dát den vystavení a lhůtu napsat textem.
- **Propadnutí bez poplatku:** výslovně uvést, že propadnutí nezaplacené přihlášky je bez poplatku a částečná platba se vrací. Jinak by se stupnice storna mohla vyložit i na nezaplacenou přihlášku (§ 1812 odst. 1).
- **Postup před uvolněním místa:**
  - upomínka a krátká tolerance na připsání platby (např. 3 pracovní dny),
  - o uvolnění místa rozhoduje hlavní vedoucí, ne skript. Automatické propadnutí by bylo rozhodnutím „založeným výhradně na automatizovaném zpracování“ s právními účinky (čl. 22 GDPR). Pak by bylo nutné zajistit lidský zásah a informovat o tom (čl. 22 odst. 3, čl. 13 odst. 2 písm. f).
- **Kontrola dat z banky:** před uvolněním místa ověřit, že poslední stažení dat z Fio je čerstvé. Výpadek skriptu nesmí vypadat jako nezaplacení.

**Text do smlouvy:** bod 7 návrhu storno podmínek v 4.9.

**Text do informace o zpracování:**
- příjemce Fio banka, a. s. (vůči plátci samostatný správce),
- doba uchování platebních záznamů 5 let (§ 31 zák. 563/1991 Sb.),
- „O uvolnění místa po splatnosti rozhoduje hlavní vedoucí; automatizované rozhodování nepoužíváme.“

### 4.3 Kontrola plateb: Fio API místo parsování e-mailů

**V pořádku:** automatická kontrola plateb jako taková (GDPR čl. 6 odst. 1 písm. b, c).

**Upravit:** jako zdroj „zaplaceno“ použít **Fio API**, ne notifikační e-maily.
- **Token:**
  - typu „Sledování účtu“ (jen čtení), zřizuje ho oprávněná osoba v internetbankingu,
  - zřízení je silně autorizované, při podpisu více osobami musí podepsat všechny podepisující osoby,
  - platí nejvýš 180 dní, s volbou automatického prodloužení při každém přihlášení do bankovnictví.
- **Dotaz:** `https://fioapi.fio.cz/v1/rest/last/{token}/transactions.json`, nejvýš jednou za 30 s na token (jinak chyba 409). Pro tábor stačí jednou za 5–15 minut.
- **Hlídání chyb:** chyba 500 znamená neplatný nebo neaktivní token, 422 požadavek na data starší 90 dní. Při chybách nebo starých datech poslat upozornění správci.
- **Párování:**
  - podle VS a částky, ID pohybu slouží jako unikátní klíč,
  - storno příchozí platby má stejné ID pokynu a opačné znaménko,
  - nespárované platby jdou k ruční kontrole.
- **Uložení tokenu:** jako tajemství serveru, mimo repozitář a databázi. Za zneužití tokenu odpovídá klient (obchodní podmínky Fio, čl. XIII).
- **Minimalizace:** ukládat jen spárované platby a nutná pole (ID pohybu, datum, částka, VS, případně protiúčet kvůli vratce).

**Proč ne e-maily:**
- Fio upozornění označuje za „čistě informativního charakteru“ a „negarantuje jejich bezprostřední doručení“ (obchodní podmínky, čl. VIII odst. 10).
- Formát e-mailu není veřejně zdokumentovaný.
- E-mail lze podvrhnout:
  - DMARC domény `fio.cz` je sice `p=reject`, subdomény ale mají `sp=none`,
  - přeposlání e-mailu láme SPF,
  - skript by musel ověřovat DKIM a `Authentication-Results`.
- E-mailová schránka je další zpracovatel (u Gmailu jde i o předání mimo EU, které se musí uvést v informaci podle čl. 13 odst. 1 písm. f).
- E-mail lze nanejvýš použít jako spouštěč dotazu na API.

**Text do informace o zpracování:** kategorie příjemců (poskytovatel hostingu, poskytovatel e-mailu) a případné předání mimo EU.

### 4.4 Přednostní přihlašování a delší splatnost pro loňské rodiče

**V pořádku:**
- OZ nevyžaduje stejné podmínky pro všechny spotřebitele. § 1820 odst. 1 písm. f) se týká jen ceny přizpůsobené automatizovaným rozhodováním.
- Dřívější účast není chráněným důvodem podle antidiskriminačního zákona (§ 2 odst. 3 zák. 198/2009 Sb.). § 6 zák. 634/1992 Sb. pojem diskriminace nedefinuje.
- Věrnostní zvýhodnění podle předem známého kritéria proto podle výkladu diskriminací není.

**Upravit:**
- **Pravidlo zveřejnit,** např. „rodiče účastníků ročníku 2026 se mohou přihlašovat od … a mají splatnost 45 dní“. Individuální výjimky zapisovat s důvodem a ve srovnatelných případech uplatňovat stejně.
- **Splatnost musí být vidět předem:** konkrétní rodič ji musí vidět před kliknutím a v potvrzení (§ 1811 odst. 2 písm. d), § 1820 odst. 1 písm. h).
- **Uchování kontaktů mezi ročníky** na oprávněný zájem (čl. 6 odst. 1 písm. f), recitál 47; ÚOOÚ to u spolků výslovně připouští):
  - sepsat krátký balanční test,
  - uchovávat jen e-mail a jméno rodiče, jméno dítěte, rok narození a rok účasti,
  - nejvýš 2 ročníky po poslední účasti.
- **Oslovení e-mailem** postavit tak, aby splnilo § 7 odst. 3 a 4 zák. 480/2004 Sb., ať už jde o obchodní sdělení, nebo ne:
  - možnost odmítnout už při rezervaci,
  - označení zprávy,
  - odesílatel s IČO,
  - odhlašovací odkaz v každém e-mailu,
  - seznam odhlášených.
- **Adresát:** psát jen rodiči, nikdy přímo dítěti (recitál 38).

**Text do informace o zpracování:**
- účel „informovat rodiče dřívějších účastníků o dalším ročníku a nabídnout přednostní přihlášení“,
- titul čl. 6 odst. 1 písm. f), oprávněný zájem popsaný slovy, doba uchování,
- **právo vznést námitku uvedené zřetelně a odděleně od ostatního textu** (čl. 21 odst. 4).

### 4.5 Storno v profilu, individuální vratka a lékařské potvrzení

**V pořádku:**
- žádost v profilu, potvrzení hlavním vedoucím a ruční vratka v bankovnictví,
- lékařské potvrzení e-mailem mimo aplikaci, které zmenšuje rozsah citlivých dat v systému.

**Upravit:**
- **Stupnice je garantované minimum.** Vedoucí smí vrátit víc, nikdy méně. Ujednání „výši vratky určí vedoucí individuálně“ bez dolní hranice by bylo zneužívající: rodič by byl vázán a plnění spolku by záviselo na jeho vůli (§ 1812 odst. 2, § 1814 odst. 1 písm. b), g), j), § 1815).
- **Psát „vrátíme X %“.** Dnešní „30 % při vážných zdravotních důvodech“ nejde poznat, zda jde o vratku, nebo o poplatek, a nejasnost se vyloží ve prospěch rodiče (§ 1812 odst. 1).
- **Rozhodný den** je doručení žádosti (§ 570). Systém má ukládat časové razítko. Potvrzení vedoucím je jen administrativní krok.
- **Zrušení i po zaplacení:** výslovně uvést, že přihlášku lze zrušit i po zaplacení. Důvodem je § 1992 věta druhá, viz otázka 5.
- **Lhůta a způsob vrácení peněz** (návrh: do 14 dnů, na účet, ze kterého platba přišla).
- **Přiměřenost:** zvážit pravidlo o náhradníkovi a přiměřenost 0 % od 1. 7. Měřítkem přiměřenosti jsou ušetřené náklady a náhradní využití místa, jak je pro zájezdy vyjadřuje § 2533 odst. 2 (§ 1813).
- **Pojmenování v rozhraní:** tlačítko pojmenovat „Zrušit přihlášku (storno)“, ne „Odstoupit od smlouvy“. Nový § 1830a od 1. 1. 2027 se týká jen zákonného práva odstoupit.
- **Další kanály:** žádost přijímat i e-mailem a dopisem.
- **Lékařské potvrzení:**
  - žádat potvrzení **bez diagnózy**, např.: „Potvrzuji, že [jméno], nar. [datum], se ze zdravotních důvodů nemůže zúčastnit akce v termínu [od–do].“ s razítkem a podpisem,
  - i takové potvrzení je údajem o zdravotním stavu (čl. 4 bod 15), titulem je čl. 9 odst. 2 písm. f),
  - posílat ho do schránky spolku s omezeným přístupem a dvoufázovým ověřením, ne na soukromé adresy vedoucích,
  - po vyplacení vratky smazat, včetně koše a stažených souborů. V administraci ponechat jen „doloženo potvrzením ze dne …“,
  - pokud rodič pošle zprávu s diagnózou, požádat o potvrzení bez ní.
- **Nemoc a zájezdové právo:** ani u zájezdu nemoc nezakládá odstoupení zdarma (MMR/ČOI 2020). Zvýhodnění nemoci je tedy dobrovolný bonus spolku.

**Text do smlouvy:** návrh v 4.9.

**Text do informace o zpracování:**
- účel „vyřízení žádosti o storno a vratky“, tituly čl. 6 odst. 1 písm. b) a pro lékařské potvrzení čl. 9 odst. 2 písm. f),
- „Potvrzení smažeme do 30 dnů po vyplacení vratky. Posílejte prosím potvrzení bez diagnózy.“

### 4.6 Rodné číslo jako variabilní symbol

**Není v pořádku:**
- Použití RČ jako VS je „využívání“ rodného čísla (§ 13a písm. g), § 13c odst. 2 zák. 133/2000 Sb.). To platí i pro jakoukoli kombinaci čísel, z níž lze RČ dovodit.
- Spolek k tomu nemá zákonný titul, zbývá jen souhlas zákonného zástupce (§ 13c odst. 1 písm. d). Ten nesmí být podmínkou přihlášky (čl. 7 odst. 4 GDPR).
- RČ by se šířilo přes banku plátce, Fio, výpisy a účetnictví, což je v rozporu s minimalizací (čl. 5 odst. 1 písm. c).

**Upravit:**
- VS = číslo přihlášky, nejvýš 10 číslic (QR `X-VS`, Fio API VS „10n“), např. `2027001`. VS porovnávat číselně, protože API vrací řetězec s úvodními nulami.
- RČ a pojišťovnu vypustit z přihlášky i z anamnézy. Žádný táborový předpis je nevyžaduje (otázky 1–3).
- Na webu a v přihlášce odstranit pokyn „VS = rodné číslo“.

### 4.7 Posudek, bezinfekčnost, anamnéza a souhlasy na papíře

**V pořádku:** papírová forma posudku, prohlášení, anamnézy a souhlasů.

**Upravit:**
- **Bezinfekčnost:**
  - nelze odevzdat „během roku“, smí být podepsaná nejvýš den před předáním dítěte, prakticky v den odjezdu (§ 9 odst. 3),
  - vzor lze dát ke stažení, podepsaný originál se ale odevzdává při předání,
  - pokud dítě předává jiná osoba, je potřeba písemné zmocnění.
- **Posudek:**
  - lze převzít i dříve, zdravotník ale musí být u převzetí (§ 11 odst. 1 písm. b),
  - je potřeba evidence převzetí a vrácení a zamčené uložení (§ 3 odst. 6 vyhl. 106/2001 Sb.),
  - zdravotník pořídí výpis a posudek se po táboře vrací (§ 11 odst. 1 písm. c).
  - K textu přihlášky doplnit „vzor dle přílohy č. 3 vyhlášky č. 106/2001 Sb., platnost 2 roky“. Dnešní odkaz na § 9 odst. 3 je správný.
- **Anamnéza:**
  - zúžit na to, co posudek neobsahuje: plavání, aktuální potíže, krátkodobé léky a strava,
  - vypustit RČ, pojišťovnu a váhu, pokud ji zdravotník opravdu nepotřebuje,
  - připojit informaci o zpracování, a pokud je anamnéza dobrovolná, i výslovný souhlas (čl. 9 odst. 2 písm. a).
- **Šanon s dokumenty** je „evidence“ podle GDPR (čl. 4 bod 6):
  - zamčený, přístup jen zdravotník a hlavní vedoucí,
  - prohlášení, výpisy, deník a seznam skartovat 6 měsíců po skončení tábora,
  - záznamy o úrazech uchovávat déle (otázka 9a).
- **Nepředané dokumenty:** smlouva musí říct, co se stane, když rodič při odjezdu dokumenty nepředá. Dítě nelze přijmout (§ 9 odst. 2). Smluvně se to bere jako zrušení přihlášky k tomuto dni (bod 9 návrhu v 4.9).
- **Účastníci ve věku 15–16 let:** posudek a prohlášení vybírat od všech účastníků včetně nich (otevřená otázka pro KHS).

### 4.8 Další povinnosti, které z rozboru plynou

- **Ohlášení tábora KHS** měsíc před zahájením, jde-li o zotavovací akci (§ 8 odst. 3–4 zák. 258/2000 Sb.).
- **Výpis z rejstříku trestů pro práci s dětmi** od 1. 1. 2027 od každého vedoucího kromě pedagogů a zdravotníků, ne starší 3 měsíců (§ 10 odst. 4 ve znění zák. 270/2025 Sb.). Platí i pro menší akce (§ 12).
- **Záznamy o činnostech zpracování** (čl. 30 GDPR). Výjimka pro malé organizace se nepoužije, protože zpracování není příležitostné a zahrnuje zdravotní údaje.
- **Posouzení rizik:** krátké posouzení rizik nebo DPIA. Výsledek podle ÚOOÚ a WP248 není jednoznačný, náklad je malý.
- **Zabezpečení** (čl. 32): Fio token, schránka pro lékařská potvrzení, zamčený šanon, přístupy do administrace.
- **Mimosoudní řešení sporů:** informace o ČOI na webu i v obchodních podmínkách (§ 14 zák. 634/1992 Sb.).
- **Fotky:**
  - svolení samostatné, nepovinné a odvolatelné (OZ § 85, § 87),
  - na vlastním webu bez jmen a bez napojení na přihlášky,
  - sociální sítě nebo propojení s profilem dítěte znamenají souhlas podle GDPR (otázka 12b).

### 4.9 Návrhy textů (k právní kontrole, nejde o citace)

#### Storno podmínky

> **Zrušení přihlášky (storno)**
> 1. Rodič může přihlášku zrušit (od smlouvy odstoupit) kdykoli před zahájením tábora, a to i poté, co cenu nebo její část zaplatil. Zrušení provede v profilu na webu, e-mailem na [adresa] nebo dopisem na adresu sídla spolku. Zrušení je účinné dnem, kdy spolku dojde; tento den je rozhodný pro výši vratky.
> 2. Při zrušení vrátí spolek rodiči nejméně tuto část zaplacené ceny:
>    a) zrušení doručené do 30. 4.: 100 %,
>    b) od 1. 5. do 31. 5.: 50 %,
>    c) od 1. 6. do 30. 6.: 25 %,
>    d) od 1. 7. do zahájení tábora: 0 %.
>    Zbylou částku si spolek ponechá jako odstupné na pokrytí nákladů, které už na účastníka vynaložil nebo které nemůže zrušit.
> 3. Nemůže-li se dítě tábora zúčastnit ze zdravotních důvodů a rodič to doloží potvrzením lékaře, vrátí spolek nejméně 30 % ceny, i kdyby podle bodu 2 vyšla vratka nižší. Stačí potvrzení, že se dítě ze zdravotních důvodů nemůže zúčastnit, bez uvedení diagnózy. Potvrzení zašlete e-mailem hlavnímu vedoucímu.
> 4. Spolek může v jednotlivých případech vrátit více, než stanoví body 2 a 3, zejména obsadí-li uvolněné místo náhradník nebo ušetří-li náklady. Vratka nikdy nebude nižší, než stanoví body 2 a 3.
> 5. Místo zrušení může rodič do [lhůta] navrhnout náhradníka, který splní podmínky účasti. Převezme-li náhradník přihlášku, vrátí spolek rodiči celou zaplacenou cenu.
> 6. Spolek vrátí peníze bezhotovostně na účet, ze kterého platbu přijal, nejpozději do 14 dnů od účinnosti zrušení.
> 7. Nezaplatí-li rodič cenu do data splatnosti uvedeného v potvrzení přihlášky, spolek ho e-mailem upozorní. Nebude-li cena připsána ani do [5 pracovních dnů] od upozornění, může spolek od smlouvy odstoupit. Rozhoduje o tom hlavní vedoucí a oznámí to rodiči e-mailem. Rodič v takovém případě nic nehradí a případnou částečnou platbu spolek vrátí.
> 8. Zruší-li tábor spolek, vrátí rodiči celou zaplacenou cenu do 14 dnů.
> 9. Nepředá-li rodič při odjezdu posudek o zdravotní způsobilosti nebo písemné prohlášení podle § 9 zákona č. 258/2000 Sb., nemůže spolek dítě přijmout. V takovém případě platí, že rodič k tomuto dni přihlášku zrušil podle bodu 2, případně bodu 3.

Bod 7 je upravený oproti variantě s automatickým zánikem: rozhoduje člověk (čl. 22 GDPR), zůstává tolerance na připsání platby a rodič je předem upozorněn.

#### Co musí rodič vidět před odesláním přihlášky

Kontrolní seznam podle OZ § 1811, § 1820, § 1826, § 1826a a § 14 zák. 634/1992 Sb.:
- Dětský tábor MaléDivy, z.s., IČO 14185946, adresa sídla, telefon, e-mail.
- Služba: termín, místo, ubytování ve stanech, doprava vlakem, strava 5× denně, program, věk 6–16 let.
- Celková cena 5 000 Kč bez dalších poplatků.
- Platba: převodem nebo QR kódem, číslo účtu, konkrétní datum splatnosti a co se stane při nezaplacení.
- Celé znění storno podmínek a věta: „Podle § 1837 písm. j) občanského zákoníku nemáte právo odstoupit od smlouvy do 14 dnů bez udání důvodu, protože jde o službu volného času v pevném termínu. Přihlášku můžete zrušit podle storno podmínek.“
- Podmínky účasti: posudek o zdravotní způsobilosti a písemné prohlášení o bezinfekčnosti v den odjezdu. Zdravotní dokumenty se online nesbírají.
- Práva z vadného plnění a kontakt pro stížnosti.
- Mimosoudní řešení sporů: Česká obchodní inspekce, s internetovou adresou.
- Technické kroky přihlášky, kontrola a oprava údajů, jazyk (čeština), uložení smlouvy v profilu a zaslání PDF e-mailem.
- Odkaz na informace o zpracování osobních údajů.

#### Osnova informace o zpracování osobních údajů (čl. 13 GDPR)

1. **Správce:** Dětský tábor MaléDivy, z.s., IČO 14185946, sídlo [doplnit], e-mail [doplnit]. Pověřenec není jmenován, protože to není povinné.
2. **Účely, údaje, tituly a doby uchování:**
   - rezervace a smlouva: čl. 6 odst. 1 písm. b), 5 let od konce roku tábora,
   - povinnosti pořadatele zotavovací akce (seznam účastníků, prohlášení, výpis z posudku, zdravotnický deník): čl. 6 odst. 1 písm. c) a čl. 9 odst. 2 písm. i) nebo h) (výklad, ověřit), 6 měsíců; posudek se vrací,
   - platby a účetnictví: čl. 6 odst. 1 písm. b) a c), 5 let,
   - storno a vratky včetně lékařského potvrzení: čl. 6 odst. 1 písm. b) a čl. 9 odst. 2 písm. f); potvrzení smazáno do 30 dnů po vyplacení vratky,
   - informace o dalším ročníku a přednostní přihlášení: čl. 6 odst. 1 písm. f), nejvýš 2 ročníky, právo námitky,
   - dobrovolná anamnéza: čl. 9 odst. 2 písm. a), vrácení nebo skartace do 6 měsíců, právo odvolat souhlas,
   - fotografie: svolení podle OZ § 85, případně čl. 6 odst. 1 písm. a), do odvolání.
3. **Oprávněné zájmy popsané slovy:** informovat dřívější zákazníky o dalším ročníku, obhajoba právních nároků.
4. **Příjemci:**
   - poskytovatel hostingu a poskytovatel e-mailu (zpracovatelé),
   - Fio banka (samostatný správce),
   - externí účetní, pokud ho spolek má,
   - KHS při kontrole,
   - zdravotnická záchranná služba nebo lékař při ohrožení zdraví dítěte.
5. **Předání mimo EU:** ano, nebo ne podle zvoleného e-mailu a hostingu.
6. **Práva:**
   - přístup, oprava, výmaz, omezení zpracování, přenositelnost,
   - **námitka, uvedená zřetelně a odděleně** (čl. 21 odst. 4),
   - odvolání souhlasu,
   - stížnost u ÚOOÚ.
7. **Povinnost poskytnout údaje:**
   - smluvní (rezervace),
   - zákonná (posudek a prohlášení, bez nich dítě nelze přijmout, § 9 odst. 2 zák. 258/2000 Sb.),
   - dobrovolná (anamnéza, fotky, informace o dalším ročníku).
8. **Automatizované rozhodování:** „Nepoužíváme. O uvolnění místa rozhoduje hlavní vedoucí.“

## 5. Otevřené otázky

### Rozhoduje majitel (nebo statutární orgán spolku)

1. **Počet dětí:** kolik dětí do 15 let, včetně těch, kdo v roce konání 15 let dovrší, se tábora účastní. Při 30 a více jde o zotavovací akci se všemi povinnostmi, při méně dětech jde o akci podle § 12. Doporučení je postupovat vždy jako u zotavovací akce.
2. **Model přihlášky:** závazná přihláška se splatností a ruční uvolnění místa (doporučeno), nebo automatický zánik se zárukami podle čl. 22 GDPR.
3. **Konkrétní pravidla:** VS ve tvaru čísla přihlášky, tolerance na připsání platby, lhůta pro vratku, pravidlo o náhradníkovi a zda zachovat 0 % od 1. 7.
4. **Loňští rodiče:** opt-out (§ 7 odst. 3 zák. 480/2004 Sb.), nebo opt-in (§ 7 odst. 2), dále kritéria přednosti a délka delší splatnosti a jejich zveřejnění.
5. **E-mail pro lékařská potvrzení:** volba služby (Gmail znamená zpracovatele a předání mimo EU) a kdo k ní má přístup.
6. **Fio:** kdo bude oprávněnou osobou pro token, zda má účet podpis více osobami a kdo se pravidelně přihlašuje do bankovnictví, aby se token prodlužoval.
7. **Posouzení rizik:** zda sepsat krátké posouzení rizik nebo DPIA (doporučeno).
8. **Údaje o spolku:** zda má spolek živnostenské oprávnění (domněnka podnikatele podle § 421 odst. 2 OZ), jaké má účetní období a zda vede jednoduché, nebo podvojné účetnictví (hospodář).
9. **Kalkulace ceny:** doložit, že tábor není ziskový. To podpírá závěr, že nejde o zájezd.

### Ověřit u advokáta

1. **Podnikatel:** je spolek ve vztahu k rodiči „podnikatelem“ pro účely ochrany spotřebitele (OZ § 420 odst. 2)? Česká judikatura k neziskovým pořadatelům táborů nebyla dohledána.
2. **Zájezd:** je tábor „zájezdem“? Rozhoduje „podnikatelský způsob“ (zák. 159/1999 Sb. § 1 odst. 2 písm. b), OZ § 2523, § 2548) a riziko představuje eurokonformní výklad podle čl. 2 odst. 2 písm. b) směrnice 2015/2302 („omezená skupina“). Jak se k sobě má širší pojem podnikatele podle § 420 odst. 2 a „podnikatelský způsob“?
3. **Odstupné po zaplacení:** jak se uplatní § 1992 věta druhá na storno podmínky, kde se platí předem?
4. **Péče o děti:** spadá tábor pod „péči o děti“ podle § 1840 písm. a)? Prakticky se to obejde dobrovolným splněním § 1820–1827.
5. **Výjimka z čl. 9 GDPR** pro posudek, prohlášení, výpis a deník: písm. h), nebo i)?
6. **Automatické propadnutí:** je automatické propadnutí rezervace rozhodnutím podle čl. 22 GDPR, i když ho smlouva sjedná jako rozvazovací podmínku?
7. **Obchodní sdělení:** je e-mail spolku o novém ročníku „obchodním sdělením“ podle § 2 písm. f) zák. 480/2004 Sb.?
8. **Přiměřenost stupnice:** obstojí 0 % od 1. 7. podle § 1813 OZ?

### Ověřit u KHS Jihomoravského kraje

1. **Forma posudku:** přijme KHS při kontrole kopii posudku nebo elektronicky podepsaný posudek (§ 44 odst. 2 písm. c) zák. 373/2011 Sb.)? Jaká forma výpisu z posudku stačí?
2. **Elektronické prohlášení:** lze písemné prohlášení o bezinfekčnosti učinit elektronicky, např. v aplikaci v den odjezdu?
3. **Starší účastníci:** vztahují se § 9 a § 11 i na účastníky ve věku 15–16 let („mladiství“ podle § 2 odst. 8)?
4. **Deník a seznam:** existuje doporučený obsah zdravotnického deníku a seznamu účastníků?

### Ověřit u MMR a ČOI

1. **MMR (odbor cestovního ruchu):** písemný dotaz, zda je tábor spolku zájezdem. Popsat: spolek, cena kryje náklady, veřejná nabídka, jednou ročně, 14 dní, doprava, ubytování, strava a program.
2. **ČOI:** přesná internetová adresa subjektu mimosoudního řešení spotřebitelských sporů pro informace rodičům.

### Co se nepodařilo ověřit

- **ÚOOÚ:** stanovisko nebo FAQ přímo k přihláškám a zdravotním údajům na táborech. K táborům ÚOOÚ publikuje jen odpověď k fotografiím. Datum vydání seznamu ÚOOÚ k DPIA (verze 1.0) a jeho Q&A, protože nejsou datované.
- **MZČR a KHS:** stanovisko ke kopii nebo elektronickému posudku. Kopii doporučuje jen VZP, která není regulátor. Dále vzor zdravotnického deníku a praxe KHS u elektronického prohlášení.
- **Judikatura:** česká judikatura ke spolkům jako podnikatelům nebo pořadatelům zájezdů.
- **Další předpisy a dokumenty:**
  - obsah směrnice (EU) 2025/2647 a vyhlášky č. 122/2018 Sb. (formuláře k zájezdům, relevantní jen u zájezdu),
  - datum vydání stránky MMR s modelovými příklady,
  - kterou novelou se změnil § 2 odst. 1 písm. g) zák. 634/1992 Sb.,
  - které novely provedly drobné změny § 42–44 zák. 373/2011 Sb. (pro tábor nepodstatné).
- **Návrhy změn GDPR:** zda návrhy COM(2025) 501 a COM(2025) 837 nebyly přijaty a dosud nevyhlášeny. EUR-Lex k 9. 11. 2026 žádný pozměňující akt neeviduje.
- **Fio:**
  - formát, odesílatel a podpis DKIM notifikačních e-mailů (oficiální popis neexistuje, je potřeba vzorek z účtu spolku),
  - samostatné podmínky použití API mimo obchodní podmínky.
- **ČBA:** číslo standardu („č. 26“) a provozovatel webu qr-platba.cz (není ČBA). Hodnota CRC32 ve vzorovém řetězci není ověřená validátorem.
- **Spolek:** zda má živnostenské oprávnění.

## 6. Prameny

Všechny přístupy proběhly 9. 11. 2026. Texty z e-Sbírky byly staženy přes její datové rozhraní, například `https://e-sbirka.gov.cz/sbr-cache/dokumenty-sbirky/%2Fsb%2F2000%2F258%2F2026-11-09/fragmenty?cisloStranky=0`.

### Sbírka zákonů (e-Sbírka)

**Zákon č. 258/2000 Sb., o ochraně veřejného zdraví**
- platné znění: https://e-sbirka.gov.cz/sb/2000/258/2026-11-01
- srovnávací znění: https://e-sbirka.gov.cz/sb/2000/258/2022-01-01 a další verze v adresách https://e-sbirka.gov.cz/sb/2000/258/{datum}
- budoucí znění od 1. 1. 2027: https://e-sbirka.gov.cz/sb/2000/258/2027-01-01
- novely: zák. č. 167/2023 Sb. https://e-sbirka.gov.cz/sb/2023/167, zák. č. 242/2024 Sb. https://e-sbirka.gov.cz/sb/2024/242, zák. č. 290/2025 Sb. https://e-sbirka.gov.cz/sb/2025/290, zák. č. 270/2025 Sb. https://e-sbirka.gov.cz/sb/2025/270/2027-01-01

**Vyhláška č. 106/2001 Sb., o hygienických požadavcích na zotavovací akce pro děti**
- platné znění: https://e-sbirka.gov.cz/sb/2001/106/2026-01-01
- znění 2014–2025: https://e-sbirka.gov.cz/sb/2001/106/2014-01-01
- vzor posudku (příloha č. 3, PDF): https://e-sbirka.gov.cz/sbr-cache/souborove-dokumenty/1649233/ORIGINAL/STAHNI/vzor.pdf
- novela vyhl. č. 400/2025 Sb.: https://e-sbirka.gov.cz/sb/2025/400/2026-01-01

**Zákon č. 373/2011 Sb., o specifických zdravotních službách**
- platné znění: https://e-sbirka.gov.cz/sb/2011/373/2026-11-01
- znění k 1. 1. 2022: https://e-sbirka.gov.cz/sb/2011/373/2022-01-01

**Zákon č. 89/2012 Sb., občanský zákoník**
- platné znění: https://e-sbirka.gov.cz/sb/2012/89/2026-01-01
- znění od 1. 1. 2027: https://e-sbirka.gov.cz/sb/2012/89/2027-01-01
- srovnávací znění: https://e-sbirka.gov.cz/sb/2012/89/2021-07-01, https://e-sbirka.gov.cz/sb/2012/89/2023-01-05 a https://e-sbirka.gov.cz/sb/2012/89/2023-01-06
- novely: zák. č. 374/2022 Sb. https://e-sbirka.gov.cz/sb/2022/374, zák. č. 159/2026 Sb. https://e-sbirka.gov.cz/sb/2026/159

**Ostatní zákony**
- Zákon č. 159/1999 Sb., o některých podmínkách podnikání a o výkonu některých činností v oblasti cestovního ruchu: https://e-sbirka.gov.cz/sb/1999/159/2021-03-01
- Zákon č. 297/2016 Sb., o službách vytvářejících důvěru pro elektronické transakce: https://e-sbirka.gov.cz/sb/2016/297/2023-04-01, srovnávací znění https://e-sbirka.gov.cz/sb/2016/297/2021-09-01
- Zákon č. 634/1992 Sb., o ochraně spotřebitele: https://e-sbirka.gov.cz/sb/1992/634/2025-08-20, srovnávací znění https://e-sbirka.gov.cz/sb/1992/634/2020-07-01, budoucí znění https://e-sbirka.gov.cz/sb/1992/634/2027-01-01
- Zákon č. 455/1991 Sb., živnostenský zákon: https://e-sbirka.gov.cz/sb/1991/455/2026-07-01
- Zákon č. 110/2019 Sb., o zpracování osobních údajů: https://e-sbirka.gov.cz/sb/2019/110/2026-11-01, srovnávací znění https://e-sbirka.gov.cz/sb/2019/110/2019-04-24
- Zákon č. 133/2000 Sb., o evidenci obyvatel: https://e-sbirka.gov.cz/sb/2000/133/2025-01-01, srovnávací znění https://e-sbirka.gov.cz/sb/2000/133/2021-08-02
- Zákon č. 563/1991 Sb., o účetnictví: https://e-sbirka.gov.cz/sb/1991/563/2026-01-01, srovnávací znění https://e-sbirka.gov.cz/sb/1991/563/2022-01-01, budoucí znění https://e-sbirka.gov.cz/sb/1991/563/2028-01-10
- Zákon č. 480/2004 Sb., o některých službách informační společnosti: https://e-sbirka.gov.cz/sb/2004/480/2023-03-23, srovnávací znění https://e-sbirka.gov.cz/sb/2004/480/2020-07-01, novela zák. č. 58/2023 Sb. https://e-sbirka.gov.cz/sb/2023/58
- Zákon č. 198/2009 Sb., antidiskriminační zákon: https://e-sbirka.gov.cz/sb/2009/198/2018-01-01

### Právo EU a judikatura (EUR-Lex, české znění)

**GDPR, nařízení (EU) 2016/679**
- konsolidované znění: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:02016R0679-20160504
- Úř. věst. L 119 (recitály): https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32016R0679
- opravy: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32016R0679R(02) a https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32016R0679R(03)
- přehled vztahů: https://eur-lex.europa.eu/legal-content/CS/ALL/?uri=CELEX:32016R0679
- návrhy Komise COM(2025) 501 a 837: https://eur-lex.europa.eu/legal-content/CS/ALL/?uri=CELEX:52025PC0501, https://eur-lex.europa.eu/legal-content/CS/ALL/?uri=CELEX:52025PC0837

**Ostatní předpisy EU**
- eIDAS, nařízení (EU) č. 910/2014, konsolidované znění k 18. 10. 2024: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:02014R0910-20241018
- Směrnice (EU) 2015/2302: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32015L2302, přehled změn https://eur-lex.europa.eu/legal-content/CS/ALL/?uri=CELEX:32015L2302
- Směrnice (EU) 2026/1024: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32026L1024
- Směrnice 2011/83/EU: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:32011L0083, konsolidované znění k 27. 9. 2026 https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:02011L0083-20260927

**Rozsudky SDEU**
- C-147/16 Karel de Grote: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:62016CJ0147
- C-59/12 BKK Mobil Oil: https://eur-lex.europa.eu/legal-content/CS/TXT/HTML/?uri=CELEX:62012CJ0059

### Úřady

**ÚOOÚ**
- Seznam druhů operací zpracování (ne)podléhajících DPIA, v. 1.0: https://uoou.gov.cz/media/profesional/seznam-operaci-zpracovani-nepodlehajicich-pozadavku-na-dpia.pdf
- stránka k DPIA: https://uoou.gov.cz/profesional/metodiky-a-doporuceni-pro-spravce/posouzeni-vlivu-na-ochranu-osobnich-udaju
- Q&A DPIA: https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/posouzeni-vlivu-na-ochranu-osobnich-udaju
- Q&A Činnosti spolků, sportovních klubů a obdobných zájmových sdružení: https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/cinnosti-spolku-sportovnich-klubu-a-obdobnych-zajmovych-sdruzeni
- Q&A Vyžadování souhlasu: https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/vyzadovani-souhlasu
- Vyžadování souhlasu pro činnost spolku (PDF): https://uoou.gov.cz/media/poradna/vyzadovani-souhlasu-pro-cinnost-spolku.pdf
- Q&A Rodná čísla: https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/rodna-cisla
- Q&A Školství: https://uoou.gov.cz/profesional/qa-otazky-a-odpovedi/skolstvi
- Q&A pro veřejnost, Obrazové a zvukové záznamy: https://uoou.gov.cz/verejnost/qa-otazky-a-odpovedi/obrazove-a-zvukove-zaznamy
- Často kladené otázky k zákonu č. 480/2004 Sb.: https://uoou.gov.cz/cinnost/obchodni-sdeleni/casto-kladene-otazky-k-zakonu-c-4802004-sb
- Praxe s nadbytečným vyžadováním souhlasů ve školství přetrvává (2. 10. 2019): https://uoou.gov.cz/praxe-s-nadbytecnym-vyzadovanim-souhlasu-ve-skolstvi-pretrvava

**MMR**
- časté dotazy „Zájezd, spojené cestovní služby – Modelové příklady“, bez data: https://mmr.gov.cz/cs/caste-dotazy/cestovni-ruch/zajezd,-spojene-cestovni-sluzby-–-modelove-priklad
- Základní povinnosti CK: https://mmr.gov.cz/cs/ministerstvo/cestovni-ruch/podnikani-v-cr/cestovni-kancelare-a-agentury/zakladni-povinnosti-ck
- MMR a ČOI, Práva spotřebitelů v oblasti zájezdů… (16. 9. 2020): https://mmr.gov.cz/getmedia/6f61a177-eebd-4e78-a18e-a0f67d29d422/Prava-spotrebitelu-v-oblasti-zajezdu-a-dalsich-sluzeb-cestovniho-ruchu_16092020.aspx

**MZČR**
- Letní dětská rekreace v sezóně 2025: https://mzd.gov.cz/letni-detska-rekreace-sezona-2025/
- Letní dětská rekreace v sezóně 2026: https://mzd.gov.cz/letni-detska-rekreace-sezona-2026/

**KHS**
- KHS JMK, Informace o průběhu zotavovacích akcí… k 31. 8. 2026: https://www.khsbrno.cz/admin/upload/aktuality/682_1720_aktuality.pdf
- KHS MSK, Nová pravidla pro zotavovací akce: co se mění? (2026): https://khsova.cz/docs/01_aktuality/files/Novinky_zotavovaci_akce_2026.pdf
- KHS MSK, Povinnosti osob pořádajících letní dětskou rekreaci (2022): https://www.khsova.cz/docs/01_aktuality/files/taborova_sezona_2022_povinnosti.pdf

**Poslanecká sněmovna**
- sněmovní tisk 12/0 (VIII. volební období), důvodová zpráva k zák. č. 111/2018 Sb.: https://www.psp.cz/sqw/text/orig2.sqw?idd=132902
- sněmovní tisk 106 (X. volební období): https://www.psp.cz/sqw/historie.sqw?o=10&t=106

### Technické zdroje

**Fio banka**
- FIO API BANKOVNICTVÍ, verze 1.9 (16. 10. 2025): https://www.fio.cz/docs/cz/API_Bankovnictvi.pdf
- stránka API Bankovnictví: https://www.fio.cz/bankovni-sluzby/api-bankovnictvi
- Obchodní podmínky pro elektronickou správu účtů (účinné od 18. 5. 2026): https://www.fio.cz/docs/cz/VSP_IB.pdf
- stránka Oznámení: https://www.fio.cz/bankovni-sluzby/oznameni

**ČBA**
- stránka standardu QR plateb: https://www.cbaonline.cz/clanky/format-pro-sdileni-platebnich-udaju-v-czk-qr-kody
- Formát pro sdílení platebních údajů … prostřednictvím QR kódů, verze 1.2 (účinná od 1. 1. 2022): https://api.admin.cbaonline.cz/journal_files_storage/standard-qr-kody-2021.pdf

**DNS:** vlastní dotazy `dig TXT fio.cz`, `dig TXT _spf.fio.cz` a `dig TXT _dmarc.fio.cz`, 9. 11. 2026.

### Jen vodítka (nejsou zdrojem tvrzení)

- VZP, Posudek o zdravotní způsobilosti dítěte (30. 6. 2025): https://www.vzp.cz/o-nas/tiskove-centrum/otazky-tydne/posudek-o-zdravotni-zpusobilosti-ditete
- Fakturoid, Párování pro Fio banku: https://www.fakturoid.cz/podpora/parovani/fio
- Banky.cz, Fio banka rozšiřuje upozornění k účtu…: https://www.banky.cz/clanky/fio-banka-rozsiruje-upozorneni-k-uctu-o-bezpecnostni-hlaseni-a-presnejsi-nastaveni/
- qr-platba.cz (provozovatel neuveden, není ČBA): https://qr-platba.cz/
