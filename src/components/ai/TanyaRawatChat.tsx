"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Send,
  AlertTriangle,
  Headphones,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { AiActionCard } from "@/modules/ai-concierge/service";

interface ChatMsg {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  safetyAlert?: string | null;
  actionCards?: AiActionCard[];
  engine?: string;
}

const QUICK_CHIPS = [
  "Bandingkan 3 mitra terbaik dengan anggaran di bawah Rp130.000",
  "Berapa kisaran harga wajar untuk layanan ini?",
  "Apa perbedaan general cleaning dan deep cleaning?",
  "AC menetes dan kurang dingin, layanan apa yang tepat?",
  "Bagaimana kebijakan keterlambatan & perlindungan Escrow?",
];

export function TanyaRawatChat({
  mode = "page",
  onClose,
}: {
  mode?: "page" | "drawer";
  onClose?: () => void;
}) {
  const router = useRouter();
  const { user, aiContext, queuedAiPrompt, clearQueuedAiPrompt, notify } = useApp();
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "ASSISTANT",
      content:
        "Halo! Saya **Tanya RumaFix**, asisten virtual RumaFix. Saya dapat membantu Anda memilih layanan yang tepat, membandingkan mitra terbaik di sekitar Anda, mengecek standar tarif **SkillPrice**, serta menjelaskan perlindungan Escrow dan garansi 7 hari. Ada yang bisa saya bantu hari ini?",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;

    setInput("");
    const tempId = `tmp-${Date.now()}`;
    setMessages((prev) => [...prev, { id: tempId, role: "USER", content: clean }]);
    setSending(true);

    try {
      const res = await fetch("/api/v1/ai-cs/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: clean,
          context: {
            categorySlug: aiContext.categorySlug,
            serviceItemId: aiContext.serviceItemId,
            viewingProviderId: aiContext.viewingProviderId,
            activeBookingId: aiContext.activeBookingId,
            candidateProviderIds: aiContext.candidateProviderIds,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Tanya RumaFix gagal merespons", "error");
        return;
      }
      setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        {
          id: data.assistantMessage.id,
          role: "ASSISTANT",
          content: data.assistantMessage.content,
          safetyAlert: data.assistantMessage.safetyAlert,
          actionCards: data.assistantMessage.actionCards || [],
          engine: data.assistantMessage.engine,
        },
      ]);
    } catch {
      notify("Gagal terhubung ke Tanya RumaFix", "error");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (queuedAiPrompt) {
      const p = queuedAiPrompt;
      clearQueuedAiPrompt();
      sendMessage(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedAiPrompt]);

  const handleEscalate = async () => {
    if (!user) {
      notify("Masuk terlebih dahulu untuk membuka tiket bantuan CS.", "info");
      onClose?.();
      router.push("/masuk");
      return;
    }
    setEscalating(true);
    try {
      const res = await fetch("/api/v1/ai-cs/escalate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          bookingId: aiContext.activeBookingId,
          subject: aiContext.label
            ? `Bantuan ${aiContext.label} (Eskalasi Tanya RumaFix)`
            : "Bantuan CS RumaFix (Eskalasi AI)",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Gagal membuka tiket CS", "error");
        return;
      }
      notify(`Tiket ${data.ticket.ticketNumber} berhasil dibuat!`, "success");
      onClose?.();
      router.push(`/chat-cs/${data.ticket.id}`);
    } catch {
      notify("Gagal terhubung ke CS RumaFix", "error");
    } finally {
      setEscalating(false);
    }
  };

  return (
    <div
      data-tour={mode === "page" ? "ai-chat-panel" : undefined}
      className={`flex flex-col ${
        mode === "drawer"
          ? "h-full"
          : "h-[calc(100dvh-164px)] min-h-[420px] lg:h-[calc(100dvh-124px)]"
      } bg-white rounded-2xl border border-sky-900/12 overflow-hidden shadow-sm`}
    >
      {/* Header */}
      <div className="px-3.5 sm:px-4 py-3 bg-gradient-to-r from-[#4F46E5] via-[#2563EB] to-[#0284C7] text-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-white/18 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[13.5px] sm:text-sm font-semibold leading-tight truncate">
              Tanya RumaFix · AI
            </h2>
            <p className="text-[10.5px] sm:text-[11px] text-white/85 truncate">
              {aiContext.label
                ? `Konteks: ${aiContext.label}`
                : "Asisten perawatan rumah 24 jam"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleEscalate}
            disabled={escalating}
            className="inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-2.5 sm:px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>{escalating ? "..." : "CS"}</span>
            <span className="hidden sm:inline">Manusia</span>
          </button>
          {mode === "drawer" && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup asisten AI"
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-gradient-to-b from-[#F4F7FB] to-[#EEF4FB]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col gap-2 ${
              m.role === "USER" ? "items-end" : "items-start"
            }`}
          >
            {m.safetyAlert && (
              <div className="max-w-[94%] sm:max-w-[90%] rounded-2xl bg-[#FEF2F2] border-2 border-[#DC2626]/40 p-3 text-xs text-[#991B1B] flex gap-2 shadow-sm">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                <div className="font-semibold leading-relaxed">{m.safetyAlert}</div>
              </div>
            )}

            <div
              className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-[13px] sm:text-[13.5px] leading-relaxed whitespace-pre-line shadow-sm ${
                m.role === "USER"
                  ? "bg-gradient-to-r from-[#2563EB] to-[#0284C7] text-white rounded-br-md"
                  : "bg-white border border-sky-900/10 text-[#0F172A] rounded-bl-md"
              }`}
            >
              {m.content.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g).map((seg, i) =>
                seg.startsWith("**") && seg.endsWith("**") ? (
                  <strong key={i} className="font-bold">
                    {seg.slice(2, -2)}
                  </strong>
                ) : seg.startsWith("*") && seg.endsWith("*") ? (
                  <em key={i} className="italic">
                    {seg.slice(1, -1)}
                  </em>
                ) : (
                  <React.Fragment key={i}>{seg}</React.Fragment>
                )
              )}
            </div>

            {m.actionCards && m.actionCards.length > 0 && (
              <div className="max-w-[92%] flex flex-wrap gap-2">
                {m.actionCards.map((card, idx) =>
                  card.type === "ESCALATE_ADMIN" ? (
                    <button
                      key={idx}
                      type="button"
                      onClick={handleEscalate}
                      className="inline-flex items-center gap-2 rounded-2xl bg-orange-50 hover:bg-[#EED9B1] border border-[rgba(184,107,53,0.3)] px-3.5 py-2 text-xs font-bold text-orange-800 transition cursor-pointer"
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      {card.label}
                    </button>
                  ) : (
                    <Link
                      key={idx}
                      href={card.href}
                      onClick={() => onClose?.()}
                      className="flex items-center gap-2 rounded-2xl bg-white hover:bg-white border border-[rgba(184,107,53,0.3)] px-3.5 py-2 text-left shadow-sm transition group"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#0F172A] group-hover:text-[#1D4ED8]">
                          {card.label}
                        </div>
                        {card.subtitle && (
                          <div className="text-[11px] text-[#475569]">{card.subtitle}</div>
                        )}
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                    </Link>
                  )
                )}
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-[#475569] bg-white border border-[rgba(15,23,42,0.09)] rounded-2xl px-3.5 py-2.5 w-fit">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1D4ED8]" />
            Tanya RumaFix sedang memeriksa katalog & SkillPrice...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Chips */}
      <div className="px-3 py-2 bg-white border-t border-[rgba(15,23,42,0.09)] flex gap-1.5 overflow-x-auto">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => sendMessage(chip)}
            className="shrink-0 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-1.5 text-[11.5px] font-semibold text-[#0F172A] transition cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-2.5 sm:p-3 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanyakan estimasi biaya atau keluhan rumah..."
          className="rr-input !rounded-full !py-2.5 !px-4 text-[13.5px] flex-1 min-w-0"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="rr-btn-primary w-10 h-10 sm:w-auto sm:px-4 sm:py-2.5 !rounded-full inline-flex items-center justify-center gap-1.5 text-sm shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
}
