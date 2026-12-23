"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  MessageCircle,
  Smartphone,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { HouseDiorama3D } from "@/components/diorama/HouseDiorama3D";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useApp } from "@/components/providers/AppProvider";

export default function MasukPage() {
  const router = useRouter();
  const { refreshSession, notify, demoSwitch } = useApp();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // OTP Modal state
  const [otpMode, setOtpMode] = useState(false);
  const [otpId, setOtpId] = useState("dinda@rawatrumah.id");
  const [otpCode, setOtpCode] = useState("");
  const [sentDemoOtp, setSentDemoOtp] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk.");
        return;
      }
      await refreshSession();
      notify(`Selamat datang kembali, ${data.user.fullName}!`, "success");
      router.push(data.user.role === "PROVIDER" ? "/mitra" : "/beranda");
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", identifier: otpId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim OTP.");
        return;
      }
      setSentDemoOtp(data.demoOtpCode);
      setOtpCode(data.demoOtpCode);
      notify(`Kode verifikasi OTP: ${data.demoOtpCode}`, "info");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", identifier: otpId, code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kode OTP salah.");
        return;
      }
      await refreshSession();
      notify(`Berhasil masuk dengan OTP sebagai ${data.user.fullName}!`, "success");
      router.push(data.user.role === "PROVIDER" ? "/mitra" : "/beranda");
    } finally {
      setLoading(false);
    }
  };

  const quickDemo = async (username: string) => {
    const dest = await demoSwitch(username);
    if (dest) router.push(dest);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] p-4 sm:p-8 flex items-center justify-center">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Architectural Showcase (Desktop) */}
        <div className="hidden lg:flex lg:col-span-6 rr-hero-slate p-8 flex-col justify-between gap-6">
          <div className="space-y-4">
            <BrandLogo variant="horizontal" dark size="md" />
            <h1 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em]">
              Solusi tepercaya untuk setiap sudut{" "}
              <span className="font-serif-display italic font-normal text-[#E2B997]">hunian Anda.</span>
            </h1>
            <p className="text-[14px] text-white/75 leading-relaxed">
              Teknisi lokal terverifikasi, tarif jelas di awal, dan perlindungan Escrow dalam satu
              aplikasi.
            </p>
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/10 p-2">
            <HouseDiorama3D
              userName="Dinda"
              userGender="FEMALE"
              heightClass="h-[250px]"
              showHint={false}
            />
          </div>

          <div className="flex flex-wrap gap-5 text-[12.5px] text-white/80">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#A9D5B2]" strokeWidth={1.6} /> Escrow aman
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#E2B997]" strokeWidth={1.6} /> Garansi 7 hari
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-white/80" strokeWidth={1.6} /> Asisten AI 24 jam
            </span>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="rr-card w-full max-w-md p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#475569] hover:text-[#0F172A]"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Kembali
              </Link>
              <div className="lg:hidden">
                <BrandLogo variant="horizontal" size="sm" />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-black text-[#0F172A]">Masuk ke Akun Anda</h2>
              <p className="text-sm text-[#475569] mt-1">
                Kelola pesanan, jadwal servis rutin, dan layanan RawatRumah Anda.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                {error}
              </div>
            )}

            {!otpMode ? (
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-[#0F172A] block mb-1">
                    Nama pengguna, email, atau nomor HP
                  </label>
                  <input
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Contoh: dinda@rawatrumah.id atau busari_clean"
                    className="rr-input"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#0F172A] block mb-1">
                    Kata sandi
                  </label>
                  <div className="relative">
                    <input
                      required
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="rr-input pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] cursor-pointer"
                      aria-label="Tampilkan sandi"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="rr-btn-primary w-full py-3 text-sm inline-flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Masuk
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpMode(true);
                    setError(null);
                  }}
                  className="rr-btn-outline w-full py-2.5 text-xs sm:text-sm inline-flex items-center justify-center gap-2"
                >
                  <Smartphone className="w-4 h-4" />
                  Masuk dengan kode OTP (SMS/WhatsApp)
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-[#0F172A] block mb-1">
                    Email atau Nomor HP terdaftar
                  </label>
                  <div className="flex gap-2">
                    <input
                      required
                      value={otpId}
                      onChange={(e) => setOtpId(e.target.value)}
                      className="rr-input flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      disabled={loading}
                      className="rr-btn-slate px-3.5 text-xs shrink-0"
                    >
                      Kirim OTP
                    </button>
                  </div>
                </div>

                {sentDemoOtp && (
                  <div className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-700">
                    Kode verifikasi Anda: <span className="font-mono text-sm">{sentDemoOtp}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-bold text-[#0F172A] block mb-1">
                    Kode OTP (6 digit)
                  </label>
                  <input
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="6 digit kode OTP"
                    className="rr-input font-mono tracking-widest"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="rr-btn-primary w-full py-3 text-sm"
                >
                  Verifikasi &amp; Masuk
                </button>

                <button
                  type="button"
                  onClick={() => setOtpMode(false)}
                  className="w-full text-center text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Kembali ke masuk dengan kata sandi
                </button>
              </form>
            )}

            {/* Quick Access Sample Accounts */}
            <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
              <div className="text-[11px] font-bold text-[#475569] uppercase tracking-wider">
                Akses Cepat · Pilih Profil
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => quickDemo("dinda")}
                  className="rounded-xl bg-[#F4F7FB] hover:bg-[#F1F5F9] border border-[rgba(15,23,42,0.09)] p-2.5 text-left cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#0F172A]">Pelanggan · Dinda</div>
                  <div className="text-[10px] text-[#475569]">Pesanan aktif &amp; Buku Servis</div>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemo("busari_clean")}
                  className="rounded-xl bg-emerald-100/60 hover:bg-emerald-100 border border-[#2F6B45]/20 p-2.5 text-left cursor-pointer"
                >
                  <div className="text-xs font-bold text-emerald-700">Mitra · Bu Sari</div>
                  <div className="text-[10px] text-emerald-700/80">Layanan Kebersihan</div>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemo("pakbudi_servis")}
                  className="rounded-xl bg-sky-100/60 hover:bg-sky-100 border border-[#0284C7]/20 p-2.5 text-left cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#1D4ED8]">Mitra · Pak Budi</div>
                  <div className="text-[10px] text-[#1D4ED8]/80">Teknisi Elektronik &amp; AC</div>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemo("bagus_clean")}
                  className="rounded-xl bg-orange-50/60 hover:bg-orange-50 border border-[#8A5A12]/20 p-2.5 text-left cursor-pointer"
                >
                  <div className="text-xs font-bold text-amber-800">Mitra Baru · Bagus</div>
                  <div className="text-[10px] text-amber-800/80">Program Bebas Komisi 0%</div>
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-[#475569]">
              Belum punya akun?{" "}
              <Link href="/daftar" className="font-semibold text-[#0F172A] underline">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
