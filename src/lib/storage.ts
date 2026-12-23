import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

const MAX_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB raw cap
const INLINE_DATA_URL_THRESHOLD = 450 * 1024; // 450 KB -> inline Data URL (works everywhere incl. next start & Vercel)

function resolveMimeType(file: File): string {
  const rawType = (file.type || "").toLowerCase().trim();
  if (ALLOWED_MIME.has(rawType)) {
    return rawType === "image/jpg" ? "image/jpeg" : rawType;
  }
  const ext = (file.name || "").split(".").pop()?.toLowerCase() || "";
  if (ext && EXT_TO_MIME[ext]) {
    return EXT_TO_MIME[ext];
  }
  return "";
}

export async function saveUploadedFile(file: File, prefix = "img"): Promise<string> {
  const mime = resolveMimeType(file);
  if (!mime) {
    throw new Error("Format file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.");
  }
  if (file.size > MAX_SIZE_BYTES) {
    throw new Error("Ukuran file maksimal 8 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // Inline Data URL for avatars, compact images, or read-only serverless platforms (Vercel).
  // Avoids Next.js production `public/` runtime 404s and persists cleanly in PostgreSQL.
  if (
    prefix === "avatar" ||
    buffer.length <= INLINE_DATA_URL_THRESHOLD ||
    process.env.VERCEL === "1" ||
    process.env.READONLY_FS === "1"
  ) {
    return `data:${mime};base64,${buffer.toString("base64")}`;
  }

  const ext = mime.split("/")[1]?.replace("jpeg", "jpg") || "png";
  const safePrefix = prefix.replace(/[^a-z0-9_-]/gi, "") || "img";
  const filename = `${safePrefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), buffer);
    return `/api/v1/uploads/${filename}`;
  } catch {
    return `data:${mime};base64,${buffer.toString("base64")}`;
  }
}
