"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Wallet,
  Download,
  ShieldCheck,
  ArrowUpRight,
  Printer,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ImageUploadButton } from "@/components/shared/CategoryIcons";
import { formatRupiah, formatPaymentMethod } from "@/lib/format";

interface FinanceData {
  balances: {
    escrowBalance: number;
    availableBalance: number;
    totalEarned: number;
    commissionWaiverRemaining: number;
  };
  kycStatus: string;
  ledger: {
    id: string;
    bookingCode: string;
    date: string;
    serviceName: string;
    customerName: string;
    paymentMethod: string;
    status: string;
    escrowStatus: string;
    basePrice: number;
    addonsTotal: number;
    commissionRate: number;
    commissionAmount: number;
    netIncome: number;
  }[];
  payouts: {
    id: string;
    amount: number;
    bankName: string;
    accountNumberMasked: string;
    status: string;
    createdAt: string;
  }[];
}

export default function MitraKeuanganPage() {
  const { user, notify, refreshSession } = useApp();
  const [data, setData] = useState<FinanceData | null>(null);
  const [loading, setLoading] = useState(true);

  // Withdrawal modal
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [wdAmount, setWdAmount] = useState("100000");
  const [bankName, setBankName] = useState("BCA");
  const [accountNumber, setAccountNumber] = useState("8120334455");
  const [accountHolder, setAccountHolder] = useState("");
  const [busy, setBusy] = useState(false);

  // KYC form
  const [ktpNumber, setKtpNumber] = useState("3515181205950003");
  const [ktpImageUrl, setKtpImageUrl] = useState("");
  const [selfieImageUrl, setSelfieImageUrl] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/provider/finance", { cache: "no-store" });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "PROVIDER") {
      setAccountHolder(user.fullName);
      load();
    } else setLoading(false);
  }, [user, load]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/v1/provider/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(wdAmount),
          bankName,
          accountNumber,
          accountHolder,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        notify(out.error || "Gagal menarik dana", "error");
        return;
      }
      notify(`Penarikan ${formatRupiah(Number(wdAmount))} ke ${bankName} berhasil!`, "success");
      setShowWithdraw(false);
      await load();
      await refreshSession();
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const demoSvg = (t: string) =>
      `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="400" height="240" rx="16" fill="#DCEBDD"/><text x="200" y="125" text-anchor="middle" font-family="Arial" font-size="20" font-weight="700" fill="#2F6B45">${t}</text></svg>`
      )}`;
    try {
      const res = await fetch("/api/v1/provider/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ktpNumber,
          ktpImageUrl: ktpImageUrl || demoSvg("e-KTP Terverifikasi"),
          selfieImageUrl: selfieImageUrl || demoSvg("Swafoto Valid"),
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        notify(out.error || "Gagal verifikasi KYC", "error");
        return;
      }
      notify("Verifikasi identitas berhasil! Lencana Mitra Terverifikasi kini aktif.", "success");
      await load();
      await refreshSession();
    } finally {
      setBusy(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="rr-card p-10 flex justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] sm:text-xl font-semibold text-[#0F172A]">Keuangan &amp; Verifikasi Identitas</h2>
          <p className="text-xs text-[#475569]">
            Pantau saldo Escrow, saldo siap tarik, laporan pendapatan, dan status verifikasi mitra.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex gap-2 w-full sm:w-auto">
          <a
            href="/api/v1/provider/finance?export=csv"
            className="rr-btn-outline px-3.5 py-2 text-xs inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Unduh CSV
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="rr-btn-outline px-3.5 py-2 text-xs inline-flex items-center justify-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak / PDF
          </button>
        </div>
      </div>

      {/* Balances */}
      <div data-tour="mitra-balances" className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="rr-hero-slate p-5 space-y-2">
          <div className="text-xs text-sky-200 font-semibold flex items-center gap-1.5">
            <Wallet className="w-4 h-4 text-amber-300" /> Saldo Siap Tarik
          </div>
          <div className="font-mono-num text-[28px] sm:text-3xl font-bold">
            {formatRupiah(data.balances.availableBalance)}
          </div>
          <button
            type="button"
            onClick={() => setShowWithdraw(true)}
            className="rr-btn-warm w-full sm:w-auto px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1 mt-1"
          >
            <ArrowUpRight className="w-3.5 h-3.5" /> Tarik Dana ke Rekening
          </button>
        </div>

        <div className="rounded-[20px] bg-gradient-to-br from-white to-amber-50/90 border border-amber-200/80 p-5 space-y-1.5 shadow-xs">
          <div className="text-xs font-semibold text-amber-900/80">Saldo Tertahan di Escrow</div>
          <div className="font-mono-num text-2xl font-bold text-amber-700">
            {formatRupiah(data.balances.escrowBalance)}
          </div>
          <p className="text-[11px] text-[#475569]">
            Otomatis berpindah ke Saldo Siap Tarik saat pelanggan mengonfirmasi tahap Cek Hasil.
          </p>
        </div>

        <div className="rounded-[20px] bg-gradient-to-br from-white to-emerald-50/90 border border-emerald-200/80 p-5 space-y-1.5 shadow-xs">
          <div className="text-xs font-semibold text-emerald-900/80">Biaya Layanan Kemitraan</div>
          <div className="font-mono-num text-2xl font-bold text-emerald-700">
            {data.balances.commissionWaiverRemaining > 0 ? "0% (Bebas Komisi)" : "5% Flat"}
          </div>
          <p className="text-[11px] text-[#475569]">
            {data.balances.commissionWaiverRemaining > 0
              ? `Tersisa ${data.balances.commissionWaiverRemaining} pesanan bebas potongan untuk mendukung awal kemitraan Anda.`
              : "Potongan flat 5% transparan tanpa biaya tersembunyi."}
          </p>
        </div>
      </div>

      {/* Transparent Ledger Table */}
      <section className="rr-card p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Rincian Transaksi &amp; Potongan Platform
        </h3>
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[540px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[rgba(15,23,42,0.09)] text-[#475569]">
                <th className="py-2 pr-3">Kode &amp; Tanggal</th>
                <th className="py-2 pr-3">Layanan</th>
                <th className="py-2 pr-3">Metode</th>
                <th className="py-2 pr-3">Tarif + Add-On</th>
                <th className="py-2 pr-3">Komisi</th>
                <th className="py-2 text-right">Bersih Mitra</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {data.ledger.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#475569]">
                    Belum ada transaksi tercatat.
                  </td>
                </tr>
              ) : (
                data.ledger.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 pr-3">
                      <div className="font-mono font-bold text-[#0F172A]">{row.bookingCode}</div>
                      <div className="text-[11px] text-[#475569]">{row.date}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-[#0F172A]">{row.serviceName}</div>
                      <div className="text-[11px] text-[#475569]">{row.customerName}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-bold text-[10.5px]">
                        {formatPaymentMethod(row.paymentMethod)}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold">
                      {formatRupiah(row.basePrice + row.addonsTotal)}
                    </td>
                    <td className="py-2.5 pr-3 text-amber-800">
                      {row.commissionAmount === 0
                        ? "Rp0 (0%)"
                        : `-${formatRupiah(row.commissionAmount)} (${Math.round(row.commissionRate * 100)}%)`}
                    </td>
                    <td className="py-2.5 text-right font-black text-emerald-700">
                      {formatRupiah(row.netIncome)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* KYC Verification Section */}
      <section id="kyc" className="rr-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Verifikasi Identitas Mitra
              </h3>
              <p className="text-xs text-[#475569]">
                Meningkatkan kepercayaan pelanggan dan menampilkan lencana Mitra Terverifikasi.
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              data.kycStatus === "VERIFIED"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-orange-50 text-amber-800"
            }`}
          >
            {data.kycStatus === "VERIFIED" ? "✓ Terverifikasi" : "Belum Diverifikasi"}
          </span>
        </div>

        {data.kycStatus === "VERIFIED" ? (
          <div className="rounded-2xl bg-emerald-100/50 border border-[#2F6B45]/25 p-4 text-xs text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              Identitas e-KTP dan swafoto Anda telah terverifikasi. Lencana{" "}
              <strong>Terverifikasi</strong> kini tampil aktif pada profil Bengkel Digital Anda.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmitKyc} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#0F172A] block mb-1">NIK e-KTP</label>
              <input
                required
                minLength={8}
                value={ktpNumber}
                onChange={(e) => setKtpNumber(e.target.value)}
                className="rr-input text-xs font-mono"
              />
            </div>
            <div>
              <ImageUploadButton
                label={ktpImageUrl ? "Foto e-KTP Terunggah ✓" : "Unggah Foto e-KTP"}
                prefix="kyc-ktp"
                onUploaded={setKtpImageUrl}
              />
            </div>
            <div>
              <ImageUploadButton
                label={selfieImageUrl ? "Swafoto Terunggah ✓" : "Unggah Swafoto + KTP"}
                prefix="kyc-selfie"
                onUploaded={setSelfieImageUrl}
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={busy}
                className="rr-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> Kirim Verifikasi Identitas
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Withdrawal Modal */}
      {showWithdraw && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleWithdraw} className="rr-card max-w-md w-full p-6 space-y-3.5">
            <h3 className="text-base font-semibold text-[#0F172A]">Tarik Saldo Siap Tarik</h3>
            <p className="text-xs text-[#475569]">
              Saldo tersedia: <strong>{formatRupiah(data.balances.availableBalance)}</strong>
            </p>
            <input
              required
              type="number"
              min={20000}
              max={data.balances.availableBalance}
              value={wdAmount}
              onChange={(e) => setWdAmount(e.target.value)}
              placeholder="Nominal penarikan (Rp)"
              className="rr-input text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="rr-input text-xs"
              >
                <option>BCA</option>
                <option>BRI</option>
                <option>Mandiri</option>
                <option>BNI</option>
                <option>GoPay / DANA</option>
              </select>
              <input
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="No. Rekening / HP"
                className="rr-input text-xs"
              />
            </div>
            <input
              required
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Nama Pemilik Rekening"
              className="rr-input text-xs"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowWithdraw(false)}
                className="rr-btn-outline px-4 py-2 text-xs"
              >
                Batal
              </button>
              <button type="submit" disabled={busy} className="rr-btn-primary px-4 py-2 text-xs">
                Cairkan Dana
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
