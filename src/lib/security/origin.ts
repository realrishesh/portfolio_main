import { getEnv } from "@/lib/env";

/**
 * Verifies same-origin for state-changing requests (CSRF defense-in-depth).
 * Allows same origin as APP_URL or matching Host header (for localhost / sslip.io testing).
 */
export function verifyRequestOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");

  const allowedOrigins = new Set<string>();
  try {
    const appOrigin = new URL(getEnv().APP_URL).origin;
    allowedOrigins.add(appOrigin);
  } catch {
    // ignore invalid APP_URL in tests
  }

  if (host) {
    allowedOrigins.add(`http://${host}`);
    allowedOrigins.add(`https://${host}`);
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
