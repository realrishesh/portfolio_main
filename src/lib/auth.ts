import { APIError, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getEnv, isAllowlistedAdminEmail } from "./env";
import { recordLoginAttempt } from "./audit";

const IDLE_TIMEOUT_MS = 8 * 60 * 60 * 1000; // 8 hours
const ABSOLUTE_TIMEOUT_SECONDS = 7 * 24 * 60 * 60; // 7 days
const FRESH_LOGIN_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

function createAuthInstance() {
  const env = getEnv();
  const isHttps = env.APP_URL.startsWith("https://");

  return betterAuth({
    appName: "Rishesh Portfolio Admin",
    baseURL: env.BETTER_AUTH_URL || env.APP_URL,
    secret: env.AUTH_SECRET,
    database: drizzleAdapter(getDb(), {
      provider: "sqlite",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        prompt: "select_account",
      },
    },
    emailAndPassword: {
      enabled: false,
    },
    session: {
      expiresIn: ABSOLUTE_TIMEOUT_SECONDS,
      updateAge: 60 * 15, // touch updatedAt every 15 minutes of activity
      cookieCache: {
        enabled: false,
      },
    },
    advanced: {
      useSecureCookies: isHttps,
      cookiePrefix: isHttps ? "__Host-rishesh" : "rishesh",
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        path: "/",
      },
      trustedProxyHeaders: env.TRUST_PROXY,
    },
    user: {
      validateUserInfo: async ({ user: userInfo, source }) => {
        if (source.method !== "oauth" || source.oauth?.providerId !== "google") {
          return {
            error: "provider_not_allowed",
            errorDescription: "Only Google sign-in is permitted.",
          };
        }

        const profile = source.oauth.profile ?? {};
        const email = typeof userInfo.email === "string" ? userInfo.email : "";
        const emailVerified =
          Boolean(userInfo.emailVerified) || profile.email_verified === true;

        if (!emailVerified) {
          await recordLoginAttempt({
            email: email || "unknown",
            success: false,
            reason: "unverified_google_email",
          });
          return {
            error: "email_not_verified",
            errorDescription: "Your Google email address must be verified.",
          };
        }

        if (!isAllowlistedAdminEmail(email)) {
          await recordLoginAttempt({
            email: email || "unknown",
            success: false,
            reason: "not_in_admin_allowlist",
          });
          return {
            error: "unauthorized_admin",
            errorDescription: "This Google account is not allowlisted for admin access.",
          };
        }

        return undefined;
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (userRow) => {
            if (!userRow.emailVerified || !isAllowlistedAdminEmail(userRow.email)) {
              await recordLoginAttempt({
                email: userRow.email || "unknown",
                success: false,
                reason: "blocked_user_create",
              });
              throw new APIError("FORBIDDEN", {
                message: "Account is not authorized for admin access.",
              });
            }
            return { data: userRow };
          },
        },
      },
      session: {
        create: {
          before: async (sessionRow) => {
            const db = getDb();
            const [u] = await db
              .select()
              .from(schema.user)
              .where(eq(schema.user.id, sessionRow.userId))
              .limit(1);

            if (!u || !u.emailVerified || !isAllowlistedAdminEmail(u.email)) {
              await recordLoginAttempt({
                email: u?.email || "unknown",
                success: false,
                reason: "blocked_session_create",
                ipAddress: sessionRow.ipAddress ?? "",
                userAgent: sessionRow.userAgent ?? "",
              });
              throw new APIError("FORBIDDEN", {
                message: "Session denied: account not allowlisted.",
              });
            }

            await recordLoginAttempt({
              email: u.email,
              success: true,
              reason: "google_oauth_login",
              ipAddress: sessionRow.ipAddress ?? "",
              userAgent: sessionRow.userAgent ?? "",
            });

            return { data: sessionRow };
          },
        },
      },
    },
  });
}

type AuthInstance = ReturnType<typeof createAuthInstance>;
const globalForAuth = globalThis as unknown as { auth?: AuthInstance };

export function getAuth(): AuthInstance {
  if (!globalForAuth.auth) {
    globalForAuth.auth = createAuthInstance();
  }
  return globalForAuth.auth;
}

export function resetAuthForTesting(): void {
  globalForAuth.auth = undefined;
}

export interface AdminSessionContext {
  user: {
    id: string;
    email: string;
    name: string;
    image: string | null;
    emailVerified: boolean;
  };
  session: {
    id: string;
    token: string;
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date;
  };
  isFreshLogin: boolean;
}

export async function getAdminSession(
  requestHeaders?: Headers,
): Promise<AdminSessionContext | null> {
  const hdrs = requestHeaders ?? (await headers());
  const auth = getAuth();
  const res = await auth.api.getSession({ headers: hdrs });
  if (!res || !res.user || !res.session) {
    return null;
  }

  if (!res.user.emailVerified || !isAllowlistedAdminEmail(res.user.email)) {
    return null;
  }

  const now = Date.now();
  const updatedAt = new Date(res.session.updatedAt);
  const createdAt = new Date(res.session.createdAt);
  const expiresAt = new Date(res.session.expiresAt);

  // Enforce 8-hour idle timeout + 7-day absolute timeout
  if (now - updatedAt.getTime() > IDLE_TIMEOUT_MS || now > expiresAt.getTime()) {
    const db = getDb();
    await db.delete(schema.session).where(eq(schema.session.id, res.session.id));
    return null;
  }

  const isFreshLogin = now - createdAt.getTime() <= FRESH_LOGIN_WINDOW_MS;

  return {
    user: {
      id: res.user.id,
      email: res.user.email,
      name: res.user.name,
      image: res.user.image ?? null,
      emailVerified: res.user.emailVerified,
    },
    session: {
      id: res.session.id,
      token: res.session.token,
      createdAt,
      updatedAt,
      expiresAt,
    },
    isFreshLogin,
  };
}

export class UnauthorizedError extends Error {
  status = 401;
  constructor(message = "Authentication required") {
    super(message);
  }
}

export class FreshLoginRequiredError extends Error {
  status = 403;
  constructor(
    message = "Please re-authenticate with Google (login within the last 10 minutes required for this sensitive action).",
  ) {
    super(message);
  }
}

export async function requireAdminSession(
  requestHeaders?: Headers,
): Promise<AdminSessionContext> {
  const session = await getAdminSession(requestHeaders);
  if (!session) {
    throw new UnauthorizedError();
  }
  return session;
}

export async function requireFreshAdminSession(
  requestHeaders?: Headers,
): Promise<AdminSessionContext> {
  const session = await requireAdminSession(requestHeaders);
  if (!session.isFreshLogin) {
    throw new FreshLoginRequiredError();
  }
  return session;
}
