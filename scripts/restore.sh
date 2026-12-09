#!/usr/bin/env bash
set -euo pipefail

# Restore SQLite DB & uploads from a backup .tar.gz created by backup.sh
if [ $# -lt 1 ]; then
  echo "Usage: bash scripts/restore.sh <path-to-backup.tar.gz>"
  exit 1
fi

ARCHIVE="$1"
if [ ! -f "$ARCHIVE" ]; then
  echo "Backup archive not found: $ARCHIVE"
  exit 1
fi

cd "$(dirname "$0")/.."

echo "==> Stopping web container before restoring SQLite database..."
docker compose stop web

TMP_DIR="$(mktemp -d)"
tar -xzf "$ARCHIVE" -C "$TMP_DIR"

mkdir -p ./data/uploads
if [ -f "${TMP_DIR}/portfolio.db" ]; then
  rm -f ./data/portfolio.db-wal ./data/portfolio.db-shm
  cp "${TMP_DIR}/portfolio.db" ./data/portfolio.db
fi

if [ -d "${TMP_DIR}/uploads" ]; then
  cp -rn "${TMP_DIR}/uploads/." ./data/uploads/ || cp -r "${TMP_DIR}/uploads/." ./data/uploads/
fi

rm -rf "$TMP_DIR"

echo "==> Starting web container..."
docker compose start web
echo "Restore complete!"
