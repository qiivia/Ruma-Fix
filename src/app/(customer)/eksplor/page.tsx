"use client";

import React, { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  MapPin,
  Star,
  ShieldCheck,
  Sparkles,
  SlidersHorizontal,
  Map as MapIcon,
  List,
  Info,
  Clock,
  ChevronRight,
  Award,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CategoryIcon } from "@/components/shared/CategoryIcons";
import { formatRupiah, formatDistance, formatRating } from "@/lib/format";
import { readClientCache, writeClientCache } from "@/lib/client-cache";

const ProviderMapClient = dynamic(
  () => import("@/components/maps/ProviderMapClient"),
  { ssr: false, loading: () => <div className="h-[360px] rounded-2xl bg-[#F1F5F9] animate-pulse" /> }
);

interface ServiceItemDto {
  id: string;
  slug: string;
  name: string;
  description: string;
  estimatedDurationMin: number;
  isPopular: boolean;
  skillPrice: {
    floorWarningPrice: number;
    minFairPrice: number;
    medianPrice: number;
    maxFairPrice: number;
  } | null;
}

interface CategoryDto {
  id: string;
  slug: string;
  name: string;
  description: string;
  themeBg: string;
  themeFg: string;
  safetyNotice: string | null;
  serviceItems: ServiceItemDto[];
}

interface RankedProvider {
  providerId: string;
  rank: number;
  workshopName: string;
  tagline: string;
  district: string;
  city: string;
  baseLat: number;
  baseLng: number;
  distanceKm: number;
  etaMinutes: number;
  isOnline: boolean;
  kycStatus: string;
  completedJobsCount: number;
  avgRating: number;
  reviewCount: number;
  warrantyDays: number;
  servicePrice: number;
  serviceItemId: string;
  serviceName: string;
  badge: string;
  reasonSummary: string;
  isNewUmkm: boolean;
  breakdown: {
    L: number;
    R: number;
    K: number;
    A: number;
    H: number;
    total: number;
    bayesianRating: number;
    fairnessBoostApplied: boolean;
    skillPriceStatus: "FAIR" | "LOW_WARNING" | "PREMIUM";
  };
}

function EksplorContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("kategori") || "kebersihan";
  const initialQuery = searchParams.get("q") || "";

  const { selectedAddress, setAiContext, openAiWithPrompt } = useApp();

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [activeCatSlug, setActiveCatSlug] = useState(initialCat);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  // Quick Prompt 1-screen intake (PRD Section 5.1 Step 2)
  const [showQuickIntake, setShowQuickIntake] = useState(false);
  const [dwellingType, setDwellingType] = useState<"RUMAH" | "KOS" | "APARTEMEN">("RUMAH");
  const [unitEstimate, setUnitEstimate] = useState("");
  const [desiredSlot, setDesiredSlot] = useState("Hari ini 15:00 WIB");

  // Matching results & filters
  const [top5, setTop5] = useState<RankedProvider[]>([]);
  const [allProviders, setAllProviders] = useState<RankedProvider[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [sortBy, setSortBy] = useState<"smart" | "distance" | "price_asc" | "rating">("smart");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [expandedScoreId, setExpandedScoreId] = useState<string | null>(null);
  const [customerCoords, setCustomerCoords] = useState({ lat: -7.3568, lng: 112.7315 });

  useEffect(() => {
    const cached = readClientCache<CategoryDto[]>("rr:categories", 300_000);
    if (cached && cached.length > 0) {
      setCategories(cached);
      const found = cached.find((c) => c.slug === initialCat) || cached[0];
      if (found) {
        setActiveCatSlug(found.slug);
        setSelectedServiceId(found.serviceItems[0]?.id || "");
      }
      return;
    }

    fetch("/api/v1/categories")
      .then((r) => r.json())
      .then((d) => {
        const list: CategoryDto[] = d.categories || [];
        writeClientCache("rr:categories", list);
        setCategories(list);
        const found = list.find((c) => c.slug === initialCat) || list[0];
        if (found) {
          setActiveCatSlug(found.slug);
          setSelectedServiceId((prev) => prev || found.serviceItems[0]?.id || "");
        }
      })
      .catch(() => {});
  }, [initialCat]);

  const activeCategory = categories.find((c) => c.slug === activeCatSlug);
  const activeService = activeCategory?.serviceItems.find(
    (s) => s.id === selectedServiceId
  );

  const runSmartMatching = useCallback(async () => {
    if (!activeCatSlug) return;
    const cacheKey = `rr:match:${activeCatSlug}:${selectedServiceId || "default"}:${
      selectedAddress?.district || "Waru"
    }:${desiredSlot}:${maxPrice}:${onlyOnline}:${sortBy}`;

    const cached = readClientCache<{
      top5: RankedProvider[];
      all: RankedProvider[];
      customerLocation?: { lat: number; lng: number };
      category?: { name: string };
      service?: { id: string };
    }>(cacheKey, 60_000);

    if (cached) {
      setTop5(cached.top5 || []);
      setAllProviders(cached.all || []);
      if (cached.customerLocation) setCustomerCoords(cached.customerLocation);
      setLoadingMatch(false);
    } else {
      setLoadingMatch(true);
    }

    try {
      const res = await fetch("/api/v1/matching/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug: activeCatSlug,
          serviceItemId: selectedServiceId || undefined,
          customerLat: selectedAddress?.lat,
          customerLng: selectedAddress?.lng,
          district: selectedAddress?.district || "Waru",
          desiredSlot,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          onlyOnline,
          sortBy,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        writeClientCache(cacheKey, data);
        setTop5(data.top5 || []);
        setAllProviders(data.all || []);
        if (data.customerLocation) setCustomerCoords(data.customerLocation);
        if (!selectedServiceId && data.service?.id) {
          setSelectedServiceId(data.service.id);
        }
        setAiContext({
          categorySlug: activeCatSlug,
          serviceItemId: data.service?.id,
          candidateProviderIds: (data.top5 || []).map(
            (p: RankedProvider) => p.providerId
          ),
          label: `${data.category?.name || activeCatSlug} · Top 1–5`,
        });
      }
    } finally {
      setLoadingMatch(false);
    }
  }, [
    activeCatSlug,
    selectedServiceId,
    selectedAddress,
    desiredSlot,
    maxPrice,
    onlyOnline,
    sortBy,
    setAiContext,
  ]);

  useEffect(() => {
    if (activeCatSlug) {
      runSmartMatching();
    }
  }, [activeCatSlug, runSmartMatching]);

  const handleCategoryChange = (cat: CategoryDto) => {
    setActiveCatSlug(cat.slug);
    setSelectedServiceId(cat.serviceItems[0]?.id || "");
    setShowAll(false);
    setExpandedScoreId(null);
  };

  const displayedProviders = showAll ? allProviders : top5;

  return (
    <div className="space-y-5">
      {/* Category Selector Pills (6 Categories — Mobile-First) */}
      <section data-tour="eksplor-categories" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11.5px] sm:text-[12.5px] font-medium text-[#64748B]">Eksplor layanan</p>
            <h1 className="text-[21px] sm:text-[28px] font-semibold text-[#0F172A] tracking-[-0.02em] truncate">
              Temukan teknisi terbaik
            </h1>
          </div>
          <button
            type="button"
            data-tour="eksplor-intake-btn"
            onClick={() => setShowQuickIntake((s) => !s)}
            className="rr-btn-outline h-9 px-3 sm:px-3.5 text-[12px] sm:text-[12.5px] inline-flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{showQuickIntake ? "Tutup" : "Detail hunian"}</span>
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-0.5 px-0.5">
          {categories.map((cat) => {
            const active = cat.slug === activeCatSlug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3.5 sm:px-4 h-9 text-[12.5px] sm:text-[13px] font-semibold border transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#2563EB] to-[#0284C7] text-white border-transparent shadow-sm"
                    : "bg-white text-[#334155] border-sky-900/12 hover:border-sky-400 hover:bg-sky-50 hover:text-sky-800"
                }`}
              >
                <CategoryIcon slug={cat.slug} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {cat.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Optional 1-Screen Quick Intake Prompt (Skippable) */}
      {showQuickIntake && (
        <section className="rr-card p-4 sm:p-5 bg-white border-[rgba(184,107,53,0.3)] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Detail Hunian (Opsional)
              </h2>
              <p className="text-xs text-[#475569]">
                Membantu mitra menyiapkan peralatan dan jadwal kunjungan yang paling sesuai
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowQuickIntake(false)}
              className="text-xs font-bold text-[#1D4ED8] underline cursor-pointer"
            >
              Lewati
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">Tipe Hunian</label>
              <div className="grid grid-cols-3 gap-1">
                {(["RUMAH", "KOS", "APARTEMEN"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDwellingType(t)}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      dwellingType === t
                        ? "bg-[#1D4ED8] text-white border-[#0284C7]"
                        : "bg-white text-[#0F172A] border-[rgba(15,23,42,0.09)]"
                    }`}
                  >
                    {t === "RUMAH" ? "Rumah" : t === "KOS" ? "Kos" : "Apt"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Estimasi Luas / Jumlah Unit
              </label>
              <input
                value={unitEstimate}
                onChange={(e) => setUnitEstimate(e.target.value)}
                placeholder="Mis. 2 unit AC atau kamar kos 3×4m"
                className="rr-input !py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Jadwal Diinginkan
              </label>
              <select
                value={desiredSlot}
                onChange={(e) => setDesiredSlot(e.target.value)}
                className="rr-input !py-2 text-xs"
              >
                <option>Hari ini 15:00 WIB</option>
                <option>Hari ini 16:30 WIB</option>
                <option>Besok 09:00 WIB</option>
                <option>Besok 13:00 WIB</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {/* Sub-Services Grid inside Active Category (Mobile-First) */}
      {activeCategory && (
        <section data-tour="eksplor-subservices" className="space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-[13.5px] sm:text-sm font-semibold text-[#0F172A]">
              Pilih sub-layanan {activeCategory.name}
            </h2>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter nama layanan..."
              className="rr-input w-full sm:!w-56 !py-2 sm:!py-1.5 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activeCategory.serviceItems
              .filter(
                (s) =>
                  !searchQuery.trim() ||
                  s.name.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((svc) => {
                const selected = svc.id === selectedServiceId;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setSelectedServiceId(svc.id)}
                    className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                      selected
                        ? "bg-sky-50/70 border-2 border-[#0284C7] shadow-sm"
                        : "bg-white border-sky-900/10 hover:border-sky-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13.5px] sm:text-sm font-semibold text-[#0F172A] leading-snug">
                        {svc.name}
                      </span>
                      {svc.isPopular && (
                        <span className="shrink-0 rounded-full bg-orange-100 text-orange-700 px-2 py-0.5 text-[10px] font-semibold">
                          Populer
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#475569]">
                      {svc.skillPrice && (
                        <span className="rounded-full bg-sky-100/80 px-2.5 py-0.5 text-sky-900 font-semibold">
                          SkillPrice {formatRupiah(svc.skillPrice.minFairPrice)}–
                          {formatRupiah(svc.skillPrice.maxFairPrice)}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> ±{svc.estimatedDurationMin} mnt
                      </span>
                    </div>
                  </button>
                );
              })}
          </div>
        </section>
      )}

      {/* Smart Matching Controls Bar (Mobile-Clean 2-Row Layout) */}
      <section data-tour="eksplor-controls" className="rr-card p-3 sm:p-3.5 space-y-2.5 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[12.5px] sm:text-xs font-semibold text-[#0F172A] truncate">
              {showAll
                ? `Semua Mitra (${allProviders.length})`
                : `Top 1–${top5.length} Terbaik`}
            </span>
            <button
              type="button"
              data-tour="eksplor-ai-compare"
              onClick={() =>
                openAiWithPrompt(
                  `Bandingkan mitra #1 sampai #${top5.length} untuk ${
                    activeService?.name || activeCategory?.name
                  } — mana yang paling cepat dan hemat?`
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#2563EB] text-white px-3 h-8 text-[11.5px] sm:text-[12px] font-semibold hover:brightness-110 transition-all cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Bandingkan AI</span>
            </button>
          </div>

          <div className="inline-flex sm:hidden rounded-full border border-slate-200 bg-[#F4F7FB] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-2.5 py-1 rounded-full inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                viewMode === "list" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#475569]"
              }`}
            >
              <List className="w-3 h-3" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`px-2.5 py-1 rounded-full inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                viewMode === "map" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#475569]"
              }`}
            >
              <MapIcon className="w-3 h-3" /> Peta
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-xs">
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as typeof sortBy);
              if (e.target.value !== "smart") setShowAll(true);
            }}
            className="rounded-xl border border-slate-200 bg-white px-2 sm:px-2.5 h-9 font-semibold text-[#0F172A] w-full sm:w-auto"
          >
            <option value="smart">Smart Match</option>
            <option value="distance">Terdekat</option>
            <option value="price_asc">Termurah</option>
            <option value="rating">Rating</option>
          </select>

          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-2 sm:px-2.5 h-9 font-semibold text-[#0F172A] w-full sm:w-auto"
          >
            <option value="">Semua Harga</option>
            <option value="120000">≤ Rp120rb</option>
            <option value="150000">≤ Rp150rb</option>
            <option value="250000">≤ Rp250rb</option>
          </select>

          <label className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 h-9 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={onlyOnline}
              onChange={(e) => setOnlyOnline(e.target.checked)}
              className="accent-emerald-600"
            />
            Online
          </label>

          <div className="hidden sm:inline-flex rounded-full border border-slate-200 bg-[#F4F7FB] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-3 py-1 rounded-full inline-flex items-center gap-1 font-semibold cursor-pointer ${
                viewMode === "list" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#475569]"
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`px-3 py-1 rounded-full inline-flex items-center gap-1 font-semibold cursor-pointer ${
                viewMode === "map" ? "bg-white text-[#0F172A] shadow-xs" : "text-[#475569]"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Peta
            </button>
          </div>
        </div>
      </section>

      {/* Results: Map or Ranked Cards */}
      {loadingMatch && displayedProviders.length === 0 ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="rr-card p-5 space-y-3 animate-pulse">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 flex-1">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9]" />
                  <div className="space-y-2 flex-1 max-w-md">
                    <div className="h-4 bg-[#F1F5F9] rounded-lg w-2/3" />
                    <div className="h-3 bg-[#F4ECE1] rounded-lg w-1/2" />
                  </div>
                </div>
                <div className="w-24 h-8 rounded-xl bg-[#F1F5F9]" />
              </div>
            </div>
          ))}
        </div>
      ) : viewMode === "map" ? (
        <div className="rr-card p-3 space-y-2">
          <ProviderMapClient
            centerLat={customerCoords.lat}
            centerLng={customerCoords.lng}
            providers={displayedProviders.map((p) => ({
              providerId: p.providerId,
              rank: p.rank,
              workshopName: p.workshopName,
              district: p.district,
              baseLat: p.baseLat,
              baseLng: p.baseLng,
              avgRating: p.avgRating,
              servicePrice: p.servicePrice,
              badge: p.badge,
            }))}
            heightClass="h-[420px]"
          />
          <p className="text-xs text-[#475569] px-1">
            Klik pin penyedia jasa pada peta untuk melihat tarif SkillPrice dan membuka profilnya.
          </p>
        </div>
      ) : (
        <div data-tour="eksplor-results" className="space-y-3">
          {displayedProviders.length === 0 ? (
            <div className="rr-card p-8 text-center text-sm text-[#475569]">
              Tidak ada penyedia yang cocok dengan filter harga/status saat ini. Coba longgarkan
              filter.
            </div>
          ) : (
            displayedProviders.map((p) => {
              const showBreakdown = expandedScoreId === p.providerId;
              const detailHref = `/penyedia/${p.providerId}?serviceItemId=${encodeURIComponent(
                p.serviceItemId
              )}&dwelling=${dwellingType}&slot=${encodeURIComponent(desiredSlot)}${
                unitEstimate ? `&unit=${encodeURIComponent(unitEstimate)}` : ""
              }`;

              return (
                <div
                  key={p.providerId}
                  className={`rr-card rr-card-hover p-4 sm:p-5 space-y-3 ${
                    p.rank === 1 ? "border-2 border-[rgba(184,107,53,0.3)]" : ""
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="relative shrink-0">
                        <span
                          className="w-13 h-13 rounded-2xl flex items-center justify-center font-black text-lg shadow-sm"
                          style={{
                            background: activeCategory?.themeBg || "#F1F5F9",
                            color: activeCategory?.themeFg || "#0F172A",
                          }}
                        >
                          {p.workshopName.charAt(0)}
                        </span>
                        <span className="absolute -top-2 -left-2 rounded-full bg-[#1D4ED8] text-white text-[10px] font-black px-2 py-0.5 shadow">
                          #{p.rank}
                        </span>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={detailHref}
                            className="text-base font-semibold text-[#0F172A] hover:text-[#1D4ED8]"
                          >
                            {p.workshopName}
                          </Link>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                              p.breakdown.fairnessBoostApplied || p.isNewUmkm
                                ? "bg-orange-50 text-amber-800"
                                : p.rank === 1
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-sky-100 text-[#1D4ED8]"
                            }`}
                          >
                            {p.badge}
                          </span>
                        </div>

                        <p className="text-xs text-[#475569]">{p.tagline}</p>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#0F172A]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            {formatDistance(p.distanceKm)} ({p.district}) · ±{p.etaMinutes} mnt
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-[#B86B35] text-[#EA580C]" />
                            {formatRating(p.avgRating)} ({p.reviewCount} ulasan)
                          </span>
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Terverifikasi · Garansi {p.warrantyDays} hari
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9] shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-lg font-black text-[#0F172A]">
                          {formatRupiah(p.servicePrice)}
                        </div>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            p.breakdown.skillPriceStatus === "FAIR"
                              ? "bg-emerald-100 text-emerald-700"
                              : p.breakdown.skillPriceStatus === "LOW_WARNING"
                              ? "bg-orange-50 text-amber-800"
                              : "bg-sky-100 text-[#1D4ED8]"
                          }`}
                        >
                          {p.breakdown.skillPriceStatus === "FAIR"
                            ? "✓ Harga Wajar SkillPrice"
                            : p.breakdown.skillPriceStatus === "PREMIUM"
                            ? "Tarif Premium"
                            : "Di bawah acuan"}
                        </span>
                      </div>

                      <Link
                        href={detailHref}
                        className="rr-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1"
                      >
                        Pilih &amp; Detail <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Transparent "Mengapa direkomendasikan?" Bar */}
                  <div className="pt-2 border-t border-dashed border-[rgba(15,23,42,0.09)] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#475569]">{p.reasonSummary}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedScoreId(showBreakdown ? null : p.providerId)
                      }
                      className="inline-flex items-center gap-1 font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      <Info className="w-3.5 h-3.5" />
                      Skor {p.breakdown.total}/100 ·{" "}
                      {showBreakdown ? "Tutup rincian" : "Mengapa direkomendasikan?"}
                    </button>
                  </div>

                  {showBreakdown && (
                    <div className="rounded-2xl bg-[#F4F7FB] border border-sky-200/70 p-3.5 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-[#0F172A]">
                          Rincian Penilaian Rekomendasi (0–100)
                        </strong>
                        {p.breakdown.fairnessBoostApplied && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 text-orange-800 px-2.5 py-0.5 text-[11px] font-semibold">
                            <Award className="w-3.5 h-3.5" />
                            Mitra Baru Pilihan
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        {[
                          { label: "Lokasi (30%)", val: p.breakdown.L, c: "bg-sky-500" },
                          { label: "Rating (25%)", val: p.breakdown.R, c: "bg-amber-500" },
                          { label: "Kualitas (20%)", val: p.breakdown.K, c: "bg-emerald-500" },
                          { label: "Jadwal (15%)", val: p.breakdown.A, c: "bg-violet-500" },
                          { label: "Harga (10%)", val: p.breakdown.H, c: "bg-orange-500" },
                        ].map((metric) => (
                          <div key={metric.label} className="space-y-1">
                            <div className="flex justify-between font-semibold text-[#0F172A]">
                              <span>{metric.label}</span>
                              <span>{metric.val}</span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${metric.c}`}
                                style={{ width: `${metric.val}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {allProviders.length > top5.length && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setShowAll((s) => !s)}
                className="rr-btn-outline px-5 py-2.5 text-xs sm:text-sm"
              >
                {showAll
                  ? "Kembali ke Top 1–5 Smart Matching"
                  : `Lihat Semua Penyedia (${allProviders.length})`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function EksplorPage() {
  return (
    <Suspense
      fallback={
        <div className="rr-card p-8 text-center text-sm text-[#475569]">
          Memuat Smart Matching...
        </div>
      }
    >
      <EksplorContent />
    </Suspense>
  );
}
