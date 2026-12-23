"use client";

import React, { useRef, useState } from "react";
import {
  Sparkles,
  Zap,
  Droplets,
  AirVent,
  Hammer,
  Armchair,
  Upload,
  Loader2,
  Camera,
} from "lucide-react";

export function CategoryIcon({
  slug,
  className = "w-6 h-6",
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case "kebersihan":
      return <Sparkles className={className} />;
    case "listrik":
      return <Zap className={className} />;
    case "air":
      return <Droplets className={className} />;
    case "elektronik":
      return <AirVent className={className} />;
    case "bangunan":
      return <Hammer className={className} />;
    case "perabotan":
      return <Armchair className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

/**
 * Resizes and compresses large smartphone/desktop photos client-side before upload.
 * For avatars, produces a crisp center-cropped 360x360 JPEG (~20-45 KB) that uploads
 * instantly and persists cleanly as an inline Data URL across local & Vercel environments.
 */
async function prepareImageForUpload(file: File, isAvatar: boolean): Promise<File> {
  if (typeof window === "undefined" || file.type === "image/gif") return file;

  return new Promise<File>((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }

        if (isAvatar) {
          const target = 360;
          canvas.width = target;
          canvas.height = target;
          const side = Math.min(img.naturalWidth, img.naturalHeight);
          const sx = (img.naturalWidth - side) / 2;
          const sy = (img.naturalHeight - side) / 2;
          ctx.drawImage(img, sx, sy, side, side, 0, 0, target, target);
        } else {
          const maxDim = 1200;
          let w = img.naturalWidth;
          let h = img.naturalHeight;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          canvas.width = w;
          canvas.height = h;
          ctx.drawImage(img, 0, 0, w, h);
        }

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              resolve(file);
              return;
            }
            const baseName = (file.name || "photo").replace(/\.[^.]+$/, "");
            resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
          },
          "image/jpeg",
          isAvatar ? 0.86 : 0.82
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export function ImageUploadButton({
  label = "Unggah Foto",
  prefix = "evidence",
  onUploaded,
  className = "",
  variant = "button",
}: {
  label?: string;
  prefix?: string;
  onUploaded: (url: string) => void | Promise<void>;
  className?: string;
  variant?: "button" | "camera-pill";
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    if (!rawFile.type.startsWith("image/") && !/\.(jpe?g|png|webp|gif|avif)$/i.test(rawFile.name)) {
      setError("Pilih file gambar (JPG, PNG, WebP).");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const processed = await prepareImageForUpload(rawFile, prefix === "avatar");
      const fd = new FormData();
      fd.append("file", processed);
      fd.append("prefix", prefix);
      const res = await fetch("/api/v1/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah foto.");
        return;
      }
      await onUploaded(data.url);
    } catch {
      setError("Koneksi gagal saat mengunggah foto.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={
          variant === "camera-pill"
            ? `inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 hover:bg-sky-100 px-3.5 py-2 text-xs font-semibold text-[#0F2744] cursor-pointer transition disabled:opacity-60 ${className}`
            : `inline-flex items-center gap-2 rounded-xl border border-dashed border-sky-300 bg-white hover:bg-sky-50/70 px-3.5 py-2 text-xs font-semibold text-[#0F2744] cursor-pointer transition disabled:opacity-60 ${className}`
        }
      >
        {uploading ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
        ) : variant === "camera-pill" ? (
          <Camera className="w-3.5 h-3.5 text-[#0284C7]" />
        ) : (
          <Upload className="w-4 h-4 text-[#0284C7]" />
        )}
        {uploading ? "Menyimpan..." : label}
      </button>
      {error && <p className="text-[11px] font-medium text-red-600 mt-1.5">{error}</p>}
    </div>
  );
}
