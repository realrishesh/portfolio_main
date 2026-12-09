import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { sectionItemInputSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const body = await request.json();
    const parsed = sectionItemInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid item payload" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [section] = await db
      .select()
      .from(schema.sections)
      .where(eq(schema.sections.id, parsed.data.sectionId))
      .limit(1);

    if (!section) {
      return NextResponse.json({ error: "Parent section not found" }, { status: 404 });
    }

    const existingItems = await db
      .select({ sortOrder: schema.sectionItems.sortOrder })
      .from(schema.sectionItems)
      .where(eq(schema.sectionItems.sectionId, section.id));

    const maxOrder = existingItems.reduce((m, x) => Math.max(m, x.sortOrder), -1);
    const id = `item-${crypto.randomUUID().slice(0, 12)}`;
    const slug = parsed.data.slug || slugify(parsed.data.title) || id;

    await db.insert(schema.sectionItems).values({
      id,
      sectionId: section.id,
      slug,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle ?? "",
      description: parsed.data.description ?? "",
      metadataJson: JSON.stringify(parsed.data.metadata ?? {}),
      visible: parsed.data.visible,
      sortOrder: parsed.data.sortOrder ?? maxOrder + 1,
      updatedAt: new Date(),
    });

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "create_section_item",
      targetType: "section_item",
      targetId: id,
      details: { sectionKey: section.key, title: parsed.data.title },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true, id }, { status: 201 });
  });
}
