import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

/**
 * Split email into obfuscated chunks for bot-resistant client assembly.
 */
export function splitEmailForObfuscation(email: string): {
  user: string;
  domain: string;
  tld: string;
} {
  const [user = "", rest = ""] = email.split("@");
  const parts = rest.split(".");
  const tld = parts.pop() || "";
  const domain = parts.join(".");
  return { user, domain, tld };
}

export function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Allows only safe http/https URLs; blocks javascript:, data:, vbscript:, etc.
 */
export function sanitizeExternalUrl(raw: string | null | undefined): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

/**
 * Sanitizes anchor/CTA hrefs: allows #fragment, relative /path (not //protocol-relative),
 * or safe http/https URLs. Rejects javascript:, data:, vbscript:, etc.
 */
export function sanitizeHref(raw: string | null | undefined, fallback = "#"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("#")) return trimmed;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  return sanitizeExternalUrl(trimmed) || fallback;
}
