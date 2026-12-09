import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { getEnv } from "@/lib/env";
import { consumeRateLimit, getClientIp } from "@/lib/security/rate-limit";

const authHandler = toNextJsHandler({
  handler: (request: Request) => getAuth().handler(request),
});

export async function GET(request: Request) {
  const env = getEnv();
  const ip = getClientIp(request.headers, env.TRUST_PROXY);
  const url = new URL(request.url);
  if (url.pathname.includes("/sign-in") || url.pathname.includes("/callback")) {
    const rl = consumeRateLimit(`auth-get:${ip}`, 30, 0.5);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many authentication requests. Please wait a moment." },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        },
      );
    }
  }
  return authHandler.GET(request);
}

export async function POST(request: Request) {
  const env = getEnv();
  const ip = getClientIp(request.headers, env.TRUST_PROXY);
  const rl = consumeRateLimit(`auth-post:${ip}`, 20, 0.25);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many authentication requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      },
    );
  }
  return authHandler.POST(request);
}
