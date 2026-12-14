import crypto from "node:crypto";
import { eq, lt } from "drizzle-orm";
import { getDb, getSqlite, schema } from "@/db";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const RATE_LIMIT_STALE_MS = 24 * 60 * 60 * 1000; // 24 hours

export function getClientIp(headers: Headers, trustProxy: boolean): string {
  if (trustProxy) {
    // Prefer X-Real-IP written directly from the peer socket by Caddy (`header_up X-Real-IP {remote_host}`)
    const realIp = headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;

    // Fallback: use the rightmost X-Forwarded-For entry appended by the reverse proxy
    const xff = headers.get("x-forwarded-for");
    if (xff) {
      const parts = xff
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      const last = parts[parts.length - 1];
      if (last) return last;
    }
  }
  return "127.0.0.1";
}

export function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

/**
 * SQLite-backed atomic token bucket rate limiter.
 */
export function consumeRateLimit(
  key: string,
  capacity: number,
  refillPerSecond: number,
  cost = 1,
): RateLimitResult {
  const sqlite = getSqlite();
  const db = getDb();
  const now = Date.now();

  const tx = sqlite.transaction(() => {
    if (Math.random() < 0.02) {
      db.delete(schema.rateLimits)
        .where(lt(schema.rateLimits.lastRefillMs, now - RATE_LIMIT_STALE_MS))
        .run();
    }

    const [existing] = db
      .select()
      .from(schema.rateLimits)
      .where(eq(schema.rateLimits.key, key))
      .limit(1)
      .all();

    let tokens = capacity;
    let lastRefill = now;

    if (existing) {
      const elapsedSeconds = Math.max(0, (now - existing.lastRefillMs) / 1000);
      tokens = Math.min(capacity, existing.tokens + elapsedSeconds * refillPerSecond);
      lastRefill = now;
    }

    if (tokens < cost) {
      const deficit = cost - tokens;
      const retryAfterSeconds = Math.max(1, Math.ceil(deficit / refillPerSecond));
      if (existing) {
        db.update(schema.rateLimits)
          .set({ tokens, lastRefillMs: lastRefill })
          .where(eq(schema.rateLimits.key, key))
          .run();
      } else {
        db.insert(schema.rateLimits)
          .values({ key, tokens, lastRefillMs: lastRefill })
          .run();
      }
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds,
      };
    }

    const updatedTokens = tokens - cost;
    if (existing) {
      db.update(schema.rateLimits)
        .set({ tokens: updatedTokens, lastRefillMs: lastRefill })
        .where(eq(schema.rateLimits.key, key))
        .run();
    } else {
      db.insert(schema.rateLimits)
        .values({ key, tokens: updatedTokens, lastRefillMs: lastRefill })
        .run();
    }

    return {
      allowed: true,
      remaining: Math.floor(updatedTokens),
      retryAfterSeconds: 0,
    };
  });

  return tx();
}
