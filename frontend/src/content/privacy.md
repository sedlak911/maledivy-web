---
nazev: 'Ochrana osobních údajů'
popis: 'Co si web DT Maledivy pamatuje ve vašem prohlížeči, proč nesbírá cookies, jak zachází s fotkami dětí a komu se ozvat.'
aktualizovano: '2026-12-26'
draft: true
---

[//]: # 'Návrh k potvrzení majitelem (plán 6A, rozhodnutí 3). Píše jen fakta o webu. U každého právního
tvrzení je v takovém komentáři zdroj: oddíl rešerše research/pravo-prihlasky-a-tabory.md.
Komentáře (odkazy [//]: #) se na stránku ani do jejího zdroje nedostanou. Zástupné texty v hranatých závorkách jsou vypsané
v docs/obsah-chybi.md § Ochrana osobních údajů. Správce a kontakt doplňuje stránka sama ze site.json.'

Tady popisujeme, co se děje s údaji, když si prohlížíte web DT Maledivy. Správcem je pořadatel tábora. Kdo to je a jak se mu ozvat, najdete na konci stránky.

## Sbírá web cookies?

Ne. Web nepoužívá cookies a nic vás v prohlížeči neměří ani nesleduje. Nemá reklamu ani měřicí a sledovací kódy.

## Co si web pamatuje ve vašem prohlížeči?

Jen vaše volby, aby platily i na dalších stránkách a při příští návštěvě. Leží v úložišti prohlížeče (localStorage) a z vašeho zařízení nikam neodcházejí.

- `notice-closed`: oznámení, která zavřete, třeba lišta o cookies. Zavřená se už neukazují.
- `lighting-mode`: vzhled zvolený v Nastavení, den nebo noc. Při volbě Podle slunce se neukládá nic.
- `lighting`: den nebo noc přepnuté klepnutím na slunce nebo měsíc na hlavní stránce, s časem přepnutí. Volba propadne nejpozději za 17 hodin.
- `motion-paused`: jestli máte v Nastavení animace vypnuté, nebo zapnuté.
- `packing`: co jste si odškrtli v seznamu věcí na tábor. Tlačítkem nad seznamem to celé smažete.
- `kokosy`: které tábornické zkoušky jste si odškrtli na stránce Kokosy. Tlačítkem nad nimi je zase smažete. Zpráva, kterou si tam převedete do šifry, se neukládá ani nikam neposílá.
- `maledivy-debug`: jen když někdo otevře adresu webu s `?debug`, aby našel chybu. Leží v úložišti karty (sessionStorage) a zavřením karty zmizí.

Všechno to můžete kdykoli smazat v nastavení prohlížeče, u uložených dat webů.

## Odkud se bere počasí na hlavní stránce?

Obrázek na hlavní stránce ukazuje skutečné počasí v Borači. Data každých 30 minut stahuje náš server ze služby Open-Meteo. Váš prohlížeč se ptá jen našeho serveru, takže Open-Meteo ani nikdo jiný se o vaší návštěvě nedozví.

## Načítá web něco z cizích serverů?

Ne. Písma, obrázky i skripty jsou přímo na našem webu a prohlížeč si pro ně nechodí ke Googlu ani nikam jinam. Na cizí web vás dovede jen odkaz, na který klepnete: Facebook, Instagram, alba na Rajčeti nebo Open-Meteo. Tam už platí pravidla jejich provozovatelů.

## Co si zapisuje server?

Server, na kterém web běží, si o každém požadavku zapisuje technický záznam: adresu IP, čas, kterou stránku prohlížeč chtěl, ze které stránky přichází a jaký je to prohlížeč. Potřebujeme ho, abychom poznali chyby a útoky na web. Na serveru také zjišťujeme, kolik lidí web navštěvuje a kudy po něm chodí, bez cookies a bez čehokoli ve vašem prohlížeči.

Když se na stránce pokazí skript, prohlížeč to našemu serveru ohlásí: text chyby, soubor, ve kterém vznikla, a na které stránce. K tomu si zapíšeme, jaký je to prohlížeč, ale ne vaši adresu IP. Záznam po 30 dnech mažeme.

Web běží u [hosting], který pro nás server provozuje jako zpracovatel. Záznamy uchováváme [doba uchování logů].

[//]: # 'Záznam serveru je zpracování osobních údajů, i krátké: research § 3, otázka 7 (GDPR), Výklad a).
Poskytovatel hostingu jako zpracovatel: research § 4.9, Osnova informace o zpracování (čl. 13 GDPR),
bod 4 Příjemci. Právní základ záznamů serveru rešerše neřeší: docs/obsah-chybi.md.'

## Jak je to s fotkami dětí?

Fotky dětí dáváme na web jen se svolením rodičů. I tak na něj jde jen to, co vedení tábora samo vybere.

Z každé fotky před zveřejněním odstraníme skryté údaje (EXIF, XMP, IPTC), tedy i polohu GPS, datum a typ fotoaparátu. Kdyby je fotka ještě nesla, web se nesestaví a fotka se na něj nedostane. Originály zůstávají u nás, na server jdou jen zmenšené kopie.

Svolení můžete kdykoli odvolat. Napište nám a fotku z webu stáhneme.

[//]: # 'Svolení zákonného zástupce se zachycením a rozšiřováním podoby dítěte, OZ § 84 a § 85; svolení lze
odvolat, OZ § 87 odst. 1, a odvolání musí jít provést: research § 3, otázka 12a (Podobizna), Citace
a Výklad. Fotky na vlastním webu bez napojení na evidenci řeší OZ, ne GDPR: otázka 12b, Výklad.'

## Jak je to s přihláškou na tábor?

Přihláška je zatím papírová: stáhnete si ji, vyplníte a odevzdáte pořadateli. Web nemá formulář ani účet, takže od vás přes internet žádné údaje nedostane. S přihláškou pořadatel pracuje mimo web.

Údaje z přihlášky potřebujeme, abychom s vámi uzavřeli smlouvu o táboře a tábor uspořádali. Uchováváme je [doba uchování přihlášek].

[//]: # 'Smlouva jako právní základ (čl. 6 odst. 1 písm. b) GDPR), souhlas se nežádá: research § 1, bod 9;
§ 3, otázka 7, Výklad c). Lhůtu rešerše jen navrhuje (5 let od konce roku tábora, § 2 Přehled a
§ 3, otázka 9, Výklad: navržené lhůty) a rozhoduje o ní spolek, proto zástupný text.'

Posudek o zdravotní způsobilosti a prohlášení o bezinfekčnosti předáváte na papíře při předání dítěte. Posudek vám po táboře vrátíme. Prohlášení a výpis z posudku uchováváme 6 měsíců od konce tábora, jak ukládá zákon o ochraně veřejného zdraví.

[//]: # 'Zák. č. 258/2000 Sb., § 9 odst. 3 a § 11 odst. 1 písm. b), c), e): research § 1, bod 3; § 2 Přehled;
§ 3, otázka 9 (Uchování a výmaz), Citace a Výklad; vrácení posudku: § 2 a § 3, otázka 3. Platí pro zotavovací akci, tedy při 30 a více
dětech do 15 let (§ 8 odst. 1; research § 1, bod 11). Rešerše doporučuje postupovat tak vždy
(§ 5, Rozhoduje majitel, bod 1).'

## Jaká máte práva?

Můžete se nás kdykoli zeptat, jaké údaje o vás a vašem dítěti máme. Máte právo:

- dostat jejich kopii,
- nechat je opravit, když nejsou správně,
- požádat o jejich smazání nebo o omezení toho, jak s nimi zacházíme,
- vznést proti zpracování námitku,
- požádat, abychom údaje předali jinému správci,
- kdykoli odvolat souhlas nebo svolení, třeba s fotkami.

Pokud se vám nelíbí, jak s údaji zacházíme, můžete si stěžovat u Úřadu pro ochranu osobních údajů ([uoou.gov.cz](https://uoou.gov.cz/)).

Pověřence pro ochranu osobních údajů spolek nejmenoval, malý spolek ho mít nemusí.

[//]: # 'Práva: GDPR čl. 13 odst. 2 písm. b), c), d), research § 3, otázka 7, Citace; výčet podle § 4.9,
Osnova informace o zpracování, bod 6. Pověřenec: § 3, otázka 7, Výklad h); § 4.9, Osnova, bod 1.
Upozornění na námitku „zřetelně a odděleně“ (čl. 21 odst. 4) je potřeba až u oprávněného zájmu,
třeba u oslovení loňských rodičů (otázka 10); web nic takového nedělá.'

Stačí nám napsat nebo zavolat, kontakt je hned pod tímto textem.
