import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { sectionItemPatchSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = sectionItemPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid item update payload" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(schema.sectionItems)
      .where(eq(schema.sectionItems.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const d = parsed.data;
    await db
      .update(schema.sectionItems)
      .set({
        slug: d.slug !== undefined ? d.slug : existing.slug,
        title: d.title !== undefined ? d.title : existing.title,
        subtitle: d.subtitle !== undefined ? d.subtitle : existing.subtitle,
        description: d.description !== undefined ? d.description : existing.description,
        metadataJson:
          d.metadata !== undefined ? JSON.stringify(d.metadata) : existing.metadataJson,
        visible: d.visible !== undefined ? d.visible : existing.visible,
        sortOrder: d.sortOrder !== undefined ? d.sortOrder : existing.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(schema.sectionItems.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "update_section_item",
      targetType: "section_item",
      targetId: id,
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const { id } = await context.params;
    const db = getDb();
    const [existing] = await db
      .select()
      .from(schema.sectionItems)
      .where(eq(schema.sectionItems.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    await db.delete(schema.sectionItems).where(eq(schema.sectionItems.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "delete_section_item",
      targetType: "section_item",
      targetId: id,
      details: { title: existing.title },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}
