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

export function ImageUploadButton({
  label = "Unggah Foto",
  prefix = "evidence",
  onUploaded,
  className = "",
}: {
  label?: string;
  prefix?: string;
  onUploaded: (url: string) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("prefix", prefix);
      const res = await fetch("/api/v1/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah foto.");
        return;
      }
      onUploaded(data.url);
    } catch {
      setError("Koneksi gagal saat unggah.");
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
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className={`inline-flex items-center gap-2 rounded-xl border border-dashed border-[rgba(184,107,53,0.3)] bg-white hover:bg-orange-50/40 px-3.5 py-2 text-xs font-bold text-[#0F172A] cursor-pointer transition ${className}`}
      >
        {uploading ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
        ) : (
          <Upload className="w-4 h-4 text-[#1D4ED8]" />
        )}
        {uploading ? "Mengunggah..." : label}
      </button>
      {error && <p className="text-[11px] text-red-700 mt-1">{error}</p>}
    </div>
  );
}
