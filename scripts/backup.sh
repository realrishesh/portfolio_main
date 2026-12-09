#!/usr/bin/env bash
set -euo pipefail

# Automated SQLite online backup + uploads archive + optional OCI Object Storage upload
DATA_DIR="${DATA_DIR:-/data}"
BACKUP_DIR="${BACKUP_DIR:-/backups}"
RETENTION_DAYS="${OCI_BACKUP_RETENTION_DAYS:-14}"
STAMP="$(date +%Y%m%d-%H%M%S)"
WORK_DIR="$(mktemp -d)"

cleanup() {
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

mkdir -p "$BACKUP_DIR"

if [ -f "${DATA_DIR}/portfolio.db" ]; then
  sqlite3 "${DATA_DIR}/portfolio.db" ".backup '${WORK_DIR}/portfolio.db'"
fi

if [ -d "${DATA_DIR}/uploads" ]; then
  cp -r "${DATA_DIR}/uploads" "${WORK_DIR}/uploads"
fi

ARCHIVE_NAME="portfolio-backup-${STAMP}.tar.gz"
ARCHIVE_PATH="${BACKUP_DIR}/${ARCHIVE_NAME}"
tar -czf "$ARCHIVE_PATH" -C "$WORK_DIR" .

echo "Created local backup: ${ARCHIVE_PATH}"

# Prune local backups older than RETENTION_DAYS
find "$BACKUP_DIR" -name "portfolio-backup-*.tar.gz" -type f -mtime +"$RETENTION_DAYS" -delete

# Optional: upload to Oracle Cloud Object Storage via Pre-Authenticated Request (PAR) URL
if [ -n "${OCI_BACKUP_PAR_URL:-}" ]; then
  PAR_BASE="${OCI_BACKUP_PAR_URL%/}"
  curl -fsS -X PUT -T "$ARCHIVE_PATH" "${PAR_BASE}/${ARCHIVE_NAME}"
  echo "Uploaded ${ARCHIVE_NAME} to OCI Object Storage via PAR URL."
elif command -v oci >/dev/null 2>&1 && [ -n "${OCI_BUCKET_NAME:-}" ] && [ -n "${OCI_NAMESPACE:-}" ]; then
  oci os object put \
    --bucket-name "$OCI_BUCKET_NAME" \
    --namespace "$OCI_NAMESPACE" \
    --name "backups/${ARCHIVE_NAME}" \
    --file "$ARCHIVE_PATH" \
    --force
  echo "Uploaded ${ARCHIVE_NAME} to OCI Object Storage bucket ${OCI_BUCKET_NAME}."
fi
