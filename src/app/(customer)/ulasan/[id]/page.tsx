"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Star, Loader2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ImageUploadButton } from "@/components/shared/CategoryIcons";
import { formatRupiah } from "@/lib/format";

const REVIEW_TAGS = [
  "Tepat waktu",
  "Rapi",
  "Ramah",
  "Harga sesuai",
  "Hasil bersih",
  "Jujur",
];

export default function UlasanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { notify, refreshSession } = useApp();

  const [booking, setBooking] = useState<{
    bookingCode: string;
    totalPrice: number;
    provider: { workshopName: string; avgRating: number };
    serviceItem: { name: string };
  } | null>(null);
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(["Tepat waktu", "Rapi"]);
  const [comment, setComment] = useState("");
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/v1/bookings/${id}`)
      .then((r) => r.json())
      .then((d) => setBooking(d.booking || null))
      .catch(() => {});
  }, [id]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/bookings/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          tags: selectedTags,
          comment,
          mediaUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal mengirim ulasan", "error");
        return;
      }
      await refreshSession();
      notify(`Terima kasih! Ulasan tersimpan & Anda mendapat +${data.bonusPoints} poin!`, "success");
      router.push("/beranda");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <form data-tour="ulasan-form" onSubmit={handleSubmit} className="md:col-span-7 rr-card p-6 space-y-4 text-center">
        <div className="w-16 h-16 rounded-full mx-auto bg-emerald-100 text-emerald-700 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <h1 className="text-xl font-black text-[#0F172A]">Pesanan telah tuntas!</h1>
          <p className="text-xs text-[#475569] mt-1">
            Bagaimana layanan{" "}
            <strong>{booking?.provider.workshopName || "teknisi kami"}</strong>?
          </p>
        </div>

        {/* Interactive 5-Star Rating */}
        <div className="flex justify-center gap-2 py-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setRating(s)}
              aria-label={`${s} bintang`}
              className="cursor-pointer transition hover:scale-110"
            >
              <Star
                className={`w-10 h-10 ${
                  s <= rating
                    ? "fill-[#B86B35] text-[#EA580C]"
                    : "fill-transparent text-[#D6C8B8]"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Selectable Structured Quality Tags */}
        <div className="text-left space-y-1.5">
          <label className="text-xs font-bold text-[#0F172A]">
            Pilih aspek yang paling berkesan:
          </label>
          <div className="flex flex-wrap gap-1.5">
            {REVIEW_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                    active
                      ? "bg-[#1D4ED8] text-white border-[#0284C7]"
                      : "bg-[#F1F5F9] text-[#0F172A] border-[rgba(15,23,42,0.09)]"
                  }`}
                >
                  {active ? "✓ " : ""}
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Ceritakan pengalaman Anda (opsional)..."
          className="rr-input text-xs text-left"
        />

        <div className="text-left space-y-2">
          <ImageUploadButton
            label="Tambah foto hasil kerja (+40 poin)"
            prefix="review"
            onUploaded={(url) => setMediaUrls((prev) => [...prev, url])}
          />
          {mediaUrls.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {mediaUrls.map((url) => (
                <img
                  key={url}
                  src={url}
                  alt="Foto ulasan"
                  className="w-16 h-16 rounded-xl object-cover border border-[rgba(15,23,42,0.09)]"
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rr-btn-primary w-full py-3 text-sm inline-flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          Kirim Ulasan
        </button>

        <Link href="/beranda" className="block text-xs font-bold text-[#475569] underline">
          Nanti saja
        </Link>
      </form>

      <div className="md:col-span-5 rr-card p-5 space-y-3 text-xs">
        <h2 className="text-sm font-semibold text-[#0F172A]">Ringkasan Pesanan</h2>
        {booking ? (
          <>
            <div className="flex justify-between">
              <span className="text-[#475569]">Kode</span>
              <strong className="font-mono">#{booking.bookingCode}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">Layanan</span>
              <strong>{booking.serviceItem.name}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">Mitra</span>
              <strong>{booking.provider.workshopName}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">Total</span>
              <strong>{formatRupiah(booking.totalPrice)}</strong>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold pt-2 border-t border-[#F1F5F9]">
              <span>Garansi aktif</span>
              <span>7 hari</span>
            </div>
          </>
        ) : (
          <p className="text-[#475569]">Memuat detail pesanan...</p>
        )}
      </div>
    </div>
  );
}
