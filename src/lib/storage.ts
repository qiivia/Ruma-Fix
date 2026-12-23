import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function saveUploadedFile(file: File, prefix = "img"): Promise<string> {
  if (!ALLOWED_MIME.has(file.type)) {
    throw new Error("Format file tidak didukung. Gunakan JPG, PNG, atau WebP.");
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("Ukuran file maksimal 5 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // On read-only serverless platforms (e.g. Vercel), encode directly as a Data URL
  if (process.env.VERCEL === "1" || process.env.READONLY_FS === "1") {
    return `data:${file.type};base64,${buffer.toString("base64")}`;
  }

  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "png";
  const safePrefix = prefix.replace(/[^a-z0-9_-]/gi, "");
  const filename = `${safePrefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), buffer);
    return `/uploads/${filename}`;
  } catch {
    // Graceful fallback if filesystem is read-only
    return `data:${file.type};base64,${buffer.toString("base64")}`;
  }
}
