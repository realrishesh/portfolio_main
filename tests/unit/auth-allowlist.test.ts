import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closeDbForTesting } from "@/db";
import { seedDatabase } from "@/db/seed";
import { getAuth, resetAuthForTesting } from "@/lib/auth";
import { resetEnvCacheForTesting } from "@/lib/env";

describe("Google OAuth allowlist enforcement", () => {
  const testDbPath = path.join(os.tmpdir(), `portfolio-auth-${Date.now()}.db`);

  beforeAll(async () => {
    process.env.DATABASE_URL = testDbPath;
    process.env.AUTH_SECRET = "test-secret-with-more-than-thirty-two-characters";
    process.env.GOOGLE_CLIENT_ID = "test-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";
    process.env.ADMIN_EMAILS = "risheshshukla12@gmail.com";
    process.env.APP_URL = "http://localhost:3000";
    resetEnvCacheForTesting();
    resetAuthForTesting();
    await seedDatabase();
  });

  afterAll(async () => {
    resetAuthForTesting();
    closeDbForTesting();
    await fs.unlink(testDbPath).catch(() => {});
  });

  it("rejects non-allowlisted Google accounts in validateUserInfo", async () => {
    const auth = getAuth();
    const validate = auth.options.user?.validateUserInfo;
    expect(validate).toBeDefined();

    const rejected = await validate!({
      user: {
        email: "random.stranger@gmail.com",
        emailVerified: true,
        name: "Random Stranger",
      },
      source: {
        action: "create-user",
        method: "oauth",
        oauth: {
          providerId: "google",
          profile: { email_verified: true },
        },
      },
    });

    expect(rejected).toEqual({
      error: "unauthorized_admin",
      errorDescription: "This Google account is not allowlisted for admin access.",
    });
  });

  it("rejects unverified Google accounts even if email matches allowlist", async () => {
    const auth = getAuth();
    const validate = auth.options.user?.validateUserInfo;

    const rejected = await validate!({
      user: {
        email: "risheshshukla12@gmail.com",
        emailVerified: false,
        name: "Rishesh Shukla",
      },
      source: {
        action: "sign-in",
        method: "oauth",
        oauth: {
          providerId: "google",
          profile: { email_verified: false },
        },
      },
    });

    expect(rejected?.error).toBe("email_not_verified");
  });

  it("allows allowlisted and verified Google accounts", async () => {
    const auth = getAuth();
    const validate = auth.options.user?.validateUserInfo;

    const allowed = await validate!({
      user: {
        email: "RISHESHSHUKLA12@gmail.com",
        emailVerified: true,
        name: "Rishesh Shukla",
      },
      source: {
        action: "sign-in",
        method: "oauth",
        oauth: {
          providerId: "google",
          profile: { email_verified: true },
        },
      },
    });

    expect(allowed).toBeUndefined();
  });
});
