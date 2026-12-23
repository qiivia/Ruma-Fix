"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { resolveTourForPath, type TourStep } from "./tourSteps";

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

const STORAGE_PREFIX = "rr_tour_seen_v3:";

export function triggerTourReplay(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("rr:replay-tour"));
  }
}

/**
 * Spotlight Guided Tour modeled directly after ClassAI's per-tab coachmark UI.
 * Triggers automatically on the first visit to each app tab within a browser tab session (sessionStorage).
 */
export function SpotlightTour() {
  const pathname = usePathname();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [popoverPos, setPopoverPos] = useState<{
    top: number;
    left: number;
    arrowSide: "top" | "bottom";
    arrowOffset: number;
  }>({ top: 120, left: 24, arrowSide: "top", arrowOffset: 140 });

  const openRef = useRef(false);

  const measureCurrentTarget = useCallback((currentSteps: TourStep[], idx: number) => {
    const step = currentSteps[idx];
    if (!step) return false;
    const el = document.querySelector(`[data-tour="${step.target}"]`) as HTMLElement | null;
    if (!el) return false;

    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;

    const pad = 8;
    const box: RectBox = {
      top: r.top - pad,
      left: r.left - pad,
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    };
    setTargetRect(box);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = Math.min(340, vw - 24);
    const estCardH = 192;

    const spaceBelow = vh - (box.top + box.height);
    const spaceAbove = box.top;
    const preferTop = step.placement === "top" && spaceAbove > estCardH + 22;
    const putAbove = preferTop || (spaceBelow < estCardH + 22 && spaceAbove > spaceBelow);

    let top = putAbove ? box.top - estCardH - 16 : box.top + box.height + 16;
    top = Math.max(16, Math.min(vh - estCardH - 16, top));

    const centerX = box.left + box.width / 2;
    let left = centerX - cardW / 2;
    left = Math.max(12, Math.min(vw - cardW - 12, left));

    const arrowOffset = Math.max(28, Math.min(cardW - 28, centerX - left));
    setPopoverPos({
      top,
      left,
      arrowSide: putAbove ? "bottom" : "top",
      arrowOffset,
    });
    return true;
  }, []);

  const startTourForCurrentRoute = useCallback(
    (force = false) => {
      const config = resolveTourForPath(pathname);
      if (!config) {
        setActiveKey(null);
        openRef.current = false;
        return true;
      }
      if (!force) {
        try {
          if (sessionStorage.getItem(`${STORAGE_PREFIX}${config.key}`) === "1") {
            return true;
          }
        } catch {
          // ignore storage errors
        }
      }

      const validSteps = config.steps.filter((s) =>
        Boolean(document.querySelector(`[data-tour="${s.target}"]`))
      );
      if (validSteps.length === 0) return false;

      setActiveKey(config.key);
      setSteps(validSteps);
      setStepIdx(0);
      openRef.current = true;

      const firstEl = document.querySelector(
        `[data-tour="${validSteps[0].target}"]`
      ) as HTMLElement | null;
      if (firstEl) {
        const rect = firstEl.getBoundingClientRect();
        if (rect.top < 72 || rect.bottom > window.innerHeight - 72) {
          firstEl.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => measureCurrentTarget(validSteps, 0), 340);
          return true;
        }
      }
      measureCurrentTarget(validSteps, 0);
      return true;
    },
    [pathname, measureCurrentTarget]
  );

  useEffect(() => {
    setActiveKey(null);
    openRef.current = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const tryStart = () => {
      const started = startTourForCurrentRoute(false);
      if (!started && attempts < 7) {
        attempts += 1;
        timer = setTimeout(tryStart, 450);
      }
    };

    const scheduleStart = () => {
      timer = setTimeout(tryStart, 520);
    };

    let introAlreadySeen = false;
    try {
      introAlreadySeen =
        sessionStorage.getItem("rf_intro_seen_v1") === "1" ||
        Boolean((window as unknown as { __rfIntroDone?: boolean }).__rfIntroDone);
    } catch {
      introAlreadySeen = true;
    }

    if (introAlreadySeen) {
      scheduleStart();
    } else {
      window.addEventListener("rf:intro-done", scheduleStart, { once: true });
    }

    return () => {
      window.removeEventListener("rf:intro-done", scheduleStart);
      if (timer) clearTimeout(timer);
    };
  }, [pathname, startTourForCurrentRoute]);

  useEffect(() => {
    const onReplay = () => startTourForCurrentRoute(true);
    window.addEventListener("rr:replay-tour", onReplay);
    return () => window.removeEventListener("rr:replay-tour", onReplay);
  }, [startTourForCurrentRoute]);

  useEffect(() => {
    if (!activeKey || steps.length === 0) return;
    const step = steps[stepIdx];
    const el = step
      ? (document.querySelector(`[data-tour="${step.target}"]`) as HTMLElement | null)
      : null;

    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 72 || r.bottom > window.innerHeight - 72) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    const recalc = () => measureCurrentTarget(steps, stepIdx);
    recalc();
    const settleTimer = setTimeout(recalc, 360);

    window.addEventListener("resize", recalc, { passive: true });
    window.addEventListener("scroll", recalc, { passive: true });
    return () => {
      clearTimeout(settleTimer);
      window.removeEventListener("resize", recalc);
      window.removeEventListener("scroll", recalc);
    };
  }, [activeKey, steps, stepIdx, measureCurrentTarget]);

  const finishTour = useCallback(() => {
    if (activeKey) {
      try {
        sessionStorage.setItem(`${STORAGE_PREFIX}${activeKey}`, "1");
      } catch {
        // ignore
      }
    }
    setActiveKey(null);
    setTargetRect(null);
    openRef.current = false;
  }, [activeKey]);

  const handleNext = () => {
    if (stepIdx + 1 >= steps.length) {
      finishTour();
    } else {
      setStepIdx((i) => i + 1);
    }
  };

  useEffect(() => {
    if (!activeKey) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishTour();
      if (e.key === "ArrowRight" || e.key === "Enter") handleNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!activeKey || !targetRect || steps.length === 0) return null;

  const current = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;
  const total = steps.length;

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
    >
      <div className="fixed inset-0" onClick={finishTour} />

      {/* Crisp Spotlight Cutout Ring (matches ClassAI coachmark screenshots) */}
      <div
        className="fixed pointer-events-none rounded-[20px] transition-[top,left,width,height] duration-300 ease-out"
        style={{
          top: targetRect.top,
          left: targetRect.left,
          width: targetRect.width,
          height: targetRect.height,
          boxShadow:
            "0 0 0 4px rgba(255, 255, 255, 0.96), 0 0 0 9999px rgba(15, 23, 42, 0.62)",
        }}
      />

      {/* Crisp Floating White Coachmark Popover */}
      <div
        key={`${activeKey}-${stepIdx}`}
        className="rr-tour-card fixed bg-white rounded-[20px] border border-[rgba(15,23,42,0.08)] shadow-[0_24px_60px_-14px_rgba(15,23,42,0.42)] p-5 w-[min(340px,calc(100vw-24px))]"
        style={{
          top: popoverPos.top,
          left: popoverPos.left,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <span
          aria-hidden="true"
          className="absolute w-3.5 h-3.5 bg-white rotate-45 border-[rgba(15,23,42,0.08)]"
          style={
            popoverPos.arrowSide === "top"
              ? {
                  top: -7,
                  left: popoverPos.arrowOffset - 7,
                  borderTopWidth: 1,
                  borderLeftWidth: 1,
                }
              : {
                  bottom: -7,
                  left: popoverPos.arrowOffset - 7,
                  borderBottomWidth: 1,
                  borderRightWidth: 1,
                }
          }
        />

        {/* Top Row: Segmented Progress Pill + Close X */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-1.5" aria-label={`Langkah ${stepIdx + 1} dari ${total}`}>
            {steps.map((s, idx) => (
              <span
                key={s.target}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === stepIdx
                    ? "w-6 bg-[#2563EB]"
                    : idx < stepIdx
                    ? "w-1.5 bg-[#2563EB]/40"
                    : "w-1.5 bg-[#CBD5E1]"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={finishTour}
            aria-label="Tutup panduan"
            className="w-7 h-7 -mr-1.5 -mt-1 rounded-full text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Title & Concise Copy */}
        <h3 className="text-[16px] font-semibold text-[#0F172A] tracking-[-0.01em] leading-snug">
          {current.title}
        </h3>
        <p className="mt-1.5 text-[13.5px] text-[#475569] leading-[1.6]">{current.body}</p>

        {/* Bottom Actions */}
        <div className="mt-5 flex items-center justify-between gap-3">
          {total > 1 ? (
            <button
              type="button"
              onClick={finishTour}
              className="text-[13.5px] font-medium text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Lewati
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={handleNext}
            className="rounded-full bg-gradient-to-r from-[#2563EB] to-[#0284C7] hover:brightness-105 text-white text-[13.5px] font-semibold px-5 py-2 shadow-sm transition-all cursor-pointer"
          >
            {isLast ? `Selesai (${stepIdx + 1}/${total})` : `Lanjut (${stepIdx + 1}/${total})`}
          </button>
        </div>
      </div>
    </div>
  );
}
