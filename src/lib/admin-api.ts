import { NextResponse } from "next/server";
import {
  FreshLoginRequiredError,
  UnauthorizedError,
  requireAdminSession,
  requireFreshAdminSession,
  type AdminSessionContext,
} from "@/lib/auth";
import { getEnv } from "@/lib/env";
import { verifyRequestOrigin } from "@/lib/security/origin";
import { consumeRateLimit, getClientIp } from "@/lib/security/rate-limit";

export interface AdminRequestContext {
  session: AdminSessionContext;
  ip: string;
}

export async function withAdminAuth(
  request: Request,
  handler: (ctx: AdminRequestContext) => Promise<NextResponse>,
  options: { requireFresh?: boolean } = {},
): Promise<NextResponse> {
  try {
    if (!verifyRequestOrigin(request)) {
      return NextResponse.json({ error: "Forbidden: invalid origin" }, { status: 403 });
    }

    const env = getEnv();
    const ip = getClientIp(request.headers, env.TRUST_PROXY);
    const rl = consumeRateLimit(`admin:${ip}`, 120, 2);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please slow down." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
      );
    }

    const session = options.requireFresh
      ? await requireFreshAdminSession(request.headers)
      : await requireAdminSession(request.headers);

    return await handler({ session, ip });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof FreshLoginRequiredError) {
      return NextResponse.json(
        { error: err.message, code: "FRESH_LOGIN_REQUIRED" },
        { status: 403 },
      );
    }
    console.error("[admin-api-error]", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "An internal error occurred while processing the request." },
      { status: 500 },
    );
  }
}
