import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb, getSqlite, schema } from "@/db";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function getClientIp(headers: Headers, trustProxy: boolean): string {
  if (trustProxy) {
    const xff = headers.get("x-forwarded-for");
    if (xff) {
      const first = xff.split(",")[0]?.trim();
      if (first) return first;
    }
    const realIp = headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;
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
