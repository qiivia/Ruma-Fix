"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, CalendarClock, Save, Loader2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

const ProviderMapClient = dynamic(
  () => import("@/components/maps/ProviderMapClient"),
  { ssr: false, loading: () => <div className="h-[300px] rounded-2xl bg-[#F1F5F9] animate-pulse" /> }
);

const DAY_NAMES = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const DISTRICTS = ["Waru", "Gedangan", "Sedati", "Taman", "Sidoarjo Kota", "Gayungan", "Rungkut", "Wonocolo"];

interface DayRow {
  dayOfWeek: number;
  isEnabled: boolean;
  startTime: string;
  endTime: string;
  maxDailySlots: number;
}

export default function MitraJadwalPage() {
  const { user, notify, refreshSession } = useApp();
  const [district, setDistrict] = useState("Waru");
  const [baseAddress, setBaseAddress] = useState("");
  const [baseLat, setBaseLat] = useState(-7.3568);
  const [baseLng, setBaseLng] = useState(112.7315);
  const [serviceRadiusKm, setServiceRadiusKm] = useState(10);
  const [isSlotFull, setIsSlotFull] = useState(false);
  const [days, setDays] = useState<DayRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.role !== "PROVIDER") {
      setLoading(false);
      return;
    }
    fetch("/api/v1/provider/availability", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.district) setDistrict(d.district);
        if (d.baseAddress) setBaseAddress(d.baseAddress);
        if (d.baseLat) setBaseLat(d.baseLat);
        if (d.baseLng) setBaseLng(d.baseLng);
        if (d.serviceRadiusKm) setServiceRadiusKm(d.serviceRadiusKm);
        setIsSlotFull(Boolean(d.isSlotFull));
        setDays(
          d.availability?.length
            ? d.availability
            : DAY_NAMES.map((_, i) => ({
                dayOfWeek: i,
                isEnabled: i !== 0,
                startTime: "08:00",
                endTime: "18:00",
                maxDailySlots: 5,
              }))
        );
      })
      .finally(() => setLoading(false));
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/provider/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district,
          baseAddress,
          serviceRadiusKm,
          isSlotFull,
          days,
        }),
      });
      if (res.ok) {
        notify("Jadwal kerja & radius jangkauan tersimpan!", "success");
        await refreshSession();
      } else {
        notify("Gagal menyimpan jadwal", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rr-card p-10 flex justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-black text-[#0F172A]">Jadwal &amp; Radius Area Layanan</h2>
          <p className="text-xs text-[#475569]">
            Atur batas jarak rute &amp; jam kerja agar produktivitas terjaga tanpa kelelahan di
            jalan.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rr-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Area & Radius Slider + Live Leaflet Circle */}
        <div data-tour="mitra-radius" className="lg:col-span-6 rr-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <MapPin className="w-4 h-4 text-[#1D4ED8]" /> Jangkauan Rute ({serviceRadiusKm} km)
          </div>

          <ProviderMapClient
            centerLat={baseLat}
            centerLng={baseLng}
            radiusKm={serviceRadiusKm}
            heightClass="h-[280px]"
          />

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between font-bold text-[#0F172A] mb-1">
                <span>Batas Radius Layanan</span>
                <span>{serviceRadiusKm} km</span>
              </div>
              <input
                type="range"
                min={3}
                max={25}
                value={serviceRadiusKm}
                onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
                className="w-full accent-[#1C3144]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-bold text-[#0F172A] block mb-1">Basis Kecamatan</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="rr-input text-xs"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <label className="w-full flex items-center justify-between rounded-xl bg-orange-50/60 border border-[rgba(184,107,53,0.3)] px-3 py-2.5 font-bold text-amber-800 cursor-pointer">
                  <span>Mode Slot Penuh</span>
                  <input
                    type="checkbox"
                    checked={isSlotFull}
                    onChange={(e) => setIsSlotFull(e.target.checked)}
                    className="accent-[#8A5A12]"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="font-bold text-[#0F172A] block mb-1">Alamat Basis Bengkel</label>
              <input
                value={baseAddress}
                onChange={(e) => setBaseAddress(e.target.value)}
                className="rr-input text-xs"
              />
            </div>
          </div>
        </div>

        {/* Right: 7-Day Working Hours Grid */}
        <div className="lg:col-span-6 rr-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <CalendarClock className="w-4 h-4 text-[#1D4ED8]" /> Kalender Jam Kerja Mingguan
          </div>

          <div className="space-y-2">
            {days.map((d, idx) => (
              <div
                key={d.dayOfWeek}
                className="rounded-xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <label className="inline-flex items-center gap-2 font-bold text-[#0F172A] w-24 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={d.isEnabled}
                    onChange={(e) => {
                      const next = [...days];
                      next[idx] = { ...d, isEnabled: e.target.checked };
                      setDays(next);
                    }}
                    className="accent-[#1C3144]"
                  />
                  {DAY_NAMES[d.dayOfWeek]}
                </label>

                {d.isEnabled ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="time"
                      value={d.startTime}
                      onChange={(e) => {
                        const next = [...days];
                        next[idx] = { ...d, startTime: e.target.value };
                        setDays(next);
                      }}
                      className="rounded-lg border border-[rgba(15,23,42,0.09)] bg-white px-2 py-1 text-xs"
                    />
                    <span>–</span>
                    <input
                      type="time"
                      value={d.endTime}
                      onChange={(e) => {
                        const next = [...days];
                        next[idx] = { ...d, endTime: e.target.value };
                        setDays(next);
                      }}
                      className="rounded-lg border border-[rgba(15,23,42,0.09)] bg-white px-2 py-1 text-xs"
                    />
                  </div>
                ) : (
                  <span className="text-[#8B7D6E] font-semibold">Libur</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
