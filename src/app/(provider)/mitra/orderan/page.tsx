"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  MapPin,
  Camera,
  PlusCircle,
  CheckCircle2,
  ArrowRight,
  Lock,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ImageUploadButton } from "@/components/shared/CategoryIcons";
import { readClientCache, writeClientCache, clearClientCache } from "@/lib/client-cache";
import { formatRupiah, formatDistance, formatBookingStatus } from "@/lib/format";

interface ProviderOrder {
  id: string;
  bookingCode: string;
  status: string;
  scheduledDate: string;
  scheduledSlot: string;
  basePrice: number;
  approvedAddonsTotal: number;
  totalPrice: number;
  paymentMethod: string;
  customerNotes: string | null;
  distanceKm: number;
  customer: { fullName: string; phone: string | null };
  serviceItem: { name: string };
  address: {
    label: string;
    district: string;
    city: string;
    fullAddress: string;
    pinUnlocked: boolean;
  };
  payment: { escrowStatus: string } | null;
  addons: {
    id: string;
    title: string;
    description: string;
    amount: number;
    status: string;
  }[];
  evidences: {
    id: string;
    phase: "BEFORE" | "AFTER" | "ADDON" | "WARRANTY";
    imageUrl?: string;
  }[];
}

function makeDemoPhotoDataUrl(label: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340" viewBox="0 0 520 340">
    <rect width="520" height="340" rx="20" fill="${accent}"/>
    <rect x="24" y="24" width="472" height="292" rx="16" fill="#FFFFFF" opacity="0.9"/>
    <text x="260" y="155" text-anchor="middle" font-family="Inter,Arial" font-size="24" font-weight="800" fill="#0F172A">${label}</text>
    <text x="260" y="195" text-anchor="middle" font-family="Inter,Arial" font-size="15" fill="#475569">Dokumentasi Teknisi Terverifikasi · RawatRumah</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function MitraOrderanPage() {
  const { user, notify } = useApp();
  const [tab, setTab] = useState<"all" | "new" | "active" | "done" | "claims">("all");
  const [orders, setOrders] = useState<ProviderOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Add-On Modal state
  const [addonBookingId, setAddonBookingId] = useState<string | null>(null);
  const [addonTitle, setAddonTitle] = useState("");
  const [addonDesc, setAddonDesc] = useState("");
  const [addonAmount, setAddonAmount] = useState("75000");
  const [addonPhoto, setAddonPhoto] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/provider/bookings?tab=${tab}`);
      if (res.ok) {
        const d = await res.json();
        if (user?.id) writeClientCache(`rr:mitra-orders:${user.id}:${tab}`, d.bookings || []);
        setOrders(d.bookings || []);
      }
    } finally {
      setLoading(false);
    }
  }, [tab, user?.id]);

  useEffect(() => {
    if (user?.role === "PROVIDER") {
      const cached = readClientCache<ProviderOrder[]>(
        `rr:mitra-orders:${user.id}:${tab}`,
        60_000
      );
      if (cached) {
        setOrders(cached);
        setLoading(false);
      }
      load();
    } else {
      setLoading(false);
    }
  }, [user?.id, user?.role, tab, load]);

  const advanceStage = async (
    bookingId: string,
    nextStatus: "SCHEDULED" | "ON_THE_WAY" | "IN_PROGRESS" | "INSPECTION" | "CANCELLED"
  ) => {
    setBusyId(bookingId);
    try {
      const res = await fetch(`/api/v1/provider/bookings/${bookingId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal memperbarui tahap", "error");
        return;
      }
      notify(`Status pesanan diperbarui ke "${formatBookingStatus(nextStatus)}".`, "success");
      clearClientCache();
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const attachEvidence = async (
    bookingId: string,
    phase: "BEFORE" | "AFTER",
    imageUrl: string
  ) => {
    setBusyId(bookingId);
    try {
      const res = await fetch(`/api/v1/provider/bookings/${bookingId}/evidences`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase, imageUrl }),
      });
      if (!res.ok) {
        const d = await res.json();
        notify(d.error || "Gagal menyimpan foto bukti", "error");
        return;
      }
      notify(`Foto ${phase === "BEFORE" ? "Sebelum" : "Sesudah"} berhasil diunggah!`, "success");
      clearClientCache();
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmitAddon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addonBookingId) return;
    const proof =
      addonPhoto ||
      makeDemoPhotoDataUrl(`Bukti: ${addonTitle || "Komponen Tambahan"}`, "#F5E6C8");
    setBusyId(addonBookingId);
    try {
      const res = await fetch(`/api/v1/provider/bookings/${addonBookingId}/addons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: addonTitle,
          description: addonDesc,
          amount: Number(addonAmount),
          proofImageUrl: proof,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal mengajukan Add-On", "error");
        return;
      }
      notify("Pengajuan Add-On dikirim! Menunggu klik Setuju dari pelanggan.", "success");
      setAddonBookingId(null);
      setAddonTitle("");
      setAddonDesc("");
      setAddonPhoto("");
      clearClientCache();
      await load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black text-[#0F172A]">Manajemen Pesanan</h2>
        <p className="text-xs text-[#475569]">
          Perbarui progres pengerjaan secara bertahap, unggah dokumentasi Sebelum &amp; Sesudah, dan
          ajukan biaya tambahan material secara transparan.
        </p>
      </div>

      <div data-tour="mitra-orders-list" className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["all", "Semua"],
            ["new", "Permintaan Baru"],
            ["active", "Proses"],
            ["done", "Selesai"],
            ["claims", "Komplain / Batal"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold border transition-all cursor-pointer ${
              tab === k
                ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white border-transparent shadow-sm"
                : "bg-white text-[#334155] border-slate-200 hover:border-orange-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rr-card p-10 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rr-card p-8 text-center text-sm text-[#475569]">
          Belum ada order pada kategori ini.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const hasBefore = ord.evidences.some((e) => e.phase === "BEFORE");
            const hasAfter = ord.evidences.some((e) => e.phase === "AFTER");
            const pendingAddon = ord.addons.some((a) => a.status === "PENDING_APPROVAL");

            return (
              <div key={ord.id} className="rr-card p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#475569]">
                        #{ord.bookingCode}
                      </span>
                      <span className="rounded-full bg-sky-100 text-[#1D4ED8] px-2.5 py-0.5 text-[11px] font-semibold">
                        {formatBookingStatus(ord.status)}
                      </span>
                      <span className="rounded-full bg-[#F1F5F9] text-[#0F172A] px-2.5 py-0.5 text-[11px] font-bold">
                        {ord.paymentMethod === "CASH"
                          ? "COD Tunai"
                          : ord.paymentMethod === "VA_BCA"
                          ? "VA BCA Escrow"
                          : `${ord.paymentMethod} Escrow`}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#0F172A] mt-1">
                      {ord.serviceItem.name}
                    </h3>
                    <p className="text-xs text-[#475569]">
                      Pelanggan: <strong>{ord.customer.fullName}</strong> · {ord.scheduledDate},{" "}
                      {ord.scheduledSlot}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-black text-emerald-700">
                      {formatRupiah(ord.basePrice + ord.approvedAddonsTotal)}
                    </div>
                    <div className="text-[11px] text-[#475569]">
                      Estimasi jarak {formatDistance(ord.distanceKm)}
                    </div>
                  </div>
                </div>

                {/* Address Box (Shows Privacy Enforcement) */}
                <div className="rounded-2xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-3 text-xs flex items-start gap-2">
                  {ord.address.pinUnlocked ? (
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold text-[#0F172A]">
                      {ord.address.label} · {ord.address.district}, {ord.address.city}
                    </div>
                    <div className="text-[#0F172A]">{ord.address.fullAddress}</div>
                    {ord.customerNotes && (
                      <div className="text-[#475569] mt-1">Catatan: “{ord.customerNotes}”</div>
                    )}
                  </div>
                </div>

                {/* Add-On List if any */}
                {ord.addons.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#0F172A]">
                      Pengajuan Add-On Biaya:
                    </div>
                    {ord.addons.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl bg-white border border-[rgba(15,23,42,0.09)] px-3 py-2 text-xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <strong>{a.title}</strong> ({formatRupiah(a.amount)})
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            a.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-700"
                              : a.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-orange-50 text-amber-800"
                          }`}
                        >
                          {a.status === "APPROVED"
                            ? "✓ Disetujui Pelanggan"
                            : a.status === "REJECTED"
                            ? "Ditolak"
                            : "Menunggu Persetujuan"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Mandatory Before-After Photo Uploader during IN_PROGRESS */}
                {ord.status === "IN_PROGRESS" && (
                  <div className="rounded-2xl bg-white border border-[rgba(184,107,53,0.3)] p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                      <Camera className="w-4 h-4 text-[#1D4ED8]" />
                      Bukti Wajib Before–After (Syarat sebelum Cek Hasil &amp; otomatis jadi
                      Portofolio)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#F4F7FB] p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <strong>1. Foto Sebelum (Before)</strong>
                          {hasBefore && (
                            <span className="text-emerald-700 font-bold">✓ Terunggah</span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <ImageUploadButton
                            label="Upload Before"
                            prefix="before"
                            onUploaded={(url) => attachEvidence(ord.id, "BEFORE", url)}
                          />
                          {!hasBefore && (
                            <button
                              type="button"
                              onClick={() =>
                                attachEvidence(
                                  ord.id,
                                  "BEFORE",
                                  makeDemoPhotoDataUrl("Foto Sebelum Kerja", "#EBD9C6")
                                )
                              }
                              className="rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-2 text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" /> Gunakan Contoh
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F4F7FB] p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <strong>2. Foto Sesudah (After)</strong>
                          {hasAfter && (
                            <span className="text-emerald-700 font-bold">✓ Terunggah</span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <ImageUploadButton
                            label="Upload After"
                            prefix="after"
                            onUploaded={(url) => attachEvidence(ord.id, "AFTER", url)}
                          />
                          {!hasAfter && (
                            <button
                              type="button"
                              onClick={() =>
                                attachEvidence(
                                  ord.id,
                                  "AFTER",
                                  makeDemoPhotoDataUrl("Foto Hasil Selesai Rapi", "#DCEBDD")
                                )
                              }
                              className="rounded-xl bg-emerald-100 hover:brightness-95 px-3 py-2 text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" /> Gunakan Contoh
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step-by-step Action Bar */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F1F5F9]">
                  {ord.status === "PAID_WAITING_CONFIRM" && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === ord.id}
                        onClick={() => advanceStage(ord.id, "SCHEDULED")}
                        className="rr-btn-primary px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Terima Pesanan
                      </button>
                      <button
                        type="button"
                        disabled={busyId === ord.id}
                        onClick={() => advanceStage(ord.id, "CANCELLED")}
                        className="rr-btn-outline px-4 py-2.5 text-xs text-red-700"
                      >
                        Tolak Order
                      </button>
                    </>
                  )}

                  {ord.status === "SCHEDULED" && (
                    <button
                      type="button"
                      disabled={busyId === ord.id}
                      onClick={() => advanceStage(ord.id, "ON_THE_WAY")}
                      className="rr-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
                    >
                      Berangkat ke Lokasi <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {ord.status === "ON_THE_WAY" && (
                    <button
                      type="button"
                      disabled={busyId === ord.id}
                      onClick={() => advanceStage(ord.id, "IN_PROGRESS")}
                      className="rr-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
                    >
                      Tiba &amp; Mulai Kerjakan <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {ord.status === "IN_PROGRESS" && (
                    <>
                      <button
                        type="button"
                        onClick={() => setAddonBookingId(ord.id)}
                        className="rr-btn-outline px-4 py-2.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <PlusCircle className="w-4 h-4 text-amber-800" /> Ajukan Add-On Material
                      </button>
                      <button
                        type="button"
                        disabled={busyId === ord.id}
                        onClick={() => advanceStage(ord.id, "INSPECTION")}
                        className="rr-btn-slate px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
                      >
                        Selesai &amp; Minta Cek Hasil <ArrowRight className="w-4 h-4" />
                      </button>
                      {(!hasBefore || !hasAfter || pendingAddon) && (
                        <span className="text-[11px] text-amber-800 font-semibold">
                          {pendingAddon
                            ? "Menunggu persetujuan Add-On pelanggan."
                            : "Unggah foto Before & After dulu."}
                        </span>
                      )}
                    </>
                  )}

                  {ord.status === "INSPECTION" && (
                    <span className="text-xs font-bold text-emerald-700">
                      Menunggu pelanggan mengonfirmasi hasil kerja di aplikasi pelanggan (otomatis
                      cair 24 jam).
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>

      {/* Propose Add-On Modal */}
      {addonBookingId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSubmitAddon} className="rr-card max-w-md w-full p-6 space-y-3.5">
            <h3 className="text-base font-semibold text-[#0F172A]">
              Ajukan Biaya Material Tambahan
            </h3>
            <p className="text-xs text-[#475569]">
              Demi transparansi biaya, rincian dan foto bukti ini akan dikirim ke pelanggan dan baru
              ditambahkan setelah pelanggan menekan tombol <strong>Setuju</strong>.
            </p>
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Nama komponen / pekerjaan tambahan
              </label>
              <input
                required
                minLength={3}
                value={addonTitle}
                onChange={(e) => setAddonTitle(e.target.value)}
                placeholder="Mis. Penggantian Kapasitor Outdoor AC"
                className="rr-input text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Alasan &amp; rincian
              </label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={addonDesc}
                onChange={(e) => setAddonDesc(e.target.value)}
                placeholder="Kapasitor lama kembung sehingga kompresor tidak mau menyala."
                className="rr-input text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Biaya Tambahan (Rp)
              </label>
              <input
                required
                type="number"
                min={5000}
                step={5000}
                value={addonAmount}
                onChange={(e) => setAddonAmount(e.target.value)}
                className="rr-input text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <ImageUploadButton
                label={addonPhoto ? "Foto Bukti Terunggah ✓" : "Unggah Foto Bukti Material"}
                prefix="addon"
                onUploaded={(url) => setAddonPhoto(url)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddonBookingId(null)}
                className="rr-btn-outline px-4 py-2 text-xs"
              >
                Batal
              </button>
              <button type="submit" className="rr-btn-primary px-4 py-2 text-xs">
                Kirim ke Pelanggan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
