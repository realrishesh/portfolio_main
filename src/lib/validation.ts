import { z } from "zod";

const hexColorRegex = /^#[0-9a-fA-F]{6}$/;

const optionalHttpUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must start with http:// or https://" },
  )
  .optional()
  .default("");

export const socialLinksSchema = z.object({
  github: optionalHttpUrl,
  linkedin: optionalHttpUrl,
  twitter: optionalHttpUrl,
  website: optionalHttpUrl,
});

export const siteSettingsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  tagline: z.string().trim().min(1).max(240),
  rotatingRoles: z.array(z.string().trim().min(1).max(80)).min(1).max(10),
  summary: z.string().trim().min(1).max(1200),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().default(""),
  showPhonePublicly: z.boolean().default(false),
  location: z.string().trim().max(140).optional().default("India"),
  avatarMediaId: z.string().nullable().optional(),
  resumeMediaId: z.string().nullable().optional(),
  seoTitle: z.string().trim().min(1).max(160),
  seoDescription: z.string().trim().min(1).max(320),
  ogImageMediaId: z.string().nullable().optional(),
  faviconMediaId: z.string().nullable().optional(),
  socialLinks: socialLinksSchema,
  navConfig: z
    .object({
      showCommandPaletteHint: z.boolean().default(true),
      showThemeToggle: z.boolean().default(true),
    })
    .optional()
    .default({ showCommandPaletteHint: true, showThemeToggle: true }),
  footerText: z.string().trim().max(400),
  maintenanceMode: z.boolean().default(false),
  turnstileEnabled: z.boolean().default(false),
});

export const themeSchema = z.object({
  defaultMode: z.enum(["dark", "light"]),
  primaryColor: z.string().regex(hexColorRegex, "Must be a 6-digit hex color"),
  accentColor: z.string().regex(hexColorRegex, "Must be a 6-digit hex color"),
  surfaceColor: z.string().regex(hexColorRegex, "Must be a 6-digit hex color"),
  fontHeading: z.enum(["space-grotesk", "inter", "jetbrains-mono"]),
  fontBody: z.enum(["inter", "space-grotesk"]),
  fontMono: z.enum(["jetbrains-mono"]),
  borderRadius: z.enum(["sm", "md", "lg", "xl"]),
  backgroundStyle: z.enum(["aurora", "particles", "grid"]),
  threeDEnabled: z.boolean(),
  threeDIntensity: z.number().min(0.1).max(2.5),
  threeDParticleCount: z.number().int().min(12).max(150),
  threeDNodeColor: z.string().regex(hexColorRegex),
  threeDLineColor: z.string().regex(hexColorRegex),
  animationLevel: z.enum(["full", "reduced", "off"]),
  cursorEffectEnabled: z.boolean(),
});

export const sectionUpdateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(400).default(""),
  navLabel: z.string().trim().min(1).max(40),
  enabled: z.boolean(),
  layoutVariant: z.string().trim().min(1).max(60),
  content: z.record(z.string(), z.unknown()).default({}),
});

export const createCustomSectionSchema = z.object({
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(400).optional().default(""),
  navLabel: z.string().trim().min(1).max(40),
  customBlockType: z.enum(["text", "cards", "timeline", "gallery", "links"]),
  enabled: z.boolean().default(false),
});

export const sectionReorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export const sectionItemInputSchema = z.object({
  sectionId: z.string().min(1),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9-]*$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional()
    .default(""),
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(240).optional().default(""),
  description: z.string().max(8000).optional().default(""),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
  visible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

export const sectionItemPatchSchema = sectionItemInputSchema.partial().omit({ sectionId: true });

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(180),
  subject: z.string().trim().min(2).max(160).optional().default("Portfolio Inquiry"),
  body: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  website: z.string().max(200).optional().default(""), // honeypot
  renderedAt: z.number().optional(), // time-trap
  turnstileToken: z.string().optional().default(""),
});

export const mediaMetaPatchSchema = z.object({
  altText: z.string().trim().max(300),
  originalName: z.string().trim().min(1).max(180).optional(),
});

export const backupImportSchema = z.object({
  version: z.literal(1),
  settings: siteSettingsSchema,
  theme: themeSchema,
  sections: z.array(
    z.object({
      id: z.string().min(1),
      key: z.string().min(1),
      title: z.string().min(1),
      subtitle: z.string(),
      navLabel: z.string().min(1),
      enabled: z.boolean(),
      sortOrder: z.number().int(),
      layoutVariant: z.string(),
      sectionType: z.enum(["builtin", "custom"]),
      customBlockType: z.enum(["text", "cards", "timeline", "gallery", "links"]).nullable(),
      content: z.record(z.string(), z.unknown()),
      isSeeded: z.boolean(),
    }),
  ),
  items: z.array(
    z.object({
      id: z.string().min(1),
      sectionId: z.string().min(1),
      slug: z.string(),
      title: z.string().min(1),
      subtitle: z.string(),
      description: z.string(),
      metadata: z.record(z.string(), z.unknown()),
      visible: z.boolean(),
      sortOrder: z.number().int(),
    }),
  ),
});
