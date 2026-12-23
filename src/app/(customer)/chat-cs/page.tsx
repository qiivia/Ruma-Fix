"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Headphones, Plus, ChevronRight, Loader2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatRelativeTime, formatTicketStatus } from "@/lib/format";

interface TicketSummary {
  id: string;
  ticketNumber: string;
  subject: string;
  kind: string;
  status: string;
  updatedAt: string;
  messages: { content: string }[];
}

export default function ChatCsListPage() {
  const router = useRouter();
  const { user, notify } = useApp();
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/v1/support-tickets", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setTickets(d.tickets || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) load();
    else setLoading(false);
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/v1/support-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal membuat tiket", "error");
        return;
      }
      notify(`Tiket ${data.ticket.ticketNumber} dibuka!`, "success");
      router.push(`/chat-cs/${data.ticket.id}`);
    } finally {
      setCreating(false);
    }
  };

  if (!user && !loading) {
    return (
      <div className="rr-card p-8 text-center space-y-3 max-w-md mx-auto">
        <Headphones className="w-10 h-10 text-[#1D4ED8] mx-auto" />
        <p className="font-bold text-[#0F172A]">Masuk untuk melihat tiket bantuan CS.</p>
        <Link href="/masuk" className="rr-btn-primary px-5 py-2.5 text-sm inline-block">
          Masuk
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="rr-hero-slate p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Headphones className="w-8 h-8 text-[#F5E6C8]" />
          <div>
            <h1 className="text-xl font-black">Pusat Bantuan RawatRumah</h1>
            <p className="text-xs text-white/85">
              Layanan pelanggan untuk kendala pesanan, klaim garansi, dan pendampingan transaksi
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((s) => !s)}
          className="rr-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1 shrink-0"
        >
          <Plus className="w-4 h-4" /> Tiket Baru
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="rr-card p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F172A]">Buka Tiket Bantuan Baru</h2>
          <input
            required
            minLength={4}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subjek (mis. Klaim garansi servis pipa)"
            className="rr-input text-xs"
          />
          <textarea
            required
            minLength={4}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Jelaskan kendala Anda..."
            className="rr-input text-xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="rr-btn-outline px-4 py-2 text-xs"
            >
              Batal
            </button>
            <button type="submit" disabled={creating} className="rr-btn-primary px-4 py-2 text-xs">
              {creating ? "Mengirim..." : "Buka Tiket"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rr-card p-8 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="rr-card p-8 text-center text-sm text-[#475569]">
          Belum ada tiket bantuan.
        </div>
      ) : (
        <div className="space-y-2.5">
          {tickets.map((t) => (
            <Link
              key={t.id}
              href={`/chat-cs/${t.id}`}
              className="rr-card rr-card-hover p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
                    {t.ticketNumber}
                  </span>
                  <span className="rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 text-[10.5px] font-bold">
                    {formatTicketStatus(t.status)}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#0F172A] truncate">{t.subject}</div>
                <p className="text-xs text-[#475569] truncate">
                  {t.messages[0]?.content || "Buka percakapan..."}
                </p>
              </div>
              <div className="text-right shrink-0 flex items-center gap-2">
                <span className="text-[11px] text-[#475569]">
                  {formatRelativeTime(t.updatedAt)}
                </span>
                <ChevronRight className="w-4 h-4 text-[#1D4ED8]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
