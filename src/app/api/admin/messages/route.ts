import { NextResponse } from "next/server";
import { desc, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { recordAuditLog } from "@/lib/audit";

function escapeCsvCell(value: string): string {
  // Guard against CSV formula injection in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  return withAdminAuth(request, async () => {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.messages)
      .orderBy(desc(schema.messages.createdAt));

    const url = new URL(request.url);
    if (url.searchParams.get("format") === "csv") {
      const header = ["ID", "Name", "Email", "Subject", "Message", "Read", "ReceivedAt"].join(",");
      const lines = rows.map((r) =>
        [
          escapeCsvCell(r.id),
          escapeCsvCell(r.name),
          escapeCsvCell(r.email),
          escapeCsvCell(r.subject),
          escapeCsvCell(r.body),
          escapeCsvCell(r.isRead ? "read" : "unread"),
          escapeCsvCell(new Date(r.createdAt).toISOString()),
        ].join(","),
      );
      const csv = [header, ...lines].join("\r\n");
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="portfolio-messages.csv"',
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    return NextResponse.json({ messages: rows });
  });
}

const bulkDeleteSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});

export async function DELETE(request: Request) {
  return withAdminAuth(
    request,
    async ({ session, ip }) => {
      const body = await request.json();
      const parsed = bulkDeleteSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid bulk delete payload" }, { status: 400 });
      }
      const db = getDb();
      await db
        .delete(schema.messages)
        .where(inArray(schema.messages.id, parsed.data.ids));

      await recordAuditLog({
        actorEmail: session.user.email,
        action: "bulk_delete_messages",
        targetType: "messages",
        details: { count: parsed.data.ids.length },
        ipAddress: ip,
      });

      return NextResponse.json({ ok: true });
    },
    { requireFresh: true },
  );
}
