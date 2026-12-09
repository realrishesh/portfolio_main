import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getEnv } from "@/lib/env";

const SAFE_FILENAME_REGEX = /^[a-f0-9-]+\.(png|jpg|webp|avif|pdf)$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  if (!SAFE_FILENAME_REGEX.test(filename)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const db = getDb();
  const [asset] = await db
    .select()
    .from(schema.media)
    .where(eq(schema.media.filename, filename))
    .limit(1);

  if (!asset) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const uploadDir = path.resolve(getEnv().UPLOAD_DIR);
  const filePath = path.join(uploadDir, path.basename(asset.filename));

  try {
    const fileBuffer = await fs.readFile(filePath);
    const headers = new Headers();
    headers.set("Content-Type", asset.mimeType);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Content-Security-Policy", "default-src 'none'; sandbox");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    if (asset.mimeType === "application/pdf") {
      headers.set(
        "Content-Disposition",
        `inline; filename="${asset.originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
      );
    }
    return new NextResponse(fileBuffer, { status: 200, headers });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
