import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DOMAIN: z.string().min(1).default("localhost"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  BETTER_AUTH_URL: z.string().url().optional(),
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET must be at least 32 characters long"),
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET is required"),
  ADMIN_EMAILS: z
    .string()
    .min(1, "ADMIN_EMAILS must contain at least one email address"),
  ADMIN_BASE_PATH: z
    .string()
    .regex(/^\/[a-z0-9-]+$/, "ADMIN_BASE_PATH must be a lowercase path like /admin")
    .default("/admin"),
  DATABASE_URL: z.string().min(1).default("./data/portfolio.db"),
  UPLOAD_DIR: z.string().min(1).default("./data/uploads"),
  TRUST_PROXY: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().int().positive().optional().default(587),
  SMTP_SECURE: z
    .enum(["true", "false", ""])
    .optional()
    .default("false")
    .transform((v) => v === "true"),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().optional().default(""),
  CONTACT_NOTIFY_EMAIL: z.string().optional().default(""),
  TURNSTILE_SITE_KEY: z.string().optional().default(""),
  TURNSTILE_SECRET_KEY: z.string().optional().default(""),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

function isBuildPhase(): boolean {
  return (
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.SKIP_ENV_VALIDATION === "true"
  );
}

export function getEnv(): AppEnv {
  if (cachedEnv) return cachedEnv;

  const raw = {
    NODE_ENV: process.env.NODE_ENV,
    DOMAIN: process.env.DOMAIN || "localhost",
    APP_URL: process.env.APP_URL || "http://localhost:3000",
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || process.env.APP_URL || "http://localhost:3000",
    AUTH_SECRET: process.env.AUTH_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    ADMIN_EMAILS: process.env.ADMIN_EMAILS,
    ADMIN_BASE_PATH: process.env.ADMIN_BASE_PATH || "/admin",
    DATABASE_URL: process.env.DATABASE_URL || "./data/portfolio.db",
    UPLOAD_DIR: process.env.UPLOAD_DIR || "./data/uploads",
    TRUST_PROXY: process.env.TRUST_PROXY || "false",
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT || "587",
    SMTP_SECURE: process.env.SMTP_SECURE || "false",
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    SMTP_FROM: process.env.SMTP_FROM,
    CONTACT_NOTIFY_EMAIL: process.env.CONTACT_NOTIFY_EMAIL,
    TURNSTILE_SITE_KEY: process.env.TURNSTILE_SITE_KEY,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
  };

  if (isBuildPhase()) {
    return envSchema.parse({
      ...raw,
      AUTH_SECRET:
        raw.AUTH_SECRET || "build-time-placeholder-secret-at-least-32-chars",
      GOOGLE_CLIENT_ID: raw.GOOGLE_CLIENT_ID || "build-placeholder-client-id",
      GOOGLE_CLIENT_SECRET:
        raw.GOOGLE_CLIENT_SECRET || "build-placeholder-client-secret",
      ADMIN_EMAILS: raw.ADMIN_EMAILS || "risheshshukla12@gmail.com",
    });
  }

  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function getAllowedAdminEmails(): string[] {
  const env = getEnv();
  return env.ADMIN_EMAILS.split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowlistedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return getAllowedAdminEmails().includes(normalized);
}

export function resetEnvCacheForTesting(): void {
  cachedEnv = null;
}
