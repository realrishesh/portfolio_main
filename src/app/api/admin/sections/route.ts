import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { createCustomSectionSchema, sectionReorderSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const body = await request.json();
    const parsed = createCustomSectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid custom section payload" },
        { status: 400 },
      );
    }

    const db = getDb();
    const existing = await db.select({ sortOrder: schema.sections.sortOrder }).from(schema.sections);
    const maxOrder = existing.reduce((max, s) => Math.max(max, s.sortOrder), 0);

    const id = `sec-custom-${crypto.randomUUID().slice(0, 8)}`;
    const key = `custom-${slugify(parsed.data.title) || "section"}-${crypto.randomUUID().slice(0, 4)}`;

    await db.insert(schema.sections).values({
      id,
      key,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle ?? "",
      navLabel: parsed.data.navLabel,
      enabled: parsed.data.enabled,
      sortOrder: maxOrder + 1,
      layoutVariant: parsed.data.customBlockType,
      sectionType: "custom",
      customBlockType: parsed.data.customBlockType,
      contentJson: JSON.stringify({ markdown: "" }),
      isSeeded: false,
      updatedAt: new Date(),
    });

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "create_custom_section",
      targetType: "section",
      targetId: id,
      details: { key, customBlockType: parsed.data.customBlockType },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true, id, key }, { status: 201 });
  });
}

export async function PATCH(request: Request) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const body = await request.json();
    const parsed = sectionReorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reorder payload" }, { status: 400 });
    }

    const db = getDb();
    const now = new Date();
    for (let i = 0; i < parsed.data.orderedIds.length; i++) {
      const id = parsed.data.orderedIds[i]!;
      await db
        .update(schema.sections)
        .set({ sortOrder: i, updatedAt: now })
        .where(eq(schema.sections.id, id));
    }

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "reorder_sections",
      targetType: "sections",
      details: { count: parsed.data.orderedIds.length },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}
