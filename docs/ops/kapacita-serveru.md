# Kapacita serveru

Kolik serveru je potřeba na tři prostředí webu (dev, test, prod), backend verze 0.2, paperless-ngx, Dokploy, frontu úloh a úložiště souborů vedle WireGuardu a AdGuardu, a kolik návštěvníků to unese. Průzkum ze 2026-11-09 (Opus, webové hledání přes Sonnet); jednotkové ceny VPS ON a požadavky Dokploy jsem znovu ověřil na zdrojových stránkách. Je to podklad pro rozhodnutí před verzí 1.0, ne objednávka: nasazení čeká, až bude web hotový.

Značky u čísel: **[dok]** oficiální dokumentace nebo stránka dodavatele, **[bench]** publikovaný benchmark, **[fórum]** issue nebo diskuse, **[změřeno]** změřeno v repu, **[odhad]** vlastní odhad. Odhad se nikdy nevydává za fakt.

## Rozhodnutí a upřesnění 2026-11-09

Tato část má přednost před zbytkem dokumentu, který popisuje původní plnou sestavu.

**Majitel rozhodl pro 1.0:** jeden levný stroj v minimální sestavě, bez Dokploy, bez paperless na serveru, fronta přes procrastinate, buildy v GitHub Actions, zálohy zatím skriptem z majitelova Macu na lokální disk. Rozpočet do ~600 Kč měsíčně a na stroji musí zbýt místo pro majitelovy vlastní projekty. Pro srovnání: dnešní webhosting stojí ~1 600 Kč ročně, zrušený Hetzner stál 45 € měsíčně.

**Návrh změny 2026-12-26, čeká na majitele (ADR 0049):** produkci by místo GitHub Actions sestavoval server. Actions nemají fotky (repozitář je veřejný, ty v něm nejsou) a ve veřejném repozitáři plánované běhy po 60 dnech bez aktivity samy skončí. Týká se to všech míst níže, kde se staví v Actions nebo kde na serveru žádné buildy nejsou. Náhled na GitHub Pages v Actions zůstává. Pro velikost stroje to znamená 4 GB RAM, nebo 2 GB se swapem: sestavení na Macu bere 0,7–0,9 GB, s novými fotkami 1,3 GB [změřeno 2026-12-26, dřív ~520 MB].

**Nároky minimální sestavy [odhad]:** WireGuard, AdGuard, Caddy, nginx pro tři prostředí, FastAPI (prod 2 workery, dev a test po 1, jdou vypnout), worker procrastinate, jeden Postgres se samostatnou databází a rolí pro každé prostředí, GoAccess. V klidu ~1,1–1,3 GB RAM, ve špičce ~1,6–2 GB; disk ~12–15 GB a média přibývají ~0,7–1,2 GB ročně.

**VPS SSD je na RAM levnější než VPS ON** (ověřeno na https://vedos.cz/vps-ssd/ 2026-11-09). Sdílené vlákno, KVM, ceny za měsíc při roční platbě, měsíční fakturace +10 %:

| Tarif | RAM | vCPU | Disk | Bez DPH | S DPH | Zbyde pro vlastní projekty [odhad] |
|---|---|---|---|---|---|---|
| VPS SSD 2 moduly | 4 GB | 1 | 30 GB | 292 Kč | 353,32 Kč | ~2–2,5 GB RAM, ~15 GB disku, jedno sdílené vlákno |
| VPS SSD 4 moduly | 8 GB | 2 | 60 GB | 584 Kč | 706,64 Kč | ~6 GB RAM, ~45 GB disku |
| VPS SSD Profi 2 moduly | 4 GB | 1 | 60 GB | 506 Kč | 612,26 Kč | jako 2 moduly, ~45 GB disku, interní snapshoty |
| VPS ON 2 / 4 / 50 (pro srovnání) | 4 GB | 2 | 50 GB | 476,70 Kč | 576,81 Kč | ~2–2,5 GB RAM, ~35 GB disku, zvětšuje se po jednotkách |

- **Doporučení:** VPS SSD 2 moduly, pokud jsou vlastní projekty malé; VPS SSD 4 moduly, pokud potřebují víc a rozpočet 600 Kč je bez DPH.
- **Podmínka:** nikde není napsané, jestli jde tarif VPS SSD později změnit. Pokud to WEDOS nepotvrdí, je bezpečnější VPS ON 2 / 4 / 50, který jde zvětšovat po jednotkách (jen nahoru).
- **Ceny v původním průzkumu níže** jsou také ceny při roční platbě; měsíční fakturace je o 10 % dražší.

**Upřesnění o WEDOSu** (stránky dodavatele 2026-11-09; „nezveřejněno“ = zeptat se podpory):

| Otázka | Zjištění |
|---|---|
| Rychlost portu, limit přenosu, SLA | nezveřejněno |
| DDoS ochrana | placený doplněk VPS ON, 25 % ceny konfigurace (https://vedos.cz/vps-on/doplnkove-sluzby/) |
| Snapshoty | u VPS ON nezveřejněno; VPS SSD Profi 1–10 interních snapshotů (https://kb.vedos.cz/en/vps-ssd-doplnkove-sluzby/) |
| Zálohy | týdenní, jen pro havárii diskového pole; obnova na žádost 500 Kč bez DPH; externí týdenní záloha 2 Kč/GB měsíčně bez DPH (https://kb.vedos.cz/servery-manual/) |
| Zpracovatelská smlouva (GDPR) | zásady zpracování říkají, že WEDOS má se zákazníky „zvláštní Zpracovatelské smlouvy“ a „není … oprávněn jakkoliv obsahově nebo technicky zasahovat do žádných dat“; jak se uzavírá, nezveřejněno. Tytéž zásady zmiňují „automatické skenování dat uložených na serverech“ (antivir): zeptat se, jestli platí i pro VPS |
| Datacentrum | EU, vlastní datacentra (podle Lupy z 2/2025 Hluboká nad Vltavou) |
| Certifikace | ISO 27001 (TÜV SÜD), 27017, 27018, 9001, 14001 na https://vedos.cz/certifikace/; jen skeny, platnost neověřena |
| Účet | dvoufázové ověření OTP v administraci: ano; firewall před VPS z administrace: nezdokumentováno |
| Odchozí e-mail | port 25 a nastavení PTR nezveřejněno; Mailhosting Individual 50 Kč měsíčně bez DPH při roční platbě, 500 e-mailů denně |
| Stav a výpadky | https://vedos.status.online/cs/; z fór: 9/2025 ~8 h krátkých výpadků VPS, 1/2026 IPv4 ~23 min; 10/2024 celý rozsah IP WEDOSu na blacklistu, pošta zákazníků nedocházela (Lupa) |

**Pošta domény (DNS 2026-11-09):** MX `dt-maledivy.cz` míří na `wes1-mx*.wedos.net`, tedy na poštu webhostingu, který web 1.0 nahradí. Co se schránkami stane po zrušení webhostingu, WEDOS nezveřejňuje; počítat s tím, že skončí. Doména nemá **SPF ani DMARC** záznam, takže potvrzovací e-maily z aplikace by končily ve spamu a adresu jde snadno podvrhnout. Před 1.0: rozhodnout, kde pošta bude (samostatný mailhosting, nebo jen odesílání z aplikace), a nastavit SPF, DKIM a DMARC.

**Dokumenty do paperless e-mailem:** paperless-ngx umí sám stahovat poštu z IMAP schránky a zakládat přílohy podle pravidel (účty a pravidla pošty v jeho administraci), vlastní skript není potřeba. Běží na Macu nebo NAS; když je vypnutý, pošta počká ve schránce. Pravidlo má e-mail po založení smazat, aby dokumenty neležely ve schránce. paperless nešifruje data na disku, takže na Macu FileVault.

**Zálohy z Macu:** tahat, ne posílat. Mac přes SSH spustí `pg_dump` a stáhne média (`rsync`) do repozitáře restic na lokálním disku; server tak nedrží žádné přístupy k zálohám. restic zálohu šifruje. Slabiny: záloha běží jen když je Mac zapnutý, a je na jednom místě, takže později přidat druhou kopii mimo dům (WEDOS Disk 100 GB za 121 Kč, nebo R2). Obnovu jednou za čtvrt roku vyzkoušet.

**Otázky na podporu WEDOSu:**
1. Rychlost portu, limit přenosu a co se děje nad ním (VPS ON i VPS SSD).
2. Jde tarif VPS SSD později změnit (2 → 4 moduly) bez reinstalace?
3. Je odchozí port 25 otevřený a jde nastavit PTR?
4. Snapshoty u VPS ON: jsou, kolik, za kolik?
5. Jak uzavřít zpracovatelskou smlouvu a týká se „automatické skenování dat“ i obsahu VPS?
6. Přežijí schránky zrušení webhostingu?
7. SLA, platnost certifikátů ISO.

## Krátká odpověď

- **Stačí VPS ON?** Ano. Jeden stroj jde zvětšit až na 4 sdílená + 4 dedikovaná vlákna, 16 GB RAM a 480 GB SSD bez reinstalace [dok]. Nestačí plánovaná sestava 1 vCPU / 1 GB / 15 GB (189,55 Kč s DPH): unese WireGuard, AdGuard a statické náhledy verze 0.1, ale ne backend 0.2, paperless-ngx ani Dokploy.
- **Doporučeno pro 1.0: dva stroje za 841,07 Kč měsíčně s DPH (695,10 bez DPH).**
  - **A, veřejný:** 2 vCPU / 4 GB / 40 GB za 528,53 Kč (436,80 bez DPH). Caddy, tři prostředí webu, Postgres.
  - **B, soukromý:** 1 vCPU / 2 GB / 30 GB za 312,54 Kč (258,30 bez DPH). WireGuard, AdGuard, paperless-ngx; dostupný jen přes VPN.
- **Nejlevnější funkční 1.0:** jeden stroj 1 vCPU / 2 GB / 30 GB za 312,54 Kč, bez paperless a bez Dokploy.
- **Dokploy nedoporučuji:** dokumentace chce aspoň 2 GB RAM a 30 GB disku [dok], v klidu bere 0,5–1 GB, připojuje Docker socket a GitHub u něj eviduje 60 bezpečnostních advisories, z toho 34 kritických.
- **Kolik uživatelů:** CPU dojde zhruba při 50+ nových návštěvnících za sekundu [odhad]. Skutečná mez je konektivita, kterou WEDOS nezveřejňuje: při 100 Mbit/s asi 8 prvních návštěv za sekundu, tj. ~30 000 za hodinu. Očekávaná návštěvnost tábora je z toho pár procent.

## Komponenty

| Komponenta | RAM v klidu | RAM ve špičce | CPU | Disk | Zdroj |
|---|---|---|---|---|---|
| Ubuntu 24.04 + Docker | 250–350 MB | stejně | zanedbatelné | 4–6 GB | odhad |
| WireGuard | ~0 (v jádře) | ~0 | zanedbatelné pro pár zařízení | — | odhad |
| AdGuard Home | 80–250 MB podle blocklistů | ~250 MB; aktualizace filtrů jednou chtěla 932 MB a skončila OOM | krátká špička při obnově seznamů | < 0,5 GB | fórum: AdGuardHome #5606 |
| Caddy (TLS + směrování) | 15–40 MB | 50–100 MB | převažují TLS handshaky | < 0,1 GB | odhad |
| nginx se statikou, na prostředí | 5–10 MB | 10–20 MB | 1 jádro: 23 308 HTTPS req/s pro 10 KB soubory, 428 nových RSA-2048 handshaků/s (Xeon E5-2699 v3, 2015) | build ~11 MB | bench: blog NGINX; změřeno |
| FastAPI, na worker uvicornu | 60–120 MB | +80–150 MB při renderu PDF | nárazové; bcrypt cost 12 ≈ 249 ms na hash | image ~0,2 GB | fórum: pydantic #6620; bcrypt: appmaster.io; jinak odhad |
| Worker fronty (procrastinate) | 60–100 MB | + render PDF | v klidu čeká na LISTEN/NOTIFY | stejný image | odhad |
| PostgreSQL 16/17, malá instance | 50–120 MB | 200–400 MB | nízké | < 1 GB | dok: `shared_buffers` výchozí 128 MB, 25 % jen „on a dedicated server“; bench (AWS): ~1,5 MB na nečinné spojení, ~10 MB po použití |
| Valkey/Redis pro paperless | 5–15 MB | < 50 MB | zanedbatelné | < 0,1 GB | odhad |
| paperless-ngx (web, Celery, beat, consumer v jednom kontejneru) | 500–800 MB | +0,5–1,5 GB při OCR | OCR vytíží svá vlákna na desítky sekund na dokument | image 820 MB komprimovaně (~2 GB rozbaleně) + dokumenty | fórum: „+500mb ram on idle“ je podle autorů normální (Cloudron, issue #7439); dok: „runs on Raspberry Pi“; špička odhad |
| Dokploy (dokploy + postgres:16 + Traefik, Swarm) | 0,6–1,2 GB | víc při buildech na serveru | ve výchozím stavu builduje na serveru | požaduje 30 GB; image 826 MB komprimovaně | dok: „at least 2GB of RAM and 30GB of disk“; fórum: samotný kontejner 464–633 MiB (#3755), 0,8–1 GB v novějších verzích (#4728) |
| Astro build (`npm ci` + build) | — | ~520 MB + `npm ci`; 2026-12-26 už 0,7–1,3 GB (ADR 0049) | jedno jádro na minuty | node_modules 348 MB, 2026-12-26 426 MB | změřeno |
| Garage (S3) | — | — | — | image 21 MB | dok: „RAM: 1 GB, Disk: at least 16 GB“ |
| GoAccess | desítky MB | ~100 MB | krátká špička na běh | malý | odhad |

## Tři varianty

Ceny měsíčně z jednotkových cen na vedos.cz (wedos.cz dnes přesměrovává na vedos.cz): sdílené vlákno 55 / 66,55 Kč, 1 GB RAM 41,80 / 50,58 Kč, 1 GB SSD 3,99 / 4,83 Kč (bez / s DPH). Dodavatel je označuje jako orientační.

| | Minimální | **Doporučená** | Komfortní |
|---|---|---|---|
| Stroje | 1× 1 vCPU / 2 GB / 30 GB | **A:** 2 vCPU / 4 GB / 40 GB · **B:** 1 vCPU / 2 GB / 30 GB | **A:** 3 vCPU / 6 GB / 60 GB · **B:** 2 vCPU / 3 GB / 40 GB |
| Cena s DPH (bez DPH) | **312,54 Kč** (258,30) | 528,53 + 312,54 = **841,07 Kč** (695,10) | 792,79 + 477,95 = **1 270,74 Kč** (1 050,20) |
| Co běží | WireGuard, AdGuard, Caddy, 3× nginx, FastAPI pro prod (1 worker) a dev/test (po 1), dva Postgresy, procrastinate. **Bez paperless, bez Dokploy, žádné buildy na serveru.** | **A (veřejný, otevřené jen 80/443):** Caddy, 3 prostředí, Postgres pro prod a zvlášť pro dev+test, GoAccess, restic; přestavba po změně v administraci smí běžet na serveru. **B (soukromý, jen přes WireGuard):** WireGuard, AdGuard, paperless se SQLite nebo malým Postgresem a vlastním Valkey. | Stejné rozdělení + Dokploy na A za VPN, všechny buildy na serveru a rychlejší OCR na B. |
| RAM klid / špička [odhad] | ~1,25 / ~1,5 GB + 1–2 GB zram nebo swap | A ~1,3 / ~2,5 GB (s přestavbou), B ~1,2 / ~2 GB + swap | A ~2,5 / ~4 GB, B ~1,3 / ~2,3 GB |
| Rezerva | ~0,5 GB, těsné | A ~1,5 GB; B těsné při dávkách OCR | ~2 GB na A, ~0,7 GB na B |
| Disk [odhad] | 12–18 GB | A 15–20 GB, B ~10 GB | A 25–30 GB, B ~12 GB |

- **Teď:** objednávka 1 vCPU / 1 GB / 15 GB stačí na VPN a verzi 0.1 (v klidu ~0,5 GB [odhad]). Před 1.0 zvětšit. Zdroje jdou jen nahoru, nikdy dolů, a upgrade znamená vypnutí, undeploy a resume [dok].
- **Všechno na jednom stroji** by chtělo 4 vCPU / 8 GB / 80 GB (1 057,06 Kč). Nedoporučuji kvůli izolaci (viz Doporučení).
- **VPS SSD** od stejného dodavatele stojí za nabídku: pevné moduly jsou levnější na GB RAM, 8 GB / 2 vCPU / 60 GB za 706,64 Kč při ročním placení (měsíční +10 %). Je to potvrzeně KVM, snapshoty a zálohy jsou doplňkové služby [dok].

## Kapacita

Všechna čísla v této části jsou odhady se zapsanými předpoklady, pokud není řečeno jinak.

**Statické stránky.**
- **Váha stránky [změřeno]:** první návštěva hlavní stránky ~1–2 MB: HTML 99 KB gzip, 675 KB assetů z HTML, CSS a JS ~70 KB gzip, k tomu textury z CSS; ~40–60 požadavků v jedné TLS session. Opakovaná návštěva stáhne skoro jen HTML (`/_astro/` je immutable).
- **CPU:** benchmark výše snížený 5–10× za sdílení 1:3 [dok] a průchod přes Caddy: ~2 000–5 000 req/s a 100–300 nových ECDSA TLS session/s, tedy ~50+ nových návštěvníků za sekundu.
- **Konektivita:** WEDOS nezveřejňuje rychlost portu ani limit přenosu. Při 100 Mbit/s ~8 prvních návštěv za sekundu, ~30 000 za hodinu.
- **Očekávaná zátěž:** pár set návštěvníků denně. Otevření přihlášek: 300 návštěvníků za 10 minut ≈ 0,5/s, kolem 1 % kapacity.

**Přihlášky (verze 0.2).**
- **Předpoklad:** 150 rodičů začne ve stejné minutě o 40–60 míst; každý ~8 volání API za ~8 minut (ukládání kroků, PNG podpisu ~100 KB, ověření e-mailu, odeslání). Špička 3–5 req/s.
- **Kapacita endpointu:** publikovaný benchmark malého VPS jsem nenašel. Jeden worker s validovaným insertem zvládne aspoň 100–300 req/s na sdílené vCPU, tedy pod 5 % CPU ve špičce.
- **PDF:** 150 PDF po ~0,5–1 s vytíží jedno vCPU na 1–3 minuty ve frontě: potvrzovací e-maily odejdou do minut, ne sekund.
- **Hesla:** s přihlášením heslem dovolí bcrypt cost 12 jen ~3–4 hashe/s na vCPU. Magic link nebo přihlášení Googlem (obojí už v `PRODUCT.md`) tu cenu nemají.
- **Rate limit:** burst v `limit_req` nastavit tak, aby prošlo hodně telefonů za jednou IP operátora (CGNAT).

**Fotogalerie.**
- **Na návštěvníka:** album nejvýš 50 fotek po ~250 KB na celou obrazovku. Listování 3–8 MB, kino se všemi fotkami ~15 MB.
- **Špička po zveřejnění:** 100 diváků v první hodině, 300 za 48 hodin: ~1,5 GB ve špičkové hodině (průměrně ~3–4 Mbit/s), ~5 GB celkem. CPU bez obav, nginx jede přes sendfile.
- **Úložiště:** ~300 veřejných fotek ročně ve všech velikostech 0,3–0,45 GB; kompletní sady za účtem rodiče (0.2), ~1 000–2 000 fotek ve 2048 px, dalších 0,4–0,8 GB ročně. Za pět let 3,5–6 GB, vejde se na lokální disk.

## Doporučení architektury

**Úložiště souborů.**
- Redis je úložiště klíč–hodnota v paměti, ne úložiště souborů.
- **Lokální volume.** Veřejné varianty fotek servíruje nginx přes `/media/` pod jmény s hashem obsahu. Ve volume jsou jen zmenšené varianty bez metadat, originály nikdy (code review S2).
- **Soukromé soubory** (kompletní sady, dokumenty vedoucích, PDF přihlášek) ve druhém volume mimo webroot: backend ověří účet a odpoví `X-Accel-Redirect` na `internal` location v nginx.
- **Vlastní S3 na jednom disku ne:** přidá službu, ale žádnou redundanci. Repo MinIO je na GitHubu archivované (poslední push 2026-04-24). Kdyby někdy bylo S3 potřeba, Garage žije a je lehký.
- **WEDOS Disk** nabízí FTP/FTPES, rsync a SMB, ne S3 [dok]. Rsync a SMB „není šifrované“ a data v klidu „nijak automaticky nešifrujeme“ [dok]. 100 GB za 121 Kč. Hodí se jako druhý cíl záloh přes restic nebo rclone po FTPES se šifrováním na straně klienta, nikdy na servírování souborů.

**Fronta úloh: procrastinate (jen Postgres, async, 3.10.0 z 2026-09-23).**
- Pro aplikaci tábora žádný Redis, Postgres už tam je.
- Úlohu jde zapsat ve stejné transakci jako přihlášku, takže nenastane „přihláška uložená, e-mail nezařazený“ (ověřit krátkým spike).
- Periodické úlohy pokryjí noční přestavbu, zámky zajistí jednu přestavbu naráz a sloučí duplicitní požadavky.
- Alternativa pgqueuer právě vydal v2.0.0, počkat, až se usadí. Pokud jde jen o e-maily, stačí obyčejná outbox tabulka se `SKIP LOCKED`.
- Celery, RQ, arq a Dramatiq potřebují Redis nebo RabbitMQ.

**Sdílený Redis: ne.**
- **paperless** sdílet technicky umí (`PAPERLESS_REDIS=redis://user:pass@host:6379/2` + `PAPERLESS_REDIS_PREFIX`) [dok]. Dokumentace Redisu ale o číslovaných databázích říká „Don't use them to run multiple unrelated applications in a single Redis instance“, ACL neumí omezit uživatele na jednu databázi a `FLUSHALL` vzory klíčů ignoruje [dok]. Veřejný backend s přístupem k brokeru paperless by mu mohl podstrčit úlohy. paperless dostane vlastní Valkey (~10 MB) ve své soukromé síti.
- **Dokploy** od v0.31.0 Redis nespouští (instalační skript pouští jen postgres:16, Traefik a Dokploy). Starší verze ho pouštěly bez hesla, přesně to našel incident na Hetzneru. Aplikace nikdy nepoužívají vnitřní služby platformy.

**Dokploy: vynechat.**
- **RAM a disk:** sebere 25–50 % RAM doporučených strojů.
- **Docker socket:** připojuje ho (`install.sh` ř. 325), takže kompromitace panelu znamená root na hostiteli. Pravidlo z `../infra`: žádný socket v aplikačních kontejnerech.
- **Bezpečnostní historie:** 60 advisories na GitHubu, 56 z roku 2026, 34 kritických, mj. „Pre-Auth Admin Takeover via Hardcoded Authentication Secret“ (květen 2026) a „Unauthenticated Git Provider Injection“ (červenec 2026).
- **Buildovat na serveru nemusí:** umí nasadit image z registru a má oddělené build servery [dok]. Totéž ale zvládne obyčejný `docker compose` s menší plochou útoku.
- **Místo něj:** compose soubory pro každé prostředí v repu, Caddy (socket nepotřebuje) a GitHub Actions nasazující přes SSH. SSH klíč patří uživateli `deploy` s vynuceným `command=` a volbou `restrict` v `authorized_keys`; skript přijme jen název prostředí a tag image.
- **Ruční tlačítko pro produkci:** environments s povinným schvalovatelem nejsou na GitHub Free pro privátní repa [dok]. Workflow `workflow_dispatch` s tagem verze, nebo GitHub Pro.
- **Aktualizace verzí:** pinované verze obrazů zvedá Renovate, ne Diun se socketem.
- **Kdyby UI přece jen:** pinovaná verze Dokploy, panel jen přes WireGuard (komfortní varianta), časté aktualizace.

**Kde se builduje.** Platí jen, pokud majitel nepotvrdí ADR 0049; podle něj staví server a noční přestavba je `make nightly` (`docs/ops/deploy.md` § Noční sestavení).
- **CI:** GitHub Actions, image do GHCR. Úložiště a přenos GHCR jsou „currently free“ [dok]; GitHub Free dává $12 výpočtu Actions měsíčně, podle mého výpočtu ~2 000 minut Linuxu.
- **Noční přestavba** by patřila do plánovaného workflow v Actions. Cron běží v UTC, pozor na letní čas.
- **Přestavba po změně v administraci (ADR 0010):** udělat ji levnou. Backend vytvoří velikosti obrázků jednou při nahrání, takže Astro build jen renderuje HTML. Přestavba prod pak může běžet na stroji A jako jednorázový kontejner s limitem ~1 GB a obsah nemusí přes GitHub. V minimální variantě spouštět přestavbu v Actions (`repository_dispatch`).

**Izolace.**
- **paperless** bude držet zvláštní kategorie údajů o zdraví: posudek o zdravotní způsobilosti, bezinfekčnost, souhlas s léky. Od v3 nemá šifrování v klidu [dok]. Nepatří na stroj, který servíruje veřejnosti a pouští kód dev/test z `main`: na B jen přes WireGuard, nebo doma na NAS za VPN (0 Kč měsíčně).
- **Databáze:** jeden Postgres pro prod, zvlášť jeden pro dev+test, každá databáze s vlastní rolí a `REVOKE CONNECT … FROM PUBLIC`. Skutečná data rodičů nikdy do dev ani test.
- **Docker:** samostatná síť pro každý stack; `mem_limit` na paperless a build kontejnerech, aby OOM killer šel po nich dřív než po Postgresu; rotace json-file logů; 1–2 GB zram nebo swap.

**Zálohy mimo server.**
- Denně restic: `pg_dump` všech databází, volumes s médii, výstup `document_exporter` z paperless, konfigurace.
- Hlavní cíl mimo WEDOS (R2, jak už plánuje `docs/ops/backup.md`, nebo B2), WEDOS Disk jako druhá kopie.
- Záloha WEDOSu je týdenní, jen proti selhání diskového pole, a obnova se platí [dok]. Obnovu zkoušet jednou za čtvrt roku.

## Otevřené otázky pro majitele

1. **Zeptat se WEDOSu:** rychlost portu, limit přenosu, snapshoty u VPS ON, smlouva o zpracování osobních údajů (GDPR). Certifikace ISO 27001/27017/27018 uvádí WEDOS na své stránce; je to tvrzení dodavatele, audit jsem neověřoval.
2. **Uzavřeno z otevřeného seznamu v `../infra`:** VPS ON má ve výchozím stavu jednu IPv4 a /64 IPv6 [dok]. Je to velmi pravděpodobně KVM (konzole OpenNebula je KVM konzole, vlastní ISO fungují), takže WireGuard v jádře by měl fungovat [odhad].
3. **Sdílené CPU 1:3:** dávky OCR, buildy i sousedé na stejném hostiteli můžou web zpomalit. Omezit CPU kontejnerů paperless a buildů.
4. **Je paperless vůbec potřeba?** Těžká služba na pár set stran ročně. Rozhodnout, které dokumenty se skenují, jak dlouho se drží a kdy se po táboře mažou.
5. **Kdo se o servery stará?** Jen majitel. Každá další služba (paperless, Dokploy) znamená další aktualizace; těžař na Hetzneru běžel nepozorovaně šest týdnů.
6. **Historie výpadků WEDOSu** (veřejně zdokumentované): květen 2014 (elektroinstalace, komunikace hlavně na Facebooku), DDoS útoky 300+ Gbps (2021–2022). Nezávislé zprávy z let 2024–2026 jsem nenašel, což není důkaz, že žádné nebyly.
7. **Ceny jsou orientační** a rozsah RAM na stránce nesedí (kalkulačka 1–16 GB, tabulka 0,5–16 GB, jinde „Max 64 GB“). Potvrdit v objednávkovém formuláři.

## Zdroje

**WEDOS / VEDOS**
- [dok] https://vedos.cz/vps-on (jednotkové ceny, sdílení 1:3, rozsahy, OpenNebula; ceny znovu ověřeny 2026-11-09)
- [dok] https://kb.vedos.cz/en/vps-on-parametry/ (upgrade nevratný, nutné vypnutí)
- [dok] https://kb.vedos.cz/en/servery-manual/ (týdenní záloha, placená obnova)
- [dok] https://kb.vedos.cz/vps-on-ipv6/ (jedna IPv4 + /64)
- [dok] https://vedos.cz/vps-ssd/, https://kb.vedos.cz/vps-ssd-doplnkove-sluzby/ (VPS SSD, KVM, doplňky)
- [dok] https://vedos.cz/disk/, https://kb.vedos.cz/disk-pripojeni/, https://kb.vedos.cz/en/uloziste-manual/ (protokoly Disku, šifrování, bez S3)
- [dok, tvrzení dodavatele] https://wedos.com/products/ (certifikace ISO)
- [tisk] https://www.lupa.cz/clanky/wedos-ma-od-patku-problemy-s-vypadky-i-komunikaci/ (výpadek 2014)
- [tisk] https://www.lupa.cz/aktuality/wedos-zazili-jsme-mozna-nejsilnejsi-ddos-utok-v-cr-mel-silu-minimalne-300-gbps/ (DDoS)

**Dokploy a jiné panely**
- [dok] https://docs.dokploy.com/docs/core/installation (2 GB / 30 GB minimum; znovu ověřeno 2026-11-09)
- [dok] https://dokploy.com/install.sh (komponenty, socket, bez Redisu)
- [dok] https://docs.dokploy.com/docs/core/remote-servers/build-server, https://docs.dokploy.com/docs/core/providers
- [fórum] https://github.com/Dokploy/dokploy/issues/3755, https://github.com/Dokploy/dokploy/discussions/4728 (paměť v klidu)
- [dok] https://github.com/Dokploy/dokploy/security/advisories (počty přes GitHub API, 2026-11-09)
- [dok] https://coolify.io/docs/get-started/installation (Coolify: 2 CPU / 2 GB / 10 GB, pro srovnání)

**paperless-ngx**
- [dok] https://github.com/paperless-ngx/paperless-ngx/blob/dev/docs/setup.md (úsporné nastavení: `PAPERLESS_TASK_WORKERS`, `PAPERLESS_THREADS_PER_WORKER`, `PAPERLESS_WEBSERVER_WORKERS=1`, `PAPERLESS_OCR_CLEAN=none`, `PAPERLESS_ARCHIVE_FILE_GENERATION=never`, `PAPERLESS_CONSUMER_DISABLE`, `PAPERLESS_OCR_PAGES`)
- [dok] `configuration.md` a `migration-v3.md` ve stejném repu (nastavení Redisu, odstraněné šifrování); docs.paperless-ngx.com na stažení odpověděl 403
- [fórum] https://forum.cloudron.io/post/93589, https://github.com/paperless-ngx/paperless-ngx/issues/7439 (paměť v klidu)

**Redis, Celery, PostgreSQL**
- [dok] https://redis.io/docs/latest/commands/select/
- [dok] https://redis.io/docs/latest/operate/oss_and_stack/management/security/acl/
- [dok] https://docs.celeryq.dev/en/stable/getting-started/backends-and-brokers/redis.html
- [dok] https://www.postgresql.org/docs/current/runtime-config-resource.html
- [bench] https://aws.amazon.com/blogs/database/resources-consumed-by-idle-postgresql-connections/

**Propustnost a nároky**
- [bench] https://blog.nginx.org/blog/testing-the-performance-of-nginx-and-nginx-plus-web-servers
- [fórum] https://github.com/AdguardTeam/AdGuardHome/issues/5606
- [fórum] https://github.com/pydantic/pydantic/issues/6620
- [fórum] https://appmaster.io/blog/bcrypt-argon2-password-hashing
- [dok] https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- [dok] https://garagehq.deuxfleurs.fr/
- [dok] https://github.com/minio/minio (archivováno podle API)
- [dok] Docker Hub API pro velikosti obrazů (2026-11-09)

**Fronty**
- [dok] https://github.com/procrastinate-org/procrastinate
- [dok] https://github.com/janbjorge/pgqueuer
- [dok] https://github.com/tobymao/saq

**GitHub a Docker**
- [dok] https://docs.github.com/en/billing/concepts/product-billing/github-packages
- [dok] https://docs.github.com/en/billing/concepts/product-billing/github-actions
- [dok] https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment
- [dok] https://docs.docker.com/engine/containers/resource_constraints/

**Nenalezeno:** publikovaný benchmark FastAPI s Postgresem na malém VPS (stránka TechEmpower bez JS nenačetla); primární zdroj pro paměť Caddy, Traefiku a Redisu v klidu a pro čas WeasyPrint na stranu. Tato čísla jsou odhady.
