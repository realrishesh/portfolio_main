import { NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/admin-api";
import { publishDraftToLive } from "@/lib/portfolio-data";

export async function POST(request: Request) {
  return withAdminAuth(request, async ({ session, ip }) => {
    let label = "Published from admin";
    try {
      const body = (await request.json()) as { label?: string };
      if (body?.label && typeof body.label === "string") {
        label = body.label.trim().slice(0, 120) || label;
      }
    } catch {
      // empty body allowed
    }

    const res = await publishDraftToLive(session.user.email, label, ip);
    return NextResponse.json({ ok: true, ...res });
  });
}
