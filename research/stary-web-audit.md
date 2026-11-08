# Audit starého webu dt-maledivy.cz (stav 8. 11. 2026)

Metoda: curl + WP REST API + HTML stránek. WEDOS.protection po série požadavků vrací challenge stránku (rate limit), proto část dat (obsah článků, počet médií, sitemap) chybí.

## 1. Struktura
- Menu: Aktuality, Fotogalerie 2026/2025/2024/2023/2022, Pro rodiče, O nás, Kontakt, tlačítko Přihláška. Patička: Nabídka (Tábor 2022, Pro rodiče, Aktuality, O nás, Kontakt), Facebook, Instagram, telefon, e-mail, "Vytvořil Dominik Sedlák, 2022".
- Stránky (WP pages): / (home, "Přihláška 2026" landing), /home/o-nas/ (přesměrování /o-nas), /pro-rodice/, /prihlaska/, /kontakty/, /aktuality/, /tabor-2022/ (starý, s dokumenty), /fotogalerie-2022/ (page; ostatní galerie jsou posty).
- Chybí: FAQ, samostatný tým (je v O nás), dokumenty ke stažení pro aktuální rok (jen PDF přihláška).

## 2. Notice bar
- Pruh v hlavičce: "Proklik na letošní fotky zde! :-)" (odkaz na fotky 2026). Žádné "přihlášky otevřeny".

## 3. Články
- 12 postů (REST x-wp-total: 12), 22. 1. 2022 až 1. 9. 2026. Pět autorů (ID 1-4 viditelné, Dominik Sedlák píše galerie).
- Velmi krátké: 38-132 slov (typicky 40-80). Témata: fotogalerie ročníků (2023-2026, odkaz na Rajče), víkendovky 2023/2024/2025 (Kačenárna, Rakvice), 2022: První návštěva Borače, Změna ceny tábora, Brigáda v Borači, Kokosy, Po stopách borače.
- RSS /feed/ funguje (10 položek).

## 4. Klíčová fakta
- Termín 1.8.-14.8.2026 (14 dní), cena 5.000 Kč, věk 6-16 let, místo Borač u Doubravníku (cca 30 km od Brna, řeka Svratka), ubytování stany s podsadou (2 lůžka), doprava vlakem ze sraz Brno-Královo Pole, zavazadla dodávkou, strava 5x denně, alergie v přihlášce.
- Kapacita: neuvedena. Telefonní policy: jen obecně "odpoutají se od mobilních telefonů".
- Hlavní vedoucí Marek "Mára" Holčák (tel. 736 210 687, dtmaledivy@gmail.com), zdravotnice Vendula Poláčková, hospodář Michal Sedlák, zástupci: Dominik Sedlák, Kateřina Čerteková. IČO 14185946, "Dětský tábor MaléDivy z.s.". Tým v O nás: 11 vedoucích + 3 funkce.
- Storno: do konce dubna 100 %, do konce května 50 %, do konce června 25 %, od července 0 %.
- Platba: účet 2402166539/2010, VS rodné číslo dítěte, poznámka jméno dítěte, 5000 Kč, do konce května.
- Claimy: title "Dětský tábor MaléDivy - 14 dní zábavy jen za 5000 kč"; "Jsme parta, která tábory dělá pro radost. Naším cílem je, aby Vaše děti mohly zažít super prázdniny v přírodě i v době přehlcené technologiemi."; "Jsme parta mladých, ale zkušených vedoucích"; bloky Jedinečné hry / Péče s láskou / Nádherné vzpomínky; hashtag #dtmaledivy; og:site_name "14 denní tábor na motiv filmu". Témata: 2022 Ready Player One, 2025 Shrek, 2026 Bradavice.

## 5. Přihláška
- PDF ke stažení (/wp-content/uploads/2026/01/prihlaska_tabor_dtMD_2026.pdf), poslat naskenovanou e-mailem nebo poštou (Kateřina Čerteková, Bělohorská 10, Brno 636 00).
- Od 2026 nově e-přihláška přes Google Forms (docs.google.com/forms/d/e/1FAIpQLSfb-UTnWJ0pG4afvqKxxauKaJtwC5PZQgkV39xm4TDY-ab5jQ). Pole formuláře nezkoumána (nesubmitováno). WPForms Lite je nainstalován, ale nepoužit na přihlášce.

## 6. Média
- Galerie jsou externí: Rajče (rajce.idnes.cz/dtmaledivy/album/tabor-2026 aj.), 1 album/rok; počet fotek neověřen. Plugin Skaut Google Drive Gallery přítomen. Drone/GoPro v ověřených stránkách nezmíněno.
- Logo: https://dt-maledivy.cz/wp-content/uploads/2021/12/dt-maledivy-logo-2.png (350 px). OG obrázek: uploads/2022/03/Screenshot-2022-03-08-at-12.23.59.png.

## 7. Technika
- WordPress 6.9.x, téma Hello Elementor, Elementor + Elementor Pro, All in One SEO 4.1.8, Complianz GDPR (cookie banner, česky), MonsterInsights (Google Analytics: UA-222291076-1 a G-ID), WPForms Lite, Skaut Google Drive Gallery.
- html lang="cs", HTML homepage ~105 kB. Fonty Google: Roboto, Roboto Slab, Paprika, Montserrat, Charm (všechny váhy, těžké). Hosting WEDOS (CDN, WEDOS.protection).
- WP REST a user endpointy veřejné, x-robots noindex jen u API.

## 8. Zachovat
- URL: /, /pro-rodice/, /prihlaska/, /kontakty/, /aktuality/, /o-nas, /fotogalerie-2022..2026(-2)/, /vikendovka-2023|2025/, /jarni-vikendovka-2024/, /tabor-2022/, 12 post slugů (po-stopach-borace, kokosy, brigada-v-boraci, zmena-ceny, ...), /feed/ -> 301 redirecty.
- Dokumenty (2022, uploads/2022/05-06): propozice, posudek o způsobilosti (posudek-zza_2022.pdf), bezinfekčnost, souhlas s léky/transport; 2026 PDF přihláška.
- Texty: storno podmínky, doprava, strava, ubytování, tým, IČO. GDPR/cookie text spravuje Complianz (samostatná privacy stránka neověřena). Chybí "seznam věcí" - nenalezen.
