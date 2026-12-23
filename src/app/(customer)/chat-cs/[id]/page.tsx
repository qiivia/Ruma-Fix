"use client";

import React, { useEffect, useState, use, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Headphones, Loader2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatRelativeTime } from "@/lib/format";

interface TicketData {
  id: string;
  ticketNumber: string;
  subject: string;
  kind: string;
  status: string;
  createdAt: string;
  booking: {
    bookingCode: string;
    serviceItem: { name: string };
    provider: { workshopName: string };
  } | null;
  messages: {
    id: string;
    senderRole: string;
    senderName: string;
    content: string;
    createdAt: string;
  }[];
}

const QUICK_QS = ["Kapan klaim selesai?", "Cara kirim foto bukti", "Ganti teknisi"];

export default function ChatCsDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { notify } = useApp();
  const [ticket, setTicket] = useState<TicketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const load = async () => {
    try {
      const res = await fetch(`/api/v1/support-tickets/${id}/messages`, {
        cache: "no-store",
      });
      if (res.ok) {
        const d = await res.json();
        setTicket(d.ticket);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket?.messages.length]);

  const send = async (text: string) => {
    if (!text.trim() || sending) return;
    setSending(true);
    setInput("");
    try {
      const res = await fetch(`/api/v1/support-tickets/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text.trim() }),
      });
      if (!res.ok) {
        notify("Gagal mengirim pesan", "error");
        return;
      }
      await load();
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="rr-card p-10 flex justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="rr-card p-8 text-center space-y-3">
        <p className="font-bold">Tiket tidak ditemukan.</p>
        <Link href="/chat-cs" className="rr-btn-primary px-4 py-2 text-xs inline-block">
          Kembali ke CS
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Link
        href="/chat-cs"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Semua Tiket CS
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 rr-card overflow-hidden flex flex-col h-[560px]">
          <div className="px-5 py-4 bg-gradient-to-r from-[#1C3144] to-[#6A8093] text-white flex items-center gap-3">
            <Headphones className="w-6 h-6 text-[#F5E6C8]" />
            <div>
              <h1 className="text-base font-semibold">
                CS RawatRumah · Tiket {ticket.ticketNumber}
              </h1>
              <p className="text-xs text-white/85">{ticket.subject}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F4F7FB]">
            {ticket.messages.map((m) => {
              const isUser = m.senderRole === "USER";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs ${
                      isUser
                        ? "bg-[#1D4ED8] text-white rounded-br-sm"
                        : "bg-white border border-[rgba(15,23,42,0.09)] text-[#0F172A] rounded-bl-sm"
                    }`}
                  >
                    <div className="text-[10px] font-bold opacity-75 mb-1">
                      {m.senderName} · {formatRelativeTime(m.createdAt)}
                    </div>
                    {m.content}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="p-3 bg-white border-t border-[rgba(15,23,42,0.09)] flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ketik pesan ke CS RawatRumah..."
              className="rr-input !rounded-full flex-1 text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="rr-btn-primary !rounded-full px-5 py-2.5 text-xs inline-flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" /> Kirim
            </button>
          </form>
        </div>

        <div className="lg:col-span-4 space-y-4 text-xs">
          <div className="rr-card p-4 space-y-2">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Tiket {ticket.ticketNumber}
            </h2>
            <div className="flex justify-between">
              <span className="text-[#475569]">Status</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-700 px-2.5 py-0.5 font-bold">
                <span className="rr-live-dot" /> {ticket.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569]">Jenis</span>
              <strong>{ticket.kind.replace(/_/g, " ")}</strong>
            </div>
            {ticket.booking && (
              <div className="flex justify-between">
                <span className="text-[#475569]">Pesanan</span>
                <strong>{ticket.booking.serviceItem.name}</strong>
              </div>
            )}
          </div>

          <div className="rr-card p-4 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#0F172A]">Pertanyaan cepat</h2>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_QS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-1.5 text-xs font-bold text-[#0F172A] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#475569]">
              CS aktif 24 jam · balasan rata-rata 5 menit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
