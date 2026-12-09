import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { recordAuditLog } from "@/lib/audit";

const securityActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("sign-out-everywhere") }),
  z.object({ action: z.literal("revoke-session"), sessionId: z.string().min(1) }),
]);

export async function POST(request: Request) {
  return withAdminAuth(
    request,
    async ({ session, ip }) => {
      const body = await request.json();
      const parsed = securityActionSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid security action" }, { status: 400 });
      }

      const db = getDb();
      if (parsed.data.action === "sign-out-everywhere") {
        await db.delete(schema.session).where(eq(schema.session.userId, session.user.id));
        await recordAuditLog({
          actorEmail: session.user.email,
          action: "sign_out_everywhere",
          targetType: "session",
          ipAddress: ip,
        });
        return NextResponse.json({ ok: true, signedOutCurrent: true });
      }

      await db
        .delete(schema.session)
        .where(
          and(
            eq(schema.session.id, parsed.data.sessionId),
            eq(schema.session.userId, session.user.id),
          ),
        );

      await recordAuditLog({
        actorEmail: session.user.email,
        action: "revoke_session",
        targetType: "session",
        targetId: parsed.data.sessionId,
        ipAddress: ip,
      });

      return NextResponse.json({
        ok: true,
        signedOutCurrent: parsed.data.sessionId === session.session.id,
      });
    },
    { requireFresh: true },
  );
}
