"use client";

import React, { useState } from "react";
import { Pause, Play } from "lucide-react";
import { ORDER_PROGRESS_STAGES } from "./orderProgressArt";

interface OrderProgressTrackerProps {
  stage: number; // 1 to 6
  compact?: boolean;
  dark?: boolean;
  customStatus?: string;
}

export function OrderProgressTracker({
  stage,
  compact = false,
  dark = false,
  customStatus,
}: OrderProgressTrackerProps) {
  const activeIdx = Math.max(0, Math.min(5, stage - 1));
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const displayIdx = previewIdx ?? activeIdx;
  const current = ORDER_PROGRESS_STAGES[displayIdx];

  return (
    <section
      className={`order-progress ${compact ? "order-progress--compact" : ""}`}
      aria-label="Progres pesanan"
    >
      <div
        key={displayIdx}
        className={`order-progress__scene rr-stage-enter rounded-xl overflow-hidden ${
          paused ? "is-paused" : ""
        }`}
        dangerouslySetInnerHTML={{ __html: current.svg }}
      />

      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <span
            className={`text-[11.5px] font-semibold block ${
              dark ? "text-amber-300" : "text-[#EA580C]"
            }`}
          >
            Tahap {displayIdx + 1} dari 6 · {current.label}
            {previewIdx !== null && previewIdx !== activeIdx ? " (Pratinjau)" : ""}
          </span>
          <strong
            className={`text-[14.5px] font-semibold block mt-0.5 ${
              dark ? "text-white" : "text-[#0F172A]"
            }`}
          >
            {previewIdx === null && customStatus ? customStatus : current.status}
          </strong>
          {!compact && (
            <p className={`text-[12.5px] mt-1 ${dark ? "text-slate-300" : "text-[#475569]"}`}>
              {current.description}
            </p>
          )}
        </div>
        {!compact && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[rgba(15,23,42,0.12)] bg-[#F4F7FB] px-3 py-1.5 text-[12px] font-medium text-[#0F172A] cursor-pointer hover:bg-[#F1F5F9] transition-colors"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? "Lanjutkan" : "Jeda"}
          </button>
        )}
      </div>

      {!compact && (
        <ol className="grid grid-cols-6 gap-1 mt-4 pt-3 border-t border-[rgba(15,23,42,0.08)]">
          {ORDER_PROGRESS_STAGES.map((st, idx) => {
            const isDone = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            const isViewing = idx === displayIdx;
            return (
              <li key={st.label} className="relative flex flex-col items-center">
                {idx > 0 && (
                  <span
                    className={`absolute top-3 sm:top-3.5 -left-1/2 w-full h-0.5 rounded-full -z-0 transition-colors ${
                      idx <= activeIdx ? "bg-[#0284C7]" : "bg-[#E2E8F0]"
                    }`}
                  />
                )}
                <button
                  type="button"
                  onClick={() => setPreviewIdx(idx === activeIdx ? null : idx)}
                  className="relative z-10 flex flex-col items-center gap-1 sm:gap-1.5 cursor-pointer group"
                >
                  <span
                    className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10.5px] sm:text-xs font-semibold transition-all ${
                      isDone
                        ? "bg-emerald-600 text-white"
                        : isCurrent
                        ? "bg-gradient-to-br from-[#2563EB] to-[#0284C7] text-white"
                        : "bg-[#F1F5F9] text-[#64748B]"
                    } ${isCurrent ? "ring-3 sm:ring-4 ring-sky-200" : ""} ${
                      isViewing && !isCurrent ? "ring-2 ring-orange-400" : ""
                    }`}
                  >
                    {isDone ? "✓" : idx + 1}
                  </span>
                  <span
                    className={`text-[9px] sm:text-[11px] text-center leading-tight px-0.5 ${
                      isCurrent ? "font-semibold text-[#0F172A]" : "text-[#64748B]"
                    }`}
                  >
                    {st.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
