import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, schema } from "@/db";
import { getEnv } from "@/lib/env";
import { contactMessageSchema } from "@/lib/validation";
import { verifyRequestOrigin } from "@/lib/security/origin";
import { consumeRateLimit, getClientIp, hashIp } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { sendContactNotificationEmail } from "@/lib/mailer";

export async function POST(request: Request) {
  if (!verifyRequestOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const env = getEnv();
  const ip = getClientIp(request.headers, env.TRUST_PROXY);
  const rl = consumeRateLimit(`contact:${ip}`, 4, 1 / 90); // 4 messages burst, 1 per 90s
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please check your form fields.",
      },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Honeypot triggered: pretend success so bots don't retry
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, id: "accepted" }, { status: 201 });
  }

  // Time-trap: humans take at least 1.5s to fill the form
  if (typeof data.renderedAt === "number" && Date.now() - data.renderedAt < 1500) {
    return NextResponse.json(
      { error: "Submission was too fast. Please try again." },
      { status: 400 },
    );
  }

  const db = getDb();
  const [settings] = await db.select().from(schema.siteSettings).limit(1);
  if (settings?.turnstileEnabled && env.TURNSTILE_SECRET_KEY) {
    const valid = await verifyTurnstileToken(data.turnstileToken || "", ip);
    if (!valid) {
      return NextResponse.json(
        { error: "Security verification failed. Please retry." },
        { status: 400 },
      );
    }
  }

  const id = crypto.randomUUID();
  await db.insert(schema.messages).values({
    id,
    name: data.name,
    email: data.email,
    subject: data.subject || "Portfolio Inquiry",
    body: data.body,
    isRead: false,
    ipHash: hashIp(ip),
    userAgent: (request.headers.get("user-agent") || "").slice(0, 300),
    createdAt: new Date(),
  });

  try {
    await sendContactNotificationEmail({
      name: data.name,
      email: data.email,
      subject: data.subject || "Portfolio Inquiry",
      body: data.body,
    });
  } catch {
    // Email notification failure must not fail persisted contact submission
  }

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
