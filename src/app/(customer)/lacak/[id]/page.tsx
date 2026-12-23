"use client";

import React, { useEffect, useState, use, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Share2,
  MessageCircle,
  Star,
  Clock,
  RefreshCw,
  Loader2,
  Camera,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { OrderProgressTracker } from "@/components/tracker/OrderProgressTracker";
import { triggerTourReplay } from "@/components/tour/SpotlightTour";
import { readClientCache, writeClientCache, clearClientCache } from "@/lib/client-cache";
import {
  formatRupiah,
  formatRelativeTime,
  formatBookingStatus,
  formatEscrowStatus,
  formatPaymentMethod,
} from "@/lib/format";

interface BookingDetail {
  id: string;
  bookingCode: string;
  status: string;
  stageIndex: number;
  viewerRole?: "CUSTOMER" | "PROVIDER";
  scheduledDate: string;
  scheduledSlot: string;
  basePrice: number;
  approvedAddonsTotal: number;
  platformFee: number;
  discountAmount: number;
  totalPrice: number;
  paymentMethod: string;
  warrantyDays: number;
  warrantyExpiresAt: string | null;
  customerNotes: string | null;
  customer?: {
    id: string;
    username: string;
    fullName: string;
  };
  provider: {
    id: string;
    workshopName: string;
    avgRating: number;
    district: string;
    user: { fullName: string; phone: string | null };
  };
  serviceItem: {
    name: string;
    category: { name: string; safetyNotice: string | null };
  };
  address: {
    label: string;
    fullAddress: string;
    district: string;
    city: string;
  };
  payment: {
    escrowStatus: string;
    transactionCode: string;
  } | null;
  addons: {
    id: string;
    title: string;
    description: string;
    amount: number;
    proofImageUrl: string;
    status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
  }[];
  evidences: {
    id: string;
    phase: "BEFORE" | "AFTER" | "ADDON" | "WARRANTY";
    imageUrl: string;
    caption: string | null;
  }[];
  statusLogs: {
    id: string;
    toStatus: string;
    actorRole: string;
    note: string | null;
    createdAt: string;
  }[];
  review: { id: string; rating: number } | null;
}

export default function LacakPesananPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user, setAiContext, notify, refreshSession, demoSwitch } = useApp();

  const [booking, setBooking] = useState<BookingDetail | null>(() =>
    readClientCache<BookingDetail>(`rr:booking:${id}`, 30_000)
  );
  const [loading, setLoading] = useState(() => !readClientCache<BookingDetail>(`rr:booking:${id}`, 30_000));
  const [busy, setBusy] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimReason, setClaimReason] = useState("");
  const [shareOpen, setShareOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/bookings/${id}`);
      const data = await res.json();
      if (res.ok && data.booking) {
        writeClientCache(`rr:booking:${id}`, data.booking);
        setBooking(data.booking);
        setAiContext({
          activeBookingId: data.booking.id,
          viewingProviderId: data.booking.provider.id,
          label: `Lacak #${data.booking.bookingCode}`,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [id, setAiContext]);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      load();
    }, 30_000);
    return () => clearInterval(timer);
  }, [load, user?.id]);

  // Auto-surface the confirmation spotlight tour once when order enters INSPECTION
  useEffect(() => {
    if (booking?.status !== "INSPECTION") return;
    try {
      const seenBase = sessionStorage.getItem("rr_tour_seen_v3:lacak") === "1";
      const seenConfirm = sessionStorage.getItem("rr_tour_seen_v3:lacak-confirm") === "1";
      if (seenBase && !seenConfirm) {
        sessionStorage.setItem("rr_tour_seen_v3:lacak-confirm", "1");
        const t = setTimeout(() => triggerTourReplay(), 450);
        return () => clearTimeout(t);
      }
    } catch {
      // ignore storage errors
    }
  }, [booking?.status]);

  const handleSwitchToCustomer = async () => {
    const custUsername = booking?.customer?.username;
    if (!custUsername) {
      router.push("/masuk");
      return;
    }
    setBusy(true);
    try {
      const dest = await demoSwitch(custUsername);
      if (dest) {
        clearClientCache(`rr:booking:${id}`);
        await load();
      } else {
        router.push("/masuk");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDecideAddon = async (addonId: string, decision: "APPROVED" | "REJECTED") => {
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/bookings/${id}/addons/${addonId}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal memproses Add-On", "error");
        return;
      }
      notify(
        decision === "APPROVED"
          ? "Add-On disetujui! Tagihan diperbarui secara transparan."
          : "Add-On ditolak. Teknisi melanjutkan paket awal.",
        "success"
      );
      clearClientCache();
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmComplete = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/bookings/${id}/confirm-completion`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "SWITCH_TO_CUSTOMER") {
          notify(data.error, "info");
          await refreshSession();
          await load();
          return;
        }
        notify(data.error || "Gagal mengonfirmasi pesanan", "error");
        return;
      }
      clearClientCache();
      notify(
        "Pesanan tuntas! Dana Escrow dilepas, garansi 7 hari aktif & Anda mendapat +50 poin!",
        "success"
      );
      await refreshSession();
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm("Batalkan pesanan ini? Jika sudah dibayar via Escrow, dana kembali 100%.")) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/bookings/${id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Dibatalkan oleh pelanggan" }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Tidak bisa membatalkan pesanan", "error");
        return;
      }
      notify(
        data.refunded
          ? "Pesanan dibatalkan & dana Escrow dikembalikan 100%."
          : "Pesanan dibatalkan.",
        "info"
      );
      await load();
    } finally {
      setBusy(false);
    }
  };

  const handleWarrantyClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/bookings/${id}/warranty-claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: claimReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal mengajukan klaim garansi", "error");
        return;
      }
      notify(`Klaim garansi ${data.ticket.ticketNumber} dibuka!`, "success");
      setClaimOpen(false);
      router.push(`/chat-cs/${data.ticket.id}`);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="rr-card p-10 flex items-center justify-center gap-2 text-sm text-[#475569]">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        Memuat pelacakan pesanan...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="rr-card p-8 text-center space-y-3">
        <p className="font-bold text-[#0F172A]">Pesanan tidak ditemukan.</p>
        <Link href="/pesanan" className="rr-btn-primary px-5 py-2.5 text-sm inline-block">
          Kembali ke Pesanan
        </Link>
      </div>
    );
  }

  const beforePhotos = booking.evidences.filter((e) => e.phase === "BEFORE");
  const afterPhotos = booking.evidences.filter((e) => e.phase === "AFTER");
  const pendingAddons = booking.addons.filter((a) => a.status === "PENDING_APPROVAL");

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/pesanan"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Pesanan
        </Link>
        <div data-tour="lacak-actions-bar" className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="rr-btn-outline px-3 py-1.5 text-xs inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Segarkan
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="rr-btn-outline px-3 py-1.5 text-xs inline-flex items-center gap-1"
          >
            <Share2 className="w-3.5 h-3.5" /> Bagikan Kunjungan
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="rr-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="w-12 h-12 rounded-2xl bg-sky-100 text-[#1D4ED8] font-black text-lg flex items-center justify-center shrink-0">
            {booking.provider.workshopName.charAt(0)}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black text-[#0F172A]">
                {booking.serviceItem.name}
              </h1>
              <span className="text-xs font-mono text-[#475569]">#{booking.bookingCode}</span>
            </div>
            <p className="text-xs text-[#475569]">
              {booking.provider.workshopName} · ★ {booking.provider.avgRating.toFixed(1)} · Mitra
              terverifikasi
            </p>
          </div>
        </div>
        {booking.status === "PENDING_PAYMENT" && (
          <Link href={`/pembayaran/${booking.id}`} className="rr-btn-primary px-4 py-2 text-xs">
            Selesaikan Pembayaran ›
          </Link>
        )}
      </div>

      {/* 6-Stage Animated Service Journey Tracker */}
      <div data-tour="lacak-tracker" className="rr-card p-4 sm:p-5">
        <OrderProgressTracker stage={booking.stageIndex} />
      </div>

      {/* URGENT: Mid-Job Add-On Cost Approval Gate (PRD Section 8 #1) */}
      {pendingAddons.length > 0 && (
        <section data-tour="lacak-addon-gate" className="rounded-3xl bg-[#FFFBEB] border-2 border-[#D97706] p-5 space-y-3 shadow-md">
          <div className="flex items-center gap-2 text-[#92400E]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2 className="text-sm sm:text-base font-semibold">
              Persetujuan Biaya Material Tambahan
            </h2>
          </div>
          <p className="text-xs text-[#78350F]">
            Teknisi menemukan komponen/material tambahan di luar paket awal. Biaya ini{" "}
            <strong>hanya ditambahkan jika Anda menekan tombol Setuju</strong>.
          </p>

          {pendingAddons.map((addon) => (
            <div
              key={addon.id}
              className="rounded-2xl bg-white border border-[#FCD34D] p-4 flex flex-col sm:flex-row gap-4 items-start"
            >
              <img
                src={addon.proofImageUrl}
                alt={addon.title}
                className="w-full sm:w-32 h-28 object-cover rounded-xl border border-[rgba(15,23,42,0.09)] shrink-0"
              />
              <div className="flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-[#0F172A]">{addon.title}</strong>
                  <strong className="text-base text-amber-800">
                    +{formatRupiah(addon.amount)}
                  </strong>
                </div>
                <p className="text-xs text-[#475569]">{addon.description}</p>
                {booking.viewerRole === "PROVIDER" ? (
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-amber-800">
                      Menunggu persetujuan akun Pelanggan ({booking.customer?.fullName || "Pelanggan"}).
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSwitchToCustomer}
                      className="rr-btn-primary px-3.5 py-1.5 text-xs"
                    >
                      Beralih ke Akun Pelanggan
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDecideAddon(addon.id, "APPROVED")}
                      className="rr-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Setuju &amp; Lanjutkan
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDecideAddon(addon.id, "REJECTED")}
                      className="rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 px-4 py-2 text-xs font-bold text-red-700 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" /> Tolak Add-On
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Stage 5 Inspection Gate: Confirm Completion & Release Escrow */}
      {booking.status === "INSPECTION" && (
        <section data-tour="lacak-confirm-gate" className="rounded-3xl bg-emerald-100 border-2 border-[#2F6B45] p-5 space-y-3 shadow-md">
          <div className="flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="w-5 h-5" />
            <h2 className="text-base font-semibold">
              Pengecekan Hasil Pekerjaan
            </h2>
          </div>
          {booking.viewerRole === "PROVIDER" ? (
            <div className="space-y-3">
              <p className="text-xs text-emerald-700/90 leading-relaxed">
                Anda saat ini masih masuk sebagai akun <strong>Mitra ({booking.provider.workshopName})</strong>.
                Konfirmasi penyelesaian pekerjaan dilakukan oleh akun Pelanggan{" "}
                <strong>({booking.customer?.fullName || "Pelanggan"})</strong>.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleSwitchToCustomer}
                className="rounded-2xl bg-[#2F6B45] hover:brightness-110 text-white font-semibold text-xs sm:text-sm px-5 py-3 shadow cursor-pointer inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Beralih ke Akun Pelanggan ({booking.customer?.fullName || "Pelanggan"})
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-emerald-700/90 leading-relaxed">
                Mitra telah menyelesaikan pekerjaan dan mengunggah dokumentasi Sebelum &amp; Sesudah di
                bawah. Pastikan hasilnya sesuai sebelum mengonfirmasi selesai.
              </p>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleConfirmComplete}
                  className="w-full sm:w-auto rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-semibold text-xs sm:text-sm px-5 py-3.5 sm:py-3 shadow cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  {busy
                    ? "Memproses konfirmasi..."
                    : booking.paymentMethod === "CASH"
                    ? "Konfirmasi Selesai & Bayar COD"
                    : "Konfirmasi Selesai & Lepas Escrow"}
                </button>
                <button
                  type="button"
                  onClick={() => setClaimOpen(true)}
                  className="w-full sm:w-auto rr-btn-outline px-4 py-3 text-xs text-center"
                >
                  Ada Kendala? Ajukan Klaim
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {/* Completed Banner -> Review CTA */}
      {booking.status === "COMPLETED" && !booking.review && (
        <section className="rr-hero-caramel p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Pesanan Selesai &amp; Garansi 7 Hari Aktif!</h2>
            <p className="text-xs text-white/90">
              Bagikan pengalaman Anda untuk membantu warga lain dan dapatkan bonus poin loyalitas.
            </p>
          </div>
          <Link
            href={`/ulasan/${booking.id}`}
            className="rounded-full bg-white text-orange-800 font-semibold text-xs sm:text-sm px-5 py-2.5 inline-flex items-center gap-1.5 shadow"
          >
            <Star className="w-4 h-4 fill-[#B86B35] text-[#EA580C]" /> Beri Ulasan Sekarang
          </Link>
        </section>
      )}

      {/* Mandatory Before-After Photo Gallery */}
      {(beforePhotos.length > 0 || afterPhotos.length > 0) && (
        <section data-tour="lacak-evidence" className="rr-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#1D4ED8]" />
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Dokumentasi Sebelum &amp; Sesudah
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-orange-100 text-orange-800 px-2.5 py-0.5 text-[11px] font-bold">
                Foto Sebelum (Before)
              </span>
              {beforePhotos.length > 0 ? (
                beforePhotos.map((p) => (
                  <div key={p.id} className="rounded-2xl overflow-hidden border border-[rgba(15,23,42,0.09)]">
                    <img src={p.imageUrl} alt="Before" className="w-full h-44 object-cover" />
                    {p.caption && (
                      <div className="p-2 text-[11px] text-[#475569] bg-white">{p.caption}</div>
                    )}
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[rgba(15,23,42,0.09)] p-6 text-center text-xs text-[#475569]">
                  Belum diunggah teknisi
                </div>
              )}
            </div>
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[11px] font-bold">
                Foto Sesudah (After)
              </span>
              {afterPhotos.length > 0 ? (
                afterPhotos.map((p) => (
                  <div key={p.id} className="rounded-2xl overflow-hidden border border-[rgba(15,23,42,0.09)]">
                    <img src={p.imageUrl} alt="After" className="w-full h-44 object-cover" />
                    {p.caption && (
                      <div className="p-2 text-[11px] text-[#475569] bg-white">{p.caption}</div>
                    )}
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[rgba(15,23,42,0.09)] p-6 text-center text-xs text-[#475569]">
                  Menunggu pekerjaan selesai
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3 Info Cards: Details, Protection, Support */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rr-card p-4 space-y-2 text-xs">
          <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#1D4ED8]" /> Rincian Pesanan
          </h3>
          <div className="flex justify-between">
            <span className="text-[#475569]">Jadwal</span>
            <strong>{booking.scheduledDate}, {booking.scheduledSlot}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#475569]">Alamat</span>
            <strong className="text-right max-w-[170px] truncate">{booking.address.label}, {booking.address.district}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#475569]">Jasa Dasar</span>
            <span>{formatRupiah(booking.basePrice)}</span>
          </div>
          {booking.approvedAddonsTotal > 0 && (
            <div className="flex justify-between text-amber-800 font-bold">
              <span>Add-On Disetujui</span>
              <span>+{formatRupiah(booking.approvedAddonsTotal)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-dashed border-[rgba(15,23,42,0.09)] text-sm">
            <strong>Total ({formatPaymentMethod(booking.paymentMethod)})</strong>
            <strong>{formatRupiah(booking.totalPrice)}</strong>
          </div>
        </div>

        <div data-tour="lacak-protection" className="rr-card p-4 space-y-2 text-xs bg-gradient-to-br from-white to-[#DCEBDD]/45">
          <h3 className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Perlindungan Transaksi
          </h3>
          <div className="flex justify-between">
            <span className="text-[#475569]">Status Dana</span>
            <strong className="text-emerald-700">
              {formatEscrowStatus(booking.payment?.escrowStatus)}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-[#475569]">Garansi Layanan</span>
            <strong>{booking.warrantyDays} hari</strong>
          </div>
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setClaimOpen(true)}
              className="rounded-full bg-[#2F6B45] text-white px-3 py-1.5 text-[11px] font-bold cursor-pointer"
            >
              Klaim Garansi
            </button>
            {(booking.status === "PENDING_PAYMENT" ||
              booking.status === "PAID_WAITING_CONFIRM" ||
              booking.status === "SCHEDULED") && (
              <button
                type="button"
                disabled={busy}
                onClick={handleCancel}
                className="rounded-full bg-white border border-red-200 text-red-700 px-3 py-1.5 text-[11px] font-bold cursor-pointer"
              >
                Batalkan
              </button>
            )}
          </div>
        </div>

        <div className="rr-card p-4 space-y-2.5 text-xs">
          <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4 text-[#1D4ED8]" /> Riwayat Aktivitas &amp; Bantuan
          </h3>
          <div className="space-y-1.5 max-h-32 overflow-y-auto">
            {booking.statusLogs.map((log) => (
              <div key={log.id} className="border-l-2 border-[rgba(184,107,53,0.3)] pl-2.5 py-0.5">
                <div className="font-bold text-[#0F172A]">{formatBookingStatus(log.toStatus)}</div>
                <div className="text-[11px] text-[#475569]">{log.note}</div>
                <div className="text-[10px] text-[#8B7D6E]">{formatRelativeTime(log.createdAt)}</div>
              </div>
            ))}
          </div>
          <Link href="/chat-cs" className="rr-btn-outline w-full py-2 text-center block text-xs">
            Hubungi CS RawatRumah
          </Link>
        </div>
      </div>

      {/* Warranty Claim Modal */}
      {claimOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleWarrantyClaim} className="rr-card max-w-md w-full p-6 space-y-3.5">
            <h3 className="text-base font-semibold text-[#0F172A]">
              Ajukan Klaim Garansi 7 Hari
            </h3>
            <p className="text-xs text-[#475569]">
              Jelaskan bagian yang belum tuntas agar tim CS RawatRumah &amp;{" "}
              {booking.provider.workshopName} segera menjadwalkan perbaikan ulang gratis.
            </p>
            <textarea
              required
              minLength={6}
              rows={4}
              value={claimReason}
              onChange={(e) => setClaimReason(e.target.value)}
              placeholder="Contoh: AC masih sedikit menetes setelah 2 hari..."
              className="rr-input text-xs"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setClaimOpen(false)}
                className="rr-btn-outline px-4 py-2 text-xs"
              >
                Batal
              </button>
              <button type="submit" disabled={busy} className="rr-btn-primary px-4 py-2 text-xs">
                Kirim Klaim Garansi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Share Visit Safety Modal */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="rr-card max-w-md w-full p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#0F172A]">
              Bagikan Detail Kunjungan ke Keluarga
            </h3>
            <div className="rounded-2xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-3.5 text-xs space-y-1 text-[#0F172A]">
              <div><strong>Kode Order:</strong> #{booking.bookingCode}</div>
              <div><strong>Teknisi Terverifikasi:</strong> {booking.provider.workshopName} ({booking.provider.user.fullName})</div>
              <div><strong>Layanan:</strong> {booking.serviceItem.name}</div>
              <div><strong>Status Saat Ini:</strong> {formatBookingStatus(booking.status)}</div>
              <div><strong>Alamat:</strong> {booking.address.fullAddress}</div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => {
                  const summary = `RawatRumah Kunjungan #${booking.bookingCode}\nTeknisi KYC: ${booking.provider.workshopName} (${booking.provider.user.fullName})\nLayanan: ${booking.serviceItem.name}\nStatus: ${booking.status}`;
                  navigator.clipboard?.writeText(summary);
                  notify("Ringkasan kunjungan disalin untuk dibagikan ke WhatsApp/keluarga!", "success");
                  setShareOpen(false);
                }}
                className="rr-btn-primary px-4 py-2 text-xs"
              >
                Salin Ringkasan Aman
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                className="rr-btn-outline px-4 py-2 text-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
