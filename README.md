# Rishesh Shukla — Portfolio & Admin CMS

A production-ready, dark-first personal portfolio powered by **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **React Three Fiber**, **SQLite + Drizzle ORM**, and **Better Auth (Google OAuth only)**, packaged for **Oracle Cloud Always Free**.

---

## Shortest Path to Run Locally

### 1. Install & Seed
```bash
cd rishesh-portfolio
cp .env.example .env
npm install
npm run db:seed
```

### 2. Start Local Dev Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** to explore the seeded portfolio immediately.

### 3. Log In to the Admin Panel
1. Follow **[docs/GOOGLE_OAUTH.md](docs/GOOGLE_OAUTH.md)** (takes ~3 minutes) to create free Google OAuth credentials and paste `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` into `.env`.
2. Generate a random `AUTH_SECRET`:
   ```bash
   openssl rand -base64 32
   ```
3. Visit **[http://localhost:3000/admin](http://localhost:3000/admin)** and click **Continue with Google** using your allowlisted `ADMIN_EMAILS` account (`risheshshukla12@gmail.com`).
4. Toggle sections ON/OFF, drag-reorder, edit content/theme, click **Preview Draft**, and click **Publish Live**.

---

## Deploy to Oracle Cloud Always Free
Follow the beginner step-by-step guide in **[docs/DEPLOY_ORACLE.md](docs/DEPLOY_ORACLE.md)**:
1. Create an Ampere A1 (`1 OCPU / 6 GB RAM`, Ubuntu 24.04) or AMD Micro VM.
2. Run `sudo bash scripts/bootstrap-oracle-vm.sh` to install Docker, 2 GB swap, firewall rules, and SSH hardening.
3. Copy `.env.example` to `.env`, set `DOMAIN`, `APP_URL`, `AUTH_SECRET`, and Google OAuth keys.
4. Run `docker compose up -d --build`. Caddy automatically provisions Let's Encrypt HTTPS and HTTP/3.

---

## Useful Commands
- `npm run dev` — Start local Next.js dev server
- `npm run db:seed` — Idempotently apply migrations and seed resume content
- `npm run typecheck` — Run TypeScript strict type checking
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit tests
- `npm run test:e2e` — Run Playwright end-to-end tests
- `bash scripts/backup.sh` — Create compressed SQLite + uploads backup
- `bash scripts/restore.sh <archive.tar.gz>` — Restore from backup

## Architecture & Docs
- Design research: [docs/research.md](docs/research.md)
- Google OAuth setup: [docs/GOOGLE_OAUTH.md](docs/GOOGLE_OAUTH.md)
- Oracle Cloud deployment: [docs/DEPLOY_ORACLE.md](docs/DEPLOY_ORACLE.md)
- Threat model & security checklist: [SECURITY.md](SECURITY.md)
