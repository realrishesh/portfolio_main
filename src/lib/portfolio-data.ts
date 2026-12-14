import crypto from "node:crypto";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { getDb, getSqlite, schema } from "@/db";
import { buildPublishedPayloadFromDraft, seedDatabase } from "@/db/seed";
import { parseJsonSafe } from "./utils";
import type { CustomBlockType } from "./section-registry";
import { recordAuditLog } from "./audit";

export const PUBLIC_CACHE_TAG = "portfolio-public";

export interface PublicSiteSettings {
  name: string;
  tagline: string;
  rotatingRoles: string[];
  summary: string;
  email: string;
  phone: string;
  showPhonePublicly: boolean;
  location: string;
  avatarMediaId: string | null;
  resumeMediaId: string | null;
  seoTitle: string;
  seoDescription: string;
  ogImageMediaId: string | null;
  faviconMediaId: string | null;
  socialLinks: {
    github: string;
    linkedin: string;
    twitter: string;
    website: string;
  };
  navConfig: {
    showCommandPaletteHint: boolean;
    showThemeToggle: boolean;
  };
  footerText: string;
  maintenanceMode: boolean;
  turnstileEnabled: boolean;
  updatedAt: string;
}

export interface PublicTheme {
  defaultMode: "dark" | "light";
  primaryColor: string;
  accentColor: string;
  surfaceColor: string;
  fontHeading: "space-grotesk" | "inter" | "jetbrains-mono";
  fontBody: "inter" | "space-grotesk";
  fontMono: "jetbrains-mono";
  borderRadius: "sm" | "md" | "lg" | "xl";
  backgroundStyle: "aurora" | "particles" | "grid";
  threeDEnabled: boolean;
  threeDIntensity: number;
  threeDParticleCount: number;
  threeDNodeColor: string;
  threeDLineColor: string;
  animationLevel: "full" | "reduced" | "off";
  cursorEffectEnabled: boolean;
}

export interface PublicSectionItem {
  id: string;
  sectionId: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  metadata: Record<string, unknown>;
  visible: boolean;
  sortOrder: number;
}

export interface PublicSection {
  id: string;
  key: string;
  title: string;
  subtitle: string;
  navLabel: string;
  enabled: boolean;
  sortOrder: number;
  layoutVariant: string;
  sectionType: "builtin" | "custom";
  customBlockType: CustomBlockType | null;
  content: Record<string, unknown>;
  isSeeded: boolean;
  items: PublicSectionItem[];
}

export interface PublicMediaAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string;
  isResume: boolean;
}

export interface PortfolioSnapshot {
  settings: PublicSiteSettings;
  theme: PublicTheme;
  sections: PublicSection[];
  mediaMap: Record<string, PublicMediaAsset>;
  publishedAt: string | null;
  isPreview: boolean;
}

interface RawSnapshotPayload {
  settings: typeof schema.siteSettings.$inferSelect | null;
  theme: typeof schema.theme.$inferSelect | null;
  sections: Array<typeof schema.sections.$inferSelect>;
  items: Array<typeof schema.sectionItems.$inferSelect>;
  media: Array<typeof schema.media.$inferSelect>;
}

function hydrateSnapshot(
  raw: RawSnapshotPayload,
  publishedAt: string | null,
  isPreview: boolean,
  includePhone: boolean,
): PortfolioSnapshot {
  const s = raw.settings;
  const t = raw.theme;

  const settings: PublicSiteSettings = {
    name: s?.name ?? "Rishesh Shukla",
    tagline: s?.tagline ?? "Leading with Logic | Designing with Data | Building for Impact",
    rotatingRoles: parseJsonSafe<string[]>(s?.rotatingRolesJson, [
      "AI/ML",
      "Data-Driven Systems",
      "Event Leadership",
    ]),
    summary: s?.summary ?? "",
    email: s?.email ?? "",
    phone: includePhone || s?.showPhonePublicly ? (s?.phone ?? "") : "",
    showPhonePublicly: Boolean(s?.showPhonePublicly),
    location: s?.location ?? "India",
    avatarMediaId: s?.avatarMediaId ?? null,
    resumeMediaId: s?.resumeMediaId ?? null,
    seoTitle: s?.seoTitle ?? "Rishesh Shukla",
    seoDescription: s?.seoDescription ?? "",
    ogImageMediaId: s?.ogImageMediaId ?? null,
    faviconMediaId: s?.faviconMediaId ?? null,
    socialLinks: parseJsonSafe(s?.socialLinksJson, {
      github: "",
      linkedin: "",
      twitter: "",
      website: "",
    }),
    navConfig: parseJsonSafe(s?.navConfigJson, {
      showCommandPaletteHint: true,
      showThemeToggle: true,
    }),
    footerText: s?.footerText ?? "",
    maintenanceMode: Boolean(s?.maintenanceMode),
    turnstileEnabled: Boolean(s?.turnstileEnabled),
    updatedAt: s?.updatedAt ? new Date(s.updatedAt).toISOString() : new Date().toISOString(),
  };

  const themeObj: PublicTheme = {
    defaultMode: (t?.defaultMode as "dark" | "light") ?? "dark",
    primaryColor: t?.primaryColor ?? "#7c3aed",
    accentColor: t?.accentColor ?? "#06b6d4",
    surfaceColor: t?.surfaceColor ?? "#070913",
    fontHeading: (t?.fontHeading as PublicTheme["fontHeading"]) ?? "space-grotesk",
    fontBody: (t?.fontBody as PublicTheme["fontBody"]) ?? "inter",
    fontMono: (t?.fontMono as PublicTheme["fontMono"]) ?? "jetbrains-mono",
    borderRadius: (t?.borderRadius as PublicTheme["borderRadius"]) ?? "lg",
    backgroundStyle: (t?.backgroundStyle as PublicTheme["backgroundStyle"]) ?? "aurora",
    threeDEnabled: t?.threeDEnabled ?? true,
    threeDIntensity: t?.threeDIntensity ?? 1.0,
    threeDParticleCount: t?.threeDParticleCount ?? 64,
    threeDNodeColor: t?.threeDNodeColor ?? "#a78bfa",
    threeDLineColor: t?.threeDLineColor ?? "#22d3ee",
    animationLevel: (t?.animationLevel as PublicTheme["animationLevel"]) ?? "full",
    cursorEffectEnabled: t?.cursorEffectEnabled ?? true,
  };

  const itemsBySection = new Map<string, PublicSectionItem[]>();
  for (const item of raw.items) {
    const mapped: PublicSectionItem = {
      id: item.id,
      sectionId: item.sectionId,
      slug: item.slug,
      title: item.title,
      subtitle: item.subtitle,
      description: item.description,
      metadata: parseJsonSafe<Record<string, unknown>>(item.metadataJson, {}),
      visible: Boolean(item.visible),
      sortOrder: item.sortOrder,
    };
    const arr = itemsBySection.get(item.sectionId) ?? [];
    arr.push(mapped);
    itemsBySection.set(item.sectionId, arr);
  }

  const sections: PublicSection[] = raw.sections
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((sec) => ({
      id: sec.id,
      key: sec.key,
      title: sec.title,
      subtitle: sec.subtitle,
      navLabel: sec.navLabel,
      enabled: Boolean(sec.enabled),
      sortOrder: sec.sortOrder,
      layoutVariant: sec.layoutVariant,
      sectionType: (sec.sectionType as "builtin" | "custom") ?? "builtin",
      customBlockType: (sec.customBlockType as CustomBlockType | null) ?? null,
      content: parseJsonSafe<Record<string, unknown>>(sec.contentJson, {}),
      isSeeded: Boolean(sec.isSeeded),
      items: (itemsBySection.get(sec.id) ?? []).sort((a, b) => a.sortOrder - b.sortOrder),
    }));

  const mediaMap: Record<string, PublicMediaAsset> = {};
  for (const m of raw.media) {
    mediaMap[m.id] = {
      id: m.id,
      filename: m.filename,
      originalName: m.originalName,
      mimeType: m.mimeType,
      sizeBytes: m.sizeBytes,
      width: m.width ?? null,
      height: m.height ?? null,
      altText: m.altText,
      isResume: Boolean(m.isResume),
    };
  }

  return {
    settings,
    theme: themeObj,
    sections,
    mediaMap,
    publishedAt,
    isPreview,
  };
}

async function fetchPublishedSnapshotFromDb(): Promise<PortfolioSnapshot> {
  if (
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.SKIP_ENV_VALIDATION === "true"
  ) {
    return hydrateSnapshot(
      { settings: null, theme: null, sections: [], items: [], media: [] },
      null,
      false,
      false,
    );
  }

  const db = getDb();
  let snap: typeof schema.publishedSnapshot.$inferSelect | undefined;
  try {
    [snap] = await db.select().from(schema.publishedSnapshot).limit(1);
  } catch {
    await seedDatabase();
    [snap] = await db.select().from(schema.publishedSnapshot).limit(1);
  }

  if (!snap) {
    await seedDatabase();
    [snap] = await db.select().from(schema.publishedSnapshot).limit(1);
  }

  if (!snap) {
    const fallback = await buildPublishedPayloadFromDraft();
    return hydrateSnapshot(fallback, null, false, false);
  }

  const payload = JSON.parse(snap.payloadJson) as RawSnapshotPayload;
  return hydrateSnapshot(
    payload,
    snap.publishedAt ? new Date(snap.publishedAt).toISOString() : null,
    false,
    false,
  );
}

export const getCachedPublishedPortfolio = unstable_cache(
  async () => fetchPublishedSnapshotFromDb(),
  ["published-portfolio-snapshot"],
  { tags: [PUBLIC_CACHE_TAG], revalidate: 3600 },
);

export async function getDraftPortfolio(includePhone = true): Promise<PortfolioSnapshot> {
  const db = getDb();
  let snap: typeof schema.publishedSnapshot.$inferSelect | undefined;
  let draftPayload: Awaited<ReturnType<typeof buildPublishedPayloadFromDraft>>;
  try {
    [snap] = await db.select().from(schema.publishedSnapshot).limit(1);
    draftPayload = await buildPublishedPayloadFromDraft();
  } catch {
    await seedDatabase();
    [snap] = await db.select().from(schema.publishedSnapshot).limit(1);
    draftPayload = await buildPublishedPayloadFromDraft();
  }

  if (!draftPayload.settings) {
    await seedDatabase();
    const reseeded = await buildPublishedPayloadFromDraft();
    return hydrateSnapshot(
      reseeded,
      snap?.publishedAt ? new Date(snap.publishedAt).toISOString() : null,
      true,
      includePhone,
    );
  }

  return hydrateSnapshot(
    draftPayload,
    snap?.publishedAt ? new Date(snap.publishedAt).toISOString() : null,
    true,
    includePhone,
  );
}

export async function publishDraftToLive(
  actorEmail: string,
  label = "Published update",
  ipAddress = "",
): Promise<{ publishedAt: string; revisionId: string }> {
  const db = getDb();
  const now = new Date();
  const payload = await buildPublishedPayloadFromDraft();
  const payloadJson = JSON.stringify(payload);

  const existing = await db.select().from(schema.publishedSnapshot).limit(1);
  if (existing.length === 0) {
    await db.insert(schema.publishedSnapshot).values({
      id: 1,
      payloadJson,
      publishedAt: now,
      publishedByEmail: actorEmail,
    });
  } else {
    await db
      .update(schema.publishedSnapshot)
      .set({
        payloadJson,
        publishedAt: now,
        publishedByEmail: actorEmail,
      })
      .where(eq(schema.publishedSnapshot.id, 1));
  }

  const revisionId = crypto.randomUUID();
  await db.insert(schema.revisions).values({
    id: revisionId,
    label,
    snapshotJson: payloadJson,
    createdByEmail: actorEmail,
    createdAt: now,
  });

  // Prune revisions beyond the latest 20
  const allRevisions = await db
    .select({ id: schema.revisions.id })
    .from(schema.revisions)
    .orderBy(desc(schema.revisions.createdAt));

  if (allRevisions.length > 20) {
    const stale = allRevisions.slice(20);
    for (const r of stale) {
      await db.delete(schema.revisions).where(eq(schema.revisions.id, r.id));
    }
  }

  await recordAuditLog({
    actorEmail,
    action: "publish",
    targetType: "published_snapshot",
    targetId: revisionId,
    details: { label },
    ipAddress,
  });

  try {
    revalidateTag(PUBLIC_CACHE_TAG, "max");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
  } catch {
    // Safe no-op outside Next.js request lifecycle (e.g. unit tests / scripts)
  }

  return { publishedAt: now.toISOString(), revisionId };
}

export async function restoreRevisionToDraft(
  revisionId: string,
  actorEmail: string,
  ipAddress = "",
): Promise<void> {
  const db = getDb();
  const [rev] = await db
    .select()
    .from(schema.revisions)
    .where(eq(schema.revisions.id, revisionId))
    .limit(1);

  if (!rev) {
    throw new Error("Revision not found");
  }

  const payload = JSON.parse(rev.snapshotJson) as RawSnapshotPayload;
  const now = new Date();
  const sqlite = getSqlite();

  sqlite.transaction(() => {
    if (payload.settings) {
      db.delete(schema.siteSettings).run();
      db.insert(schema.siteSettings)
        .values({
          ...payload.settings,
          updatedAt: now,
        })
        .run();
    }

    if (payload.theme) {
      db.delete(schema.theme).run();
      db.insert(schema.theme)
        .values({
          ...payload.theme,
          updatedAt: now,
        })
        .run();
    }

    db.delete(schema.sectionItems).run();
    db.delete(schema.sections).run();

    for (const sec of payload.sections) {
      db.insert(schema.sections)
        .values({
          ...sec,
          updatedAt: now,
        })
        .run();
    }

    for (const item of payload.items) {
      db.insert(schema.sectionItems)
        .values({
          ...item,
          updatedAt: now,
        })
        .run();
    }
  })();

  await recordAuditLog({
    actorEmail,
    action: "restore_revision",
    targetType: "revision",
    targetId: revisionId,
    details: { label: rev.label },
    ipAddress,
  });
}

export async function hasUnpublishedChanges(): Promise<boolean> {
  const db = getDb();
  const [snap] = await db.select().from(schema.publishedSnapshot).limit(1);
  if (!snap) return true;
  const draft = await buildPublishedPayloadFromDraft();
  const normalize = (p: RawSnapshotPayload) => ({
    settings: p.settings ? { ...p.settings, updatedAt: undefined } : null,
    theme: p.theme ? { ...p.theme, updatedAt: undefined } : null,
    sections: p.sections.map((s) => ({ ...s, updatedAt: undefined })),
    items: p.items.map((i) => ({ ...i, updatedAt: undefined })),
  });
  const pubParsed = JSON.parse(snap.payloadJson) as RawSnapshotPayload;
  return JSON.stringify(normalize(draft)) !== JSON.stringify(normalize(pubParsed));
}
