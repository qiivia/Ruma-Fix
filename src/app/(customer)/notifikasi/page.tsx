"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatRelativeTime } from "@/lib/format";

interface NotifRow {
  id: string;
  kind: string;
  title: string;
  body: string;
  targetUrl: string;
  isRead: boolean;
  createdAt: string;
}

const BADGE_STYLE: Record<string, { label: string; bg: string; fg: string }> = {
  bayar: { label: "Pembayaran", bg: "#DCEBDD", fg: "#2F6B45" },
  cs: { label: "Balasan CS", bg: "#DDE6EE", fg: "#3B5163" },
  garansi: { label: "Garansi", bg: "#F5E6C8", fg: "#8A5A12" },
  ulasan: { label: "Ulasan", bg: "#EBD9C6", fg: "#7A5A3A" },
  order: { label: "Pesanan", bg: "#DDE6EE", fg: "#1C3144" },
  addon: { label: "Biaya Tambahan", bg: "#F5E6C8", fg: "#8A5A12" },
};

export default function NotifikasiPage() {
  const { user, refreshSession, notify } = useApp();
  const [items, setItems] = useState<NotifRow[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await fetch("/api/v1/notifications", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setItems(d.notifications || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) load();
    else setLoading(false);
  }, [user]);

  const markAllRead = async () => {
    await fetch("/api/v1/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    await load();
    await refreshSession();
    notify("Semua notifikasi ditandai dibaca.", "success");
  };

  const markOneRead = async (id: string) => {
    await fetch("/api/v1/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    refreshSession();
  };

  if (!user && !loading) {
    return (
      <div className="rr-card p-8 text-center space-y-3 max-w-md mx-auto">
        <Bell className="w-9 h-9 text-[#1D4ED8] mx-auto" />
        <p className="font-bold text-[#0F172A]">Masuk untuk melihat notifikasi Anda.</p>
        <Link href="/masuk" className="rr-btn-primary px-5 py-2.5 text-sm inline-block">
          Masuk
        </Link>
      </div>
    );
  }

  const filtered =
    filter === "all"
      ? items
      : filter === "garansi"
      ? items.filter((i) => i.kind === "garansi" || i.kind === "ulasan")
      : filter === "order"
      ? items.filter((i) => i.kind === "order" || i.kind === "addon")
      : items.filter((i) => i.kind === filter);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-black text-[#0F172A]">Notifikasi</h1>
          <p className="text-xs text-[#475569]">
            Pembaruan status pesanan, pembayaran Escrow, garansi, dan balasan CS
          </p>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline cursor-pointer"
        >
          <CheckCheck className="w-4 h-4" /> Tandai semua dibaca
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["all", "Semua"],
            ["bayar", "Pembayaran"],
            ["order", "Order & Add-On"],
            ["garansi", "Garansi & Ulasan"],
            ["cs", "Balasan CS"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer ${
              filter === k
                ? "bg-[#1D4ED8] text-white border-[#0284C7]"
                : "bg-white text-[#0F172A] border-[rgba(15,23,42,0.09)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rr-card p-8 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rr-card p-8 text-center text-sm text-[#475569]">
          Belum ada notifikasi di kategori ini.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => {
            const st = BADGE_STYLE[n.kind] || BADGE_STYLE.order;
            return (
              <Link
                key={n.id}
                href={n.targetUrl || "/beranda"}
                onClick={() => !n.isRead && markOneRead(n.id)}
                className={`rr-card rr-card-hover p-4 block space-y-1.5 ${
                  !n.isRead ? "border-l-4 border-l-[#1C3144]" : "opacity-85"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#0F172A]" />}
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                      style={{ background: st.bg, color: st.fg }}
                    >
                      {st.label}
                    </span>
                    <strong className="text-sm text-[#0F172A]">{n.title}</strong>
                  </div>
                  <span className="text-[11px] text-[#475569] shrink-0">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-[#0F172A] leading-relaxed">{n.body}</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
