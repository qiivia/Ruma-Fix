"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Compass,
  ClipboardList,
  Sparkles,
  User,
  Bell,
  MapPin,
  Search,
  Wrench,
  ChevronDown,
  Headphones,
  HelpCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { TanyaRawatChat } from "@/components/ai/TanyaRawatChat";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { triggerTourReplay } from "@/components/tour/SpotlightTour";
import { BottomSceneBackdrop } from "@/components/layout/BottomSceneBackdrop";

const NAV_ITEMS = [
  { href: "/beranda", label: "Beranda", icon: Home, accent: "text-sky-300" },
  { href: "/eksplor", label: "Eksplor", icon: Compass, accent: "text-amber-300" },
  { href: "/pesanan", label: "Pesanan", icon: ClipboardList, accent: "text-emerald-300" },
  { href: "/asisten-ai", label: "Tanya AI", icon: Sparkles, accent: "text-cyan-300" },
  { href: "/profil", label: "Profil", icon: User, accent: "text-orange-300" },
];

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    unreadNotifications,
    selectedAddress,
    aiDrawerOpen,
    setAiDrawerOpen,
    demoSwitch,
  } = useApp();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");

  const handleQuickSwitch = async (username: string) => {
    setSwitcherOpen(false);
    const dest = await demoSwitch(username);
    if (dest) router.push(dest);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQ.trim()) {
      router.push("/eksplor");
      return;
    }
    router.push(`/eksplor?q=${encodeURIComponent(searchQ.trim())}`);
  };

  const hideFloatingAi = pathname.startsWith("/asisten-ai");

  return (
    <div className="min-h-screen flex flex-col lg:flex-row text-[#0F172A]">
      {/* High-Contrast Dark Ocean-Navy Sidebar (matches Provider Sidebar contrast!) */}
      <aside className="hidden lg:flex lg:w-[238px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-gradient-to-b from-[#0F2744] via-[#123156] to-[#0B1E36] text-white px-3.5 py-4 z-30 shadow-[4px_0_28px_-12px_rgba(15,39,68,0.45)]">
        <div className="flex items-center justify-between gap-2 px-1.5 pb-4 border-b border-white/10">
          <Link href="/beranda" className="flex items-center">
            <BrandLogo variant="horizontal" dark size="sm" subtitle="Pelanggan" />
          </Link>
          <Link
            href="/notifikasi"
            aria-label="Notifikasi"
            className="relative w-8 h-8 rounded-full bg-white/10 hover:bg-white/18 text-sky-200 hover:text-white flex items-center justify-center transition-colors"
          >
            <Bell className="w-[16px] h-[16px]" strokeWidth={1.7} />
            {unreadNotifications > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#F97316] ring-2 ring-[#0F2744]" />
            )}
          </Link>
        </div>

        <nav className="flex flex-col gap-1.5 mt-4" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/beranda" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`h-10 px-3 rounded-xl flex items-center gap-2.5 text-[14px] transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white font-semibold shadow-[0_8px_20px_-6px_rgba(14,165,233,0.6)]"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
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

        <div className="flex flex-col gap-1.5">
          <Link
            href="/chat-cs"
            className={`h-9 px-3 rounded-xl flex items-center gap-2.5 text-[13.5px] transition-colors ${
              pathname.startsWith("/chat-cs")
                ? "bg-white/16 text-white font-semibold"
                : "text-slate-300 hover:text-white hover:bg-white/10"
            }`}
          >
            <Headphones className="w-[16px] h-[16px] text-cyan-300 shrink-0" strokeWidth={1.7} />
            <span>Bantuan CS</span>
          </Link>
          <button
            type="button"
            onClick={() => handleQuickSwitch("busari_clean")}
            className="h-9 px-3 rounded-xl flex items-center gap-2.5 text-[13.5px] font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/20 transition-colors cursor-pointer text-left"
          >
            <Wrench className="w-[16px] h-[16px] shrink-0" strokeWidth={1.8} />
            <span>Portal Mitra</span>
          </button>
        </div>

        {/* Bottom User Profile & Account Switcher */}
        <div className="mt-auto pt-3 border-t border-white/10 relative">
          <button
            type="button"
            onClick={() => setSwitcherOpen((o) => !o)}
            className="w-full p-2 rounded-2xl bg-white/[0.06] hover:bg-white/12 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="w-8 h-8 rounded-full object-cover shrink-0 ring-2 ring-sky-300/40"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F97316] to-[#EA580C] text-white text-[13px] font-semibold flex items-center justify-center shrink-0 shadow-sm">
                {user ? user.fullName.charAt(0) : "T"}
              </span>
            )}
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[13px] font-semibold text-white truncate">
                {user ? user.fullName : "Mode Tamu"}
              </div>
              <div className="text-[11px] text-sky-200/80 truncate">
                {user ? `@${user.username}` : "Masuk / Beralih akun"}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-300 shrink-0" />
          </button>

          {switcherOpen && (
            <div className="absolute left-0 bottom-14 w-60 rounded-2xl bg-white text-[#0F172A] border border-sky-100 shadow-[0_20px_50px_-14px_rgba(15,39,68,0.45)] p-1.5 z-50">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[#64748B]">
                Beralih profil
              </div>
              <button
                type="button"
                onClick={() => handleQuickSwitch("dinda")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-sky-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-[#0F2744]">Dinda Rahma</div>
                <div className="text-[11px] text-[#64748B]">Pelanggan · Waru</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickSwitch("busari_clean")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-emerald-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-emerald-700">Bu Sari Clean</div>
                <div className="text-[11px] text-[#64748B]">Mitra Kebersihan</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickSwitch("pakbudi_servis")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-indigo-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-indigo-700">Pak Budi Servis</div>
                <div className="text-[11px] text-[#64748B]">Mitra Elektronik &amp; AC</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickSwitch("bagus_clean")}
                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-orange-50 text-[12.5px] cursor-pointer"
              >
                <div className="font-semibold text-orange-700">Bagus Bersih</div>
                <div className="text-[11px] text-[#64748B]">Mitra Baru · 0% komisi</div>
              </button>
              <div className="border-t border-slate-100 mt-1 pt-1.5 flex gap-1.5 px-1 pb-0.5">
                <Link
                  href="/masuk"
                  onClick={() => setSwitcherOpen(false)}
                  className="flex-1 text-center py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[12px] font-semibold text-[#0F172A]"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  onClick={() => setSwitcherOpen(false)}
                  className="flex-1 text-center py-1.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] text-[12px] font-semibold text-white"
                >
                  Daftar
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="relative flex-1 min-w-0 flex flex-col pb-48 lg:pb-44">
        <BottomSceneBackdrop hasSidebar />
        <header className="sticky top-0 z-20 bg-white/95 border-b border-sky-900/10 px-3.5 sm:px-5 lg:px-8 h-16 flex items-center shadow-[0_4px_16px_-12px_rgba(15,39,68,0.16)]">
          <div className="max-w-5xl w-full mx-auto flex items-center gap-2.5 sm:gap-3">
            <Link href="/beranda" className="lg:hidden shrink-0" title="RumaFix">
              <BrandLogo variant="mark" size="sm" />
            </Link>

            <form onSubmit={handleSearch} className="flex-1 min-w-0 relative">
              <Search
                className="w-4 h-4 text-[#0284C7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.9}
              />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Cari layanan, keluhan rumah, atau teknisi..."
                className="w-full h-10 bg-[#F4F7FB] border border-sky-900/14 rounded-full pl-10 pr-4 sm:pr-20 text-[13.5px] text-[#0F172A] placeholder:text-[#64748B] outline-none focus:bg-white focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20 transition-all"
              />
              <button
                type="submit"
                className="hidden sm:inline-flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 h-7 px-3.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] hover:brightness-110 text-white text-[12px] font-semibold transition-all cursor-pointer"
              >
                Cari
              </button>
            </form>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/profil#alamat"
                className="hidden md:inline-flex items-center gap-1.5 h-10 rounded-full bg-[#FFF7ED] border border-orange-200 px-3.5 text-[12.5px] font-semibold text-[#9A3412] hover:bg-orange-100 transition-colors shrink-0"
              >
                <MapPin className="w-3.5 h-3.5 text-[#EA580C]" strokeWidth={2} />
                <span className="max-w-[150px] truncate">
                  {selectedAddress
                    ? `${selectedAddress.district}, ${selectedAddress.city}`
                    : user
                    ? `${user.district}, ${user.city}`
                    : "Waru, Sidoarjo"}
                </span>
              </Link>

              <button
                type="button"
                onClick={triggerTourReplay}
                aria-label="Panduan halaman ini"
                title="Putar ulang panduan"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] hover:bg-blue-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <HelpCircle className="w-4 h-4" strokeWidth={1.9} />
              </button>

              <Link
                href="/notifikasi"
                aria-label="Notifikasi"
                className="lg:hidden relative w-9 h-9 rounded-full bg-[#F4F7FB] border border-slate-200 flex items-center justify-center text-[#0F2744] shrink-0"
              >
                <Bell className="w-4 h-4" strokeWidth={1.8} />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] rounded-full bg-[#EA580C] text-white text-[10px] font-semibold flex items-center justify-center px-1">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </header>

        <main className="relative z-10 flex-1 px-3.5 sm:px-5 lg:px-8 py-5 sm:py-7 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* High-Contrast Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0F2744] text-white border-t border-white/10 px-2 pt-2 pb-[max(10px,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/beranda" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 py-1 rounded-xl transition-colors ${
                  active ? "text-[#38BDF8] font-semibold" : "text-slate-400"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.1 : 1.6} />
                <span className="text-[10.5px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Cohesive Ocean-Navy Floating Tanya RumaFix AI Button & Drawer */}
      {!hideFloatingAi && (
        <>
          <button
            type="button"
            data-tour="customer-ai-fab"
            onClick={() => setAiDrawerOpen(true)}
            className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0F2744] via-[#1D4ED8] to-[#0284C7] hover:brightness-110 active:scale-[0.98] text-white px-4 h-11 text-[13px] font-semibold shadow-[0_12px_32px_-6px_rgba(15,39,68,0.52)] border border-white/15 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#FB923C]" strokeWidth={2} />
            <span>Tanya RumaFix</span>
          </button>

          {aiDrawerOpen && (
            <div className="fixed inset-0 z-50 bg-[#0F2744]/45 flex justify-end p-2 sm:p-4">
              <div className="w-full max-w-md h-full">
                <TanyaRawatChat
                  mode="drawer"
                  onClose={() => setAiDrawerOpen(false)}
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
