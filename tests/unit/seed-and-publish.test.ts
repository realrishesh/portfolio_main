import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closeDbForTesting, getDb, schema } from "@/db";
import { resetSectionToSeed, seedDatabase } from "@/db/seed";
import { resetEnvCacheForTesting } from "@/lib/env";
import { getDraftPortfolio, publishDraftToLive } from "@/lib/portfolio-data";

describe("Seeding, section registry & draft/publish workflow", () => {
  const testDbPath = path.join(os.tmpdir(), `portfolio-seed-${Date.now()}.db`);

  beforeAll(async () => {
    process.env.DATABASE_URL = testDbPath;
    process.env.AUTH_SECRET = "test-secret-with-more-than-thirty-two-characters";
    process.env.GOOGLE_CLIENT_ID = "test-client-id";
    process.env.GOOGLE_CLIENT_SECRET = "test-client-secret";
    process.env.ADMIN_EMAILS = "risheshshukla12@gmail.com";
    resetEnvCacheForTesting();
    await seedDatabase();
  });

  afterAll(async () => {
    closeDbForTesting();
    await fs.unlink(testDbPath).catch(() => {});
  });

  it("is idempotent and seeds 10 ON sections and 11 OFF sections", async () => {
    await seedDatabase();
    const draft = await getDraftPortfolio(false);

    const enabledKeys = draft.sections.filter((s) => s.enabled).map((s) => s.key);
    const disabledKeys = draft.sections.filter((s) => !s.enabled).map((s) => s.key);

    expect(enabledKeys).toEqual([
      "hero",
      "about",
      "impact",
      "skills",
      "projects",
      "experience",
      "positions",
      "education",
      "certifications",
      "contact",
    ]);
    expect(disabledKeys.length).toBe(11);
    expect(draft.settings.name).toBe("Rishesh Shukla");
    expect(draft.settings.showPhonePublicly).toBe(false);
    expect(draft.settings.phone).toBe("");
  });

  it("exposes phone only when requested for admin or when showPhonePublicly is true", async () => {
    const adminView = await getDraftPortfolio(true);
    expect(adminView.settings.phone).toBe("8931993353");
  });

  it("publishes snapshots and prunes revisions to 20", async () => {
    for (let i = 0; i < 23; i++) {
      await publishDraftToLive("risheshshukla12@gmail.com", `Release ${i}`);
    }
    const db = getDb();
    const revs = await db.select().from(schema.revisions);
    expect(revs.length).toBe(20);
  });

  it("resets a built-in section back to seed data", async () => {
    const db = getDb();
    await db.delete(schema.sectionItems);
    await resetSectionToSeed("projects");
    const draft = await getDraftPortfolio(false);
    const projects = draft.sections.find((s) => s.key === "projects");
    expect(projects?.items.length).toBe(3);
  });
});
