"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  ShieldCheck,
  Star,
  MessageCircle,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { OrderProgressTracker } from "@/components/tracker/OrderProgressTracker";
import { readClientCache, writeClientCache } from "@/lib/client-cache";
import { formatRupiah, formatBookingStatus, formatPaymentMethod } from "@/lib/format";
import { mapBookingStatusToStageIndex } from "@/modules/booking-escrow/service";
import type { BookingStatus } from "@prisma/client";

interface BookingListItem {
  id: string;
  bookingCode: string;
  status: BookingStatus;
  scheduledDate: string;
  scheduledSlot: string;
  totalPrice: number;
  paymentMethod: string;
  warrantyExpiresAt: string | null;
  createdAt: string;
  provider: { id: string; workshopName: string; avgRating: number };
  serviceItem: { name: string; category: { slug: string; name: string } };
  review: { rating: number } | null;
  addons: { id: string; status: string }[];
}

export default function PesananPage() {
  const { user, loadingAuth, setAiContext } = useApp();
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [tab, setTab] = useState<"all" | "run" | "done" | "cancelled">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAiContext({ label: "Pesanan & Riwayat" });
  }, [setAiContext]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    const cacheKey = `rr:pesanan:${user.id}`;
    const cached = readClientCache<{ bookings: BookingListItem[]; totalSpent: number }>(
      cacheKey,
      60_000
    );
    if (cached) {
      setBookings(cached.bookings || []);
      setTotalSpent(cached.totalSpent || 0);
      setLoading(false);
    } else {
      setLoading(true);
    }
    fetch("/api/v1/bookings")
      .then((r) => r.json())
      .then((d) => {
        writeClientCache(cacheKey, d);
        setBookings(d.bookings || []);
        setTotalSpent(d.totalSpent || 0);
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (!loadingAuth && !user) {
    return (
      <div className="rr-card p-8 text-center space-y-3 max-w-md mx-auto">
        <ClipboardList className="w-10 h-10 text-[#1D4ED8] mx-auto" />
        <h1 className="text-lg font-semibold text-[#0F172A]">Masuk untuk melihat Pesanan</h1>
        <p className="text-xs text-[#475569]">
          Lacak teknisi secara langsung, setujui Add-On material, dan kelola garansi 7 hari Anda.
        </p>
        <Link href="/masuk" className="rr-btn-primary px-6 py-2.5 text-sm inline-block">
          Masuk sekarang
        </Link>
      </div>
    );
  }

  const running = bookings.filter(
    (b) => b.status !== "COMPLETED" && b.status !== "CANCELLED"
  );
  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const cancelled = bookings.filter((b) => b.status === "CANCELLED");

  const filtered =
    tab === "run"
      ? running
      : tab === "done"
      ? completed
      : tab === "cancelled"
      ? cancelled
      : bookings;

  return (
    <div className="space-y-5">
      {/* Mobile-First Header */}
      <section className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11.5px] sm:text-[12.5px] font-medium text-[#64748B]">Riwayat &amp; pelacakan</p>
          <h1 className="text-[22px] sm:text-[30px] font-semibold text-[#0F172A] tracking-[-0.02em] mt-0.5 truncate">
            Pesanan Anda
          </h1>
        </div>
        <Link href="/eksplor" className="rr-btn-primary h-9 sm:h-10 px-3.5 sm:px-4 text-[12.5px] sm:text-[13px] inline-flex items-center shrink-0">
          + Pesan
        </Link>
      </section>

      {/* Always 3-Column Vibrant Mobile-Ready KPI Row */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3.5">
        <div className="rounded-2xl sm:rounded-[20px] bg-gradient-to-br from-white to-sky-50/90 border border-sky-200/80 p-3 sm:p-5 shadow-xs">
          <div className="text-[11px] sm:text-[13px] font-semibold text-sky-900/80 truncate">
            Berjalan
          </div>
          <div className="font-mono-num text-[22px] sm:text-[30px] font-bold text-blue-700 leading-none mt-2">
            {running.length}
          </div>
        </div>
        <div className="rounded-2xl sm:rounded-[20px] bg-gradient-to-br from-white to-emerald-50/90 border border-emerald-200/80 p-3 sm:p-5 shadow-xs">
          <div className="text-[11px] sm:text-[13px] font-semibold text-emerald-900/80 truncate">
            Selesai
          </div>
          <div className="font-mono-num text-[22px] sm:text-[30px] font-bold text-emerald-600 leading-none mt-2">
            {completed.length}
          </div>
        </div>
        <div className="rounded-2xl sm:rounded-[20px] bg-gradient-to-br from-white to-orange-50/90 border border-orange-200/80 p-3 sm:p-5 shadow-xs min-w-0">
          <div className="text-[11px] sm:text-[13px] font-semibold text-orange-900/80 truncate">
            Transaksi
          </div>
          <div className="font-mono-num text-[14px] sm:text-[24px] font-bold text-orange-600 leading-none truncate mt-2.5">
            {formatRupiah(totalSpent)}
          </div>
        </div>
      </section>

      {/* Filter Tabs + List Wrapper (Tour Target) */}
      <div data-tour="pesanan-list" className="space-y-4">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(
            [
              ["all", `Semua (${bookings.length})`],
              ["run", `Berjalan (${running.length})`],
              ["done", `Selesai (${completed.length})`],
              ["cancelled", `Dibatalkan (${cancelled.length})`],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`shrink-0 rounded-full px-3.5 h-9 text-[12px] sm:text-[12.5px] font-semibold border transition-all cursor-pointer ${
                tab === k
                  ? "bg-gradient-to-r from-[#2563EB] to-[#0284C7] text-white border-transparent shadow-sm"
                  : "bg-white text-[#475569] border-slate-200 hover:border-sky-300 hover:text-[#0F172A]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

      {loading ? (
        <div className="rr-card p-10 flex items-center justify-center gap-2 text-sm text-[#475569]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" /> Memuat pesanan...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rr-card p-8 text-center text-sm text-[#475569]">
          Belum ada pesanan pada tab ini.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const isActive = b.status !== "COMPLETED" && b.status !== "CANCELLED";
            const pendingAddon = b.addons.some((a) => a.status === "PENDING_APPROVAL");
            const warrantyActive =
              b.warrantyExpiresAt && new Date(b.warrantyExpiresAt) > new Date();

            return (
              <div key={b.id} className="rr-card p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#475569]">
                        #{b.bookingCode}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          b.status === "COMPLETED"
                            ? "bg-emerald-100 text-emerald-700"
                            : b.status === "CANCELLED"
                            ? "bg-red-100 text-red-800"
                            : "bg-sky-100 text-[#1D4ED8]"
                        }`}
                      >
                        {formatBookingStatus(b.status)}
                      </span>
                      {pendingAddon && (
                        <span className="rounded-full bg-orange-50 text-amber-800 px-2.5 py-0.5 text-[11px] font-semibold animate-pulse">
                          Perlu Persetujuan Biaya Tambahan
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-[#0F172A] mt-1">
                      {b.serviceItem.category.name} · {b.serviceItem.name}
                    </h2>
                    <p className="text-xs text-[#475569]">
                      {b.provider.workshopName} · {b.scheduledDate}, {b.scheduledSlot} ·{" "}
                      <strong>{formatRupiah(b.totalPrice)}</strong> ({formatPaymentMethod(b.paymentMethod)})
                    </p>
                  </div>

                  {warrantyActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-[11px] font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Garansi aktif
                    </span>
                  )}
                </div>

                {isActive && (
                  <OrderProgressTracker
                    stage={mapBookingStatusToStageIndex(b.status)}
                    compact
                  />
                )}

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-1">
                  {b.status === "PENDING_PAYMENT" ? (
                    <Link
                      href={`/pembayaran/${b.id}`}
                      className="col-span-2 sm:col-span-1 rr-btn-primary px-4 py-2.5 sm:py-2 text-xs text-center inline-flex items-center justify-center"
                    >
                      Bayar Sekarang ›
                    </Link>
                  ) : (
                    <Link
                      href={`/lacak/${b.id}`}
                      className="col-span-2 sm:col-span-1 rr-btn-primary px-4 py-2.5 sm:py-2 text-xs text-center inline-flex items-center justify-center"
                    >
                      {isActive ? "Lacak Pesanan ›" : "Lihat Detail & Bukti"}
                    </Link>
                  )}

                  {b.status === "COMPLETED" && !b.review && (
                    <Link
                      href={`/ulasan/${b.id}`}
                      className="col-span-2 sm:col-span-1 rr-btn-warm px-4 py-2.5 sm:py-2 text-xs inline-flex items-center justify-center gap-1"
                    >
                      <Star className="w-3.5 h-3.5" /> Beri Ulasan
                    </Link>
                  )}

                  {b.review && (
                    <span className="col-span-2 sm:col-span-1 text-center rounded-full bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 text-xs font-semibold">
                      Ulasan Anda: {"★".repeat(b.review.rating)}
                    </span>
                  )}

                  <Link
                    href={`/eksplor?kategori=${b.serviceItem.category.slug}`}
                    className="rr-btn-outline px-3.5 py-2 text-xs inline-flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Pesan Lagi
                  </Link>

                  <Link
                    href="/chat-cs"
                    className="rr-btn-outline px-3.5 py-2 text-xs inline-flex items-center justify-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> CS
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
