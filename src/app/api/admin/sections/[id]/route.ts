import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { resetSectionToSeed } from "@/db/seed";
import { withAdminAuth } from "@/lib/admin-api";
import { sectionUpdateSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import type { BuiltinSectionKey } from "@/lib/section-registry";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = sectionUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid section payload" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(schema.sections)
      .where(eq(schema.sections.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }

    await db
      .update(schema.sections)
      .set({
        title: parsed.data.title,
        subtitle: parsed.data.subtitle,
        navLabel: parsed.data.navLabel,
        enabled: parsed.data.enabled,
        layoutVariant: parsed.data.layoutVariant,
        contentJson: JSON.stringify(parsed.data.content),
        updatedAt: new Date(),
      })
      .where(eq(schema.sections.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "update_section",
      targetType: "section",
      targetId: id,
      details: { key: existing.key, enabled: parsed.data.enabled },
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
      .from(schema.sections)
      .where(eq(schema.sections.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 });
    }
    if (existing.sectionType !== "custom") {
      return NextResponse.json(
        { error: "Built-in sections cannot be deleted; switch them OFF instead." },
        { status: 400 },
      );
    }

    await db.delete(schema.sections).where(eq(schema.sections.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "delete_custom_section",
      targetType: "section",
      targetId: id,
      details: { key: existing.key },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const { id } = await context.params;
    const url = new URL(request.url);
    if (url.searchParams.get("action") !== "reset") {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(schema.sections)
      .where(eq(schema.sections.id, id))
      .limit(1);

    if (!existing || existing.sectionType !== "builtin") {
      return NextResponse.json(
        { error: "Only built-in sections can be reset to seed." },
        { status: 400 },
      );
    }

    await resetSectionToSeed(existing.key as BuiltinSectionKey);

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "reset_section_to_seed",
      targetType: "section",
      targetId: id,
      details: { key: existing.key },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}
