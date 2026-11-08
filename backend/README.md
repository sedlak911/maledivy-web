# backend

Registrace dětí na tábor: ověření e‑mailu, podpis na papír, PDF s předvyplněnými údaji. Vzniká ve **fázi 3** (viz `PRODUCT.md`), do té doby je tu jen kontrakt.

- Kontrakt API: `../docs/api/registration.yaml` (OpenAPI 3.1). Frontend se proti němu navrhuje s mock odpověďmi dřív, než backend existuje.
- Základ, ze kterého se bude vycházet: `../../dt-maledivy-demo-backend` (FastAPI, SQLAlchemy async, Alembic, JWT). Přenese se sem až s první registrační funkcí, ne dřív (ADR 0003).
- Nasazení: kontejner `backend` v `docker-compose.yaml` (profil `backend`), nginx ve `web` proxy‑passuje `/api/*`.
- E‑maily ve vývoji přes Mailpit (profil `dev`).
