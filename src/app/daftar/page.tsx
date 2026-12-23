"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, User, Wrench, Check } from "lucide-react";
import { HouseDiorama3D } from "@/components/diorama/HouseDiorama3D";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { useApp } from "@/components/providers/AppProvider";

const DISTRICTS = [
  { district: "Waru", city: "Sidoarjo" },
  { district: "Gedangan", city: "Sidoarjo" },
  { district: "Sedati", city: "Sidoarjo" },
  { district: "Taman", city: "Sidoarjo" },
  { district: "Sidoarjo Kota", city: "Sidoarjo" },
  { district: "Gayungan", city: "Surabaya" },
  { district: "Rungkut", city: "Surabaya" },
  { district: "Wonocolo", city: "Surabaya" },
];

const CATEGORIES = [
  { slug: "kebersihan", name: "Kebersihan" },
  { slug: "listrik", name: "Listrik" },
  { slug: "air", name: "Air & Saluran" },
  { slug: "elektronik", name: "Elektronik & AC" },
  { slug: "bangunan", name: "Bangunan" },
  { slug: "perabotan", name: "Perabotan" },
];

function DaftarFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession, notify } = useApp();

  const initialRole = searchParams.get("role") === "PROVIDER" ? "PROVIDER" : "CUSTOMER";

  const [role, setRole] = useState<"CUSTOMER" | "PROVIDER">(initialRole);
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE">("FEMALE");
  const [district, setDistrict] = useState("Waru");
  const [password, setPassword] = useState("");
  const [workshopName, setWorkshopName] = useState("");
  const [categorySlug, setCategorySlug] = useState("kebersihan");
  const [agreed, setAgreed] = useState(true);
  const [buildingAnim, setBuildingAnim] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCity = DISTRICTS.find((d) => d.district === district)?.city || "Sidoarjo";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agreed) {
      setError("Centang persetujuan Syarat & Kebijakan Privasi terlebih dahulu.");
      return;
    }

    setBuildingAnim(true);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          fullName: fullName || username,
          identifier,
          password,
          role,
          gender,
          city: selectedCity,
          district,
          workshopName: role === "PROVIDER" ? workshopName : undefined,
          categorySlug: role === "PROVIDER" ? categorySlug : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBuildingAnim(false);
        setError(data.error || "Gagal mendaftar.");
        return;
      }

      await refreshSession();
      // Keep the beloved house-building animation visible briefly (1.6s)
      setTimeout(() => {
        notify("Akun RawatRumah Anda siap digunakan!", "success");
        router.push(data.user.role === "PROVIDER" ? "/mitra" : "/beranda");
      }, 1500);
    } catch {
      setBuildingAnim(false);
      setError("Gagal terhubung ke server.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] p-4 sm:p-8 flex items-center justify-center relative">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Architectural Showcase */}
        <div className="hidden lg:flex lg:col-span-6 rr-hero-slate p-8 flex-col justify-between gap-6">
          <div className="space-y-3">
            <BrandLogo variant="horizontal" dark size="md" />
            <h1 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.02em]">
              {role === "PROVIDER"
                ? "Bangun Bengkel Digital Anda."
                : "Mulai rawat hunian Anda dengan tenang."}
            </h1>
            <p className="text-[14px] text-white/75 leading-relaxed">
              {role === "PROVIDER"
                ? "Acuan tarif wajar SkillPrice, bebas komisi 0% untuk 5 pesanan pertama, dan visibilitas mitra baru."
                : "Rekomendasi teknisi terdekat, konsultasi Tanya Rawat 24 jam, dan Buku Servis Rumah otomatis."}
            </p>
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/10 p-2">
            <HouseDiorama3D
              userName={fullName || username || "Hunian"}
              userGender={gender}
              heightClass="h-[280px]"
              showHint={false}
            />
          </div>

          <p className="text-[12.5px] text-white/70 leading-relaxed">
            Nama dan pilihan karakter Anda langsung tampil pada denah rumah 3D interaktif di
            beranda.
          </p>
        </div>

        {/* Right Register Form */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <form onSubmit={handleSubmit} className="rr-card w-full max-w-md p-6 sm:p-8 space-y-4">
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
              <h2 className="text-2xl font-black text-[#0F172A]">Buat akun</h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Pilih peran Anda di ekosistem RawatRumah
              </p>
            </div>

            {/* Role Toggle (2 Roles: Customer & Provider) */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole("CUSTOMER")}
                className={`rounded-2xl p-3 border-2 text-left transition cursor-pointer ${
                  role === "CUSTOMER"
                    ? "border-[#0284C7] bg-sky-100/50"
                    : "border-[rgba(15,23,42,0.09)] bg-white"
                }`}
              >
                <User className="w-5 h-5 text-[#1D4ED8] mb-1" />
                <div className="text-xs font-semibold text-[#0F172A]">Pelanggan</div>
                <div className="text-[10.5px] text-[#475569]">Cari &amp; pesan teknisi</div>
              </button>
              <button
                type="button"
                onClick={() => setRole("PROVIDER")}
                className={`rounded-2xl p-3 border-2 text-left transition cursor-pointer ${
                  role === "PROVIDER"
                    ? "border-[#2F6B45] bg-emerald-100/60"
                    : "border-[rgba(15,23,42,0.09)] bg-white"
                }`}
              >
                <Wrench className="w-5 h-5 text-emerald-700 mb-1" />
                <div className="text-xs font-semibold text-[#0F172A]">Penyedia Jasa</div>
                <div className="text-[10.5px] text-[#475569]">Bengkel Digital UMKM</div>
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#0F172A] block mb-1">
                  Nama lengkap
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Nadia Putri"
                  className="rr-input"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#0F172A] block mb-1">
                  Nama pengguna
                </label>
                <input
                  required
                  minLength={3}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="nadia_putri"
                  className="rr-input"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Email atau Nomor HP
              </label>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="nadia@email.com atau 0812xxxx"
                className="rr-input"
              />
            </div>

            {role === "PROVIDER" && (
              <div className="rounded-2xl bg-emerald-100/40 border border-[#2F6B45]/25 p-3.5 space-y-3">
                <div>
                  <label className="text-xs font-bold text-emerald-700 block mb-1">
                    Nama Bengkel / Usaha UMKM
                  </label>
                  <input
                    required
                    value={workshopName}
                    onChange={(e) => setWorkshopName(e.target.value)}
                    placeholder="Contoh: Berkah Servis AC Waru"
                    className="rr-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-emerald-700 block mb-1">
                    Kategori Keahlian Utama
                  </label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="rr-input"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Gender & Domicile */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#0F172A] block mb-1">
                  Karakter / Gender
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setGender("MALE")}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      gender === "MALE"
                        ? "bg-[#1D4ED8] text-white border-[#0284C7]"
                        : "bg-white text-[#0F172A] border-[rgba(15,23,42,0.09)]"
                    }`}
                  >
                    Laki-laki
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender("FEMALE")}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      gender === "FEMALE"
                        ? "bg-[#B86B35] text-[#0F172A] border-[#BD9468]"
                        : "bg-white text-[#0F172A] border-[rgba(15,23,42,0.09)]"
                    }`}
                  >
                    Perempuan
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#0F172A] block mb-1">
                  Kecamatan ({selectedCity})
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="rr-input"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.district} value={d.district}>
                      {d.district} ({d.city})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F172A] block mb-1">
                Kata sandi (min. 8 karakter)
              </label>
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="rr-input"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#475569] cursor-pointer">
              <button
                type="button"
                onClick={() => setAgreed((a) => !a)}
                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                  agreed
                    ? "bg-[#0F172A] border-[#0284C7] text-white"
                    : "bg-white border-[rgba(184,107,53,0.3)]"
                }`}
              >
                {agreed && <Check className="w-3.5 h-3.5" />}
              </button>
              <span>
                Saya menyetujui Syarat Layanan &amp; Kebijakan Privasi Lokasi RawatRumah.
              </span>
            </label>

            <button type="submit" className="rr-btn-primary w-full py-3 text-sm">
              {role === "PROVIDER" ? "Daftar & Buka Bengkel Digital" : "Daftar Gratis"}
            </button>

            <p className="text-center text-xs text-[#475569]">
              Sudah punya akun?{" "}
              <Link href="/masuk" className="font-semibold text-[#0F172A] underline">
                Masuk
              </Link>
            </p>
          </form>
        </div>
      </div>

      {/* Preserved House-Building Onboarding Overlay Animation */}
      {buildingAnim && (
        <div className="fixed inset-0 z-50 bg-[#F4F7FB]/95 backdrop-blur-md flex flex-col items-center justify-center gap-4 p-6">
          <svg viewBox="0 0 220 180" width="240" aria-hidden="true">
            <path d="M15 160H205" stroke="#9C7956" strokeWidth="5" strokeLinecap="round" />
            <rect className="rr-build-1" x="50" y="130" width="120" height="28" fill="#B86B35" />
            <rect className="rr-build-2" x="50" y="102" width="120" height="28" fill="#EBD9C6" />
            <rect className="rr-build-3" x="50" y="74" width="120" height="28" fill="#D9B591" />
            <path className="rr-build-4" d="M38 76L110 24l72 52z" fill="#1C3144" />
            <g className="rr-build-5">
              <rect x="96" y="118" width="28" height="40" fill="#7A5A3A" />
              <rect x="62" y="86" width="24" height="22" fill="#fff" />
              <rect x="134" y="86" width="24" height="22" fill="#fff" />
            </g>
          </svg>
          <strong className="text-lg text-[#0F172A]">
            {role === "PROVIDER"
              ? "Sedang menyiapkan Bengkel Digital Anda…"
              : "Sedang menyiapkan akun dan hunian Anda…"}
          </strong>
          <div className="w-56 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
            <div className="h-full bg-[#0F172A] animate-pulse w-4/5 rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
}

export default function DaftarPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-[#475569]">Memuat...</div>}>
      <DaftarFormInner />
    </Suspense>
  );
}
