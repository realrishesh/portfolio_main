import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ============================================================================
// Better Auth Core Tables
// ============================================================================
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// ============================================================================
// Portfolio CMS Tables (Draft Working State + Published Snapshot)
// ============================================================================
export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  rotatingRolesJson: text("rotating_roles_json").notNull(),
  summary: text("summary").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  showPhonePublicly: integer("show_phone_publicly", { mode: "boolean" })
    .notNull()
    .default(false),
  location: text("location").notNull().default("India"),
  avatarMediaId: text("avatar_media_id"),
  resumeMediaId: text("resume_media_id"),
  seoTitle: text("seo_title").notNull(),
  seoDescription: text("seo_description").notNull(),
  ogImageMediaId: text("og_image_media_id"),
  faviconMediaId: text("favicon_media_id"),
  socialLinksJson: text("social_links_json").notNull(),
  navConfigJson: text("nav_config_json").notNull().default("{}"),
  footerText: text("footer_text").notNull(),
  maintenanceMode: integer("maintenance_mode", { mode: "boolean" })
    .notNull()
    .default(false),
  turnstileEnabled: integer("turnstile_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const theme = sqliteTable("theme", {
  id: integer("id").primaryKey(),
  defaultMode: text("default_mode").notNull().default("dark"),
  primaryColor: text("primary_color").notNull().default("#7c3aed"),
  accentColor: text("accent_color").notNull().default("#06b6d4"),
  surfaceColor: text("surface_color").notNull().default("#070913"),
  fontHeading: text("font_heading").notNull().default("space-grotesk"),
  fontBody: text("font_body").notNull().default("inter"),
  fontMono: text("font_mono").notNull().default("jetbrains-mono"),
  borderRadius: text("border_radius").notNull().default("lg"),
  backgroundStyle: text("background_style").notNull().default("aurora"),
  threeDEnabled: integer("three_d_enabled", { mode: "boolean" })
    .notNull()
    .default(true),
  threeDIntensity: real("three_d_intensity").notNull().default(1.0),
  threeDParticleCount: integer("three_d_particle_count").notNull().default(64),
  threeDNodeColor: text("three_d_node_color").notNull().default("#a78bfa"),
  threeDLineColor: text("three_d_line_color").notNull().default("#22d3ee"),
  animationLevel: text("animation_level").notNull().default("full"),
  cursorEffectEnabled: integer("cursor_effect_enabled", { mode: "boolean" })
    .notNull()
    .default(true),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const sections = sqliteTable("sections", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  navLabel: text("nav_label").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  layoutVariant: text("layout_variant").notNull().default("default"),
  sectionType: text("section_type").notNull().default("builtin"),
  customBlockType: text("custom_block_type"),
  contentJson: text("content_json").notNull().default("{}"),
  isSeeded: integer("is_seeded", { mode: "boolean" }).notNull().default(true),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const sectionItems = sqliteTable("section_items", {
  id: text("id").primaryKey(),
  sectionId: text("section_id")
    .notNull()
    .references(() => sections.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().default(""),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  description: text("description").notNull().default(""),
  metadataJson: text("metadata_json").notNull().default("{}"),
  visible: integer("visible", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const publishedSnapshot = sqliteTable("published_snapshot", {
  id: integer("id").primaryKey(),
  payloadJson: text("payload_json").notNull(),
  publishedAt: integer("published_at", { mode: "timestamp" }).notNull(),
  publishedByEmail: text("published_by_email").notNull(),
});

export const media = sqliteTable("media", {
  id: text("id").primaryKey(),
  filename: text("filename").notNull().unique(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  width: integer("width"),
  height: integer("height"),
  altText: text("alt_text").notNull().default(""),
  isResume: integer("is_resume", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull().default("Portfolio Inquiry"),
  body: text("body").notNull(),
  isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
  ipHash: text("ip_hash").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const revisions = sqliteTable("revisions", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  snapshotJson: text("snapshot_json").notNull(),
  createdByEmail: text("created_by_email").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const auditLog = sqliteTable("audit_log", {
  id: text("id").primaryKey(),
  actorEmail: text("actor_email").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull().default(""),
  detailsJson: text("details_json").notNull().default("{}"),
  ipAddress: text("ip_address").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const loginHistory = sqliteTable("login_history", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  success: integer("success", { mode: "boolean" }).notNull(),
  reason: text("reason").notNull().default(""),
  ipAddress: text("ip_address").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  tokens: real("tokens").notNull(),
  lastRefillMs: integer("last_refill_ms").notNull(),
});
