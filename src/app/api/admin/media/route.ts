import path from "node:path";
import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { withAdminAuth } from "@/lib/admin-api";
import { getEnv } from "@/lib/env";
import { MAX_UPLOAD_BYTES, processAndStoreUpload } from "@/lib/security/uploads";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request: Request) {
  return withAdminAuth(request, async () => {
    const db = getDb();
    const assets = await db
      .select()
      .from(schema.media)
      .orderBy(desc(schema.media.createdAt));
    return NextResponse.json({ media: assets });
  });
}

export async function POST(request: Request) {
  return withAdminAuth(request, async ({ session, ip }) => {
    const contentLength = Number(request.headers.get("content-length") || "0");
    if (contentLength > MAX_UPLOAD_BYTES + 65536) {
      return NextResponse.json(
        { error: "File exceeds the 5 MB upload cap." },
        { status: 413 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") || "").trim().slice(0, 300);
    const isResume = String(formData.get("isResume") || "") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 5 MB upload cap." },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    try {
      const uploadDir = path.resolve(getEnv().UPLOAD_DIR);
      const processed = await processAndStoreUpload(buffer, uploadDir, { isResume });
      const db = getDb();

      await db.insert(schema.media).values({
        id: processed.id,
        filename: processed.filename,
        originalName: file.name.slice(0, 180) || processed.filename,
        mimeType: processed.mimeType,
        sizeBytes: processed.sizeBytes,
        width: processed.width,
        height: processed.height,
        altText,
        isResume: processed.isResume,
        createdAt: new Date(),
      });

      await recordAuditLog({
        actorEmail: session.user.email,
        action: "upload_media",
        targetType: "media",
        targetId: processed.id,
        details: { mimeType: processed.mimeType, sizeBytes: processed.sizeBytes },
        ipAddress: ip,
      });

      return NextResponse.json({ ok: true, asset: processed }, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Upload failed" },
        { status: 400 },
      );
    }
  });
}
