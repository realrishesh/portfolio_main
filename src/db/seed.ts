import { eq } from "drizzle-orm";
import { getDb, schema } from "./index";
import { runMigrations } from "./migrate";
import {
  SEED_ITEMS,
  SEED_SECTION_CONTENT,
  SEED_SETTINGS,
  SEED_THEME,
  getAllSectionRegistryEntries,
} from "./seed-data";
import type { BuiltinSectionKey } from "@/lib/section-registry";

export async function buildPublishedPayloadFromDraft() {
  const db = getDb();
  const [settingsRow] = await db.select().from(schema.siteSettings).limit(1);
  const [themeRow] = await db.select().from(schema.theme).limit(1);
  const sectionRows = await db.select().from(schema.sections).orderBy(schema.sections.sortOrder);
  const itemRows = await db.select().from(schema.sectionItems).orderBy(schema.sectionItems.sortOrder);
  const mediaRows = await db.select().from(schema.media);

  return {
    settings: settingsRow ?? null,
    theme: themeRow ?? null,
    sections: sectionRows,
    items: itemRows,
    media: mediaRows,
  };
}

export async function seedDatabase(): Promise<void> {
  runMigrations();
  const db = getDb();
  const now = new Date();

  const existingSettings = await db.select().from(schema.siteSettings).limit(1);
  if (existingSettings.length === 0) {
    await db.insert(schema.siteSettings).values({
      id: SEED_SETTINGS.id,
      name: SEED_SETTINGS.name,
      tagline: SEED_SETTINGS.tagline,
      rotatingRolesJson: JSON.stringify(SEED_SETTINGS.rotatingRoles),
      summary: SEED_SETTINGS.summary,
      email: SEED_SETTINGS.email,
      phone: SEED_SETTINGS.phone,
      showPhonePublicly: SEED_SETTINGS.showPhonePublicly,
      location: SEED_SETTINGS.location,
      avatarMediaId: SEED_SETTINGS.avatarMediaId,
      resumeMediaId: SEED_SETTINGS.resumeMediaId,
      seoTitle: SEED_SETTINGS.seoTitle,
      seoDescription: SEED_SETTINGS.seoDescription,
      ogImageMediaId: SEED_SETTINGS.ogImageMediaId,
      faviconMediaId: SEED_SETTINGS.faviconMediaId,
      socialLinksJson: JSON.stringify(SEED_SETTINGS.socialLinks),
      navConfigJson: JSON.stringify(SEED_SETTINGS.navConfig),
      footerText: SEED_SETTINGS.footerText,
      maintenanceMode: SEED_SETTINGS.maintenanceMode,
      turnstileEnabled: SEED_SETTINGS.turnstileEnabled,
      updatedAt: now,
    });
  }

  const existingTheme = await db.select().from(schema.theme).limit(1);
  if (existingTheme.length === 0) {
    await db.insert(schema.theme).values({
      ...SEED_THEME,
      updatedAt: now,
    });
  }

  const sectionIdByKey = new Map<string, string>();
  const registryEntries = getAllSectionRegistryEntries();

  for (const entry of registryEntries) {
    const existing = await db
      .select()
      .from(schema.sections)
      .where(eq(schema.sections.key, entry.key))
      .limit(1);

    if (existing.length === 0) {
      const id = `sec-${entry.key}`;
      sectionIdByKey.set(entry.key, id);
      const content = SEED_SECTION_CONTENT[entry.key] ?? {};
      await db.insert(schema.sections).values({
        id,
        key: entry.key,
        title: entry.defaultTitle,
        subtitle: entry.defaultSubtitle,
        navLabel: entry.defaultNavLabel,
        enabled: entry.defaultEnabled,
        sortOrder: entry.defaultOrder,
        layoutVariant: entry.layoutVariants[0] ?? "default",
        sectionType: "builtin",
        customBlockType: null,
        contentJson: JSON.stringify(content),
        isSeeded: true,
        updatedAt: now,
      });
    } else {
      sectionIdByKey.set(entry.key, existing[0]!.id);
    }
  }

  for (const item of SEED_ITEMS) {
    const sectionId = sectionIdByKey.get(item.sectionKey);
    if (!sectionId) continue;
    const existingItem = await db
      .select()
      .from(schema.sectionItems)
      .where(eq(schema.sectionItems.id, item.id))
      .limit(1);

    if (existingItem.length === 0) {
      await db.insert(schema.sectionItems).values({
        id: item.id,
        sectionId,
        slug: item.slug,
        title: item.title,
        subtitle: item.subtitle,
        description: item.description,
        metadataJson: JSON.stringify(item.metadata),
        visible: item.visible,
        sortOrder: item.sortOrder,
        updatedAt: now,
      });
    }
  }

  // Ensure initial published snapshot exists on first seed
  const existingPublished = await db.select().from(schema.publishedSnapshot).limit(1);
  if (existingPublished.length === 0) {
    const payload = await buildPublishedPayloadFromDraft();
    await db.insert(schema.publishedSnapshot).values({
      id: 1,
      payloadJson: JSON.stringify(payload),
      publishedAt: now,
      publishedByEmail: "system@seed",
    });
  }
}

export async function resetSectionToSeed(sectionKey: BuiltinSectionKey): Promise<void> {
  const db = getDb();
  const entry = getAllSectionRegistryEntries().find((e) => e.key === sectionKey);
  if (!entry) throw new Error(`Unknown built-in section: ${sectionKey}`);

  const now = new Date();
  const [sec] = await db
    .select()
    .from(schema.sections)
    .where(eq(schema.sections.key, sectionKey))
    .limit(1);

  const sectionId = sec?.id ?? `sec-${entry.key}`;
  const content = SEED_SECTION_CONTENT[entry.key] ?? {};

  if (!sec) {
    await db.insert(schema.sections).values({
      id: sectionId,
      key: entry.key,
      title: entry.defaultTitle,
      subtitle: entry.defaultSubtitle,
      navLabel: entry.defaultNavLabel,
      enabled: entry.defaultEnabled,
      sortOrder: entry.defaultOrder,
      layoutVariant: entry.layoutVariants[0] ?? "default",
      sectionType: "builtin",
      customBlockType: null,
      contentJson: JSON.stringify(content),
      isSeeded: true,
      updatedAt: now,
    });
  } else {
    await db
      .update(schema.sections)
      .set({
        title: entry.defaultTitle,
        subtitle: entry.defaultSubtitle,
        navLabel: entry.defaultNavLabel,
        enabled: entry.defaultEnabled,
        layoutVariant: entry.layoutVariants[0] ?? "default",
        contentJson: JSON.stringify(content),
        updatedAt: now,
      })
      .where(eq(schema.sections.id, sectionId));
  }

  await db.delete(schema.sectionItems).where(eq(schema.sectionItems.sectionId, sectionId));

  const seedItemsForSection = SEED_ITEMS.filter((i) => i.sectionKey === sectionKey);
  for (const item of seedItemsForSection) {
    await db.insert(schema.sectionItems).values({
      id: item.id,
      sectionId,
      slug: item.slug,
      title: item.title,
      subtitle: item.subtitle,
      description: item.description,
      metadataJson: JSON.stringify(item.metadata),
      visible: item.visible,
      sortOrder: item.sortOrder,
      updatedAt: now,
    });
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log("Database seeded idempotently.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to seed database:", err);
      process.exit(1);
    });
}
