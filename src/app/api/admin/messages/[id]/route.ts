import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { recordAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  isRead: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status payload" }, { status: 400 });
    }

    const db = getDb();
    await db
      .update(schema.messages)
      .set({ isRead: parsed.data.isRead })
      .where(eq(schema.messages.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: parsed.data.isRead ? "mark_message_read" : "mark_message_unread",
      targetType: "message",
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
    await db.delete(schema.messages).where(eq(schema.messages.id, id));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "delete_message",
      targetType: "message",
      targetId: id,
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}
