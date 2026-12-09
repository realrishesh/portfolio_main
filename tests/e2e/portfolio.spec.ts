import crypto from "node:crypto";
import Database from "better-sqlite3";
import { serializeSignedCookie } from "better-call";
import { expect, test } from "@playwright/test";

const DB_PATH = process.env.DATABASE_URL || "./data/portfolio.db";
const AUTH_SECRET =
  process.env.AUTH_SECRET || "local-dev-secret-change-before-production-32chars";

async function createSignedAdminSessionCookie(email: string): Promise<{
  name: string;
  value: string;
  userId: string;
  sessionId: string;
}> {
  const sqlite = new Database(DB_PATH);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + 3600;
  const userId = `e2e-user-${crypto.randomUUID().slice(0, 8)}`;
  const sessionId = `e2e-sess-${crypto.randomUUID().slice(0, 8)}`;
  const token = crypto.randomBytes(24).toString("hex");

  const existing = sqlite
    .prepare("SELECT id FROM user WHERE email = ?")
    .get(email) as { id: string } | undefined;

  const actualUserId = existing?.id || userId;
  if (!existing) {
    sqlite
      .prepare(
        "INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)",
      )
      .run(actualUserId, "Rishesh Shukla", email, now, now);
  } else {
    sqlite
      .prepare("UPDATE user SET email_verified = 1 WHERE id = ?")
      .run(actualUserId);
  }

  sqlite
    .prepare(
      "INSERT INTO session (id, expires_at, token, created_at, updated_at, ip_address, user_agent, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(sessionId, expiresAt, token, now, now, "127.0.0.1", "Playwright", actualUserId);

  sqlite.close();

  const header = await serializeSignedCookie("rishesh.session_token", token, AUTH_SECRET);
  const rawPair = header.split(";")[0] || "";
  const eqIdx = rawPair.indexOf("=");
  const value = decodeURIComponent(rawPair.slice(eqIdx + 1));

  return {
    name: "rishesh.session_token",
    value,
    userId: actualUserId,
    sessionId,
  };
}

test.describe("Rishesh Portfolio & Admin E2E", () => {
  test.afterAll(() => {
    const sqlite = new Database(DB_PATH);
    sqlite.prepare("DELETE FROM session WHERE id LIKE 'e2e-sess-%'").run();
    sqlite.prepare("DELETE FROM user WHERE id LIKE 'e2e-user-%'").run();
    sqlite.prepare("DELETE FROM audit_log WHERE actor_email = 'risheshshukla12@gmail.com' AND details_json LIKE '%Published from Admin Console%'").run();
    sqlite.close();
  });

  test("public site renders all pre-filled resume data and hides disabled sections", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Rishesh Shukla" })).toBeVisible();
    await expect(
      page.getByText("Leading with Logic | Designing with Data | Building for Impact"),
    ).toBeVisible();
    await expect(
      page.getByText("Tools in Data Science - Virtual Teaching Assistant"),
    ).toBeVisible();
    await expect(page.getByText("Real-Time Fraud Detection System")).toBeVisible();
    await expect(page.getByText("NIFTY 50 Stock Predictor")).toBeVisible();
    await expect(
      page.getByText("B.Tech, Computer Science and Engineering"),
    ).toBeVisible();
    await expect(
      page.getByText("B.Sc, Data Science and Applications"),
    ).toBeVisible();

    // Phone is stored in DB but hidden publicly by default
    await expect(page.getByText("8931993353")).toHaveCount(0);

    // Disabled sections are not rendered
    await expect(page.locator("section#testimonials")).toHaveCount(0);
    await expect(page.locator("section#blog")).toHaveCount(0);
  });

  test("unauthenticated /admin and admin API calls are rejected", async ({
    page,
    request,
  }) => {
    const apiRes = await request.get("/api/admin/overview");
    expect(apiRes.status()).toBe(401);

    const mutateRes = await request.post("/api/admin/publish");
    expect(mutateRes.status()).toBe(401);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByText("Continue with Google")).toBeVisible();
  });

  test("non-allowlisted Google session is rejected by admin endpoints", async ({
    context,
    request,
  }) => {
    const rogue = await createSignedAdminSessionCookie("not.allowed@gmail.com");
    await context.addCookies([
      {
        name: rogue.name,
        value: rogue.value,
        domain: "127.0.0.1",
        path: "/",
      },
    ]);

    const res = await context.request.get("http://127.0.0.1:3000/api/admin/overview");
    expect(res.status()).toBe(401);

    const directApi = await request.get("/api/admin/overview");
    expect(directApi.status()).toBe(401);
  });

  test("turning a section OFF in admin and publishing removes it and its nav link", async ({
    page,
    context,
  }) => {
    const adminCookie = await createSignedAdminSessionCookie("risheshshukla12@gmail.com");
    await context.addCookies([
      {
        name: adminCookie.name,
        value: adminCookie.value,
        domain: "127.0.0.1",
        path: "/",
      },
    ]);

    await page.goto("/admin");
    await expect(page.getByText("Portfolio Studio")).toBeVisible();

    // Go to Sections tab
    await page.getByRole("button", { name: "Sections", exact: true }).click();
    const toggleCert = page.getByRole("switch", {
      name: "Toggle Certifications & Highlights",
    });
    await expect(toggleCert).toHaveAttribute("aria-checked", "true");

    // Switch Certifications OFF and Publish Live
    await toggleCert.click();
    await expect(toggleCert).toHaveAttribute("aria-checked", "false");
    await page.getByRole("button", { name: "Publish Live" }).click();
    await expect(page.getByText("Published draft changes live!")).toBeVisible();

    // Verify public site hides both the section and its nav link
    await page.goto("/");
    await expect(page.locator("section#certifications")).toHaveCount(0);
    await expect(
      page.locator('header nav a[href="/#certifications"]'),
    ).toHaveCount(0);

    // Restore Certifications ON and republish so DB returns to clean seeded state
    await page.goto("/admin");
    await page.getByRole("button", { name: "Sections", exact: true }).click();
    await page
      .getByRole("switch", { name: "Toggle Certifications & Highlights" })
      .click();
    await page.getByRole("button", { name: "Publish Live" }).click();
    await expect(page.getByText("Published draft changes live!")).toBeVisible();

    await page.goto("/");
    await expect(page.locator("section#certifications")).toHaveCount(1);
  });

  test("contact form persists message and enforces rate limiting", async ({
    request,
  }) => {
    // Clear rate limits for clean deterministic test run
    const sqlite = new Database(DB_PATH);
    sqlite.prepare("DELETE FROM rate_limits WHERE key LIKE 'contact:%'").run();
    sqlite.close();

    const makePayload = (i: number) => ({
      name: `Tester ${i}`,
      email: `tester${i}@example.com`,
      subject: `Inquiry ${i}`,
      body: "Testing rate limited contact form endpoint with valid message.",
      website: "",
      renderedAt: Date.now() - 5000,
    });

    // Spoofed cross-site Origin must be rejected (CSRF check)
    const spoofed = await request.post("/api/contact", {
      headers: { origin: "https://evil.example.com" },
      data: makePayload(0),
    });
    expect(spoofed.status()).toBe(403);

    // Capacity is 4 burst requests; 5th must return 429
    for (let i = 0; i < 4; i++) {
      const okRes = await request.post("/api/contact", {
        headers: { origin: "http://127.0.0.1:3000" },
        data: makePayload(i),
      });
      expect(okRes.status()).toBe(201);
    }

    const throttled = await request.post("/api/contact", {
      headers: { origin: "http://127.0.0.1:3000" },
      data: makePayload(99),
    });
    expect(throttled.status()).toBe(429);

    // Clean up test messages created by this test
    const cleanupDb = new Database(DB_PATH);
    cleanupDb.prepare("DELETE FROM messages WHERE email LIKE 'tester%@example.com'").run();
    cleanupDb.prepare("DELETE FROM rate_limits WHERE key LIKE 'contact:%'").run();
    cleanupDb.close();
  });
});
