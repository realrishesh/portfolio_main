# Security Policy & Threat Model

## 1. Threat Model

| Asset / Surface | Threat | Mitigation Implemented |
| :--- | :--- | :--- |
| **Admin Panel (`/admin` / `ADMIN_BASE_PATH`)** | Unauthorized Google user logs in or steals cookie | Google OAuth only (`emailAndPassword` disabled); server-side `ADMIN_EMAILS` allowlist + `email_verified` enforced in Better Auth `validateUserInfo`, `user.create.before`, and `session.create.before`. DB-backed sessions with `httpOnly`, `SameSite=Lax`, `Secure`, and `__Host-` prefix under HTTPS. |
| **Session Hijacking / Long-lived Cookies** | Stale admin session abused from unattended device or sensitive import triggered via stolen tab | 8-hour idle timeout + 7-day absolute limit enforced in `requireAdminSession()`. Destructive/security actions (`backups` JSON import/restore, bulk delete, `sign-out-everywhere`) require a **fresh login within 10 minutes**. |
| **Bypassing Middleware (`proxy.ts`)** | Direct calls to Server Actions or `/api/admin/*` | `proxy.ts` is only an optimistic first gate. Every `/api/admin/*` route (`withAdminAuth`) and Server Component (`getAdminSession`) independently validates the DB session and `ADMIN_EMAILS`. |
| **CSRF & Cross-Site Writes** | Malicious external page submits POST/PATCH/DELETE | `verifyRequestOrigin` verifies `Origin`/`Referer` against `APP_URL` and `Host` on all state-changing routes. |
| **XSS / Stored Markdown Injection** | Malicious HTML/script inside project descriptions or custom sections | Rendered exclusively with `react-markdown` + `rehype-sanitize` (no raw `dangerouslySetInnerHTML`), paired with per-request nonce Content-Security-Policy (`frame-ancestors 'none'`, no `unsafe-eval` in prod). |
| **Malicious File Uploads** | SVG XSS, polyglot images, EXIF GPS leaks, oversized uploads | Allowlist (`png`, `jpg`, `webp`, `avif`, `pdf`), 5 MB cap, magic-byte inspection, `sharp` raster re-encoding (strips EXIF), UUID filenames, served via `/media/[filename]` with `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'`. |
| **Contact Form Spam / Abuse** | Bot floods inbox or triggers SMTP quota | Honeypot field (`website`), minimum submit delay (`1.5s`), optional Cloudflare Turnstile verification, and SQLite-backed token bucket rate limiter (`TRUST_PROXY` aware). |
| **SQL Injection & SSRF** | Crafted slugs, queries, or external image fetch URLs | Parameterized Drizzle ORM queries only; Zod validation on all inputs; no server-side fetching of user-supplied URLs (`images: { unoptimized: true }`). |

## 2. Pre-Launch Security Checklist

- [ ] Generate a fresh 32+ byte `AUTH_SECRET` (`openssl rand -base64 32`) in `.env`.
- [ ] Set `APP_URL` and `BETTER_AUTH_URL` to your `https://...` production URL.
- [ ] Verify `ADMIN_EMAILS` contains **only** your trusted Google email(s).
- [ ] Optionally set `ADMIN_BASE_PATH` to a custom non-guessable slug (e.g. `/studio-control`) and test that `/admin` returns `404`.
- [ ] Confirm `TRUST_PROXY=true` in Docker production behind Caddy.
- [ ] Verify Oracle Cloud Security List restricts SSH (`22`) to **your IP only**, while `80`/`443` are open for HTTPS.
- [ ] Confirm `scripts/bootstrap-oracle-vm.sh` enabled `fail2ban`, `unattended-upgrades`, and key-only SSH.
- [ ] Run `npm audit --audit-level=high` and confirm CI passes before deploying.
