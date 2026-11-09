# Zálohy

## Co se zálohuje

| Data | Kde žijí | Jak často |
|---|---|---|
| Umami Postgres dump | kontejner `umami-db` | denně |
| Backend Postgres dump (verze 0.2) | kontejner `backend-db` | denně |
| Kód, obsah, generované assety | git | commit |

Originály fotek na server nejdou (ADR 0010): jsou v `media/` u majitele a zálohuje je majitel mimo tento projekt. Na webu je jen výběr zmenšený při sestavení, bez EXIF a GPS, takže je v gitu a v image. Docker volume pro fotky ve 0.1 není a nginx na `/media/` vrací 404. Co smí volume obsahovat od 0.2, rozhodne 0.2 (zmenšené veřejné varianty bez metadat, originály nikdy).

## Jak

- `rclone` v kontejneru (profil `observability` nebo samostatný `backup`), cron denně ve 3:00, cíl S3‑kompatibilní úložiště (Cloudflare R2; alternativa Backblaze B2), šifrovaný remote (`rclone crypt`), verzování na straně bucketu.
- Konfigurace: `ops/rclone/rclone.conf.dist` + proměnné `R2_*` v `.env`. TODO (fáze 2).
- Dumpy: `pg_dump -Fc` do `/backup/<služba>/<datum>.dump`, retence 30 dní lokálně, 1 rok v bucketu.

## Obnova

1. `pg_restore -d umami /backup/umami/<datum>.dump`.
2. Ověřit `make up` a náhodný vzorek fotek v galerii (jsou v image, obnovují se novým sestavením).

Test obnovy: jednou za čtvrt roku, zapsat datum sem. Poslední test: —.
