"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Wrench,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  Gift,
  Lock,
  User as UserIcon,
  CalendarClock,
  CreditCard,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { ImageUploadButton } from "@/components/shared/CategoryIcons";
import { formatRupiah, formatDwellingType } from "@/lib/format";
import { clearClientCache } from "@/lib/client-cache";

interface HomeAssetRow {
  id: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  addressLabel: string;
  daysSinceLast: number;
  intervalDays: number;
  progressPercent: number;
  status: "OVERDUE" | "DUE_SOON" | "HEALTHY";
}

export default function ProfilPage() {
  const router = useRouter();
  const { user, loadingAuth, refreshSession, notify, demoSwitch } = useApp();

  const [assets, setAssets] = useState<HomeAssetRow[]>([]);
  const [editModal, setEditModal] = useState<"username" | "domicile" | "password" | null>(null);
  const [editVal, setEditVal] = useState("");
  const [editCity, setEditCity] = useState("Sidoarjo");
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");

  // New address form
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrType, setAddrType] = useState<"RUMAH" | "KOS" | "APARTEMEN">("KOS");
  const [addrDistrict, setAddrDistrict] = useState("Waru");
  const [addrFull, setAddrFull] = useState("");

  // New Home Asset form (Buku Servis Rumah)
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [assetName, setAssetName] = useState("");
  const [assetCat, setAssetCat] = useState("elektronik");
  const [assetInterval, setAssetInterval] = useState(90);

  const loadAssets = async () => {
    const res = await fetch("/api/v1/home-assets", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setAssets(d.assets || []);
    }
  };

  useEffect(() => {
    if (user) loadAssets();
  }, [user]);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string> = {};
    if (editModal === "username") payload.username = editVal;
    if (editModal === "domicile") {
      payload.district = editVal;
      payload.city = editCity;
    }
    if (editModal === "password") {
      payload.currentPassword = oldPass;
      payload.newPassword = newPass;
    }

    const res = await fetch("/api/v1/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Gagal menyimpan perubahan", "error");
      return;
    }
    notify("Pengaturan profil berhasil diperbarui!", "success");
    setEditModal(null);
    setOldPass("");
    setNewPass("");
    await refreshSession();
  };

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const handleAvatarUploaded = async (url: string) => {
    setAvatarPreview(url);
    const res = await fetch("/api/v1/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatarUrl: url }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAvatarPreview(null);
      notify(data.error || "Gagal menyimpan foto profil.", "error");
      return;
    }
    clearClientCache();
    await refreshSession();
    setAvatarPreview(null);
    notify("Foto profil berhasil diperbarui!", "success");
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        dwellingType: addrType,
        city: addrDistrict === "Gayungan" || addrDistrict === "Rungkut" ? "Surabaya" : "Sidoarjo",
        district: addrDistrict,
        fullAddress: addrFull,
      }),
    });
    if (res.ok) {
      setShowAddrForm(false);
      setAddrLabel("");
      setAddrFull("");
      await refreshSession();
      notify("Alamat baru tersimpan!", "success");
    }
  };

  const handleAddAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    const addrId = user?.addresses[0]?.id;
    if (!addrId) {
      notify("Tambahkan alamat terlebih dahulu.", "error");
      return;
    }
    const res = await fetch("/api/v1/home-assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addressId: addrId,
        categorySlug: assetCat,
        name: assetName,
        intervalDays: assetInterval,
      }),
    });
    if (res.ok) {
      setShowAssetForm(false);
      setAssetName("");
      await loadAssets();
      notify("Aset ditambahkan ke Buku Servis Rumah!", "success");
    }
  };

  const handleMarkServiced = async (assetId: string) => {
    const res = await fetch(`/api/v1/home-assets/${assetId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markServicedNow: true }),
    });
    if (res.ok) {
      await loadAssets();
      notify("Jadwal servis aset direset mulai hari ini!", "success");
    }
  };

  const handleDeleteAsset = async (assetId: string) => {
    const res = await fetch(`/api/v1/home-assets/${assetId}`, { method: "DELETE" });
    if (res.ok) {
      await loadAssets();
      notify("Aset dihapus dari Buku Servis Rumah.", "info");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    await refreshSession();
    notify("Anda telah keluar.", "info");
    router.push("/");
  };

  if (!loadingAuth && !user) {
    return (
      <div className="rr-card p-8 text-center space-y-3 max-w-md mx-auto">
        <UserIcon className="w-10 h-10 text-[#1D4ED8] mx-auto" />
        <h1 className="text-lg font-semibold text-[#0F172A]">Masuk ke Profil Anda</h1>
        <p className="text-xs text-[#475569]">
          Simpan alamat multi-unit (Rumah/Kos), pantau Buku Servis Rumah, dan tukar poin loyalitas.
        </p>
        <Link href="/masuk" className="rr-btn-primary px-6 py-2.5 text-sm inline-block">
          Masuk sekarang
        </Link>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Top Grid: Avatar Card + Account Settings */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-4 rr-card p-6 text-center space-y-3">
          {avatarPreview || user.avatarUrl ? (
            <img
              src={avatarPreview || user.avatarUrl || ""}
              alt={user.fullName}
              className="w-22 h-22 rounded-full object-cover mx-auto border-2 border-sky-300 ring-4 ring-sky-100 shadow-sm"
            />
          ) : (
            <div className="w-22 h-22 rounded-full mx-auto bg-gradient-to-br from-[#0F2744] to-[#0284C7] text-white font-bold text-2xl flex items-center justify-center ring-4 ring-sky-100">
              {user.fullName.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-lg font-bold text-[#0F172A]">{user.fullName}</h1>
            <p className="text-xs text-[#475569]">
              @{user.username} · {user.city}, {user.district}
            </p>
          </div>
          <div className="flex justify-center">
            <ImageUploadButton
              label="Ganti Foto Profil"
              prefix="avatar"
              variant="camera-pill"
              onUploaded={handleAvatarUploaded}
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <div className="rounded-2xl bg-gradient-to-br from-white to-sky-50 border border-sky-200/80 p-3 text-left">
              <div className="text-[11px] font-semibold text-sky-900/80">Total Pesanan</div>
              <div className="font-mono-num text-xl font-bold text-blue-700 mt-1">
                {user.stats.totalBookingsCount}
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-white to-emerald-50 border border-emerald-200/80 p-3 text-left">
              <div className="text-[11px] font-semibold text-emerald-900/80">Selesai</div>
              <div className="font-mono-num text-xl font-bold text-emerald-600 mt-1">
                {user.stats.completedBookingsCount}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              const dest = await demoSwitch("busari_clean");
              if (dest) router.push(dest);
            }}
            className="rr-btn-slate w-full py-2.5 text-xs inline-flex items-center justify-center gap-1.5"
          >
            <Wrench className="w-3.5 h-3.5" /> Beralih ke Mode Penyedia Jasa
          </button>
        </div>

        <div className="md:col-span-8 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Pengaturan Akun &amp; Keamanan
          </div>

          <button
            type="button"
            onClick={() => {
              setEditVal(user.username);
              setEditModal("username");
            }}
            className="rr-card rr-card-hover w-full p-4 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <div className="text-sm font-bold text-[#0F172A]">Nama pengguna</div>
              <div className="text-xs text-[#475569]">
                @{user.username}
                {user.cooldowns.usernameLocked && " · terkunci 30 hari"}
              </div>
            </div>
            <span className="text-[#1D4ED8] font-bold">›</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditVal(user.district);
              setEditCity(user.city);
              setEditModal("domicile");
            }}
            className="rr-card rr-card-hover w-full p-4 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <div className="text-sm font-bold text-[#0F172A]">Kota / domisili</div>
              <div className="text-xs text-[#475569]">
                {user.city}, {user.district} · bisa diganti 1× tiap 30 hari
              </div>
            </div>
            <span className="text-[#1D4ED8] font-bold">›</span>
          </button>

          <button
            type="button"
            onClick={() => setEditModal("password")}
            className="rr-card rr-card-hover w-full p-4 flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#1D4ED8]" />
              <div>
                <div className="text-sm font-bold text-[#0F172A]">Ganti kata sandi</div>
                <div className="text-xs text-[#475569]">••••••••</div>
              </div>
            </div>
            <span className="text-[#1D4ED8] font-bold">›</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="rr-card p-4 bg-gradient-to-br from-white to-[#F5E6C8]/65 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Gift className="w-4 h-4" /> Poin &amp; Promo Loyalitas
              </div>
              <div className="text-2xl font-black text-amber-800">
                {user.loyaltyPoints.toLocaleString("id-ID")} poin
              </div>
              <div className="text-[11px] text-[#475569]">
                Senilai {formatRupiah(user.loyaltyPoints * 10)} diskon saat checkout.
              </div>
            </div>

            <div className="rr-card p-4 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                <CreditCard className="w-4 h-4 text-[#1D4ED8]" /> Metode Bayar Tersedia
              </div>
              <div className="flex justify-between">
                <span>QRIS / VA / E-Wallet</span>
                <strong className="text-emerald-700">Escrow Aktif</strong>
              </div>
              <div className="flex justify-between">
                <span>Tunai di Tempat (COD)</span>
                <strong className="text-[#1D4ED8]">Tersedia</strong>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 inline-flex items-center gap-1.5 text-red-700 font-bold hover:underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Keluar dari akun
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Unit Saved Addresses */}
      <section id="alamat" data-tour="profil-addresses" className="rr-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#1D4ED8]" />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Daftar Alamat
              </h2>
              <p className="text-xs text-[#475569]">
                Simpan beberapa lokasi kunjungan untuk rumah, kos, maupun apartemen Anda
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddrForm((s) => !s)}
            className="rr-btn-primary px-3.5 py-2 text-xs inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Alamat
          </button>
        </div>

        {showAddrForm && (
          <form
            onSubmit={handleAddAddress}
            className="rounded-2xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <input
              required
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder="Label (mis. Kos Putra Kamar 3A / Kantor)"
              className="rr-input text-xs"
            />
            <div className="flex gap-2">
              <select
                value={addrType}
                onChange={(e) => setAddrType(e.target.value as typeof addrType)}
                className="rr-input text-xs"
              >
                <option value="RUMAH">Rumah</option>
                <option value="KOS">Kos</option>
                <option value="APARTEMEN">Apartemen</option>
              </select>
              <select
                value={addrDistrict}
                onChange={(e) => setAddrDistrict(e.target.value)}
                className="rr-input text-xs"
              >
                <option value="Waru">Waru (Sidoarjo)</option>
                <option value="Gedangan">Gedangan (Sidoarjo)</option>
                <option value="Sedati">Sedati (Sidoarjo)</option>
                <option value="Gayungan">Gayungan (Surabaya)</option>
                <option value="Rungkut">Rungkut (Surabaya)</option>
              </select>
            </div>
            <input
              required
              value={addrFull}
              onChange={(e) => setAddrFull(e.target.value)}
              placeholder="Alamat lengkap (jalan, nomor, patokan)"
              className="rr-input text-xs sm:col-span-2"
            />
            <div className="sm:col-span-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddrForm(false)}
                className="rr-btn-outline px-4 py-1.5 text-xs"
              >
                Batal
              </button>
              <button type="submit" className="rr-btn-primary px-4 py-1.5 text-xs">
                Simpan Alamat
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {user.addresses.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-3.5 space-y-1 text-xs"
            >
              <div className="flex items-center justify-between">
                <strong className="text-[#0F172A]">
                  {a.label} · {formatDwellingType(a.dwellingType)}
                </strong>
                {a.isDefault && (
                  <span className="rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 text-[10px] font-bold">
                    Utama
                  </span>
                )}
              </div>
              <p className="text-[#0F172A]">{a.fullAddress}</p>
              <p className="text-[11px] text-[#475569]">
                {a.district}, {a.city}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Buku Servis Rumah (Home Health Log) */}
      <section id="home-health" data-tour="profil-home-health" className="rr-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-[#EA580C]" />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Buku Servis Rumah
              </h2>
              <p className="text-xs text-[#475569]">
                Catat perangkat penting di rumah dan terima pengingat servis rutin otomatis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAssetForm((s) => !s)}
            className="rr-btn-primary px-3.5 py-2 text-xs inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Aset Rumah
          </button>
        </div>

        {showAssetForm && (
          <form
            onSubmit={handleAddAsset}
            className="rounded-2xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="Nama aset (mis. AC Ruang Tamu / Toren)"
              className="rr-input text-xs"
            />
            <select
              value={assetCat}
              onChange={(e) => setAssetCat(e.target.value)}
              className="rr-input text-xs"
            >
              <option value="elektronik">Elektronik &amp; AC</option>
              <option value="air">Air &amp; Saluran</option>
              <option value="listrik">Listrik</option>
              <option value="kebersihan">Kebersihan</option>
              <option value="bangunan">Bangunan</option>
              <option value="perabotan">Perabotan</option>
            </select>
            <input
              type="number"
              min={7}
              max={730}
              value={assetInterval}
              onChange={(e) => setAssetInterval(Number(e.target.value))}
              placeholder="Interval (hari)"
              className="rr-input text-xs"
            />
            <div className="sm:col-span-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAssetForm(false)}
                className="rr-btn-outline px-4 py-1.5 text-xs"
              >
                Batal
              </button>
              <button type="submit" className="rr-btn-primary px-4 py-1.5 text-xs">
                Simpan Aset
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {assets.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl bg-[#F4F7FB] border border-[rgba(15,23,42,0.09)] p-4 space-y-2 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <strong className="text-sm text-[#0F172A]">{a.name}</strong>
                  <div className="text-[11px] text-[#475569]">
                    {a.categoryName} · {a.addressLabel}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${
                    a.status === "OVERDUE"
                      ? "bg-orange-50 text-amber-800"
                      : a.status === "DUE_SOON"
                      ? "bg-sky-100 text-[#1D4ED8]"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {a.status === "OVERDUE"
                    ? "Waktunya Servis"
                    : a.status === "DUE_SOON"
                    ? "Segera"
                    : "Sehat"}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#B86B35] to-[#1C3144]"
                  style={{ width: `${a.progressPercent}%` }}
                />
              </div>
              <div className="text-[11px] text-[#475569]">
                {a.daysSinceLast} hari sejak servis terakhir (tiap {a.intervalDays} hr)
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex gap-1.5">
                  <Link
                    href={`/eksplor?kategori=${a.categorySlug}`}
                    className="rounded-full bg-[#1D4ED8] text-white px-2.5 py-1 text-[11px] font-bold"
                  >
                    Pesan Servis
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleMarkServiced(a.id)}
                    className="rounded-full bg-white border border-[rgba(15,23,42,0.09)] px-2.5 py-1 text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
                    title="Tandai sudah diservis hari ini"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Reset
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAsset(a.id)}
                  className="text-red-600 hover:text-red-800 cursor-pointer"
                  aria-label="Hapus aset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Account Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="rr-card max-w-sm w-full p-6 space-y-3">
            <h3 className="text-base font-semibold text-[#0F172A]">
              {editModal === "username"
                ? "Ganti Nama Pengguna"
                : editModal === "domicile"
                ? "Ganti Domisili"
                : "Ganti Kata Sandi"}
            </h3>
            {editModal === "password" ? (
              <>
                <input
                  required
                  type="password"
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  placeholder="Kata sandi lama"
                  className="rr-input text-xs"
                />
                <input
                  required
                  minLength={8}
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Kata sandi baru (min. 8)"
                  className="rr-input text-xs"
                />
              </>
            ) : editModal === "domicile" ? (
              <>
                <input
                  required
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  placeholder="Kota"
                  className="rr-input text-xs"
                />
                <input
                  required
                  value={editVal}
                  onChange={(e) => setEditVal(e.target.value)}
                  placeholder="Kecamatan"
                  className="rr-input text-xs"
                />
                <p className="text-[11px] text-[#475569]">
                  Setelah diganti, domisili hanya dapat diubah lagi 30 hari kemudian.
                </p>
              </>
            ) : (
              <>
                <input
                  required
                  minLength={3}
                  value={editVal}
                  onChange={(e) => setEditVal(e.target.value)}
                  placeholder="Nama pengguna baru"
                  className="rr-input text-xs"
                />
                <p className="text-[11px] text-[#475569]">
                  Setelah diganti, nama pengguna terkunci selama 30 hari.
                </p>
              </>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="rr-btn-outline px-4 py-2 text-xs"
              >
                Batal
              </button>
              <button type="submit" className="rr-btn-primary px-4 py-2 text-xs">
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
