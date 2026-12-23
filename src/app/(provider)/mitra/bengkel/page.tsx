"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Store, Plus, Trash2, CheckCircle2, AlertTriangle, Info, Loader2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatRupiah } from "@/lib/format";

interface Benchmark {
  floorWarningPrice: number;
  minFairPrice: number;
  medianPrice: number;
  maxFairPrice: number;
}

interface WorkshopData {
  workshopName: string;
  tagline: string;
  bio: string;
  warrantyDays: number;
  certifications: string[];
  services: {
    id: string;
    serviceItemId: string;
    serviceName: string;
    categoryName: string;
    price: number;
    warrantyDays: number;
    benchmark: Benchmark;
    guidance: { status: string; label: string; tone: "green" | "amber" | "blue"; message: string };
  }[];
  portfolios: {
    id: string;
    title: string;
    description: string;
    beforeImageUrl: string;
    afterImageUrl: string;
    isAutoFromBooking: boolean;
  }[];
}

interface CatalogCat {
  id: string;
  slug: string;
  name: string;
  serviceItems: { id: string; name: string; benchmark: Benchmark | null }[];
}

export default function MitraBengkelPage() {
  const { user, notify, refreshSession } = useApp();
  const [workshop, setWorkshop] = useState<WorkshopData | null>(null);
  const [catalog, setCatalog] = useState<CatalogCat[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Profile form
  const [workshopName, setWorkshopName] = useState("");
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");

  // Add/Edit service form with live SkillPrice preview
  const [selectedServiceItemId, setSelectedServiceItemId] = useState("");
  const [priceInput, setPriceInput] = useState("110000");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/provider/workshop", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setWorkshop(d.workshop);
        setCatalog(d.catalogCategories || []);
        setWorkshopName(d.workshop.workshopName);
        setTagline(d.workshop.tagline);
        setBio(d.workshop.bio);
        if (!selectedServiceItemId && d.catalogCategories?.[0]?.serviceItems?.[0]) {
          const first = d.catalogCategories[0].serviceItems[0];
          setSelectedServiceItemId(first.id);
          if (first.benchmark) setPriceInput(String(first.benchmark.medianPrice));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [selectedServiceItemId]);

  useEffect(() => {
    if (user?.role === "PROVIDER") load();
    else setLoading(false);
  }, [user, load]);

  const allCatalogItems = catalog.flatMap((c) =>
    c.serviceItems.map((si) => ({ ...si, categoryName: c.name }))
  );
  const chosenCatalogItem = allCatalogItems.find((i) => i.id === selectedServiceItemId);
  const previewPrice = Number(priceInput) || 0;
  const previewBench = chosenCatalogItem?.benchmark;

  const liveTone = !previewBench
    ? "green"
    : previewPrice < previewBench.floorWarningPrice
    ? "amber"
    : previewPrice > previewBench.maxFairPrice
    ? "blue"
    : "green";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/provider/workshop", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workshopName, tagline, bio }),
      });
      if (res.ok) {
        notify("Profil Bengkel Digital tersimpan!", "success");
        await refreshSession();
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUpsertService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceItemId) return;
    setSaving(true);
    try {
      const res = await fetch("/api/v1/provider/workshop", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          upsertService: {
            serviceItemId: selectedServiceItemId,
            price: Number(priceInput),
            warrantyDays: 7,
            isActive: true,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal menyimpan layanan", "error");
        return;
      }
      notify(data.guidance?.label || "Tarif layanan diperbarui!", "success");
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveService = async (serviceItemId: string) => {
    await fetch("/api/v1/provider/workshop", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ removeServiceItemId: serviceItemId }),
    });
    notify("Layanan dihapus dari etalase.", "info");
    await load();
  };

  if (loading || !workshop) {
    return (
      <div className="rr-card p-10 flex justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-black text-[#0F172A]">
          Bengkel Digital &amp; Standar Tarif SkillPrice
        </h2>
        <p className="text-xs text-[#475569]">
          Kelola profil usaha Anda secara profesional dan tetapkan tarif yang adil sesuai acuan
          pasar lokal.
        </p>
      </div>

      {/* Profile Editor + Live SkillPrice Tariff Adder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form onSubmit={handleSaveProfile} className="lg:col-span-5 rr-card p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <Store className="w-4 h-4 text-[#1D4ED8]" /> Profil &amp; Cerita Usaha UMKM
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F172A] block mb-1">Nama Bengkel</label>
            <input
              required
              value={workshopName}
              onChange={(e) => setWorkshopName(e.target.value)}
              className="rr-input text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F172A] block mb-1">Tagline Singkat</label>
            <input
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="rr-input text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F172A] block mb-1">
              Deskripsi Keahlian &amp; Peralatan
            </label>
            <textarea
              required
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="rr-input text-xs"
            />
          </div>
          <button type="submit" disabled={saving} className="rr-btn-primary w-full py-2.5 text-xs">
            Simpan Profil Bengkel
          </button>
        </form>

        {/* SkillPrice Service Editor */}
        <form data-tour="mitra-skillprice" onSubmit={handleUpsertService} className="lg:col-span-7 rr-card p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Tambah / Ubah Layanan dengan Indikator SkillPrice
            </h3>
            <p className="text-xs text-[#475569]">
              SkillPrice menampilkan rentang harga adil pasar lokal agar margin teknisi terjaga.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">Pilih Layanan</label>
              <select
                value={selectedServiceItemId}
                onChange={(e) => {
                  setSelectedServiceItemId(e.target.value);
                  const found = allCatalogItems.find((x) => x.id === e.target.value);
                  if (found?.benchmark) setPriceInput(String(found.benchmark.medianPrice));
                }}
                className="rr-input text-xs"
              >
                {catalog.map((cat) => (
                  <optgroup key={cat.id} label={cat.name}>
                    {cat.serviceItems.map((si) => (
                      <option key={si.id} value={si.id}>
                        {si.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Tarif Anda (Rp)
              </label>
              <input
                required
                type="number"
                min={15000}
                step={5000}
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="rr-input text-xs font-bold"
              />
            </div>
          </div>

          {/* Live SkillPrice Band Indicator */}
          {previewBench && (
            <div
              className={`rounded-2xl p-3.5 text-xs space-y-1.5 border ${
                liveTone === "green"
                  ? "bg-emerald-100/65 border-[#2F6B45]/30 text-emerald-700"
                  : liveTone === "amber"
                  ? "bg-[#FEF3C7] border-[#D97706] text-[#92400E]"
                  : "bg-sky-100/70 border-[#0284C7]/30 text-[#3B5163]"
              }`}
            >
              <div className="flex items-center justify-between font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  {liveTone === "green" ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : liveTone === "amber" ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                  {liveTone === "green"
                    ? "Harga Wajar SkillPrice (Skor Optimal)"
                    : liveTone === "amber"
                    ? "Peringatan: Di Bawah Biaya Operasional!"
                    : "Tarif Premium"}
                </span>
                <span>
                  Acuan: {formatRupiah(previewBench.minFairPrice)} –{" "}
                  {formatRupiah(previewBench.maxFairPrice)}
                </span>
              </div>
              <p className="opacity-90">
                {liveTone === "amber"
                  ? `Batas bawah aman adalah ${formatRupiah(previewBench.floorWarningPrice)}. Banting harga ekstrem dapat menurunkan skor kewajaran harga (H) di Smart Matching.`
                  : `Median pasar lokal saat ini ${formatRupiah(previewBench.medianPrice)}.`}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rr-btn-slate px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Simpan Tarif ke Etalase
          </button>

          {/* Active Services Table */}
          <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
            <div className="text-xs font-semibold text-[#0F172A]">
              Daftar Layanan Aktif Anda ({workshop.services.length})
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {workshop.services.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#0F172A] truncate">{s.serviceName}</div>
                    <div className="text-[11px] text-[#475569]">
                      {s.categoryName} · Acuan {formatRupiah(s.benchmark.minFairPrice)}–
                      {formatRupiah(s.benchmark.maxFairPrice)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <div className="font-black text-[#0F172A]">{formatRupiah(s.price)}</div>
                      <span
                        className={`text-[10px] font-bold ${
                          s.guidance.tone === "green"
                            ? "text-emerald-700"
                            : s.guidance.tone === "amber"
                            ? "text-[#B45309]"
                            : "text-[#1D4ED8]"
                        }`}
                      >
                        {s.guidance.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(s.serviceItemId)}
                      className="text-red-600 hover:text-red-800 cursor-pointer p-1"
                      aria-label="Hapus layanan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>
      </div>

      {/* Auto-Populated Before-After Portfolio Gallery */}
      <section className="rr-card p-5 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Galeri Portofolio Before–After ({workshop.portfolios.length})
          </h3>
          <p className="text-xs text-[#475569]">
            Setiap foto Before–After dari pesanan selesai otomatis tampil di etalase publik Anda.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workshop.portfolios.map((pf) => (
            <div
              key={pf.id}
              className="rounded-2xl border border-[rgba(15,23,42,0.09)] overflow-hidden bg-white"
            >
              <div className="grid grid-cols-2 gap-1 p-1.5 bg-[#F1F5F9]">
                <img
                  src={pf.beforeImageUrl}
                  alt="Before"
                  className="w-full h-28 object-cover rounded-xl"
                />
                <img
                  src={pf.afterImageUrl}
                  alt="After"
                  className="w-full h-28 object-cover rounded-xl"
                />
              </div>
              <div className="p-3 text-xs">
                <div className="font-bold text-[#0F172A]">{pf.title}</div>
                <p className="text-[11px] text-[#475569] mt-0.5">{pf.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
