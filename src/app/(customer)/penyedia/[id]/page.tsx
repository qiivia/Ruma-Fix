"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  Tag,
  Banknote,
  QrCode,
  Building2,
  Wallet,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatRupiah, formatDistance, formatRating, formatDwellingType } from "@/lib/format";

interface ProviderDetailData {
  id: string;
  workshopName: string;
  tagline: string;
  bio: string;
  district: string;
  city: string;
  distanceKm: number;
  etaMinutes: number;
  kycStatus: string;
  isNewUmkm: boolean;
  certifications: string[];
  completedJobsCount: number;
  avgRating: number;
  reviewCount: number;
  warrantyDays: number;
  primaryCategory: {
    slug: string;
    name: string;
    sops: string[];
    safetyNotice: string | null;
  } | null;
  services: {
    id: string;
    serviceItemId: string;
    name: string;
    description: string;
    estimatedDurationMin: number;
    price: number;
    warrantyDays: number;
    skillPriceStatus: "FAIR" | "LOW_WARNING" | "PREMIUM";
  }[];
  portfolios: {
    id: string;
    title: string;
    description: string;
    beforeImageUrl: string;
    afterImageUrl: string;
    isAutoFromBooking: boolean;
  }[];
  reviews: {
    id: string;
    rating: number;
    tags: string[];
    comment: string | null;
    customerName: string;
    serviceName: string;
  }[];
  tagSummary: { tag: string; count: number }[];
  slots: { date: string; slot: string; available: boolean }[];
}

interface QuoteData {
  basePrice: number;
  platformFee: number;
  discountAmount: number;
  pointsRedeemed: number;
  pointsDiscount: number;
  totalPrice: number;
}

export default function DetailPenyediaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, selectedAddress, setAiContext, openAiWithPrompt, notify } = useApp();

  const [provider, setProvider] = useState<ProviderDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"layanan" | "portofolio" | "ulasan">("layanan");

  // Checkout selection state
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    searchParams.get("serviceItemId") || ""
  );
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);
  const [addressId, setAddressId] = useState<string>("");
  const [dwellingType, setDwellingType] = useState<"RUMAH" | "KOS" | "APARTEMEN">(
    (searchParams.get("dwelling") as "RUMAH" | "KOS" | "APARTEMEN") || "RUMAH"
  );
  const [unitEstimate, setUnitEstimate] = useState(searchParams.get("unit") || "");
  const [customerNotes, setCustomerNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "VA_BCA" | "EWALLET" | "CASH">("QRIS");
  const [promoCode, setPromoCode] = useState("RAWAT10");
  const [redeemPoints, setRedeemPoints] = useState(false);
  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedAddress?.id && !addressId) {
      setAddressId(selectedAddress.id);
    }
  }, [selectedAddress, addressId]);

  useEffect(() => {
    const lat = selectedAddress?.lat ?? -7.3568;
    const lng = selectedAddress?.lng ?? 112.7315;
    fetch(`/api/v1/providers/${id}?lat=${lat}&lng=${lng}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.provider) {
          setProvider(d.provider);
          setSelectedServiceId(
            (prev) =>
              prev ||
              d.provider.services[0]?.serviceItemId ||
              ""
          );
          setAiContext({
            categorySlug: d.provider.primaryCategory?.slug,
            viewingProviderId: d.provider.id,
            label: `${d.provider.workshopName} (${d.provider.primaryCategory?.name || "Jasa"})`,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [id, selectedAddress, setAiContext]);

  // Fetch authoritative server pricing quote whenever selection changes
  useEffect(() => {
    if (!provider || !selectedServiceId) return;
    fetch("/api/v1/promos/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerId: provider.id,
        serviceItemId: selectedServiceId,
        promoCode,
        redeemPoints,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.quote) {
          setQuote(d.quote);
          setPromoMsg(d.promoMessage || null);
        }
      })
      .catch(() => {});
  }, [provider, selectedServiceId, promoCode, redeemPoints]);

  const handleCheckout = async () => {
    if (!user) {
      notify("Silakan masuk terlebih dahulu untuk menyelesaikan pemesanan.", "info");
      router.push("/masuk");
      return;
    }
    if (user.role !== "CUSTOMER") {
      notify("Ganti ke akun Pelanggan untuk memesan layanan.", "error");
      return;
    }
    if (!provider || !selectedServiceId) return;
    const chosenAddr = addressId || user.addresses[0]?.id;
    if (!chosenAddr) {
      notify("Tambahkan alamat rumah di halaman Profil terlebih dahulu.", "error");
      router.push("/profil#alamat");
      return;
    }

    const slot = provider.slots[selectedSlotIdx] || { date: "Hari ini", slot: "15:00 WIB" };
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: provider.id,
          serviceItemId: selectedServiceId,
          addressId: chosenAddr,
          dwellingType,
          unitEstimate,
          customerNotes,
          scheduledDate: slot.date,
          scheduledSlot: slot.slot,
          paymentMethod,
          promoCode,
          redeemPoints,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal membuat pesanan.", "error");
        return;
      }
      notify(
        paymentMethod === "CASH"
          ? "Pesanan COD berhasil dibuat & diteruskan ke teknisi!"
          : "Pesanan dibuat! Selesaikan pembayaran untuk mengunci Escrow.",
        "success"
      );
      router.push(data.nextUrl);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rr-card p-10 flex items-center justify-center gap-2 text-sm text-[#475569]">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        Memuat profil penyedia jasa...
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="rr-card p-8 text-center space-y-3">
        <p className="font-bold text-[#0F172A]">Penyedia jasa tidak ditemukan.</p>
        <Link href="/eksplor" className="rr-btn-primary px-5 py-2.5 text-sm inline-block">
          Kembali ke Eksplor
        </Link>
      </div>
    );
  }

  const chosenService = provider.services.find((s) => s.serviceItemId === selectedServiceId);

  return (
    <div className="space-y-4">
      {/* Top Breadcrumb (Mobile-Clean) */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href={`/eksplor?kategori=${provider.primaryCategory?.slug || "kebersihan"}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline shrink-0"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <button
          type="button"
          onClick={() =>
            openAiWithPrompt(
              `Ceritakan soal ${provider.workshopName}, apakah harganya sesuai SkillPrice dan bagaimana garansinya?`
            )
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#2563EB] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer max-w-[68%] truncate"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="truncate">Tanya AI soal {provider.workshopName}</span>
        </button>
      </div>

      {/* Main Split Grid: Provider Info + Sticky Transparent Checkout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-4">
          {/* Provider Header Card */}
          <div data-tour="penyedia-profile" className="rr-card p-5 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 font-black text-2xl flex items-center justify-center shrink-0 shadow-sm">
                {provider.workshopName.charAt(0)}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-black text-[#0F172A]">
                    {provider.workshopName}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Terverifikasi
                  </span>
                  {provider.isNewUmkm && (
                    <span className="rounded-full bg-orange-50 text-amber-800 px-2.5 py-0.5 text-[11px] font-bold">
                      Mitra Baru Pilihan
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-[#475569]">{provider.tagline}</p>
                <p className="text-xs text-[#0F172A] leading-relaxed pt-1">{provider.bio}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#F1F5F9] text-center">
              <div className="rounded-xl bg-[#F4F7FB] p-2.5">
                <div className="text-sm font-black text-[#0F172A] flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-[#B86B35] text-[#EA580C]" />
                  {formatRating(provider.avgRating)}
                </div>
                <div className="text-[11px] text-[#475569]">{provider.reviewCount} ulasan</div>
              </div>
              <div className="rounded-xl bg-[#F4F7FB] p-2.5">
                <div className="text-sm font-black text-[#0F172A] flex items-center justify-center gap-1">
                  <MapPin className="w-4 h-4 text-[#1D4ED8]" />
                  {formatDistance(provider.distanceKm)}
                </div>
                <div className="text-[11px] text-[#475569]">±{provider.etaMinutes} menit</div>
              </div>
              <div className="rounded-xl bg-[#F4F7FB] p-2.5">
                <div className="text-sm font-black text-emerald-700">
                  {provider.warrantyDays} hari
                </div>
                <div className="text-[11px] text-[#475569]">garansi kerja</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {provider.certifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-3 py-1 text-[11px] font-bold text-[#0F172A]"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-700" /> {cert}
                </span>
              ))}
            </div>
          </div>

          {/* Section Tabs */}
          <div className="flex gap-2">
            {(
              [
                ["layanan", "Layanan & Jadwal"],
                ["portofolio", `Portofolio (${provider.portfolios.length})`],
                ["ulasan", `Ulasan (${provider.reviewCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`rounded-full px-4 py-2 text-xs font-bold border transition cursor-pointer ${
                  activeTab === key
                    ? "bg-[#1D4ED8] text-white border-[#0284C7]"
                    : "bg-white text-[#0F172A] border-[rgba(15,23,42,0.09)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === "layanan" && (
            <div className="rr-card p-5 space-y-5">
              <div className="space-y-2.5">
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  1. Pilih paket layanan (Tarif SkillPrice)
                </h2>
                <div className="space-y-2">
                  {provider.services.map((svc) => {
                    const checked = svc.serviceItemId === selectedServiceId;
                    return (
                      <label
                        key={svc.id}
                        className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 border-2 cursor-pointer transition ${
                          checked
                            ? "border-[#0284C7] bg-[#F4F7FB]"
                            : "border-[#F1F5F9] bg-white hover:border-[rgba(184,107,53,0.3)]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="svc"
                            checked={checked}
                            onChange={() => setSelectedServiceId(svc.serviceItemId)}
                            className="mt-1 accent-[#1C3144]"
                          />
                          <div>
                            <div className="text-sm font-bold text-[#0F172A]">{svc.name}</div>
                            <div className="text-xs text-[#475569] mt-0.5 flex flex-wrap gap-2">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" /> ±{svc.estimatedDurationMin} mnt
                              </span>
                              <span className="text-emerald-700 font-semibold">
                                {svc.skillPriceStatus === "FAIR"
                                  ? "· Harga wajar SkillPrice"
                                  : svc.skillPriceStatus === "PREMIUM"
                                  ? "· Paket Premium"
                                  : "· Hemat"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="text-sm font-black text-[#0F172A] shrink-0">
                          {formatRupiah(svc.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-sm font-semibold text-[#0F172A]">2. Pilih slot kunjungan</h2>
                <div className="flex flex-wrap gap-2">
                  {provider.slots.map((s, idx) => (
                    <button
                      key={`${s.date}-${s.slot}`}
                      type="button"
                      disabled={!s.available}
                      onClick={() => setSelectedSlotIdx(idx)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer ${
                        selectedSlotIdx === idx
                          ? "bg-[#1D4ED8] text-white border-[#0284C7]"
                          : "bg-white text-[#0F172A] border-[rgba(15,23,42,0.09)] hover:border-[rgba(184,107,53,0.3)]"
                      } disabled:opacity-40`}
                    >
                      {s.date} · {s.slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F1F5F9]">
                <div>
                  <label className="text-xs font-bold text-[#0F172A] block mb-1">
                    Tipe hunian &amp; jumlah unit
                  </label>
                  <div className="flex gap-1.5 mb-2">
                    {(["RUMAH", "KOS", "APARTEMEN"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDwellingType(t)}
                        className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          dwellingType === t
                            ? "bg-[#B86B35] text-[#0F172A] border-[#BD9468]"
                            : "bg-white text-[#475569] border-[rgba(15,23,42,0.09)]"
                        }`}
                      >
                        {formatDwellingType(t)}
                      </button>
                    ))}
                  </div>
                  <input
                    value={unitEstimate}
                    onChange={(e) => setUnitEstimate(e.target.value)}
                    placeholder="Mis. 1 unit AC 1 PK / kamar kos"
                    className="rr-input !py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#0F172A] block mb-1">
                    Catatan keluhan untuk teknisi
                  </label>
                  <textarea
                    rows={3}
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    placeholder="Contoh: AC kurang dingin dan agak menetes, bawa tangga lipat ya Pak."
                    className="rr-input !py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "portofolio" && (
            <div className="rr-card p-5 space-y-3">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Dokumentasi Hasil Pekerjaan (Sebelum &amp; Sesudah)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {provider.portfolios.map((pf) => (
                  <div key={pf.id} className="rounded-2xl border border-[rgba(15,23,42,0.09)] overflow-hidden bg-white">
                    <div className="grid grid-cols-2 gap-1 p-1.5 bg-[#F1F5F9]">
                      <img
                        src={pf.beforeImageUrl}
                        alt={`Sebelum - ${pf.title}`}
                        className="w-full h-28 object-cover rounded-xl"
                      />
                      <img
                        src={pf.afterImageUrl}
                        alt={`Sesudah - ${pf.title}`}
                        className="w-full h-28 object-cover rounded-xl"
                      />
                    </div>
                    <div className="p-3">
                      <div className="text-xs font-bold text-[#0F172A]">{pf.title}</div>
                      <p className="text-[11px] text-[#475569] mt-0.5">{pf.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "ulasan" && (
            <div className="rr-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-3xl font-black text-[#0F172A]">
                    {formatRating(provider.avgRating)}{" "}
                    <span className="text-sm font-semibold text-[#475569]">
                      / 5 · {provider.reviewCount} ulasan
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {provider.tagSummary.map((t) => (
                    <span
                      key={t.tag}
                      className="rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-xs font-bold"
                    >
                      {t.tag} ({t.count})
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {provider.reviews.length === 0 ? (
                  <p className="text-xs text-[#475569]">
                    Mitra baru terverifikasi — jadilah pelanggan pertama yang memberi ulasan!
                  </p>
                ) : (
                  provider.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-[#F4F7FB] border border-[#F1F5F9] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-[#0F172A]">{rev.customerName}</strong>
                        <span className="text-[#EA580C] font-bold">
                          {"★".repeat(rev.rating)}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#475569]">{rev.serviceName}</div>
                      {rev.comment && (
                        <p className="text-xs text-[#0F172A] leading-relaxed">{rev.comment}</p>
                      )}
                      {rev.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {rev.tags.map((tg) => (
                            <span
                              key={tg}
                              className="rounded-full bg-white border border-[rgba(15,23,42,0.09)] px-2 py-0.5 text-[10px] font-semibold text-[#0F172A]"
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Transparent Checkout Card */}
        <div data-tour="penyedia-checkout" className="lg:col-span-5 lg:sticky lg:top-20 rr-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Ringkasan Pemesanan
            </h2>
            <span className="rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[10.5px] font-bold">
              Harga Terjamin
            </span>
          </div>

          {/* Address Picker */}
          <div className="rounded-2xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <strong className="text-[#0F172A]">Alamat Kunjungan</strong>
              <Link href="/profil#alamat" className="text-[#1D4ED8] font-bold underline">
                Kelola
              </Link>
            </div>
            {user && user.addresses.length > 0 ? (
              <select
                value={addressId}
                onChange={(e) => setAddressId(e.target.value)}
                className="rr-input !py-2 text-xs"
              >
                {user.addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label} — {a.district}, {a.city}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-[#475569]">
                Masuk terlebih dahulu untuk memilih alamat rumah/kos Anda.
              </p>
            )}
            <p className="text-[10.5px] text-[#475569]">
              🔒 Privasi terjaga: alamat lengkap baru dibagikan ke mitra setelah pesanan terkonfirmasi.
            </p>
          </div>

          {/* Promo & Loyalty Points */}
          <div data-tour="penyedia-promo" className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  placeholder="Kode promo (RAWAT10 / HEMATKOS)"
                  className="rr-input !pl-8 !py-2 text-xs uppercase font-bold"
                />
              </div>
            </div>
            {promoMsg && (
              <p className="text-[11px] font-semibold text-emerald-700">{promoMsg}</p>
            )}
            {user && user.loyaltyPoints > 0 && (
              <label className="flex items-center justify-between rounded-xl bg-orange-50/50 border border-[rgba(184,107,53,0.3)]/60 px-3 py-2 text-xs cursor-pointer">
                <span className="font-bold text-orange-800">
                  Tukar {user.loyaltyPoints.toLocaleString("id-ID")} poin (hemat s.d.{" "}
                  {formatRupiah(user.loyaltyPoints * 10)})
                </span>
                <input
                  type="checkbox"
                  checked={redeemPoints}
                  onChange={(e) => setRedeemPoints(e.target.checked)}
                  className="accent-[#8A5A12]"
                />
              </label>
            )}
          </div>

          {/* Transparent Cost Breakdown */}
          <div className="space-y-2 text-xs border-y border-[#F1F5F9] py-3">
            <div className="font-semibold text-sm text-[#0F172A]">
              {chosenService?.name || "Pilih layanan"}
            </div>
            <div className="flex justify-between text-[#0F172A]">
              <span>Biaya jasa dasar</span>
              <span className="font-bold">{formatRupiah(quote?.basePrice ?? chosenService?.price ?? 0)}</span>
            </div>
            <div className="flex justify-between text-[#475569]">
              <span>Material tambahan (bila disetujui)</span>
              <span>Rp0</span>
            </div>
            <div className="flex justify-between text-[#0F172A]">
              <span>Biaya layanan platform</span>
              <span>{formatRupiah(quote?.platformFee ?? 5000)}</span>
            </div>
            {(quote?.discountAmount ?? 0) > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Diskon promo &amp; poin</span>
                <span>-{formatRupiah(quote!.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-2 border-t border-dashed border-[rgba(15,23,42,0.09)]">
              <strong className="text-sm text-[#0F172A]">Total bayar</strong>
              <strong className="text-2xl font-black text-[#0F172A]">
                {formatRupiah(quote?.totalPrice ?? chosenService?.price ?? 0)}
              </strong>
            </div>
          </div>

          {/* Payment Method Picker (Non-Cash Escrow + COD) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#0F172A] block">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "QRIS", label: "QRIS", sub: "Escrow otomatis", icon: QrCode },
                  { id: "VA_BCA", label: "Virtual Account", sub: "BCA · Escrow", icon: Building2 },
                  { id: "EWALLET", label: "E-Wallet", sub: "GoPay/OVO · Escrow", icon: Wallet },
                  { id: "CASH", label: "Tunai (COD)", sub: "Bayar di lokasi", icon: Banknote },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`rounded-xl p-2.5 border-2 text-left flex items-center gap-2 transition cursor-pointer ${
                      active
                        ? "border-[#0284C7] bg-sky-100/50"
                        : "border-[rgba(15,23,42,0.09)] bg-white hover:border-[rgba(184,107,53,0.3)]"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0F172A] truncate">
                        {m.label}
                      </div>
                      <div className="text-[10px] text-[#475569] truncate">{m.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {paymentMethod === "CASH" ? (
              <div className="rounded-xl bg-orange-50/65 border border-[rgba(184,107,53,0.3)] p-2.5 text-[11px] text-orange-800 flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Bayar Tunai di Tempat (COD):</strong> Anda membayar langsung ke teknisi
                  setelah Cek Hasil. Tetap wajib foto Before–After, Add-On disetujui via app, dan
                  bergaransi 7 hari. (Untuk jaminan penahanan dana Escrow, pilih QRIS/VA/E-Wallet.)
                </span>
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-100/65 border border-[#2F6B45]/25 p-2.5 text-[11px] text-emerald-700 flex gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Perlindungan Escrow Aktif:</strong> Dana ditahan aman oleh RawatRumah
                  dan baru dilepas ke teknisi setelah Anda konfirmasi di tahap Cek Hasil.
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={submitting || !chosenService}
            onClick={handleCheckout}
            className="rr-btn-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {paymentMethod === "CASH"
              ? `Pesan COD · ${formatRupiah(quote?.totalPrice ?? chosenService?.price ?? 0)}`
              : `Bayar Sekarang · ${formatRupiah(quote?.totalPrice ?? chosenService?.price ?? 0)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
