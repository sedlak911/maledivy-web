# Zálohy

## Co se zálohuje

| Data | Kde žijí | Jak často |
|---|---|---|
| `media/` (originály fotek) | Docker volume na VPS | denně |
| Umami Postgres dump | kontejner `umami-db` | denně |
| Backend Postgres dump (verze 0.2) | kontejner `backend-db` | denně |
| Kód, obsah, generované assety | git | commit |

## Jak

- `rclone` v kontejneru (profil `observability` nebo samostatný `backup`), cron denně ve 3:00, cíl S3‑kompatibilní úložiště (Cloudflare R2; alternativa Backblaze B2), šifrovaný remote (`rclone crypt`), verzování na straně bucketu.
- Konfigurace: `ops/rclone/rclone.conf.dist` + proměnné `R2_*` v `.env`. TODO (fáze 2).
- Dumpy: `pg_dump -Fc` do `/backup/<služba>/<datum>.dump`, retence 30 dní lokálně, 1 rok v bucketu.

## Obnova

1. `rclone copy r2crypt:maledivy/media ./media` do volume.
2. `pg_restore -d umami /backup/umami/<datum>.dump`.
3. Ověřit `make up` a náhodný vzorek fotek v galerii.

Test obnovy: jednou za čtvrt roku, zapsat datum sem. Poslední test: —.
