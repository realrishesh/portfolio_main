import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { getAllowedAdminEmails } from "@/lib/env";
import { getDraftPortfolio, hasUnpublishedChanges } from "@/lib/portfolio-data";

export async function GET(request: Request) {
  return withAdminAuth(request, async ({ session }) => {
    const db = getDb();
    const draft = await getDraftPortfolio(true);
    const unpublished = await hasUnpublishedChanges();
    const allMessages = await db
      .select()
      .from(schema.messages)
      .orderBy(desc(schema.messages.createdAt));
    const unreadCount = allMessages.filter((m) => !m.isRead).length;

    const revisionRows = await db
      .select({
        id: schema.revisions.id,
        label: schema.revisions.label,
        createdByEmail: schema.revisions.createdByEmail,
        createdAt: schema.revisions.createdAt,
      })
      .from(schema.revisions)
      .orderBy(desc(schema.revisions.createdAt))
      .limit(20);

    const auditRows = await db
      .select()
      .from(schema.auditLog)
      .orderBy(desc(schema.auditLog.createdAt))
      .limit(50);

    const loginRows = await db
      .select()
      .from(schema.loginHistory)
      .orderBy(desc(schema.loginHistory.createdAt))
      .limit(30);

    const activeSessions = await db
      .select({
        id: schema.session.id,
        ipAddress: schema.session.ipAddress,
        userAgent: schema.session.userAgent,
        createdAt: schema.session.createdAt,
        updatedAt: schema.session.updatedAt,
        expiresAt: schema.session.expiresAt,
      })
      .from(schema.session)
      .where(eq(schema.session.userId, session.user.id))
      .orderBy(desc(schema.session.updatedAt));

    return NextResponse.json({
      user: session.user,
      isFreshLogin: session.isFreshLogin,
      allowlistedEmails: getAllowedAdminEmails(),
      draft,
      unpublishedChanges: unpublished,
      stats: {
        unreadMessages: unreadCount,
        totalMessages: allMessages.length,
        enabledSections: draft.sections.filter((s) => s.enabled).length,
        totalSections: draft.sections.length,
        mediaCount: Object.keys(draft.mediaMap).length,
      },
      messages: allMessages,
      revisions: revisionRows,
      auditLog: auditRows,
      loginHistory: loginRows,
      activeSessions,
      currentSessionId: session.session.id,
    });
  });
}
