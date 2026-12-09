#!/usr/bin/env bash
set -euo pipefail

# Zero-effort production deploy / update script
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo "Missing .env file. Copy .env.example to .env and configure it first."
  exit 1
fi

echo "==> Ensuring data directory permissions for container user (uid 1001)..."
mkdir -p ./data/uploads ./backups
chown -R 1001:1001 ./data || true

echo "==> Creating pre-deploy local backup..."
mkdir -p ./backups
if [ -f ./data/portfolio.db ]; then
  if command -v sqlite3 >/dev/null 2>&1; then
    sqlite3 ./data/portfolio.db ".backup ./backups/predeploy-$(date +%Y%m%d-%H%M%S).db"
  else
    cp ./data/portfolio.db "./backups/predeploy-$(date +%Y%m%d-%H%M%S).db"
  fi
fi

echo "==> Pulling / building containers..."
if [ -n "${PORTFOLIO_IMAGE:-}" ]; then
  docker compose pull web
else
  docker compose build web
fi

echo "==> Restarting services..."
docker compose up -d --remove-orphans
docker image prune -f >/dev/null 2>&1 || true

echo "==> Waiting for healthcheck..."
for i in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1 || docker compose exec -T web curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1; then
    echo "Deploy healthy!"
    exit 0
  fi
  sleep 2
done

echo "Warning: healthcheck did not pass within 40s. Check: docker compose logs web"
exit 1
