# Zálohy

## Co se zálohuje

| Data | Kde žijí | Jak často |
|---|---|---|
| Backend Postgres dump (verze 0.2) | kontejner `backend-db` | denně |
| Kód, obsah, generované assety | git | commit |

Originály fotek na server nejdou (ADR 0010): jsou v `media/` u majitele a zálohuje je majitel mimo tento projekt. Na webu je jen výběr zmenšený při sestavení, bez EXIF a GPS. **V gitu fotky nejsou a být nesmějí,** repozitář je veřejný a z historie se nedají smazat; na serveru jsou jen v sestaveném image. Podle návrhu v ADR 0049 (potvrdí majitel) dostane server ještě složku se zmenšeným výběrem, ze kterého v noci staví. Zálohovat ji není třeba, Mac ji kdykoli pošle znovu. Docker volume pro fotky ve 0.1 není a nginx na `/media/` vrací 404. Co smí volume obsahovat od 0.2, rozhodne 0.2 (zmenšené veřejné varianty bez metadat, originály nikdy).

Nezálohuje se schválně: chyby stránek (volume `js_errors`, žijí 30 dní) a počasí.

## Jak

- `rclone` v kontejneru (samostatný profil `backup`), cron denně ve 3:00, cíl S3‑kompatibilní úložiště (Cloudflare R2; alternativa Backblaze B2), šifrovaný remote (`rclone crypt`), verzování na straně bucketu.
- Konfigurace: šablona `ops/rclone/rclone.conf.dist` (bez tajemství); tajné hodnoty jsou jen v `.env`. Kontejner ještě není, TODO (fáze 2).
- Dumpy: `pg_dump -Fc` do `/backup/<služba>/<datum>.dump`, retence 30 dní lokálně, 1 rok v bucketu.

## Nastavení rclone

Šablona `ops/rclone/rclone.conf.dist` má řádek pro každé nastavení, které tu je jmenované. Hodnoty `<…>` se doplní na serveru, nikdy do gitu.

- `type`: `s3` pro bucket, `crypt` pro šifrovaný remote nad ním.
- `provider`: `Cloudflare`.
- `endpoint`: adresa S3 API bucketu z R2.
- `access_key_id`: z `R2_ACCESS_KEY_ID` v `.env`.
- `secret_access_key`: z `R2_SECRET_ACCESS_KEY` v `.env`.
- `remote`: bucket a složka, nad kterou leží šifrovaný remote.
- `password`: heslo šifrování, z `.env`; bez něj se záloha nedá přečíst, uschovat i mimo server.
- `filename_encryption`: `standard`.

## Obnova

1. `pg_restore -d <databáze> /backup/<služba>/<datum>.dump` (od verze 0.2, dokud není backend, není co obnovovat).
2. Na novém serveru: repozitář z gitu, `docker-compose.yaml` a `.env` ze šablon, z Macu znovu poslat výběr fotek (jakmile platí ADR 0049; v gitu fotky nejsou), pak `make up`.
3. Ověřit web podle `deploy.md` § Postup a náhodný vzorek fotek v galerii.

Test obnovy: jednou za čtvrt roku, zapsat datum sem. Poslední test: — (obnova se zatím nikdy nezkoušela, čeká na VPS před 1.0).
