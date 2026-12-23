"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
  Store,
  CalendarClock,
  Wallet,
  Eye,
  Home,
  ShieldCheck,
  ChevronDown,
  HelpCircle,
  ArrowLeftRight,
  X,
  Check,
  LogOut,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { triggerTourReplay } from "@/components/tour/SpotlightTour";
import { BottomSceneBackdrop } from "@/components/layout/BottomSceneBackdrop";

const PROVIDER_TABS = [
  { href: "/mitra", label: "Dashboard", icon: LayoutDashboard, accent: "text-amber-300" },
  { href: "/mitra/orderan", label: "Orderan", icon: ClipboardCheck, accent: "text-emerald-300" },
  { href: "/mitra/bengkel", label: "Bengkel Digital", icon: Store, accent: "text-sky-300" },
  { href: "/mitra/jadwal", label: "Jadwal & Area", icon: CalendarClock, accent: "text-cyan-300" },
  { href: "/mitra/keuangan", label: "Keuangan", icon: Wallet, accent: "text-teal-300" },
];

export function ProviderShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, refreshSession, notify, demoSwitch } = useApp();
  const [toggling, setToggling] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);

  const liteMode = user?.providerProfile?.liteMode ?? false;
  const isOnline = user?.providerProfile?.isOnline ?? true;

  const toggleField = async (field: "isOnline" | "liteMode", next: boolean) => {
    setToggling(true);
    try {
      const res = await fetch("/api/v1/provider/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: next }),
      });
      if (res.ok) {
        await refreshSession();
        notify(
          field === "isOnline"
            ? next
              ? "Bengkel Digital sekarang ONLINE menerima pesanan"
              : "Status diubah ke OFFLINE sementara"
            : next
            ? "Tampilan Besar diaktifkan agar tombol dan teks lebih mudah dibaca"
            : "Kembali ke tampilan standar",
          "success"
        );
      }
    } finally {
      setToggling(false);
    }
  };

  const handleSwitch = async (username: string) => {
    setSwitcherOpen(false);
    setMobileAccountOpen(false);
    const dest = await demoSwitch(username);
    if (dest) router.push(dest);
  };

  const handleLogout = async () => {
    setSwitcherOpen(false);
    setMobileAccountOpen(false);
    await fetch("/api/v1/auth/logout", { method: "POST" });
    await refreshSession();
    notify("Anda telah keluar dari akun.", "info");
    router.push("/masuk");
  };

  return (
    <div
      className={`min-h-screen flex flex-col lg:flex-row text-[#0F172A] ${
        liteMode ? "rr-lite-mode" : ""
      }`}
    >
      {/* High-Contrast Deep Emerald-Teal Provider Sidebar */}
      <aside className="hidden lg:flex lg:w-[238px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-gradient-to-b from-[#0C2D31] via-[#0F3B40] to-[#092226] text-white px-3.5 py-4 z-30 shadow-[4px_0_28px_-12px_rgba(12,45,49,0.5)]">
        <div className="px-1.5 pb-4 border-b border-white/10 flex items-center justify-between">
          <Link href="/mitra" className="flex items-center">
            <BrandLogo variant="horizontal" dark size="sm" subtitle="Portal Mitra" />
          </Link>
        </div>

        <nav className="flex flex-col gap-1.5 mt-4" aria-label="Navigasi mitra">
          {PROVIDER_TABS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/mitra"
                ? pathname === "/mitra"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`h-10 px-3 rounded-xl flex items-center gap-2.5 text-[14px] transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white font-semibold shadow-[0_8px_20px_-6px_rgba(249,115,22,0.55)]"
                    : "text-teal-100/80 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    active ? "text-white" : item.accent
                  }`}
                  strokeWidth={active ? 2 : 1.7}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="my-4 h-px bg-white/10" />

        <button
          type="button"
          onClick={() => handleSwitch("dinda")}
          className="h-9 px-3 rounded-xl flex items-center gap-2.5 text-[13.5px] font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/20 transition-colors cursor-pointer text-left"
        >
          <Home className="w-[16px] h-[16px] shrink-0" strokeWidth={1.8} />
          <span>Mode Pelanggan</span>
        </button>

        {/* Bottom Profile & Switcher */}
        <div className="mt-auto pt-3 border-t border-white/10 relative">
          <button
            type="button"
            onClick={() => setSwitcherOpen((o) => !o)}
            className="w-full p-2 rounded-2xl bg-white/[0.06] hover:bg-white/12 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.providerProfile?.workshopName || user.fullName}
                className="w-8 h-8 rounded-full object-cover shrink-0 ring-2 ring-emerald-300/40"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] text-white text-[13px] font-semibold flex items-center justify-center shrink-0">
                {(user?.providerProfile?.workshopName || "M").charAt(0)}
              </span>
            )}
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[13px] font-semibold text-white truncate">
                {user?.providerProfile?.workshopName || "Portal Mitra"}
              </div>
              <div className="text-[11px] text-teal-200/80 truncate">Beralih akun</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-teal-200 shrink-0" />
          </button>

          {switcherOpen && (
            <div className="absolute left-0 bottom-14 w-60 rounded-2xl bg-white text-[#0F172A] border border-teal-100 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.45)] p-1.5 z-50">
              <button
                type="button"
                onClick={() => handleSwitch("dinda")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-[#0F2744]">Dinda Rahma (Pelanggan)</div>
                <div className="text-[11px] text-[#64748B]">Kembali ke tampilan pelanggan</div>
              </button>
              <button
                type="button"
                onClick={() => handleSwitch("busari_clean")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-emerald-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-emerald-700">Bu Sari Clean</div>
                <div className="text-[11px] text-[#64748B]">Mitra Kebersihan</div>
              </button>
              <button
                type="button"
                onClick={() => handleSwitch("pakbudi_servis")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-indigo-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-indigo-700">Pak Budi Servis</div>
                <div className="text-[11px] text-[#64748B]">Mitra Elektronik &amp; AC</div>
              </button>
              <button
                type="button"
                onClick={() => handleSwitch("bagus_clean")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-orange-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-orange-700">Bagus Bersih</div>
                <div className="text-[11px] text-[#64748B]">Mitra Baru · Bebas Komisi 0%</div>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="relative flex-1 min-w-0 flex flex-col pb-48 lg:pb-44">
        <BottomSceneBackdrop hasSidebar />
        <header className="sticky top-0 z-20 bg-white/95 border-b border-teal-900/10 px-3 sm:px-4 lg:px-8 h-14 flex items-center shadow-[0_4px_16px_-12px_rgba(12,45,49,0.16)]">
          <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileAccountOpen(true)}
              className="lg:pointer-events-none flex items-center gap-2 min-w-0 text-left cursor-pointer lg:cursor-default"
              aria-label="Info akun & ganti akun"
            >
              <span className="lg:hidden shrink-0">
                <BrandLogo variant="mark" size="sm" />
              </span>
              <div className="flex items-center gap-1.5 min-w-0">
                <h1 className="text-[14px] sm:text-[15px] font-semibold text-[#0F172A] truncate">
                  {user?.providerProfile?.workshopName || "Portal Mitra RumaFix"}
                </h1>
                {user?.providerProfile?.kycStatus === "VERIFIED" && (
                  <>
                    <ShieldCheck
                      className="sm:hidden w-4 h-4 text-emerald-600 shrink-0"
                      strokeWidth={2.2}
                      aria-label="Mitra Terverifikasi"
                    />
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                      <ShieldCheck className="w-3 h-3" strokeWidth={2} />
                      Terverifikasi
                    </span>
                  </>
                )}
              </div>
            </button>

            <div data-tour="mitra-status-controls" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {user?.role === "PROVIDER" && (
                <>
                  <button
                    type="button"
                    disabled={toggling}
                    onClick={() => toggleField("isOnline", !isOnline)}
                    className={`inline-flex items-center gap-1.5 rounded-full h-8 px-2.5 sm:px-3.5 text-[12px] sm:text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                      isOnline
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isOnline ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    {isOnline ? "Online" : "Offline"}
                  </button>

                  <button
                    type="button"
                    disabled={toggling}
                    onClick={() => toggleField("liteMode", !liteMode)}
                    className={`hidden sm:inline-flex items-center gap-1.5 rounded-full h-8 px-3.5 text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                      liteMode
                        ? "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white border-transparent"
                        : "bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100"
                    }`}
                    title="Perbesar tombol dan teks"
                  >
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
                    {liteMode ? "Tampilan Besar: Aktif" : "Tampilan Besar"}
                  </button>
                </>
              )}

              {/* Prominent Mobile/Android Account Switcher Button */}
              <button
                type="button"
                onClick={() => setMobileAccountOpen(true)}
                aria-label="Ganti akun atau beralih ke mode pelanggan"
                className="lg:hidden inline-flex items-center gap-1.5 rounded-full h-8 px-3 bg-[#0F2744] hover:bg-[#163B66] active:scale-[0.97] text-white text-[12px] font-semibold shadow-xs transition-all cursor-pointer shrink-0"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={2.1} />
                <span>Ganti Akun</span>
              </button>

              <button
                type="button"
                onClick={triggerTourReplay}
                aria-label="Panduan halaman ini"
                title="Putar ulang panduan"
                className="w-8 h-8 rounded-full bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <HelpCircle className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 flex-1 px-4 lg:px-8 py-7 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* High-Contrast Mobile Bottom Nav */}
      <nav
        aria-label="Navigasi mitra mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0C2D31] text-white border-t border-white/10 px-2 pt-2 pb-[max(10px,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 max-w-lg mx-auto">
          {PROVIDER_TABS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/mitra"
                ? pathname === "/mitra"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 py-1 rounded-xl ${
                  active ? "text-[#FB923C] font-semibold" : "text-teal-200/70"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.1 : 1.6} />
                <span className="text-[10px] truncate">{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Android / Mobile Bottom Sheet — Ganti Akun & Mode */}
      {mobileAccountOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ganti akun mitra"
          className="lg:hidden fixed inset-0 z-[70] flex items-end justify-center bg-[#0F2744]/55"
          onClick={() => setMobileAccountOpen(false)}
        >
          <div
            className="rr-tour-card w-full max-w-lg rounded-t-3xl bg-white text-[#0F172A] shadow-2xl px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto" />

            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-bold text-[#0F2744]">Ganti Akun &amp; Mode</h2>
                <p className="text-[12px] text-[#64748B]">
                  Beralih ke akun mitra lain atau kembali ke tampilan Pelanggan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileAccountOpen(false)}
                aria-label="Tutup panel ganti akun"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#475569] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Active Provider Account + Android Lite Mode Toggle */}
            <div className="rounded-2xl bg-[#F4F7FB] border border-sky-900/10 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.providerProfile?.workshopName || user.fullName}
                    className="w-10 h-10 rounded-full object-cover shrink-0 ring-2 ring-emerald-300"
                  />
                ) : (
                  <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] text-white text-[15px] font-bold flex items-center justify-center shrink-0">
                    {(user?.providerProfile?.workshopName || "M").charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-[#0F172A] truncate">
                    {user?.providerProfile?.workshopName || user?.fullName || "Portal Mitra"}
                  </div>
                  <div className="text-[11.5px] text-[#64748B] truncate">
                    {user ? `@${user.username} · Sedang aktif` : "Belum masuk"}
                  </div>
                </div>
              </div>
              {user?.role === "PROVIDER" && (
                <button
                  type="button"
                  disabled={toggling}
                  onClick={() => toggleField("liteMode", !liteMode)}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-semibold border cursor-pointer transition-colors ${
                    liteMode
                      ? "bg-[#EA580C] text-white border-transparent"
                      : "bg-white text-orange-800 border-orange-200"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  {liteMode ? "Besar: ON" : "Teks Besar"}
                </button>
              )}
            </div>

            {/* Prominent Switch to Customer Mode */}
            <button
              type="button"
              onClick={() => handleSwitch("dinda")}
              className="w-full rounded-2xl bg-gradient-to-r from-[#0F2744] to-[#0284C7] text-white p-3.5 flex items-center justify-between gap-3 text-left shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Home className="w-4.5 h-4.5 text-sky-200" />
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold">Kembali ke Mode Pelanggan</div>
                  <div className="text-[11.5px] text-sky-100/85 truncate">
                    Dinda Rahma · Pelanggan (Waru, Sidoarjo)
                  </div>
                </div>
              </div>
              <ArrowLeftRight className="w-4 h-4 text-sky-200 shrink-0" />
            </button>

            {/* Quick Switch Provider Accounts */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1">
                Beralih Akun Penyedia Jasa
              </div>
              {[
                {
                  username: "busari_clean",
                  name: "Bu Sari Clean",
                  desc: "Mitra Kebersihan · Rating 4.9",
                  badge: "bg-emerald-100 text-emerald-800",
                },
                {
                  username: "pakbudi_servis",
                  name: "Pak Budi Servis",
                  desc: "Mitra Elektronik & AC · Berpengalaman",
                  badge: "bg-sky-100 text-sky-800",
                },
                {
                  username: "bagus_clean",
                  name: "Bagus Bersih",
                  desc: "Mitra Baru · Program Bebas Komisi 0%",
                  badge: "bg-orange-100 text-orange-800",
                },
              ].map((acc) => {
                const isCurrent = user?.username === acc.username;
                return (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => handleSwitch(acc.username)}
                    className={`w-full rounded-2xl border p-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isCurrent
                        ? "bg-emerald-50/80 border-emerald-300"
                        : "bg-white border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-bold text-[#0F172A] truncate">
                          {acc.name}
                        </span>
                        {isCurrent && (
                          <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${acc.badge}`}>
                            <Check className="w-3 h-3" /> Aktif
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-[#64748B] truncate mt-0.5">{acc.desc}</div>
                    </div>
                    {!isCurrent && (
                      <span className="text-[11.5px] font-semibold text-[#1D4ED8] shrink-0">
                        Pilih ›
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Login / Register / Logout Actions */}
            <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-2">
              <Link
                href="/masuk"
                onClick={() => setMobileAccountOpen(false)}
                className="text-center py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[12px] font-semibold text-[#0F172A]"
              >
                Masuk Lain
              </Link>
              <Link
                href="/daftar"
                onClick={() => setMobileAccountOpen(false)}
                className="text-center py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[12px] font-semibold text-[#0369A1]"
              >
                Daftar Baru
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-1 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-[12px] font-semibold text-red-700 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
