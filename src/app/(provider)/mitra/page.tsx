"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  Wallet,
  ShieldCheck,
  Award,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { readClientCache, writeClientCache, clearClientCache } from "@/lib/client-cache";
import { formatRupiah, formatBookingStatus } from "@/lib/format";

interface ProviderDashData {
  provider: {
    workshopName: string;
    district: string;
    isOnline: boolean;
    isSlotFull: boolean;
    kycStatus: string;
    commissionWaiverRemaining: number;
    completedJobsCount: number;
  };
  incomingOrders: {
    id: string;
    bookingCode: string;
    scheduledDate: string;
    scheduledSlot: string;
    basePrice: number;
    totalPrice: number;
    paymentMethod: string;
    customerNotes: string | null;
    customer: { fullName: string };
    serviceItem: { name: string };
    address: { district: string; fullAddress: string };
  }[];
  activeOrders: {
    id: string;
    bookingCode: string;
    status: string;
    scheduledDate: string;
    scheduledSlot: string;
    totalPrice: number;
    customer: { fullName: string };
    serviceItem: { name: string };
    address: { district: string };
  }[];
  summary: {
    incomingCount: number;
    activeCount: number;
    activeServicesCount: number;
    monthlyNetIncome: number;
    escrowBalance: number;
    availableBalance: number;
    avgRating: number;
    reviewCount: number;
    completedJobsCount: number;
  };
  recentReviews: {
    id: string;
    rating: number;
    comment: string | null;
    customer: { fullName: string };
  }[];
}

export default function MitraDashboardPage() {
  const { user, loadingAuth, notify, demoSwitch } = useApp();
  const [data, setData] = useState<ProviderDashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/provider/dashboard");
      if (res.ok) {
        const json = await res.json();
        if (user?.id) writeClientCache(`rr:mitra-dash:${user.id}`, json);
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.role === "PROVIDER") {
      const cached = readClientCache<ProviderDashData>(`rr:mitra-dash:${user.id}`, 60_000);
      if (cached) {
        setData(cached);
        setLoading(false);
      }
      load();
    } else if (!loadingAuth) {
      setLoading(false);
    }
  }, [user?.id, user?.role, loadingAuth, load]);

  const handleOrderDecision = async (
    bookingId: string,
    nextStatus: "SCHEDULED" | "CANCELLED"
  ) => {
    setBusyId(bookingId);
    try {
      const res = await fetch(`/api/v1/provider/bookings/${bookingId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nextStatus }),
      });
      const out = await res.json();
      if (!res.ok) {
        notify(out.error || "Gagal memproses order", "error");
        return;
      }
      notify(
        nextStatus === "SCHEDULED"
          ? "Order diterima! Jadwal kunjungan dikunci."
          : "Order ditolak.",
        "success"
      );
      clearClientCache();
      await load();
    } finally {
      setBusyId(null);
    }
  };

  if (!loadingAuth && user?.role !== "PROVIDER") {
    return (
      <div className="rr-card p-8 max-w-md mx-auto text-center space-y-4">
        <h2 className="text-lg font-semibold text-[#0F172A]">
          Portal Khusus Mitra Penyedia Jasa
        </h2>
        <p className="text-xs text-[#475569]">
          Masuk dengan akun Mitra Penyedia Jasa atau pilih profil bengkel di bawah untuk meninjau
          fitur Portal Mitra:
        </p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => demoSwitch("busari_clean")}
            className="rr-btn-primary py-2.5 text-xs"
          >
            Masuk sebagai Bu Sari Clean (Mitra Kebersihan)
          </button>
          <button
            type="button"
            onClick={() => demoSwitch("pakbudi_servis")}
            className="rr-btn-slate py-2.5 text-xs"
          >
            Masuk sebagai Pak Budi Servis (Mitra Elektronik &amp; AC)
          </button>
          <Link href="/daftar?role=PROVIDER" className="rr-btn-outline py-2.5 text-xs">
            Daftar Jadi Mitra Baru
          </Link>
        </div>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="rr-card p-10 flex items-center justify-center gap-2 text-sm text-[#475569]">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" /> Memuat Dashboard Mitra...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* KYC Reminder Banner if not yet verified */}
      {data.provider.kycStatus !== "VERIFIED" && (
        <div className="rounded-2xl bg-[#FFFBEB] border-2 border-[#D97706] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="text-sm text-[#92400E] block">
                Lengkapi Verifikasi Identitas untuk Meningkatkan Kepercayaan Pelanggan
              </strong>
              <span className="text-[#78350F]">
                Mitra terverifikasi memperoleh lencana resmi, dukungan visibilitas mitra baru, serta
                bebas komisi 0% untuk 5 pesanan pertama.
              </span>
            </div>
          </div>
          <Link href="/mitra/keuangan#kyc" className="rr-btn-primary px-4 py-2 text-xs shrink-0">
            Verifikasi Sekarang
          </Link>
        </div>
      )}

      {/* Hero Status & UMKM Empowerment Card */}
      <section className="rr-hero-slate p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold text-[#F5E6C8]">
              <ShieldCheck className="w-3.5 h-3.5" />
              {data.provider.kycStatus === "VERIFIED" ? "Mitra Terverifikasi" : "Menunggu Verifikasi"}
            </span>
            {data.provider.commissionWaiverRemaining > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCEBDD] text-[#2F6B45] px-3 py-0.5 text-[11px] font-semibold">
                <Award className="w-3.5 h-3.5" />
                Bebas Komisi 0% (sisa {data.provider.commissionWaiverRemaining} pesanan) · Prioritas
                Mitra Baru
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black">{data.provider.workshopName}</h2>
          <p className="text-xs sm:text-sm text-white/85">
            Area {data.provider.district} · {data.summary.activeServicesCount} layanan aktif dengan
            acuan SkillPrice
          </p>
        </div>

        <div className="flex gap-2.5 shrink-0">
          <Link href="/mitra/orderan" className="rr-btn-primary px-4 py-2.5 text-xs">
            Kelola Orderan ({data.summary.incomingCount + data.summary.activeCount})
          </Link>
          <Link
            href="/mitra/bengkel"
            className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 px-4 py-2.5 text-xs font-bold text-white"
          >
            Atur SkillPrice
          </Link>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rr-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#475569] flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-[#2F6B45]" /> Saldo Siap Tarik
          </div>
          <div className="text-xl font-black text-[#2F6B45]">
            {formatRupiah(data.summary.availableBalance)}
          </div>
          <div className="text-[11px] text-[#475569]">
            Escrow tertahan: {formatRupiah(data.summary.escrowBalance)}
          </div>
        </div>

        <div className="rr-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#475569] flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#8A5A12]" /> Permintaan Baru
          </div>
          <div className="text-xl font-black text-[#0F172A]">{data.summary.incomingCount}</div>
          <div className="text-[11px] text-[#475569]">
            Berjalan hari ini: {data.summary.activeCount}
          </div>
        </div>

        <div className="rr-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#475569] flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-[#B86B35] text-[#EA580C]" /> Rating Bengkel
          </div>
          <div className="text-xl font-black text-[#0F172A]">
            ★ {data.summary.avgRating.toFixed(1)}
          </div>
          <div className="text-[11px] text-[#475569]">
            {data.summary.reviewCount} ulasan · {data.summary.completedJobsCount} selesai
          </div>
        </div>

        <div className="rr-card p-4 space-y-1">
          <div className="text-xs font-bold text-[#475569]">Pendapatan 30 Hari</div>
          <div className="text-xl font-black text-[#1D4ED8]">
            {formatRupiah(data.summary.monthlyNetIncome)}
          </div>
          <Link href="/mitra/keuangan" className="text-[11px] font-bold text-[#1D4ED8] underline">
            Unduh rekap CSV ›
          </Link>
        </div>
      </section>

      {/* Incoming Orders Queue (with Instant Accept/Reject) */}
      <section data-tour="mitra-incoming" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#0F172A]">
            Permintaan Order Baru Masuk ({data.incomingOrders.length})
          </h3>
          <Link href="/mitra/orderan" className="text-xs font-bold text-[#1D4ED8] hover:underline">
            Lihat semua orderan ›
          </Link>
        </div>

        {data.incomingOrders.length === 0 ? (
          <div className="rr-card p-5 text-xs text-[#475569]">
            Tidak ada permintaan order baru saat ini. Pastikan status <strong>Online</strong> aktif
            agar muncul di Top 1–5 Smart Matching!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {data.incomingOrders.map((ord) => (
              <div
                key={ord.id}
                className="rr-card p-4 border-2 border-[rgba(184,107,53,0.3)] bg-[#FFFDF8] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 text-[#8A5A12] px-2.5 py-0.5 text-[10.5px] font-semibold">
                      <Clock className="w-3 h-3" /> Konfirmasi cepat (&lt;15 mnt)
                    </span>
                    <h4 className="text-base font-semibold text-[#0F172A] mt-1">
                      {ord.serviceItem.name}
                    </h4>
                    <p className="text-xs text-[#475569]">
                      {ord.customer.fullName} · {ord.scheduledDate}, {ord.scheduledSlot}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-[#2F6B45]">
                      {formatRupiah(ord.basePrice)}
                    </div>
                    <span className="text-[10px] font-bold text-[#475569]">
                      {ord.paymentMethod === "CASH"
                        ? "COD Tunai"
                        : ord.paymentMethod === "VA_BCA"
                        ? "VA BCA Escrow"
                        : `${ord.paymentMethod} Escrow`}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FBF8F3] border border-[#F1F5F9] p-2.5 text-xs text-[#0F172A]">
                  <div>
                    <strong>Alamat:</strong> {ord.address.fullAddress}
                  </div>
                  {ord.customerNotes && (
                    <div className="text-[#475569] mt-1">Catatan: “{ord.customerNotes}”</div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === ord.id}
                    onClick={() => handleOrderDecision(ord.id, "SCHEDULED")}
                    className="rr-btn-primary flex-1 py-2.5 text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Terima Order
                  </button>
                  <button
                    type="button"
                    disabled={busyId === ord.id}
                    onClick={() => handleOrderDecision(ord.id, "CANCELLED")}
                    className="rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 px-3.5 py-2.5 text-xs font-bold text-red-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" /> Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Schedule & Recent Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rr-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Jadwal Pekerjaan Berjalan ({data.activeOrders.length})
          </h3>
          {data.activeOrders.length === 0 ? (
            <p className="text-xs text-[#475569]">Belum ada order aktif hari ini.</p>
          ) : (
            <div className="space-y-2.5">
              {data.activeOrders.map((a) => (
                <Link
                  key={a.id}
                  href="/mitra/orderan"
                  className="rounded-2xl bg-[#FBF8F3] hover:bg-[#F1F5F9] border border-[rgba(15,23,42,0.09)] p-3.5 flex items-center justify-between gap-3 transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#475569]">
                        #{a.bookingCode}
                      </span>
                      <span className="rounded-full bg-[#DDE6EE] text-[#1D4ED8] px-2 py-0.5 text-[10px] font-bold">
                        {formatBookingStatus(a.status)}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A] mt-0.5">
                      {a.serviceItem.name} · {a.customer.fullName}
                    </div>
                    <div className="text-xs text-[#475569]">
                      {a.scheduledDate}, {a.scheduledSlot} · {a.address.district}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rr-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[#0F172A]">Ulasan Pelanggan Terbaru</h3>
          {data.recentReviews.length === 0 ? (
            <p className="text-xs text-[#475569]">Belum ada ulasan baru.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recentReviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl bg-[#FBF8F3] border border-[#F1F5F9] p-3 text-xs space-y-1"
                >
                  <div className="flex justify-between">
                    <strong className="text-[#0F172A]">{r.customer.fullName}</strong>
                    <span className="text-[#EA580C] font-bold">{"★".repeat(r.rating)}</span>
                  </div>
                  {r.comment && <p className="text-[#475569]">{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
