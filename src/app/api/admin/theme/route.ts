import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { themeSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export async function PUT(request: Request) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const body = await request.json();
    const parsed = themeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid theme payload" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const db = getDb();
    await db
      .update(schema.theme)
      .set({
        defaultMode: d.defaultMode,
        primaryColor: d.primaryColor,
        accentColor: d.accentColor,
        surfaceColor: d.surfaceColor,
        fontHeading: d.fontHeading,
        fontBody: d.fontBody,
        fontMono: d.fontMono,
        borderRadius: d.borderRadius,
        backgroundStyle: d.backgroundStyle,
        threeDEnabled: d.threeDEnabled,
        threeDIntensity: d.threeDIntensity,
        threeDParticleCount: d.threeDParticleCount,
        threeDNodeColor: d.threeDNodeColor,
        threeDLineColor: d.threeDLineColor,
        animationLevel: d.animationLevel,
        cursorEffectEnabled: d.cursorEffectEnabled,
        updatedAt: new Date(),
      })
      .where(eq(schema.theme.id, 1));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "update_theme",
      targetType: "theme",
      targetId: "1",
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}
