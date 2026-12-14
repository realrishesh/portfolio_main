import { getEnv } from "@/lib/env";

function isLoopbackHost(host: string): boolean {
  const hostname = host.split(":")[0]?.toLowerCase();
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/**
 * Verifies same-origin for state-changing requests (CSRF defense-in-depth).
 * Only trusts X-Forwarded-Host when TRUST_PROXY=true and constrains allowed origins to APP_URL
 * (plus loopback hosts outside production).
 */
export function verifyRequestOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const env = getEnv();
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const rawHost = env.TRUST_PROXY
    ? request.headers.get("x-forwarded-host") || request.headers.get("host")
    : request.headers.get("host");

  const allowedOrigins = new Set<string>();
  let appHost = "";
  try {
    const parsedApp = new URL(env.APP_URL);
    allowedOrigins.add(parsedApp.origin);
    appHost = parsedApp.host;
  } catch {
    // ignore invalid APP_URL in tests
  }

  if (rawHost) {
    const host = rawHost.split(",")[0]?.trim() || "";
    const isTrustedHost =
      (appHost && host === appHost) ||
      (env.NODE_ENV !== "production" && isLoopbackHost(host));
    if (isTrustedHost) {
      allowedOrigins.add(`http://${host}`);
      allowedOrigins.add(`https://${host}`);
    }
  }

  if (origin) {
    return allowedOrigins.has(origin);
  }

  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return allowedOrigins.has(refOrigin);
    } catch {
      return false;
    }
  }

  // Non-browser API calls with neither Origin nor Referer are rejected unless test mode explicitly omits them
  return process.env.NODE_ENV === "test";
}
