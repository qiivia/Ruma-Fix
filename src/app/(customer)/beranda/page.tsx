"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Wrench, Bell, Gift, ShieldCheck, Sparkles, Check, Clock, ClipboardList } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { HouseDiorama3D } from "@/components/diorama/HouseDiorama3D";
import { OrderProgressTracker } from "@/components/tracker/OrderProgressTracker";
import { CategoryIcon } from "@/components/shared/CategoryIcons";
import { formatRelativeTime, formatBookingStatus } from "@/lib/format";
import { readClientCache, writeClientCache } from "@/lib/client-cache";
import { mapBookingStatusToStageIndex } from "@/modules/booking-escrow/service";
import type { BookingStatus } from "@prisma/client";

interface CategorySummary {
  id: string;
  slug: string;
  name: string;
  themeBg: string;
  themeFg: string;
  servicesCount: number;
}

interface HomeAssetItem {
  id: string;
  name: string;
  categorySlug: string;
  daysSinceLast: number;
  intervalDays: number;
  progressPercent: number;
  status: "OVERDUE" | "DUE_SOON" | "HEALTHY";
}

interface ActiveOrderSummary {
  id: string;
  bookingCode: string;
  status: BookingStatus;
  totalPrice: number;
  serviceItem: { name: string; category: { name: string } };
  provider: { id: string; workshopName: string; avgRating: number };
}

interface NotifItem {
  id: string;
  title: string;
  body: string;
  targetUrl: string;
  createdAt: string;
  isRead: boolean;
}

const CATEGORY_VIBRANT: Record<
  string,
  { card: string; icon: string; count: string }
> = {
  kebersihan: {
    card: "bg-sky-50/90 border-sky-200/80 hover:border-sky-400",
    icon: "bg-gradient-to-br from-sky-500 to-blue-600 text-white",
    count: "text-sky-700",
  },
  listrik: {
    card: "bg-amber-50/90 border-amber-200/80 hover:border-amber-400",
    icon: "bg-gradient-to-br from-amber-500 to-orange-500 text-white",
    count: "text-amber-700",
  },
  air: {
    card: "bg-cyan-50/90 border-cyan-200/80 hover:border-cyan-400",
    icon: "bg-gradient-to-br from-cyan-500 to-teal-600 text-white",
    count: "text-cyan-700",
  },
  elektronik: {
    card: "bg-violet-50/90 border-violet-200/80 hover:border-violet-400",
    icon: "bg-gradient-to-br from-violet-500 to-indigo-600 text-white",
    count: "text-violet-700",
  },
  bangunan: {
    card: "bg-orange-50/90 border-orange-200/80 hover:border-orange-400",
    icon: "bg-gradient-to-br from-orange-500 to-rose-500 text-white",
    count: "text-orange-700",
  },
  perabotan: {
    card: "bg-emerald-50/90 border-emerald-200/80 hover:border-emerald-400",
    icon: "bg-gradient-to-br from-emerald-500 to-green-600 text-white",
    count: "text-emerald-700",
  },
};

export default function BerandaPage() {
  const router = useRouter();
  const { user, selectedAddress, setAiContext, openAiWithPrompt, notify } = useApp();

  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [assets, setAssets] = useState<HomeAssetItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<ActiveOrderSummary | null>(null);
  const [warrantyCount, setWarrantyCount] = useState(0);
  const [notifs, setNotifs] = useState<NotifItem[]>([]);
  const [copiedPromo, setCopiedPromo] = useState(false);

  useEffect(() => {
    setAiContext({ label: "Beranda RawatRumah" });
  }, [setAiContext]);

  useEffect(() => {
    const cacheKey = `rr:beranda:${user?.id || "guest"}`;
    const cached = readClientCache<{
      categories: CategorySummary[];
      assets: HomeAssetItem[];
      activeOrder: ActiveOrderSummary | null;
      warrantyCount: number;
      notifs: NotifItem[];
    }>(cacheKey, 60_000);

    if (cached) {
      setCategories(cached.categories || []);
      setAssets(cached.assets || []);
      setActiveOrder(cached.activeOrder || null);
      setWarrantyCount(cached.warrantyCount || 0);
      setNotifs(cached.notifs || []);
    }

    let cancelled = false;
    fetch("/api/v1/beranda")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || cancelled) return;
        writeClientCache(cacheKey, d);
        setCategories(d.categories || []);
        setAssets(d.assets || []);
        setActiveOrder(d.activeOrder || null);
        setWarrantyCount(d.warrantyCount || 0);
        setNotifs(d.notifs || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const urgentAsset =
    assets.find((a) => a.status === "OVERDUE" || a.status === "DUE_SOON") || assets[0];

  const greetingName = user ? user.fullName.split(" ")[0] : "Tamu";
  const stageIndex = activeOrder ? mapBookingStatusToStageIndex(activeOrder.status) : 3;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Mobile-First Editorial Header + Full-Width 3-Column KPI Strip */}
      <section className="space-y-3.5 sm:space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center rounded-full bg-sky-100 text-sky-800 px-2.5 py-0.5 font-mono-num text-[10.5px] sm:text-[11px] uppercase tracking-[0.1em] font-semibold">
              Ruang Hunian
            </span>
            <h1 className="text-[22px] sm:text-[32px] font-semibold text-[#0F172A] tracking-[-0.03em] leading-tight mt-1 truncate">
              {user ? (
                <>
                  Halo,{" "}
                  <span className="font-serif-display italic font-normal text-[#0284C7]">
                    {greetingName}
                  </span>
                </>
              ) : (
                "Rawat hunian Anda"
              )}
            </h1>
          </div>

          <button
            type="button"
            onClick={() =>
              openAiWithPrompt("Bantu saya memilih layanan perawatan rumah yang paling dibutuhkan hari ini.")
            }
            className="h-9 sm:h-11 px-3.5 sm:px-5 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#2563EB] hover:brightness-110 text-white text-[12.5px] sm:text-[13.5px] font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition-all shadow-sm cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
            <span>Tanya AI</span>
          </button>
        </div>

        {/* Mobile Location Pill (shows cleanly on Android where desktop header hides it) */}
        <Link
          href="/profil#alamat"
          className="md:hidden flex items-center justify-between gap-2 rounded-2xl bg-white/95 border border-orange-200/80 px-3.5 py-2.5 text-[12.5px] shadow-xs"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#EA580C] shrink-0" />
            <span className="font-semibold text-[#0F172A] truncate">
              {selectedAddress
                ? `${selectedAddress.label} · ${selectedAddress.district}, ${selectedAddress.city}`
                : user
                ? `${user.district}, ${user.city}`
                : "Waru, Sidoarjo"}
            </span>
          </span>
          <span className="text-[11.5px] font-semibold text-[#EA580C] shrink-0">Ubah ›</span>
        </Link>

        {/* Always 3-Column Wide KPI Row (compact & sleek on Android, spacious on Desktop) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <Link
            href="/pesanan"
            className="rounded-2xl sm:rounded-[20px] bg-gradient-to-br from-white via-white to-sky-50/95 border border-sky-200/80 hover:border-sky-400 p-3 sm:p-5 flex flex-col justify-between gap-2 sm:gap-3 shadow-xs rr-card-hover group"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] sm:text-[13px] font-semibold text-sky-900/85 truncate">
                <span className="sm:hidden">Aktif</span>
                <span className="hidden sm:inline">Pesanan Aktif</span>
              </span>
              <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-sky-100 text-blue-700 flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-1">
              <span className="font-mono-num text-[24px] sm:text-[36px] font-bold text-blue-700 leading-none tracking-tight">
                {user?.stats.activeBookingsCount ?? 0}
              </span>
              <span className="hidden sm:inline text-[11.5px] font-medium text-sky-700/80 group-hover:text-blue-700">
                Sedang berjalan ›
              </span>
            </div>
          </Link>

          <Link
            href="/pesanan"
            className="rounded-2xl sm:rounded-[20px] bg-gradient-to-br from-white via-white to-emerald-50/95 border border-emerald-200/80 hover:border-emerald-400 p-3 sm:p-5 flex flex-col justify-between gap-2 sm:gap-3 shadow-xs rr-card-hover group"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] sm:text-[13px] font-semibold text-emerald-900/85 truncate">
                <span className="sm:hidden">Garansi</span>
                <span className="hidden sm:inline">Garansi Aktif</span>
              </span>
              <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-1">
              <span className="font-mono-num text-[24px] sm:text-[36px] font-bold text-emerald-600 leading-none tracking-tight">
                {warrantyCount}
              </span>
              <span className="hidden sm:inline text-[11.5px] font-medium text-emerald-700/80 group-hover:text-emerald-700">
                Perlindungan 7 hari ›
              </span>
            </div>
          </Link>

          <Link
            href="/pesanan"
            className="rounded-2xl sm:rounded-[20px] bg-gradient-to-br from-white via-white to-orange-50/95 border border-orange-200/80 hover:border-orange-400 p-3 sm:p-5 flex flex-col justify-between gap-2 sm:gap-3 shadow-xs rr-card-hover group"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] sm:text-[13px] font-semibold text-orange-900/85 truncate">
                <span className="sm:hidden">Total</span>
                <span className="hidden sm:inline">Total Pesanan</span>
              </span>
              <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <ClipboardList className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-1">
              <span className="font-mono-num text-[24px] sm:text-[36px] font-bold text-orange-600 leading-none tracking-tight">
                {user?.stats.totalBookingsCount ?? 0}
              </span>
              <span className="hidden sm:inline text-[11.5px] font-medium text-orange-700/80 group-hover:text-orange-700">
                Semua riwayat ›
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Gojek-Style 3-Column Mobile / 6-Column Desktop Vibrant Category Dock */}
      <section data-tour="beranda-categories" className="space-y-2.5">
        <div className="flex items-center justify-between sm:hidden px-0.5">
          <h2 className="text-[14px] font-semibold text-[#0F172A]">Pilih Layanan</h2>
          <Link href="/eksplor" className="text-[12px] font-semibold text-[#1D4ED8]">
            Semua ›
          </Link>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
          {categories.map((cat) => {
            const style = CATEGORY_VIBRANT[cat.slug] || CATEGORY_VIBRANT.kebersihan;
            return (
              <Link
                key={cat.id}
                href={`/eksplor?kategori=${cat.slug}`}
                className={`rounded-2xl border ${style.card} rr-card-hover px-2.5 py-3 sm:px-3.5 sm:py-3 flex flex-col sm:flex-row items-center text-center sm:text-left gap-2 sm:gap-3 group`}
              >
                <span
                  className={`w-10 h-10 sm:w-9 sm:h-9 rounded-2xl sm:rounded-xl ${style.icon} shadow-sm flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
                >
                  <CategoryIcon slug={cat.slug} className="w-[18px] h-[18px]" />
                </span>
                <div className="min-w-0 w-full">
                  <div className="text-[12px] sm:text-[13px] font-semibold text-[#0F172A] truncate leading-snug">
                    {cat.name}
                  </div>
                  <div className={`text-[10.5px] sm:text-[11px] font-medium tabular-nums ${style.count}`}>
                    {cat.servicesCount} layanan
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Main Vibrant Bento Row: Active Order prioritized cleanly on Android + 3D Interactive Studio */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <div
          data-tour="beranda-diorama"
          className="order-2 lg:order-1 lg:col-span-8 rr-card p-3.5 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-[14.5px] sm:text-[15.5px] font-semibold text-[#0F172A] truncate">
                {selectedAddress
                  ? `${selectedAddress.label} · ${greetingName}`
                  : "Denah Hunian Interaktif 3D"}
              </h2>
              <p className="text-[12px] sm:text-[12.5px] text-[#64748B]">
                Ketuk bagian rumah untuk mencari teknisi terdekat
              </p>
            </div>
            <Link
              href="/profil#home-health"
              className="rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 px-3 py-1.5 text-[11.5px] sm:text-[12px] font-semibold text-sky-800 transition-colors shrink-0"
            >
              Buku Servis ›
            </Link>
          </div>

          <HouseDiorama3D
            userName={greetingName}
            userGender={user?.gender || "FEMALE"}
            heightClass="h-[235px] sm:h-[355px]"
            dueLabel={
              urgentAsset && urgentAsset.status !== "HEALTHY"
                ? `${urgentAsset.name} · perlu servis`
                : null
            }
            onSelectCategory={(slug) => router.push(`/eksplor?kategori=${slug}`)}
          />

          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {(assets.length > 0
              ? assets
              : [
                  { id: "d1", name: "AC Kamar 1", categorySlug: "elektronik", status: "OVERDUE" },
                  { id: "d2", name: "Pompa Air", categorySlug: "air", status: "HEALTHY" },
                  { id: "d3", name: "Listrik 2200W", categorySlug: "listrik", status: "DUE_SOON" },
                ]
            ).map((a) => (
              <Link
                key={a.id}
                href={`/eksplor?kategori=${a.categorySlug}`}
                className={`shrink-0 rounded-full px-3 py-1 text-[11.5px] sm:text-[12px] font-semibold border transition-colors ${
                  a.status === "OVERDUE"
                    ? "bg-orange-100 border-orange-300 text-orange-800"
                    : a.status === "DUE_SOON"
                    ? "bg-amber-100 border-amber-300 text-amber-800"
                    : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                {a.name}
              </Link>
            ))}
          </div>
        </div>

        {/* High-Contrast Ocean-Teal Active Order + Coral Promo (Shown right below categories on Android!) */}
        <div className="order-1 lg:order-2 lg:col-span-4 flex flex-col gap-3.5 sm:gap-4">
          <div className="rr-hero-slate p-5 flex-1 flex flex-col justify-between gap-4">
            {activeOrder ? (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/20 text-emerald-300 px-2.5 py-0.5 text-[11.5px] font-semibold">
                      <span className="rr-live-dot" />
                      {formatBookingStatus(activeOrder.status)}
                    </span>
                    <span className="font-mono-num text-[11.5px] text-sky-200/80">
                      #{activeOrder.bookingCode}
                    </span>
                  </div>
                  <h2 className="text-[17px] font-semibold text-white leading-snug">
                    {activeOrder.serviceItem.name}
                  </h2>
                  <p className="text-[13px] text-sky-100/85">{activeOrder.provider.workshopName}</p>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                  <OrderProgressTracker stage={stageIndex} compact dark />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/12">
                  <div className="text-[12.5px] text-amber-300 font-medium">
                    ★ {activeOrder.provider.avgRating.toFixed(1)} · Terverifikasi
                  </div>
                  <Link
                    href={`/lacak/${activeOrder.id}`}
                    className="rr-btn-warm h-9 px-4 text-[13px] inline-flex items-center gap-1.5 shrink-0"
                  >
                    Lacak <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-start justify-center gap-3.5 py-2">
                <span className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 text-amber-300 flex items-center justify-center">
                  <Wrench className="w-[18px] h-[18px]" strokeWidth={1.8} />
                </span>
                <div className="space-y-1">
                  <h2 className="text-[17px] font-semibold text-white">Belum ada pesanan aktif</h2>
                  <p className="text-[13px] text-sky-100/85 leading-relaxed">
                    Ketuk objek pada rumah 3D atau pilih kategori di atas untuk memesan teknisi.
                  </p>
                </div>
                <Link
                  href="/eksplor"
                  className="rr-btn-warm h-9 px-4 text-[13px] inline-flex items-center gap-1.5"
                >
                  Cari teknisi <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="rr-hero-caramel p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-orange-700">
                <Gift className="w-3.5 h-3.5" />
                <span>Voucher aktif</span>
              </div>
              <div className="text-[15.5px] font-bold text-[#0F172A] mt-0.5">
                Diskon Rp10.000
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText("RAWAT10");
                setCopiedPromo(true);
                notify("Kode promo RAWAT10 disalin.", "success");
              }}
              className="shrink-0 font-mono-num rounded-full border-2 border-dashed border-orange-500 bg-white hover:bg-orange-50 px-3.5 py-1.5 text-[12px] font-bold text-orange-700 inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              {copiedPromo ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> RAWAT10
                </>
              ) : (
                "RAWAT10"
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Vibrant 2-Column Bottom Bento: Emerald Care Reminder + Sky Activity */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-[20px] bg-gradient-to-br from-white to-emerald-50/85 border border-emerald-200/80 p-5 flex flex-col justify-between gap-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-semibold text-[#0F172A]">Pengingat perawatan rutin</h3>
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" strokeWidth={2} />
            </span>
          </div>
          <p className="text-[13.5px] text-[#334155] leading-relaxed">
            {urgentAsset
              ? `${urgentAsset.name} sudah ${urgentAsset.daysSinceLast} hari sejak servis terakhir.`
              : "Cuci AC disarankan tiap 3 bulan agar tetap dingin dan hemat listrik."}
          </p>
          <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500"
              style={{ width: `${urgentAsset?.progressPercent ?? 82}%` }}
            />
          </div>
          <Link
            href={`/eksplor?kategori=${urgentAsset?.categorySlug || "elektronik"}`}
            className="text-[13px] font-semibold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1.5"
          >
            Jadwalkan servis sekarang <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="rounded-[20px] bg-gradient-to-br from-white to-sky-50/85 border border-sky-200/80 p-5 flex flex-col gap-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-semibold text-[#0F172A] flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                <Bell className="w-4 h-4" strokeWidth={2} />
              </span>
              Aktivitas terbaru
            </h3>
            <Link href="/notifikasi" className="text-[12.5px] font-semibold text-sky-700 hover:underline">
              Lihat semua ›
            </Link>
          </div>
          {notifs.length > 0 ? (
            <div className="divide-y divide-sky-100">
              {notifs.slice(0, 2).map((n) => (
                <Link
                  key={n.id}
                  href={n.targetUrl || "/notifikasi"}
                  className="flex items-center justify-between py-2.5 text-[13px] group"
                >
                  <div className="min-w-0 pr-3">
                    <div className="font-semibold text-[#0F172A] group-hover:text-sky-700 truncate">
                      {n.title}
                    </div>
                    <div className="text-[11.5px] text-slate-500">
                      {formatRelativeTime(n.createdAt)}
                    </div>
                  </div>
                  <span className="text-sky-500 font-bold">›</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-slate-500 py-2">
              Belum ada pembaruan pesanan terbaru.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
