import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { closeDbForTesting, getDb, schema } from "@/db";
import { runMigrations } from "@/db/migrate";
import { isAllowlistedAdminEmail, resetEnvCacheForTesting } from "@/lib/env";
import { buildContentSecurityPolicy } from "@/lib/security/headers";
import { verifyRequestOrigin } from "@/lib/security/origin";
import { consumeRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { detectMagicFileKind, processAndStoreUpload } from "@/lib/security/uploads";
import { sanitizeExternalUrl, sanitizeHref } from "@/lib/utils";

describe("Security primitives", () => {
  const testDbPath = path.join(os.tmpdir(), `portfolio-sec-${Date.now()}.db`);

  beforeEach(() => {
    process.env.DATABASE_URL = testDbPath;
    process.env.AUTH_SECRET = "test-secret-with-more-than-thirty-two-characters";
    process.env.GOOGLE_CLIENT_ID = "test-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";
    process.env.ADMIN_EMAILS = "risheshshukla12@gmail.com, backup@example.com";
    process.env.APP_URL = "http://localhost:3000";
    resetEnvCacheForTesting();
    runMigrations();
  });

  afterAll(async () => {
    closeDbForTesting();
    await fs.unlink(testDbPath).catch(() => {});
  });

  it("enforces case-insensitive ADMIN_EMAILS allowlist", () => {
    expect(isAllowlistedAdminEmail("risheshshukla12@gmail.com")).toBe(true);
    expect(isAllowlistedAdminEmail("RISHESHSHUKLA12@GMAIL.COM")).toBe(true);
    expect(isAllowlistedAdminEmail("backup@example.com")).toBe(true);
    expect(isAllowlistedAdminEmail("attacker@gmail.com")).toBe(false);
    expect(isAllowlistedAdminEmail("")).toBe(false);
    expect(isAllowlistedAdminEmail(null)).toBe(false);
  });

  it("detects magic bytes and blocks SVG / spoofed payloads", async () => {
    const pngBuf = await sharp({
      create: { width: 8, height: 8, channels: 3, background: { r: 10, g: 20, b: 30 } },
    })
      .png()
      .toBuffer();
    expect(detectMagicFileKind(pngBuf)).toBe("png");

    const svgBuf = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    expect(detectMagicFileKind(svgBuf)).toBeNull();

    const pdfBuf = Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF");
    expect(detectMagicFileKind(pdfBuf)).toBe("pdf");
  });

  it("re-encodes images with sharp, strips EXIF, and rejects SVG uploads", async () => {
    const uploadDir = path.join(os.tmpdir(), `uploads-${Date.now()}`);
    const jpgWithExif = await sharp({
      create: { width: 16, height: 16, channels: 3, background: { r: 120, g: 60, b: 220 } },
    })
      .withMetadata({ exif: { IFD0: { Copyright: "SECRET_DEVICE_INFO" } } })
      .jpeg()
      .toBuffer();

    const stored = await processAndStoreUpload(jpgWithExif, uploadDir);
    expect(stored.mimeType).toBe("image/jpeg");
    expect(stored.filename).toMatch(/\.jpg$/);

    const savedBytes = await fs.readFile(path.join(uploadDir, stored.filename));
    const savedMeta = await sharp(savedBytes).metadata();
    expect(savedMeta.exif).toBeUndefined();

    await expect(
      processAndStoreUpload(Buffer.from("<svg></svg>"), uploadDir),
    ).rejects.toThrow(/Unsupported file type/);

    await fs.rm(uploadDir, { recursive: true, force: true });
  });

  it("enforces SQLite token-bucket rate limiting", () => {
    const db = getDb();
    db.delete(schema.rateLimits).run();

    expect(consumeRateLimit("contact:1.2.3.4", 2, 0.01).allowed).toBe(true);
    expect(consumeRateLimit("contact:1.2.3.4", 2, 0.01).allowed).toBe(true);
    const blocked = consumeRateLimit("contact:1.2.3.4", 2, 0.01);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("validates request Origin for CSRF defense", () => {
    const badReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { origin: "https://evil.example.com", host: "localhost:3000" },
    });
    expect(verifyRequestOrigin(badReq)).toBe(false);

    const goodReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { origin: "http://localhost:3000", host: "localhost:3000" },
    });
    expect(verifyRequestOrigin(goodReq)).toBe(true);
  });

  it("generates strict CSP without unsafe-eval in production", () => {
    const csp = buildContentSecurityPolicy("nonce123", { isDev: false });
    expect(csp).toContain("'nonce-nonce123'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("blocks javascript: and data: URLs in external link sanitizer", () => {
    expect(sanitizeExternalUrl("https://github.com/rishesh")).toBe("https://github.com/rishesh");
    expect(sanitizeExternalUrl("http://localhost:3000")).toBe("http://localhost:3000/");
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>")).toBe("");
    expect(sanitizeExternalUrl("not a url")).toBe("");
  });

  it("sanitizes CTA hrefs while allowing safe anchors and relative paths", () => {
    expect(sanitizeHref("#projects")).toBe("#projects");
    expect(sanitizeHref("/projects/tds")).toBe("/projects/tds");
    expect(sanitizeHref("https://github.com/rishesh")).toBe("https://github.com/rishesh");
    expect(sanitizeHref("//evil.example.com", "#projects")).toBe("#projects");
    expect(sanitizeHref("javascript:alert(1)", "#contact")).toBe("#contact");
    expect(sanitizeHref("data:text/html,xss", "#")).toBe("#");
  });

  it("prevents X-Forwarded-For spoofing in getClientIp", () => {
    const h1 = new Headers({
      "x-forwarded-for": "1.1.1.1, 203.0.113.5",
      "x-real-ip": "203.0.113.5",
    });
    expect(getClientIp(h1, true)).toBe("203.0.113.5");

    const h2 = new Headers({
      "x-forwarded-for": "1.1.1.1, 198.51.100.9",
    });
    expect(getClientIp(h2, true)).toBe("198.51.100.9");
    expect(getClientIp(h1, false)).toBe("127.0.0.1");
  });

  it("rejects spoofed x-forwarded-host in verifyRequestOrigin", () => {
    process.env.TRUST_PROXY = "true";
    resetEnvCacheForTesting();
    const spoofedReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        origin: "https://evil.example.com",
        "x-forwarded-host": "evil.example.com",
        host: "localhost:3000",
      },
    });
    expect(verifyRequestOrigin(spoofedReq)).toBe(false);
    process.env.TRUST_PROXY = "false";
    resetEnvCacheForTesting();
  });
});
