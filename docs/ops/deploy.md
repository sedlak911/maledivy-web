# Nasazení

Cíl: VPS ON od Wedosu, Docker. Nastavení serveru samotného (uživatelé, firewall, SSH, aktualizace, TLS terminace) je zvláštní projekt; tady jsou jen specifika tohoto webu.

## Kontejnery

| Služba | Profil | Co |
|---|---|---|
| `web` | výchozí | nginx servíruje `frontend/dist/` + bezpečnostní hlavičky + redirecty |
| `dev` | `dev` | Astro dev server s HMR na 4321 |
| `mailpit` | `dev` | zachytává e‑maily ve vývoji (fáze 3) |
| `otel-collector` | `observability` | OTLP příjem → ClickStack |
| `umami`, `umami-db` | `observability` | analytika bez cookies |
| `backend` | `backend` | FastAPI (fáze 3) |

## Postup

1. `cp docker-compose.yaml.dist docker-compose.yaml && cp .env.dist .env`, vyplnit `.env`.
2. `make up` (sestaví image `web` z `frontend/Dockerfile`, multi-stage: node:24-alpine build → nginx:1.27-alpine).
3. Ověření: `curl -sI http://localhost:${WEB_PORT}/` → `200` a hlavičky z `ops/nginx/security-headers.conf`.

TLS a doména: před `web` stojí reverzní proxy VPS (TODO: Caddy nebo Traefik podle serverového projektu), která terminuje TLS a předává na `WEB_PORT`.

## Build bez Dockeru

`make install && make build` → `frontend/dist/` je čistá statika, jde nahrát kamkoliv.

## Přechod z WordPressu

- Nový web běží nejdřív na jiném portu/subdoméně vedle WordPressu.
- Přepnutí domény = změna upstreamu v reverzní proxy.
- Redirecty starých URL: `ops/redirects.map` (jen hlavní stránky, viz PRODUCT.md § Provoz).
