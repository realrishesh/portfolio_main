export function buildContentSecurityPolicy(
  nonce: string,
  options: { isDev: boolean; turnstileEnabled?: boolean } = { isDev: false },
): string {
  const scriptSources = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    options.isDev ? "'unsafe-eval'" : "",
    "https://challenges.cloudflare.com",
  ]
    .filter(Boolean)
    .join(" ");

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://lh3.googleusercontent.com",
    "font-src 'self' data:",
    "connect-src 'self' https://challenges.cloudflare.com",
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://accounts.google.com",
    "frame-ancestors 'none'",
  ];

  return directives.join("; ");
}

export function applySecurityHeaders(
  headers: Headers,
  options: {
    nonce: string;
    isDev: boolean;
    isAdminPath: boolean;
    isHttps: boolean;
  },
): void {
  headers.set(
    "Content-Security-Policy",
    buildContentSecurityPolicy(options.nonce, { isDev: options.isDev }),
  );
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  );
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("X-Frame-Options", "DENY");

  if (options.isHttps && !options.isDev) {
    headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload",
    );
  }

  if (options.isAdminPath) {
    headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    headers.set("Cache-Control", "no-store, max-age=0");
  }
}
