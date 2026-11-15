# Nasazení

Cíl: VPS ON od Wedosu, Docker. Nastavení serveru samotného (uživatelé, firewall, SSH, aktualizace, TLS terminace) je zvláštní projekt; tady jsou jen specifika tohoto webu.

## Kontejnery

| Služba | Profil | Co |
|---|---|---|
| `web` | výchozí | nginx servíruje `frontend/dist/` + bezpečnostní hlavičky + redirecty |
| `dev` | `dev` | Astro dev server s HMR na 4321 |
| `mailpit` | `dev` | zachytává e‑maily ve vývoji (verze 0.2) |
| `otel-collector` | `observability` | OTLP příjem → ClickStack |
| `backend` | `backend` | FastAPI (verze 0.2) |

## Postup

1. `cp docker-compose.yaml.dist docker-compose.yaml && cp .env.dist .env`, vyplnit `.env`.
2. `make up` (založí adresář `weather`, kam píše časovač počasí; odmítne `.env`, kde zůstalo `change-me`; sestaví image `web` z `frontend/Dockerfile`, multi-stage: node:24-alpine build → nginx:1.27-alpine).
3. Ověření (ověřeno 2026-11-08 s `WEB_PORT=8090`, redirecty, `/media/` a `/lab/` znovu 2026-11-09 na `nginx:1.27-alpine`):
   - `curl -sI http://localhost:8090/` → `200`, `Strict-Transport-Security`, `Content-Security-Policy`, `Cache-Control: no-cache`
   - `curl -sI http://localhost:8090/lab/paper/` → `404` (laboratoř není v produkčním buildu a nginx ji nepustí, ani kdyby byla)
   - `curl -sI http://localhost:8090/feed/` → `301 Location: /rss.xml` (relativní, `absolute_redirect off`)
   - `curl -sI http://localhost:8090/pro-rodice` → `301 Location: /pro-rodice/` (adresa stránky vždy končí lomítkem)
   - `curl -sI --path-as-is 'http://localhost:8090/%5Cevil%E3%80%82com'` → `404`, bez `Location` (prohlížeč by `/\` četl jako `//` a poslal rodiče jinam)
   - `curl -sI http://localhost:8090/media/x.jpg` → `404` (fotky z volume se ve 0.1 neservírují)
   - `curl -s http://localhost:8090/nonexistent/` → papírová 404 „Tady ostrov není“
   - `/_astro/*` → `Cache-Control: public, max-age=31536000, immutable`; `/textures/*`, `/edges/*` a `/brand/*` → 7 dní

Porty: výchozí `WEB_PORT=8090`, Mailpit `8026/1026` (8080, 8025 a 1025 bývají obsazené jinými lokálními projekty).

Build image: `docker compose build web` používá kontext repa (`context: .`, `dockerfile: frontend/Dockerfile`), aby se do nginx image dostaly `ops/nginx/*` a `ops/redirects.map`.

TLS a doména: před `web` stojí reverzní proxy VPS (TODO: Caddy nebo Traefik podle serverového projektu), která terminuje TLS a předává na `WEB_PORT`.

## Počasí z Borače

Časovač na hostiteli každých 30 minut spustí `node frontend/tools/fetch-weather.mjs ./weather/weather.json` v adresáři projektu (ADR 0007). Nainstaluje se v plánu 2C. Selhání nechá starý soubor být, stránka data starší než 3 hodiny ignoruje. Žádost bez odpovědi se vzdá po 15 sekundách.

Hostitel potřebuje Node 22 nebo novější, stejně jako `engines` ve `frontend/package.json` (skript používá `fetch` a `AbortSignal.timeout`). Před instalací časovače ověř `node --version`.

- **Kam se píše:** do adresáře `weather/` vedle `docker-compose.yaml`. Compose ho připojí do kontejneru `web` jen pro čtení jako `/srv/weather` a nginx z něj servíruje `/weather.json`. Adresář je mimo image, takže zápis nepotřebuje nové sestavení. Zakládá ho `make up`. Kdyby ho založil až compose, patřil by rootovi a časovač by do něj nezapsal.
- **Do image se soubor nedostane:** `.dockerignore` vylučuje `**/weather.json`, takže lokální kopie z `make weather` v image nezůstane.
- Dokud soubor není, nginx vrací 204.

## Noční sestavení

Web je statický, takže o datu se dozví jen při sestavení: zpráva v pruhu podle `od`/`do` a tábor, kterému uplynul poslední den, se změní až novým buildem. Na VPS proto běží každou noc po půlnoci (Europe/Prague) `docker compose up -d --build web`, cron vedle záloh. Bez toho zůstane prošlá zpráva viset do dalšího nasazení. Přidá se s nasazením ve fázi 2C.

## Build bez Dockeru

`make install && make build` → `frontend/dist/` je čistá statika, jde nahrát kamkoliv. Build stage Dockeru pracuje jen s `frontend/`; sestavení samotné kopie `frontend/` bylo ověřeno 2026-11-15, obraz Dockeru ne. Hlídá to `frontend/tools/docker-context.test.ts`. `make build` vynuluje `LAB_ENABLED`, takže laboratoř a koncepty se do ní nedostanou ani z shellu, který příznak exportuje.

## Přechod z WordPressu

- Nový web běží nejdřív na jiném portu/subdoméně vedle WordPressu.
- Přepnutí domény = změna upstreamu v reverzní proxy.
- Redirecty starých URL: `ops/redirects.map` (jen hlavní stránky, viz PRODUCT.md § Provoz).
