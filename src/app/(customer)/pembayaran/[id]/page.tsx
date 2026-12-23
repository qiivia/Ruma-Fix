"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  CheckCircle2,
  ShieldCheck,
  Copy,
  QrCode,
  Building2,
  Wallet,
  Banknote,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatRupiah, formatPaymentMethod } from "@/lib/format";

interface BookingPayData {
  id: string;
  bookingCode: string;
  status: string;
  totalPrice: number;
  paymentMethod: "QRIS" | "VA_BCA" | "EWALLET" | "CASH";
  scheduledDate: string;
  scheduledSlot: string;
  serviceItem: { name: string };
  provider: { workshopName: string };
  payment: {
    method: string;
    amount: number;
    escrowStatus: string;
    transactionCode: string;
    virtualAccountNo: string | null;
    expiresAt: string;
    paidAt: string | null;
  } | null;
}

export default function PembayaranPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { notify, refreshSession } = useApp();

  const [booking, setBooking] = useState<BookingPayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(899);

  const loadBooking = async () => {
    try {
      const res = await fetch(`/api/v1/bookings/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBooking(data.booking);
        if (data.booking.payment?.expiresAt) {
          const diff = Math.max(
            0,
            Math.floor(
              (new Date(data.booking.payment.expiresAt).getTime() - Date.now()) / 1000
            )
          );
          setSecondsLeft(diff);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!booking || booking.status !== "PENDING_PAYMENT") return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [booking]);

  const handleConfirmPaid = async () => {
    setPaying(true);
    try {
      const res = await fetch(`/api/v1/bookings/${id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal memverifikasi pembayaran", "error");
        return;
      }
      await loadBooking();
      await refreshSession();
      notify("Pembayaran lunas! Dana ditahan aman di Escrow.", "success");
    } finally {
      setPaying(false);
    }
  };

  const handleChangeMethod = async (method: "QRIS" | "VA_BCA" | "EWALLET" | "CASH") => {
    setPaying(true);
    try {
      const res = await fetch(`/api/v1/bookings/${id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ changeMethod: method }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.switchedToCod) {
          notify("Berhasil beralih ke Bayar Tunai (COD)!", "success");
          router.push(`/lacak/${id}`);
          return;
        }
        await loadBooking();
        notify(`Metode diubah ke ${method}`, "info");
      }
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="rr-card p-10 flex items-center justify-center gap-2 text-sm text-[#475569]">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        Memuat halaman pembayaran...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="rr-card p-8 text-center space-y-3">
        <p className="font-bold text-[#0F172A]">Transaksi tidak ditemukan.</p>
        <Link href="/pesanan" className="rr-btn-primary px-5 py-2.5 text-sm inline-block">
          Ke Pesanan Saya
        </Link>
      </div>
    );
  }

  const isPaid = booking.status !== "PENDING_PAYMENT";
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="max-w-xl mx-auto space-y-4">
      {isPaid ? (
        /* Pembayaran Lunas (Mobile-First Crisp Sheet) */
        <div data-tour="pembayaran-paid" className="rr-card p-5 sm:p-8 text-center space-y-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full mx-auto bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700 flex items-center justify-center shadow-md">
            <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12" />
          </div>

          <div>
            <span className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-800 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
              Escrow Aktif
            </span>
            <h1 className="text-[22px] sm:text-2xl font-bold text-[#0F172A] mt-2">
              Pembayaran Lunas
            </h1>
            <p className="text-[13px] sm:text-sm text-[#475569] mt-1">
              {formatRupiah(booking.totalPrice)} sudah kami terima dan ditahan aman
            </p>
          </div>

          <div className="rounded-2xl bg-[#F4F7FB] border border-sky-900/10 p-4 text-xs space-y-2.5 text-left">
            <div className="flex justify-between gap-3">
              <span className="text-[#475569]">Layanan</span>
              <strong className="text-[#0F172A] text-right">{booking.serviceItem.name}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#475569]">Mitra</span>
              <strong className="text-[#0F172A] text-right">{booking.provider.workshopName}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#475569]">Metode</span>
              <strong className="text-[#0F172A]">{formatPaymentMethod(booking.paymentMethod)}</strong>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[#475569]">ID Transaksi</span>
              <strong className="font-mono text-[#0F172A] truncate">
                {booking.payment?.transactionCode}
              </strong>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-dashed border-slate-300 text-sm">
              <strong className="text-[#0F172A]">Total</strong>
              <strong className="font-mono-num text-emerald-700">{formatRupiah(booking.totalPrice)}</strong>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 text-left flex gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Dana ditahan aman di <strong>Escrow RawatRumah</strong> sampai pekerjaan selesai dan
              Anda konfirmasi di tahap Cek Hasil. Alamat kunjungan telah dibuka ke teknisi.
            </span>
          </div>

          <Link
            href={`/lacak/${booking.id}`}
            className="rr-btn-primary w-full h-12 text-sm inline-flex items-center justify-center gap-2"
          >
            Lacak Pesanan Sekarang <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        /* Menunggu Pembayaran (Mobile-First Crisp Sheet) */
        <div className="rr-card p-4 sm:p-8 space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#0F2744] to-[#154273] text-white p-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-white/15 text-amber-300 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[16px] sm:text-lg font-bold leading-snug">
                  Menunggu Pembayaran
                </h1>
                <p className="text-[11.5px] text-sky-200 truncate">
                  {booking.serviceItem.name}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-amber-400/20 border border-amber-300/30 px-3 py-1.5 text-center shrink-0">
              <div className="text-[9.5px] uppercase tracking-wider text-amber-200">Batas</div>
              <div className="font-mono-num text-sm font-bold text-amber-300">
                {mm}:{ss}
              </div>
            </div>
          </div>

          {/* Payment Instruction Box */}
          <div data-tour="pembayaran-instruction" className="rounded-2xl bg-[#F4F7FB] border border-sky-900/10 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#0F172A]">
                Metode:{" "}
                {booking.paymentMethod === "VA_BCA"
                  ? "Virtual Account BCA"
                  : booking.paymentMethod === "EWALLET"
                  ? "E-Wallet (GoPay / OVO / DANA)"
                  : "QRIS RawatRumah"}
              </span>
              <span className="font-mono text-[#475569]">#{booking.bookingCode}</span>
            </div>

            {booking.paymentMethod === "QRIS" && (
              <div className="flex flex-col items-center py-3 bg-white rounded-xl border border-[#F1F5F9] gap-2">
                {/* Clean simulated QRIS SVG */}
                <svg width="144" height="144" viewBox="0 0 120 120" aria-label="QRIS Demo">
                  <rect width="120" height="120" rx="8" fill="#fff" />
                  <rect x="10" y="10" width="28" height="28" fill="none" stroke="#0F172A" strokeWidth="6" />
                  <rect x="19" y="19" width="10" height="10" fill="#0F172A" />
                  <rect x="82" y="10" width="28" height="28" fill="none" stroke="#0F172A" strokeWidth="6" />
                  <rect x="91" y="19" width="10" height="10" fill="#0F172A" />
                  <rect x="10" y="82" width="28" height="28" fill="none" stroke="#0F172A" strokeWidth="6" />
                  <rect x="19" y="91" width="10" height="10" fill="#0F172A" />
                  <rect x="48" y="14" width="8" height="8" fill="#1C3144" />
                  <rect x="62" y="14" width="10" height="18" fill="#0F172A" />
                  <rect x="48" y="34" width="20" height="8" fill="#0F172A" />
                  <rect x="14" y="48" width="14" height="8" fill="#0F172A" />
                  <rect x="34" y="48" width="18" height="18" fill="#B86B35" />
                  <rect x="58" y="48" width="14" height="14" fill="#0F172A" />
                  <rect x="82" y="48" width="24" height="8" fill="#1C3144" />
                  <rect x="48" y="72" width="12" height="18" fill="#0F172A" />
                  <rect x="68" y="70" width="18" height="12" fill="#1C3144" />
                  <rect x="92" y="70" width="16" height="36" fill="#0F172A" />
                  <rect x="50" y="98" width="32" height="10" fill="#0F172A" />
                </svg>
                <span className="text-[11px] font-bold text-[#475569]">
                  NMID: ID1026092837461 · RawatRumah Escrow
                </span>
              </div>
            )}

            {booking.paymentMethod === "VA_BCA" && (
              <div className="flex items-center justify-between rounded-xl bg-white border border-[#F1F5F9] p-3">
                <div>
                  <div className="text-[11px] text-[#475569]">Nomor Virtual Account BCA</div>
                  <div className="font-mono font-black text-base text-[#0F172A]">
                    {booking.payment?.virtualAccountNo || "8077 0812 3456 7890"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      booking.payment?.virtualAccountNo || "8077081234567890"
                    );
                    notify("Nomor VA disalin!", "success");
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#F1F5F9] px-3 py-1.5 text-xs font-bold text-[#0F172A] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin
                </button>
              </div>
            )}

            {booking.paymentMethod === "EWALLET" && (
              <div className="rounded-xl bg-white border border-[#F1F5F9] p-3 text-xs text-[#0F172A]">
                Kirim pembayaran ke <strong>E-Wallet RawatRumah Escrow</strong> — konfirmasi
                otomatis dalam hitungan detik.
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-dashed border-[rgba(15,23,42,0.09)]">
              <strong className="text-sm text-[#0F172A]">Total Tagihan</strong>
              <strong className="text-xl font-black text-[#0F172A]">
                {formatRupiah(booking.totalPrice)}
              </strong>
            </div>
          </div>

          <p className="text-xs text-[#475569] leading-relaxed">
            Pesanan diteruskan ke <strong>{booking.provider.workshopName}</strong> segera setelah
            pembayaran lunas. Alamat presisi Anda tetap dirahasiakan sebelum pembayaran masuk.
          </p>

          <button
            type="button"
            data-tour="pembayaran-confirm"
            disabled={paying}
            onClick={handleConfirmPaid}
            className="rr-btn-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2"
          >
            {paying && <Loader2 className="w-4 h-4 animate-spin" />}
            Konfirmasi Pembayaran Sekarang
          </button>

          {/* Switch payment method including COD (2x2 clean grid on Android, 4 cols on Desktop) */}
          <div data-tour="pembayaran-methods" className="pt-2.5 border-t border-slate-100 space-y-2.5">
            <div className="text-[11.5px] font-semibold text-[#475569]">Ganti metode bayar:</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px]">
              {(
                [
                  ["QRIS", "QRIS", QrCode],
                  ["VA_BCA", "VA BCA", Building2],
                  ["EWALLET", "E-Wallet", Wallet],
                  ["CASH", "COD Tunai", Banknote],
                ] as const
              ).map(([m, label, Icon]) => (
                <button
                  key={m}
                  type="button"
                  disabled={paying || booking.paymentMethod === m}
                  onClick={() => handleChangeMethod(m)}
                  className={`rounded-2xl py-2.5 px-2 border flex items-center justify-center sm:flex-col gap-1.5 font-semibold transition-all cursor-pointer ${
                    booking.paymentMethod === m
                      ? "bg-gradient-to-r from-[#2563EB] to-[#0284C7] text-white border-transparent shadow-sm"
                      : "bg-white text-[#0F172A] border-slate-200 hover:border-sky-300 hover:bg-sky-50"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
