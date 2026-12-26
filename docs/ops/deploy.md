# Nasazení

Cíl: VPS ON od Wedosu, Docker. Nastavení serveru samotného (uživatelé, firewall, SSH, aktualizace, TLS terminace) je zvláštní projekt; tady jsou jen specifika tohoto webu.

## Kontejnery

| Služba | Profil | Co |
|---|---|---|
| `web` | výchozí | nginx servíruje `frontend/dist/` + bezpečnostní hlavičky + redirecty; bez roota, jen pro čtení (`security.md` § Kontejner `web`) |
| `dev` | `dev` | Astro dev server s HMR na 4321 |
| `mailpit` | `dev` | zachytává e‑maily ve vývoji (verze 0.2) |
| `otel-collector` | `observability` | OTLP příjem → ClickStack |
| `backend` | `backend` | FastAPI (verze 0.2) |

## Postup

1. `cp docker-compose.yaml.dist docker-compose.yaml && cp .env.dist .env`. Pro samotný web stačí `.env`, jak je; `CLICKSTACK_*` se vyplní, až když je v `COMPOSE_PROFILES` profil `observability`.
   Šablona se mění. Po každé její změně porovnej: `diff docker-compose.yaml.dist docker-compose.yaml`. Zpevnění kontejneru, volume pro chyby stránek a `BUILD_DAY` jsou v šabloně od 2026-12-26; starší `docker-compose.yaml` je nemá a noční sestavení by s ním nic nepřestavělo.
2. `make up` (založí adresář `weather`, kam píše časovač počasí; odmítne `.env`, kde zůstalo `change-me`, a profil `observability` bez klíče; sestaví image `web` z `frontend/Dockerfile`: Node web postaví, nginx ho servíruje). Chyba v `ops/nginx/` nebo v `ops/redirects.map` zastaví už sestavení (`nginx -t` v Dockerfile) a běžící web zůstane, jak je.
3. Ověření (naposledy 2026-12-26 s konfigurací a šablonou z repa, ale na nginx 1.29.1 z místní mezipaměti Dockeru; celý image podle Dockerfile a HTTPS se poprvé ověří na VPS):
   - `curl -sI http://localhost:8090/` → `200`, `Strict-Transport-Security`, `Content-Security-Policy`, `Cache-Control: no-cache`
   - `curl -sI http://localhost:8090/lab/paper/` → `404` (laboratoř není v produkčním buildu a nginx ji nepustí, ani kdyby byla)
   - `curl -sI http://localhost:8090/feed/` i `/feed` → `301 Location: /rss.xml` (relativní, `absolute_redirect off`)
   - `curl -s -o /dev/null -w '%{http_code}' -X POST 'http://localhost:8090/_chyba?m=zkouska'` → `204`, bez `-X POST` → `405`
   - `docker compose exec web id` → `uid=101(nginx)`
   - `curl -sI http://localhost:8090/pro-rodice` → `301 Location: /pro-rodice/` (adresa stránky vždy končí lomítkem)
   - `curl -sI --path-as-is 'http://localhost:8090/%5Cevil%E3%80%82com'` → `404`, bez `Location` (prohlížeč by `/\` četl jako `//` a poslal rodiče jinam)
   - `curl -sI http://localhost:8090/media/x.jpg` → `404` (fotky z volume se ve 0.1 neservírují)
   - `curl -s http://localhost:8090/nonexistent/` → papírová 404 „Tady ostrov není“
   - `/_astro/*` → `Cache-Control: public, max-age=31536000, immutable`; `/textures/*`, `/edges/*` a `/brand/*` → 7 dní

Porty: výchozí `WEB_PORT=8090`, Mailpit `8026/1026` (8080, 8025 a 1025 bývají obsazené jinými lokálními projekty). Všechny jsou jen na `127.0.0.1`: Docker si pravidla firewallu píše sám a `ufw` obchází, takže port bez adresy by byl na VPS otevřený do internetu. Hlídá to `frontend/tools/compose.test.ts`.

Vývoj na počítači: `make dev` i `make preview` poslouchají jen na tomhle počítači. Pro telefon je `make dev-lan`: po dobu běhu web s návrhy a tématem ročníku vidí každý na stejné Wi‑Fi. Originály fotek z `media/` přitom server odmítá vydat (rámečky zůstanou prázdné), jejich jména se ale přečíst dají (`frontend/astro.config.ts`, `frontend/tools/dev-server.test.ts`).

Build image: `docker compose build web` používá kontext repa (`context: .`, `dockerfile: frontend/Dockerfile`), aby se do nginx image dostaly `ops/nginx/*` a `ops/redirects.map`.

TLS a doména: před `web` stojí reverzní proxy VPS (TODO: Caddy nebo Traefik podle serverového projektu), která terminuje TLS a předává na `WEB_PORT`.

## Počasí z Borače

Časovač na hostiteli každých 30 minut spustí `node frontend/tools/fetch-weather.mjs ./weather/weather.json` v adresáři projektu (ADR 0007). Nainstaluje se v plánu 2C. Selhání nechá starý soubor být, stránka data starší než 3 hodiny ignoruje. Žádost bez odpovědi se vzdá po 15 sekundách.

Hostitel potřebuje Node 22 nebo novější, stejně jako `engines` ve `frontend/package.json` (skript používá `fetch` a `AbortSignal.timeout`). Před instalací časovače ověř `node --version`.

- **Kam se píše:** do adresáře `weather/` vedle `docker-compose.yaml`. Compose ho připojí do kontejneru `web` jen pro čtení jako `/srv/weather` a nginx z něj servíruje `/weather.json`. Adresář je mimo image, takže zápis nepotřebuje nové sestavení. Zakládá ho `make up`. Kdyby ho založil až compose, patřil by rootovi a časovač by do něj nezapsal.
- **Do image se soubor nedostane:** `.dockerignore` vylučuje `**/weather.json`, takže lokální kopie z `make weather` v image nezůstane.
- Dokud soubor není, nginx vrací 204.

## Kde se produkce sestavuje

**Návrh v ADR 0049, potvrdí majitel:** na VPS v Dockeru, z repozitáře a ze zmenšeného výběru fotek, který tam pošle Mac. Originály zůstanou na Macu, v gitu fotky nejsou nikdy. Novou verzi webu pak nasadí `git pull && make up` v adresáři projektu na serveru.

Dokud to potvrzené a hotové není, staví se bez `media/`. Dnes to nevadí, žádná zveřejněná fotka z `media/` není. První taková fotka by sestavení zastavila (`photoFor` ve `frontend/src/lib/photos.ts`) a na webu by zůstala poslední povedená podoba.

## Noční sestavení

Web je statický, takže o datu se dozví jen při sestavení: zpráva v pruhu podle `od`/`do` a tábor, kterému uplynul poslední den, se změní až novým buildem. Na VPS proto každou noc po půlnoci (Europe/Prague) poběží **`make nightly`**:

1. Smaže záznamy chyb stránek starší než 30 dní (`observability.md`), dřív než cokoli jiného: slibuje to stránka o ochraně údajů, i kdyby se sestavení nedařilo.
2. `docker compose build --pull web` stáhne novou podobu základních obrazů a postaví stránky nového dne. Docker by krok `npm run build` sám znovu nespustil, dokud se nezmění soubory; proto dostává datum (`BUILD_DAY`, v `frontend/Dockerfile`).
3. Teprve povedené sestavení vymění běžící kontejner. Když se nepovede (chyba v obsahu, neplatný hash v CSP, nedostupný Docker Hub, npm nebo Google Fonts), příkaz skončí chybou a běží včerejší web. Bez písem by Astro samo jen varovalo a web by vyšel v Arialu, proto to hlídá `missingFonts` v `frontend/tools/site-check.ts`.
4. Smaže image z minulých nocí. Mezipaměť sestavení si Docker uklízí sám.

Časovač na hostiteli, vedle záloh a počasí (nevyzkoušeno, VPS zatím není):

```
# /etc/systemd/system/maledivy-nightly.service
[Service]
Type=oneshot
WorkingDirectory=<adresář projektu>
ExecStart=/usr/bin/make nightly

# /etc/systemd/system/maledivy-nightly.timer
[Timer]
OnCalendar=*-*-* 00:15:00 Europe/Prague
Persistent=true
[Install]
WantedBy=timers.target
```

`Persistent=true` dožene noc, kdy byl server vypnutý. Jestli poslední noc prošla, řekne `systemctl status maledivy-nightly` (řádek `Active:` s časem a výsledkem) a proč ne, `journalctl -u maledivy-nightly`. Hlavička `Last-Modified` to neřekne: když se na stránkách nic nezměnilo, vezme Docker vrstvu z dřívějška i s jejími časy.

## Verze obrazů

Každý obraz ve `frontend/Dockerfile` a `docker-compose.yaml.dist` má celou verzi, nikdy `:latest` ani jen hlavní číslo (hlídá `frontend/tools/compose.test.ts`). Značka jako `1.2.3-alpine` se u Docker Hubu přestavuje, když vyjde oprava Alpine, a tu `--pull` každou noc přinese. Proto tu není digest: s ním by se nestáhlo nic. **Novou verzi nginx, Node, Mailpitu a collectoru `--pull` nepřinese,** tu zvedá člověk:

| Obraz | Kde se podívat | Co brát |
|---|---|---|
| `nginx` | https://nginx.org/en/download.html, https://nginx.org/en/security_advisories.html | větev **Stable** (prostřední číslo sudé). Nová přijde každý duben a stará brzy přestane dostávat opravy |
| `node` | https://nodejs.org/en/about/previous-releases | poslední verze řady z `.nvmrc`, stejná v Dockerfile i ve službě `dev` |
| `axllent/mailpit` | https://github.com/axllent/mailpit/releases | poslední vydání |
| `otel/opentelemetry-collector-contrib` | https://github.com/open-telemetry/opentelemetry-collector-releases/releases | poslední vydání, změny nastavení jsou v poznámkách |

Podívej se jednou za měsíc a vždy před nasazením. Po změně nginx zvedni i nejstarší povolenou verzi v testu. Jestli to má hlídat Dependabot nebo Renovate, rozhodne majitel.

## HSTS

Hlavička `Strict-Transport-Security` říká prohlížeči, že na doménu smí jen přes HTTPS, a on si to pamatuje celé `max-age`. Vzít zpátky to nejde: kdo by se po chybě s certifikátem na HTTPS nedostal, nedostane se na web vůbec. Proto se začíná na pěti minutách a zvedá se po krocích (stejné stupně radí https://hstspreload.org/). Na další krok jdi, až uplyne celé `max-age` toho předchozího:

| Krok | Hodnota | Kdy | Co mít ověřené |
|---|---|---|---|
| 1. | `max-age=300` | od přepnutí domény | proxy má platný certifikát pro `dt-maledivy.cz` i `www`, HTTP přesměruje na HTTPS |
| 2. | `max-age=604800` (týden) | po dvou až třech dnech bez potíží | nic na webu nevede na `http://`, přihláška i dokumenty se otevřou |
| 3. | `max-age=2592000` (měsíc) | po týdnu | obnova certifikátu je nastavená a nepotřebuje ruční zásah |
| 4. | `max-age=31536000` (rok) | po měsíci | certifikát se už jednou sám obnovil |

Hodnota se mění v `ops/nginx/security-headers.conf` a v tabulce v `security.md`, pak `make up`. Při potížích nasaď `max-age=0`: prohlížeč, který se na web přes HTTPS ještě dostane, pravidlo zapomene.

- **`includeSubDomains` tu není.** Platilo by i pro webmail, `dev.`, `test.` a vše, co pod doménou poběží jen přes HTTP. Přidat ho jde, až mají HTTPS všechny subdomény; `frontend/tools/nginx-conf.test.ts` ho do té doby odmítne.
- **`preload` nechceme:** ze seznamu v prohlížečích se doména odstraňuje měsíce.
- Proxy před webem vlastní HSTS nepřidává. Prohlížeč bere jen první hlavičku a tahle tabulka by přestala platit.

## Build bez Dockeru

`make install && make build` → `frontend/dist/` je čistá statika, jde nahrát kamkoliv. Build stage Dockeru má jen `frontend/` a `ops/nginx/security-headers.conf`; sestavení v tomhle rozložení bylo ověřeno 2026-12-26 na Macu, image Dockeru ne. Hlídá to `frontend/tools/docker-context.test.ts`. Hlavičky potřebuje kontrola, která porovná hash hlavového skriptu s CSP: nesedí-li, nebo soubor chybí, **spadne každé produkční sestavení**, i to v Dockeru (`checkScriptPolicy` ve `frontend/tools/site-check.ts`). Opraví to `make head`. `make build` vynuluje `LAB_ENABLED`, takže laboratoř a koncepty se do ní nedostanou ani z shellu, který příznak exportuje.

## Přechod z WordPressu

- Nový web běží nejdřív na jiném portu/subdoméně vedle WordPressu.
- Přepnutí domény = změna upstreamu v reverzní proxy. Proxy nesmí do svého logu psát adresy `/_chyba?…` (`observability.md`), jinak by k hlášení chyby přidala IP návštěvníka.
- Staré adresy vede na nové stránky `ops/redirects.map`: články, galerie, kategorie, kanály RSS a dokumenty z `/wp-content/uploads/`, s lomítkem na konci i bez něj. Hlavní stránky a `/kokosy/` mají na novém webu stejnou adresu, ty v mapě být nesmějí. Obrázky starého webu končí na 404. Seznam starých adres je ve `frontend/tools/redirects.test.ts`.
- **Před vypnutím WordPressu** stáhni z `/wp-content/uploads/` dokumenty a fotky, které mají zůstat; galerie 2023 je jen tam (`docs/obsah-chybi.md`). Nový web staré adresy jen přesměrovává, soubory sám nemá.
