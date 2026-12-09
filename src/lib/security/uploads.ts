import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export type AllowedUploadKind = "png" | "jpg" | "webp" | "avif" | "pdf";

const MIME_BY_KIND: Record<AllowedUploadKind, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  pdf: "application/pdf",
};

const EXT_BY_KIND: Record<AllowedUploadKind, string> = {
  png: ".png",
  jpg: ".jpg",
  webp: ".webp",
  avif: ".avif",
  pdf: ".pdf",
};

/**
 * Inspect magic bytes directly instead of trusting client MIME type or filename extension.
 * Rejects SVG and unknown binary formats.
 */
export function detectMagicFileKind(buffer: Buffer): AllowedUploadKind | null {
  if (buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return "avif";
    }
  }

  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "pdf";
  }

  return null;
}

export interface ProcessedUpload {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  isResume: boolean;
}

export async function processAndStoreUpload(
  rawBuffer: Buffer,
  uploadDir: string,
  options: { isResume?: boolean } = {},
): Promise<ProcessedUpload> {
  if (rawBuffer.byteLength === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (rawBuffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error("File exceeds the 5 MB upload limit.");
  }

  const kind = detectMagicFileKind(rawBuffer);
  if (!kind) {
    throw new Error("Unsupported file type. Allowed: PNG, JPG, WebP, AVIF, and PDF.");
  }

  await fs.mkdir(uploadDir, { recursive: true });
  const id = crypto.randomUUID();

  if (kind === "pdf") {
    const filename = `${id}${EXT_BY_KIND.pdf}`;
    const targetPath = path.join(uploadDir, filename);
    await fs.writeFile(targetPath, rawBuffer, { mode: 0o644 });
    return {
      id,
      filename,
      mimeType: MIME_BY_KIND.pdf,
      sizeBytes: rawBuffer.byteLength,
      width: null,
      height: null,
      isResume: options.isResume ?? true,
    };
  }

  // Re-encode images with sharp to strip EXIF/metadata and verify valid raster dimensions
  let pipeline = sharp(rawBuffer, { failOn: "error" }).rotate();
  const meta = await pipeline.metadata();
  if (meta.width && meta.width > 2400) {
    pipeline = pipeline.resize({ width: 2400, withoutEnlargement: true });
  }

  let outputBuffer: Buffer;
  let outputKind: AllowedUploadKind = kind;

  if (kind === "png") {
    outputBuffer = await pipeline.png({ compressionLevel: 9 }).toBuffer();
  } else if (kind === "jpg") {
    outputBuffer = await pipeline.jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  } else if (kind === "avif") {
    outputBuffer = await pipeline.avif({ quality: 72 }).toBuffer();
  } else {
    outputKind = "webp";
    outputBuffer = await pipeline.webp({ quality: 86 }).toBuffer();
  }

  const outMeta = await sharp(outputBuffer).metadata();
  const filename = `${id}${EXT_BY_KIND[outputKind]}`;
  const targetPath = path.join(uploadDir, filename);
  await fs.writeFile(targetPath, outputBuffer, { mode: 0o644 });

  return {
    id,
    filename,
    mimeType: MIME_BY_KIND[outputKind],
    sizeBytes: outputBuffer.byteLength,
    width: outMeta.width ?? null,
    height: outMeta.height ?? null,
    isResume: false,
  };
}
