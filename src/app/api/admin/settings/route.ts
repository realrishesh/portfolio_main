import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { siteSettingsSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

export async function PUT(request: Request) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const body = await request.json();
    const parsed = siteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings payload" },
        { status: 400 },
      );
    }

    const d = parsed.data;
    const db = getDb();
    await db
      .update(schema.siteSettings)
      .set({
        name: d.name,
        tagline: d.tagline,
        rotatingRolesJson: JSON.stringify(d.rotatingRoles),
        summary: d.summary,
        email: d.email,
        phone: d.phone,
        showPhonePublicly: d.showPhonePublicly,
        location: d.location,
        avatarMediaId: d.avatarMediaId ?? null,
        resumeMediaId: d.resumeMediaId ?? null,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        ogImageMediaId: d.ogImageMediaId ?? null,
        faviconMediaId: d.faviconMediaId ?? null,
        socialLinksJson: JSON.stringify(d.socialLinks),
        navConfigJson: JSON.stringify(d.navConfig),
        footerText: d.footerText,
        maintenanceMode: d.maintenanceMode,
        turnstileEnabled: d.turnstileEnabled,
        updatedAt: new Date(),
      })
      .where(eq(schema.siteSettings.id, 1));

    await recordAuditLog({
      actorEmail: session.user.email,
      action: "update_settings",
      targetType: "site_settings",
      targetId: "1",
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true });
  });
}
