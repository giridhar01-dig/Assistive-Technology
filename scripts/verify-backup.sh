#!/usr/bin/env bash
# =============================================================================
# verify-backup.sh — honestly verify that a database backup can be taken.
#
# Takes a real pg_dump of the database named by DATABASE_URL and writes it
# to a timestamped file. Exit code 0 means "a backup artifact was produced
# and verified readable" — it does NOT prove any scheduled/cloud backup is
# running (see docs/BACKUPS.md).
#
# Usage:  DATABASE_URL=postgres://… ./scripts/verify-backup.sh [outdir]
# =============================================================================
set -euo pipefail

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "ERROR: DATABASE_URL is not set — nothing to back up." >&2
  exit 2
fi

OUT_DIR="${1:-backups}"
mkdir -p "$OUT_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
FILE="$OUT_DIR/accessbridge-$STAMP.sql.gz"

echo "[verify-backup] taking a pg_dump snapshot…"
pg_dump --no-owner --no-privileges "$DATABASE_URL" | gzip > "$FILE"

BYTES=$(wc -c < "$FILE")
if [[ "$BYTES" -lt 64 ]]; then
  echo "ERROR: backup file is suspiciously small ($BYTES bytes) — treating as failure." >&2
  rm -f "$FILE"
  exit 1
fi

# Round-trip check: the gzipped dump must decompress cleanly.
gzip -t "$FILE"

echo "[verify-backup] OK — artifact: $FILE ($BYTES bytes, gzip integrity verified)"
echo "[verify-backup] NOTE: this verifies manual dump capability only."
echo "[verify-backup]       Scheduled/provider backups must be verified in the provider console."
