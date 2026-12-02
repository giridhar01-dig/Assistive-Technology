# Backups — status, setup and verification (Phase 3)

## Current status (honest)

| Question | Answer **in this environment** |
| --- | --- |
| Is a database configured? | Local PostgreSQL 17 (dev/test) — yes |
| Are backups **active**? | **NO — not configured, not verified** |
| Is any backup provider referenced? | No (`BACKUP_PROVIDER` unset) |
| Has a backup been verified here? | Only via the manual `scripts/verify-backup.sh` run (see below) |

The API reports this same truth at `GET /api/v1/admin/backup-status`
(admin only): `backups.status = "not_configured"`, `verified = false`.
If `BACKUP_PROVIDER` is set without verification, the status becomes
`configured_unverified` — **still `verified: false`**. The word "active"
never appears unless a verification artifact exists.

## How backups work for each deployment target

### Supabase (Phase 3 target)

1. **Point-in-time recovery (PITR)** — enable in the Supabase dashboard
   (Project Settings → Database → Backups). This is a paid-plan feature.
   *Status: not configured — no Supabase project is connected yet.*
2. **Scheduled logical dumps** — Supabase also offers daily backups on
   paid tiers; verify them in the dashboard's Backups tab.
3. **Self-managed pg_dump** — add a cron job:

   ```bash
   DATABASE_URL="$SUPABASE_DB_URL" ./scripts/verify-backup.sh /var/backups/accessbridge
   ```

### Local / self-hosted PostgreSQL

- Use `pg_dump` (via the script below) on a cron schedule, plus
  `pg_basebackup` for full-cluster recovery if needed.
- Copy artifacts off-host (object storage, another machine).

## Verification script

```bash
DATABASE_URL=postgres://… ./scripts/verify-backup.sh [outdir]
```

It takes a **real** `pg_dump`, gzips it, checks size + gzip integrity and
prints the artifact path. Exit 0 = "a manual backup artifact was produced
and verified readable". It does **not** prove any *scheduled* provider
backup is running — that must be confirmed in the provider console.

### Verified run in this environment

```text
$ DATABASE_URL=postgres://accessbridge:…@127.0.0.1:5432/accessbridge_dev \
    ./scripts/verify-backup.sh /tmp/ab-backups
[verify-backup] taking a pg_dump snapshot…
[verify-backup] OK — artifact: /tmp/ab-backups/accessbridge-<ts>.sql.gz (… bytes, gzip integrity verified)
```

(Exact output is reproduced in the Phase 2/3 report.)

## What is deliberately NOT claimed

- No claim that cloud/PITR backups are enabled — no provider is connected.
- No claim of RPO/RTO — none have been measured.
- `GET /admin/backup-status` returns `verified: false` by design; only an
  out-of-band verification run may update runbooks/records.
