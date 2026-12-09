import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { applySecurityHeaders } from "@/lib/security/headers";

function getConfiguredAdminBasePath(): string {
  const raw = process.env.ADMIN_BASE_PATH || "/admin";
  return /^\/[a-z0-9-]+$/.test(raw) ? raw : "/admin";
}

function getCookiePrefix(): string {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  return appUrl.startsWith("https://") ? "__Host-rishesh" : "rishesh";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminBasePath = getConfiguredAdminBasePath();
  const isCustomAdminBase = adminBasePath !== "/admin";

  // If custom ADMIN_BASE_PATH is configured, hide direct /admin page hits
  if (
    isCustomAdminBase &&
    (pathname === "/admin" || pathname.startsWith("/admin/"))
  ) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const isAdminUiRoute =
    pathname === adminBasePath || pathname.startsWith(`${adminBasePath}/`);
  const isAdminApiRoute = pathname.startsWith("/api/admin");

  // Map configured ADMIN_BASE_PATH internally to /admin/*
  const internalAdminPath =
    isCustomAdminBase && isAdminUiRoute
      ? `/admin${pathname.slice(adminBasePath.length)}`
      : pathname;

  const isLoginRoute = internalAdminPath === "/admin/login";

  // Optimistic cookie check (never trusted alone; every server action/API re-verifies DB session)
  if ((isAdminUiRoute && !isLoginRoute) || isAdminApiRoute) {
    const cookiePrefix = getCookiePrefix();
    const sessionCookie = getSessionCookie(request, { cookiePrefix });
    if (!sessionCookie) {
      if (isAdminApiRoute) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL(`${adminBasePath}/login`, request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const response =
    isCustomAdminBase && isAdminUiRoute
      ? NextResponse.rewrite(new URL(internalAdminPath, request.url), {
          request: { headers: requestHeaders },
        })
      : NextResponse.next({
          request: { headers: requestHeaders },
        });

  const isDev = process.env.NODE_ENV !== "production";
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";

  applySecurityHeaders(response.headers, {
    nonce,
    isDev,
    isAdminPath: isAdminUiRoute || isAdminApiRoute,
    isHttps,
  });

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|avif|ico)$).*)",
  ],
};
