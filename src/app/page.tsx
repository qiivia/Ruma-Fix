"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, HelpCircle, ShieldCheck, Sparkles, Sliders, Check, Snowflake } from "lucide-react";
import { HouseDiorama3D } from "@/components/diorama/HouseDiorama3D";
import { CategoryIcon } from "@/components/shared/CategoryIcons";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useApp } from "@/components/providers/AppProvider";
import { triggerTourReplay } from "@/components/tour/SpotlightTour";
import {
  ChristmasSnowfall,
  FestiveLightsGarland,
  SnowDriftRim,
  SnowHeroHeadline,
  SpotlightCard,
} from "@/components/festive/ChristmasHeroEffects";
import {
  RevealOnScroll,
  ScrollProgressRail,
  ParallaxStage,
  ParallaxFloat,
  CountUpNumber,
  ServiceMarquee,
  FaqAccordion,
} from "@/components/motion/MotionPrimitives";

const CATEGORIES_PREVIEW = [
  {
    no: "01",
    slug: "kebersihan",
    name: "Kebersihan",
    short: "General & deep clean",
    bg: "bg-sky-50",
    border: "border-sky-200/80 hover:border-sky-400",
    iconBg: "bg-gradient-to-br from-sky-500 to-blue-600 text-white",
    pill: "hover:bg-sky-100 hover:text-sky-800",
    num: "text-sky-600",
  },
  {
    no: "02",
    slug: "listrik",
    name: "Listrik",
    short: "MCB, kabel & lampu",
    bg: "bg-amber-50",
    border: "border-amber-200/80 hover:border-amber-400",
    iconBg: "bg-gradient-to-br from-amber-500 to-orange-500 text-white",
    pill: "hover:bg-amber-100 hover:text-amber-800",
    num: "text-amber-600",
  },
  {
    no: "03",
    slug: "air",
    name: "Air & Saluran",
    short: "Pipa, pompa & toren",
    bg: "bg-cyan-50",
    border: "border-cyan-200/80 hover:border-cyan-400",
    iconBg: "bg-gradient-to-br from-cyan-500 to-teal-600 text-white",
    pill: "hover:bg-cyan-100 hover:text-cyan-800",
    num: "text-cyan-600",
  },
  {
    no: "04",
    slug: "elektronik",
    name: "Elektronik & AC",
    short: "Cuci AC, kulkas & TV",
    bg: "bg-blue-50",
    border: "border-blue-200/80 hover:border-blue-400",
    iconBg: "bg-gradient-to-br from-blue-600 to-sky-500 text-white",
    pill: "hover:bg-blue-100 hover:text-blue-800",
    num: "text-blue-600",
  },
  {
    no: "05",
    slug: "bangunan",
    name: "Bangunan",
    short: "Cat, rembes & atap",
    bg: "bg-orange-50",
    border: "border-orange-200/80 hover:border-orange-400",
    iconBg: "bg-gradient-to-br from-orange-500 to-rose-500 text-white",
    pill: "hover:bg-orange-100 hover:text-orange-800",
    num: "text-orange-600",
  },
  {
    no: "06",
    slug: "perabotan",
    name: "Perabotan",
    short: "Sofa, lemari & rak",
    bg: "bg-emerald-50",
    border: "border-emerald-200/80 hover:border-emerald-400",
    iconBg: "bg-gradient-to-br from-emerald-500 to-green-600 text-white",
    pill: "hover:bg-emerald-100 hover:text-emerald-800",
    num: "text-emerald-600",
  },
];

const MARQUEE_SERVICES = [
  "Cuci & Servis AC Split",
  "Perbaikan Pipa & Keran Bocor",
  "Deep Cleaning Hunian",
  "Panel MCB & Korsleting",
  "Reparasi Sofa & Kayu",
  "Perbaikan Dinding Rembes",
  "Kuras Toren & Pompa Air",
  "Servis Water Heater",
  "Cuci Kasur & Karpet",
  "Pemasangan Rak & Bracket",
];

const FAQ_ITEMS = [
  {
    q: "Bagaimana cara kerja perlindungan Escrow?",
    a: "Saat Anda membayar via QRIS, Virtual Account, atau E-Wallet, dana ditahan aman oleh RumaFix dan baru diteruskan ke mitra setelah Anda mengonfirmasi hasil pengerjaan.",
  },
  {
    q: "Apa itu standar tarif SkillPrice?",
    a: "SkillPrice adalah rentang harga acuan pasar lokal yang transparan sehingga Anda terlindungi dari biaya berlebih dan mitra tetap memperoleh imbalan yang adil.",
  },
  {
    q: "Bagaimana jika hasil pekerjaan kurang memuaskan?",
    a: "Setiap layanan dilindungi garansi 7 hari. Anda dapat mengajukan perbaikan ulang langsung dari halaman pelacakan pesanan atau melalui pusat bantuan.",
  },
  {
    q: "Apakah teknisi lokal atau UMKM bisa bergabung?",
    a: "Bisa. Mitra baru terverifikasi mendapatkan profil Bengkel Digital gratis, dukungan visibilitas pencarian, dan bebas komisi 0% untuk 5 pesanan pertama.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { demoSwitch } = useApp();
  const [snowEnabled, setSnowEnabled] = useState(true);

  const handleDemo = async (username: string) => {
    const dest = await demoSwitch(username);
    if (dest) router.push(dest);
  };

  return (
    <div className="min-h-screen flex flex-col text-[#0F172A] selection:bg-[#2563EB] selection:text-white">
      <ScrollProgressRail />
      <ChristmasSnowfall enabled={snowEnabled} />

      {/* High-Contrast Floating Pill Navigation + Twinkling Christmas Lights Garland */}
      <div className="sticky top-0 z-30 pt-3.5 px-4 sm:px-6 pointer-events-none">
        <header className="relative max-w-5xl mx-auto h-14 px-4 sm:px-5 rounded-full bg-[#0F2744]/95 text-white border border-white/15 shadow-[0_14px_34px_-12px_rgba(15,39,68,0.45)] flex items-center justify-between gap-4 pointer-events-auto">
          <FestiveLightsGarland />
          <Link href="/" className="flex items-center">
            <BrandLogo variant="horizontal" dark size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-sky-100/85">
            <a href="#keunggulan" className="hover:text-white transition-colors">
              Keunggulan
            </a>
            <a href="#layanan" className="hover:text-white transition-colors">
              Layanan
            </a>
            <a href="#mitra" className="hover:text-white transition-colors">
              Mitra
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSnowEnabled((s) => !s)}
              aria-label={snowEnabled ? "Matikan efek salju" : "Nyalakan efek salju"}
              title={snowEnabled ? "Salju Natal: Aktif" : "Salju Natal: Nonaktif"}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                snowEnabled
                  ? "bg-sky-400/25 text-sky-200 border border-sky-300/35 hover:bg-sky-400/35"
                  : "bg-white/10 text-slate-300 hover:bg-white/20"
              }`}
            >
              <Snowflake className="w-4 h-4" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={triggerTourReplay}
              aria-label="Tampilkan panduan halaman"
              title="Panduan singkat"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-sky-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" strokeWidth={1.7} />
            </button>
            <Link
              href="/masuk"
              className="text-[13.5px] font-medium text-sky-100 hover:text-white px-3 py-1.5 transition-colors"
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              className="rr-btn-warm rr-btn-sheen h-9 px-4 text-[13px] inline-flex items-center"
            >
              Mulai gratis
            </Link>
          </div>
        </header>
      </div>

      <main className="flex-1 w-full">
        {/* High-Contrast Frost-Sky Christmas Hero + Cinematic 3D Snow-Globe Stage */}
        <div
          className="relative overflow-hidden -mt-[70px] pt-[70px]"
          style={{
            background:
              "linear-gradient(176deg, #4B98DF 0%, #6FB3EE 24%, #91C8F6 48%, #C4E3FB 74%, #E7F3FC 90%, #F4F7FB 100%)",
          }}
        >
          {/* Warm peach-sunrise winter glow on right edge (harmonized with reference mockup, richer contrast) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-24 w-[620px] h-[520px] rounded-full opacity-55 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(254, 215, 170, 0.85) 0%, rgba(251, 146, 60, 0.28) 45%, transparent 72%)",
            }}
          />
          {/* Deep Arctic-cyan frosty shimmer left side */}
          <div
            aria-hidden="true"
            className="rr-aurora-drift pointer-events-none absolute -top-20 left-[38%] w-[780px] h-[360px] rounded-full opacity-55 blur-3xl"
            style={{
              background:
                "linear-gradient(95deg, rgba(14,116,144,0.34) 0%, rgba(56,189,248,0.28) 55%, rgba(255,255,255,0.32) 100%)",
            }}
          />
          {/* Crisp white frosted architectural grid lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[680px]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255, 255, 255, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.24) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              WebkitMaskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.65) 55%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.65) 55%, transparent 100%)",
            }}
          />

          <ParallaxStage
            className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-16 sm:pb-24 space-y-10 sm:space-y-12"
            header={
              <div className="max-w-3xl mx-auto text-center space-y-6">
                <div
                  className="rr-rise inline-flex items-center gap-2 rounded-full bg-white/95 border border-white px-4 py-1.5 text-[12.5px] font-semibold text-[#0F2744] shadow-[0_10px_28px_-8px_rgba(15,39,68,0.32)]"
                  style={{ animationDelay: "30ms" }}
                >
                  <Snowflake className="w-3.5 h-3.5 text-[#0284C7]" strokeWidth={2.2} />
                  <span>Edisi Natal &amp; Akhir Tahun · Smart Matching &amp; Escrow</span>
                  <span className="inline-flex items-center rounded-full bg-[#0F2744] text-white px-2 py-0.5 text-[10.5px] font-bold">
                    2026
                  </span>
                </div>

                <SnowHeroHeadline />

                <p
                  className="rr-rise text-[16px] sm:text-[18.5px] font-medium text-[#0F2744]/90 leading-[1.6] max-w-xl mx-auto"
                  style={{ animationDelay: "360ms" }}
                >
                  Sambut liburan dengan rumah rapi &amp; nyaman. Temukan 5 teknisi lokal terbaik dalam hitungan detik — tarif transparan SkillPrice, pembayaran aman, dan garansi 7 hari.
                </p>

                <div
                  data-tour="landing-cta"
                  className="rr-rise flex flex-col items-center gap-4 pt-1"
                  style={{ animationDelay: "460ms" }}
                >
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href="/daftar"
                      className="rr-btn-slate rr-btn-sheen h-12 px-7 text-[14.5px] inline-flex items-center gap-2 shadow-[0_14px_30px_-8px_rgba(15,39,68,0.48)] group"
                    >
                      Pesan layanan
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                        strokeWidth={2}
                      />
                    </Link>
                    <Link
                      href="/beranda"
                      className="h-12 px-6 rounded-full bg-white/95 hover:bg-white text-[#0F2744] border border-white/80 font-semibold text-[14.5px] inline-flex items-center shadow-[0_10px_24px_-10px_rgba(15,39,68,0.28)] transition-all"
                    >
                      Jelajahi aplikasi
                    </Link>
                  </div>

                  <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#0F2744]">
                    <span>Akses instan:</span>
                    <button
                      type="button"
                      onClick={() => handleDemo("dinda")}
                      className="rounded-full bg-white/92 hover:bg-white border border-white px-3.5 py-1 font-semibold text-[#0F2744] shadow-xs transition-colors cursor-pointer"
                    >
                      Mode Pelanggan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemo("busari_clean")}
                      className="rounded-full bg-emerald-600 hover:bg-emerald-700 border border-emerald-500 px-3.5 py-1 font-semibold text-white shadow-xs transition-colors cursor-pointer"
                    >
                      Portal Mitra
                    </button>
                  </div>
                </div>
              </div>
            }
            stage={
              <div className="rr-rise relative max-w-5xl mx-auto pt-3" style={{ animationDelay: "280ms" }}>
                {/* Sculpted snow drift resting smoothly on top of the 3D showcase frame */}
                <div className="pointer-events-none absolute -top-1 left-5 right-5 z-20">
                  <SnowDriftRim />
                </div>
                <SpotlightCard
                  glowColor="rgba(56, 189, 248, 0.2)"
                  className="rounded-[28px] bg-white border border-sky-200/90 shadow-[0_34px_95px_-28px_rgba(15,39,68,0.32)] p-2.5 sm:p-3.5"
                >
                  <div data-tour="landing-diorama" className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2.5 pt-1 border-b border-slate-100">
                      <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0F2744]">
                        <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#DC2626] via-[#F97316] to-[#10B981]" />
                        <span>Denah Rumah 3D · Edisi Natal</span>
                        <span className="hidden sm:inline text-slate-300">·</span>
                        <span className="hidden sm:inline text-slate-500 font-normal">
                          Putar rumah &amp; ketuk objek untuk pesan teknisi
                        </span>
                      </div>
                      <div className="flex items-center gap-1 overflow-x-auto">
                        {CATEGORIES_PREVIEW.map((cat) => (
                          <Link
                            key={cat.slug}
                            href={`/eksplor?kategori=${cat.slug}`}
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold text-slate-600 transition-colors ${cat.pill}`}
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2.5">
                      <HouseDiorama3D
                        userName="RumaFix"
                        userGender="FEMALE"
                        festive
                        heightClass="h-[360px] sm:h-[480px]"
                        onSelectCategory={(slug) => router.push(`/eksplor?kategori=${slug}`)}
                      />
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            }
          />
        </div>

        {/* Colorful Kinetic Service Ticker */}
        <ServiceMarquee items={MARQUEE_SERVICES} />

        {/* Colorful Metrics Strip with Interactive Cursor Spotlight */}
        <section className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <RevealOnScroll fadeOutOnLeave>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
              <SpotlightCard
                glowColor="rgba(14, 165, 233, 0.2)"
                className="rounded-2xl bg-sky-50/90 border border-sky-200/80 rr-card-hover p-5 space-y-1"
              >
                <div className="relative z-10 text-[32px] sm:text-[38px] font-bold text-sky-700 tracking-[-0.03em] leading-none">
                  <CountUpNumber target={12000} suffix="+" />
                </div>
                <p className="relative z-10 text-[13px] font-medium text-sky-900/75">
                  Pesanan terselesaikan
                </p>
              </SpotlightCard>
              <SpotlightCard
                glowColor="rgba(245, 158, 11, 0.2)"
                className="rounded-2xl bg-amber-50/90 border border-amber-200/80 rr-card-hover p-5 space-y-1"
              >
                <div className="relative z-10 text-[32px] sm:text-[38px] font-bold text-amber-600 tracking-[-0.03em] leading-none">
                  <CountUpNumber target={4.8} decimals={1} />
                </div>
                <p className="relative z-10 text-[13px] font-medium text-amber-900/75">
                  Rating kepuasan rata-rata
                </p>
              </SpotlightCard>
              <SpotlightCard
                glowColor="rgba(234, 88, 12, 0.18)"
                className="rounded-2xl bg-orange-50/90 border border-orange-200/80 rr-card-hover p-5 space-y-1"
              >
                <div className="relative z-10 text-[32px] sm:text-[38px] font-bold text-[#EA580C] tracking-[-0.03em] leading-none">
                  <CountUpNumber target={500} suffix="+" />
                </div>
                <p className="relative z-10 text-[13px] font-medium text-orange-950/75">
                  Mitra lokal terverifikasi
                </p>
              </SpotlightCard>
              <SpotlightCard
                glowColor="rgba(16, 185, 129, 0.2)"
                className="rounded-2xl bg-emerald-50/90 border border-emerald-200/80 rr-card-hover p-5 space-y-1"
              >
                <div className="relative z-10 text-[32px] sm:text-[38px] font-bold text-emerald-700 tracking-[-0.03em] leading-none">
                  <CountUpNumber target={7} suffix=" hari" />
                </div>
                <p className="relative z-10 text-[13px] font-medium text-emerald-900/75">
                  Garansi pengerjaan resmi
                </p>
              </SpotlightCard>
            </div>
          </RevealOnScroll>
        </section>

        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="rr-arch-divider" />
        </div>

        {/* Vibrant Color-Coded Bento Showcase */}
        <section id="keunggulan" className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24 space-y-12">
          <RevealOnScroll fadeOutOnLeave>
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 px-3 py-1 font-mono-num text-[11.5px] uppercase tracking-[0.1em] font-semibold">
                Keunggulan Platform
              </span>
              <h2 className="text-[32px] sm:text-[42px] font-semibold text-[#0F172A] tracking-[-0.03em] leading-[1.1]">
                Cepat ditemukan, adil dihargai,{" "}
                <span className="font-serif-display italic font-normal text-[#0284C7]">
                  aman dibayar.
                </span>
              </h2>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Bento 1 — Smart Matching (Ocean Sky Tint) */}
            <RevealOnScroll className="md:col-span-7" delayMs={40} fadeOutOnLeave>
              <div className="rounded-[24px] bg-gradient-to-br from-white via-white to-sky-50/90 border border-sky-200/80 shadow-[0_12px_32px_-20px_rgba(2,132,199,0.28)] p-6 sm:p-7 h-full flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 text-sky-800 px-3 py-1 text-[12px] font-semibold">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Top 1–5 Smart Matching</span>
                  </div>
                  <h3 className="text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em]">
                    Lima mitra terbaik, tanpa tebak-tebakan
                  </h3>
                  <p className="text-[14px] text-[#475569] leading-relaxed max-w-md">
                    Skor transparan menggabungkan jarak, rating Bayesian, ketepatan waktu, dan jadwal.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-sky-100 p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between text-[13px]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white text-[11px] font-mono-num font-bold flex items-center justify-center">
                        #1
                      </span>
                      <span className="font-semibold text-[#0F172A]">Pak Budi Servis AC</span>
                      <span className="hidden sm:inline rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold">
                        1,2 km
                      </span>
                    </div>
                    <span className="font-mono-num text-[13px] font-bold text-[#1D4ED8]">
                      96/100
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2 pt-1">
                    {[
                      { k: "Lokasi", v: 98, c: "bg-sky-500" },
                      { k: "Rating", v: 96, c: "bg-amber-500" },
                      { k: "Kualitas", v: 94, c: "bg-emerald-500" },
                      { k: "Jadwal", v: 100, c: "bg-violet-500" },
                      { k: "Harga", v: 92, c: "bg-orange-500" },
                    ].map((m) => (
                      <div key={m.k} className="space-y-1">
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div className={`h-full rounded-full ${m.c}`} style={{ width: `${m.v}%` }} />
                        </div>
                        <div className="text-[10.5px] font-medium text-[#64748B] truncate">{m.k}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            {/* Bento 2 — SkillPrice (Warm Coral-Amber Tint) */}
            <RevealOnScroll className="md:col-span-5" delayMs={100} fadeOutOnLeave>
              <div className="rounded-[24px] bg-gradient-to-br from-white via-[#FFFBF5] to-orange-50/90 border border-orange-200/80 shadow-[0_12px_32px_-20px_rgba(234,88,12,0.28)] p-6 sm:p-7 h-full flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-800 px-3 py-1 text-[12px] font-semibold">
                    Standar SkillPrice
                  </span>
                  <h3 className="text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em]">
                    Tarif wajar di awal
                  </h3>
                  <p className="text-[14px] text-[#475569] leading-relaxed">
                    Acuan rentang harga lokal yang jelas. Biaya material tambahan wajib Anda setujui dulu.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-orange-200/70 p-4 space-y-2.5 shadow-sm">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-slate-600">Cuci AC Split 1 PK</span>
                    <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 font-semibold">
                      Tarif Wajar
                    </span>
                  </div>
                  <div className="relative h-2.5 rounded-full bg-orange-100">
                    <div className="absolute left-[22%] right-[24%] inset-y-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-500" />
                    <span className="absolute left-[50%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#0F2744] border-2 border-white shadow" />
                  </div>
                  <div className="flex items-center justify-between font-mono-num text-[11.5px] text-slate-600">
                    <span>Rp70rb</span>
                    <span className="font-bold text-orange-700">Rp85rb</span>
                    <span>Rp110rb</span>
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            {/* Bento 3 — Escrow Protection (Botanical Emerald Tint) */}
            <RevealOnScroll className="md:col-span-5" delayMs={60} fadeOutOnLeave>
              <div className="rounded-[24px] bg-gradient-to-br from-white via-[#F6FEF9] to-emerald-50/90 border border-emerald-200/80 shadow-[0_12px_32px_-20px_rgba(5,150,105,0.25)] p-6 sm:p-7 h-full flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-[12px] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Escrow &amp; Garansi 7 Hari</span>
                  </div>
                  <h3 className="text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em]">
                    Dana aman hingga Anda puas
                  </h3>
                  <p className="text-[14px] text-[#475569] leading-relaxed">
                    Dukung QRIS, Virtual Account, E-Wallet, dan COD dengan foto bukti Sebelum &amp; Sesudah.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["QRIS", "Virtual Account", "E-Wallet", "COD"].map((m) => (
                    <span
                      key={m}
                      className="inline-flex items-center gap-1 rounded-full bg-white border border-emerald-200 px-3 py-1 text-[12px] font-semibold text-emerald-800 shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </RevealOnScroll>

            {/* Bento 4 — Tanya RumaFix AI (Ocean-Sky Architectural Tint) */}
            <RevealOnScroll className="md:col-span-7" delayMs={120} fadeOutOnLeave>
              <div className="rounded-[24px] bg-gradient-to-br from-white via-[#F4FAFF] to-sky-50/90 border border-sky-200/80 shadow-[0_12px_32px_-20px_rgba(15,39,68,0.22)] p-6 sm:p-7 h-full flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 text-[#0F2744] px-3 py-1 text-[12px] font-semibold">
                    <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
                    <span>Asisten AI Kontekstual</span>
                  </div>
                  <h3 className="text-[20px] font-semibold text-[#0F172A] tracking-[-0.015em]">
                    Tanya RumaFix siap membandingkan opsi untuk Anda
                  </h3>
                  <p className="text-[14px] text-[#475569] leading-relaxed max-w-lg">
                    Bingung memilih layanan atau ingin membandingkan mitra #1 hingga #5 sesuai anggaran? Tanyakan langsung di aplikasi.
                  </p>
                </div>
                <div className="rounded-2xl bg-white border border-sky-200/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                  <p className="text-[13px] text-slate-700 italic">
                    &ldquo;AC kamar netes air dan kurang dingin, lebih cocok cuci AC atau isi freon?&rdquo;
                  </p>
                  <Link
                    href="/asisten-ai"
                    className="shrink-0 rounded-full bg-[#0F2744] hover:bg-[#163B66] text-white px-4 py-2 text-[12.5px] font-semibold transition-all inline-flex items-center gap-1.5 shadow-sm"
                  >
                    Coba Tanya AI
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* 6 Vibrant Color-Coded Categories */}
        <section id="layanan" className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 space-y-8">
          <RevealOnScroll fadeOutOnLeave>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center rounded-full bg-sky-100 text-sky-800 px-3 py-1 font-mono-num text-[11.5px] uppercase tracking-[0.1em] font-semibold">
                  Katalog Layanan
                </span>
                <h2 className="text-[30px] sm:text-[36px] font-semibold text-[#0F172A] tracking-[-0.025em]">
                  Enam kategori inti hunian
                </h2>
              </div>
              <Link
                href="/eksplor"
                className="text-[14px] font-semibold text-[#1D4ED8] hover:text-[#0284C7] inline-flex items-center gap-1.5 group"
              >
                Eksplor semua
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </Link>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES_PREVIEW.map((cat, idx) => (
              <RevealOnScroll key={cat.slug} delayMs={idx * 45} fadeOutOnLeave>
                <Link
                  href={`/eksplor?kategori=${cat.slug}`}
                  className={`rounded-[22px] ${cat.bg} border ${cat.border} rr-card-hover p-5 flex items-center justify-between gap-4 group`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span
                      className={`w-12 h-12 rounded-2xl ${cat.iconBg} shadow-md flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}
                    >
                      <CategoryIcon slug={cat.slug} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[16px] font-semibold text-[#0F172A] truncate">
                        {cat.name}
                      </div>
                      <div className="text-[13px] text-[#475569] truncate">{cat.short}</div>
                    </div>
                  </div>
                  <span className={`font-mono-num text-[12.5px] font-bold ${cat.num}`}>
                    {cat.no}
                  </span>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </section>

        {/* High-Contrast Vibrant Ocean-Teal Partner Showcase */}
        <section id="mitra" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <RevealOnScroll fadeOutOnLeave>
            <div className="rr-hero-slate p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-hidden">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/30 px-3 py-1 font-mono-num text-[11.5px] uppercase tracking-[0.1em] font-semibold">
                  Kemitraan Bengkel Digital
                </span>
                <h2 className="text-[30px] sm:text-[42px] font-semibold leading-[1.1] tracking-[-0.03em]">
                  Tumbuhkan jasa lokal tanpa{" "}
                  <span className="font-serif-display italic font-normal text-amber-300">
                    perang harga.
                  </span>
                </h2>
                <p className="text-[15px] text-sky-100/85 leading-relaxed max-w-lg">
                  Kelola pesanan, portofolio foto Sebelum &amp; Sesudah, jadwal kunjungan, dan tarif wajar
                  SkillPrice dalam satu ruang kerja yang sederhana.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/daftar?role=PROVIDER"
                    className="rr-btn-warm h-11 px-6 text-[14px] inline-flex items-center gap-2"
                  >
                    Daftar jadi mitra
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDemo("busari_clean")}
                    className="h-11 px-6 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-[14px] font-semibold text-white cursor-pointer transition-colors"
                  >
                    Lihat Portal Mitra
                  </button>
                </div>
              </div>

              <ParallaxFloat speed={-18} className="lg:col-span-5 grid grid-cols-1 gap-3">
                {[
                  {
                    label: "Komisi Mitra Baru",
                    val: "0%",
                    sub: "Untuk 5 pesanan pertama",
                    accent: "text-amber-300",
                  },
                  {
                    label: "Fairness Boost",
                    val: "Aktif",
                    sub: "Peluang tampil bagi UMKM baru",
                    accent: "text-emerald-300",
                  },
                  {
                    label: "Mode Sederhana",
                    val: "Tampilan Besar",
                    sub: "Nyaman dipakai semua usia",
                    accent: "text-sky-300",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-white/10 border border-white/15 px-5 py-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-[12px] text-sky-200">{stat.label}</div>
                      <div className="text-[13px] text-white/80 mt-0.5">{stat.sub}</div>
                    </div>
                    <div className={`font-mono-num text-[18px] font-bold shrink-0 ${stat.accent}`}>
                      {stat.val}
                    </div>
                  </div>
                ))}
              </ParallaxFloat>
            </div>
          </RevealOnScroll>
        </section>

        {/* 2-Column Editorial FAQ */}
        <section id="faq" className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <RevealOnScroll className="lg:col-span-4 lg:sticky lg:top-24 space-y-2.5" fadeOutOnLeave>
              <span className="inline-flex items-center rounded-full bg-orange-100 text-[#9A3412] px-3 py-1 font-mono-num text-[11.5px] uppercase tracking-[0.1em] font-semibold">
                FAQ
              </span>
              <h2 className="text-[28px] sm:text-[34px] font-semibold text-[#0F172A] tracking-[-0.025em] leading-tight">
                Pertanyaan yang sering diajukan
              </h2>
              <p className="text-[14px] text-[#475569] leading-relaxed">
                Ringkasan singkat seputar perlindungan transaksi, tarif, dan kemitraan.
              </p>
            </RevealOnScroll>
            <RevealOnScroll className="lg:col-span-8" delayMs={80} fadeOutOnLeave>
              <div className="rr-card px-6 py-2">
                <FaqAccordion items={FAQ_ITEMS} />
              </div>
            </RevealOnScroll>
          </div>
        </section>
      </main>

      {/* Full-Width Edge-to-Edge Illustrated Home-Care Vignette seamlessly meeting the footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none w-full overflow-hidden -mt-6"
      >
        <div
          className="relative w-full h-[210px] sm:h-[300px] md:h-[380px] lg:h-[460px]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.58) 32%, #000 68%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.58) 32%, #000 68%)",
          }}
        >
          <img
            src="/images/bottom-home-bg.jpg"
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-bottom"
          />
        </div>
      </div>

      {/* High-Contrast Footer */}
      <footer className="bg-[#0F2744] text-sky-100 py-9 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]">
          <BrandLogo variant="horizontal" dark size="sm" />
          <span className="text-sky-200/80">
            © 2026 RumaFix. Perawatan &amp; perbaikan rumah terpercaya.
          </span>
        </div>
      </footer>
    </div>
  );
}
