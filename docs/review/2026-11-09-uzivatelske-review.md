# Uživatelské review majitele, 9. 11. 2026

Připomínky majitele po prvním proklikání webu s novým menu (`bafbde3`). Každá je navázaná na krok v `PRODUCT.md` § Pořadí prací, stejně jako `2026-11-09-code-review.md`; hotové se odškrtnou s commitem. **Otázka** znamená, že rozhodnutí zatím chybí.

## Hned: dodělávka kroku 2 (menu)

- [ ] **P1 · chyba: lišta při scrollu.** V určité fázi scrollu je pod lištou vidět rovný spodek i utržený okraj zvlášť, mezi nimi předěl.
- [ ] **P2 · kartony Informací.** Visí nepřirozeně, gravitace by je srovnala. Vycentrovat pod tlačítko, každý karton na dvou provázcích, po otevření spadnou dolů jeden po druhém, rychle.
- [ ] **P3 · názvy.** „Info“ → „Informace“. „Info pro rodiče“ → „Pro rodiče“, nebo „Informace pro rodiče“. **Otázka.**
- [ ] **P4 · Ke stažení.** Do Informací přidat „Ke stažení“: loga, bannery, podklady na trička, tapety, dokumenty, všechno na jedné stránce, dokumenty nahoře. Stránka sama je krok 6. **Otázka:** nahradí položku Dokumenty?
- [ ] **P5 · O nás bez náboru.** Sekci „Chceš k nám do týmu?“ zrušit, na příští rok je vedoucích dost.
- [ ] **P6 · logo v patičce.**

## Krok 3: hlavní stránka a hero

- [ ] **P7 · prostor.** Listí, déšť a sníh v různých vrstvách, něco padá v popředí, něco v pozadí, ať to působí prostorově. Slunce a měsíc vždy v pozadí.
- [ ] **P8 · titulek.** Logo v popředí, rok vynechat. Jen název tábora a titulek „Pro zážitky na celý život nemusíte až na kraj světa.“ (dnes „…nemusíte na konec světa.“). Kolem loga může létat, co zrovna padá.
- [ ] **P9 · štítek počasí** („V Borači teď: x °C, déšť“) se líbí a má být i mimo ladicí režim. Poznámka: v produkci je, ukáže se, jakmile server zapisuje `weather.json` (časovač na VPS).
- [ ] **P10 · nastavení webu.** Místo sluníčka vedle Přihlášení ozubené kolečko, vyjede nastavení: cookies (až budou), tmavý a světlý režim, zvuk, animace zapnout a vypnout. „Zastavit animace“ se přesune sem. **Otázka:** jaký zvuk?
- [ ] **P11 · mraky.** Víc tvarů, dnešní tvar se nelíbí. Stačí jedna vrstva, dnes jsou zdvojené.
- [ ] **P12 · bouřka.** Blesky svítí podobně jako oheň, ale víc, ať opravdu bouří (světlo přes celé pozadí), a jdou z mraků.
- [ ] **P13 · zamrzlé moře v zimě:** ne.
- [ ] **P14 · náznak tématu.** Na hlavní stránce vždy malý náznak tématu ročníku. Loď s potrhanými plachtami: černý trup, hnědý stožár, černé potrhané plachty, děla. Druhá loďka obchodní. **Otázka:** náznak v produkci už teď, před odhalením tématu? Jak má vypadat druhá loďka?
- [ ] **P15 · loďky na vlnách.** Pohupují se s mořem nahoru a dolů, ale nikdy nelevitují.
- [ ] **P16 · jaro.** Dnes má jaro barvy léta (`weather.ts`). **Otázka:** vlastní jaro?
- [ ] **P17 · slunce a měsíc.** Přepnutí je málo plynulé: kus má trochu poskočit nahoru a jít po oblouku (sinusoida).
- [ ] **P18 · jasno a mlha.** Jasno bez mraků (dnes vypadá jako polojasno). Mlha má jednu vrstvu navíc v popředí, přes palmy a stan.
- [ ] **P19 · počasí pod hero.** Po scrollu dolů některé prvky přetrvají (déšť, sníh, mraky). **Otázka:** za listem, nebo i přes text?
- [ ] **P20 · pomalé načítání.** Načítací stránka? **Otázka.**
- [ ] **P21 · list blíž k hero.** Obsah pod hero může začínat výš.
- [ ] **P22 · text pod hero** ze starého webu: „Dětský tábor Maledivy. Jsme 14 denní dětský tématický tábor pro děti ve věku 6-16 let. Našim cílem je zábavnou formou předat dětem znalosti spojené s tábořením, ať už se jedná o zálesáctví, zdravovědu, chování v přírodě a samostatnost.“ **Otázka:** opravit pravopis?
- [ ] **P23 · obsah hlavní stránky** podle výzkumu konverze (`research/landing-konverze.md`).
- [ ] **P24 · tmavý papír** (noční pozadí) vypadá nepřirozeně, potřebuje lepší texturu (CC0).

## Krok 4: stránka ročníku

- [ ] **P25 · sekce Tábor 2027** zatím neřešit.

## Aktuality a O nás (zařadit do pořadí)

- [ ] **P26 · aktuality.** Světlý papír v pozadí nic moc, chybí grafika. Nápad: jako zeď sociální sítě. Článků je málo, vyhledávání zatím ne. **Otázka:** podoba.
- [ ] **P27 · obraz v O nás.** Velká společná fotka z tábora jako obraz, jako letos na stanech: špendlík, přes něj provázek, na něm kartonový podklad se svislou fotkou A4 a navrchu kartonový rám, každý rám jiné barvy a tvaru. Fotku vybere majitel.

## Backlog (po 1.0)

- [ ] **P28 · svátky.** Tematické Vánoce, Velikonoce a co se hodí.
- [ ] **P29 · hero mimo web.** Tapeta, stažitelná aplikace pro Mac a Windows, pohyblivé pozadí pro iPhone a Android, video. Statické tapety mohou přijít dřív v Ke stažení (P4).
