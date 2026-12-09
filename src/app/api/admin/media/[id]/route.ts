import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { getEnv } from "@/lib/env";
import { mediaMetaPatchSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = mediaMetaPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid media metadata" },
        { status: 400 },
      );
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(schema.media)
      .where(eq(schema.media.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    await db
      .update(schema.media)
      .set({
        altText: parsed.data.altText,
        originalName: parsed.data.originalName ?? existing.originalName,
      })
      .where(eq(schema.media.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "update_media_meta",
      targetType: "media",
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
      .from(schema.media)
      .where(eq(schema.media.id, id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    const uploadDir = path.resolve(getEnv().UPLOAD_DIR);
    const filePath = path.join(uploadDir, path.basename(existing.filename));
    await fs.unlink(filePath).catch(() => {});

    // Clear dangling references in site_settings before deleting media row
    await db
      .update(schema.siteSettings)
      .set({ avatarMediaId: null })
      .where(eq(schema.siteSettings.avatarMediaId, id));
    await db
      .update(schema.siteSettings)
      .set({ resumeMediaId: null })
      .where(eq(schema.siteSettings.resumeMediaId, id));
    await db
      .update(schema.siteSettings)
      .set({ ogImageMediaId: null })
      .where(eq(schema.siteSettings.ogImageMediaId, id));
    await db
      .update(schema.siteSettings)
      .set({ faviconMediaId: null })
      .where(eq(schema.siteSettings.faviconMediaId, id));

    await db.delete(schema.media).where(eq(schema.media.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "delete_media",
      targetType: "media",
      targetId: id,
      details: { filename: existing.filename },
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}
