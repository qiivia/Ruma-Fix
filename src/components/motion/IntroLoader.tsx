"use client";

import React, { useEffect, useState, useCallback } from "react";

const INTRO_SESSION_KEY = "rf_intro_seen_v1";

type Phase = "hidden" | "orb" | "reveal" | "flood" | "exit";

declare global {
  interface Window {
    __rfIntroDone?: boolean;
  }
}

function markIntroDone() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(INTRO_SESSION_KEY, "1");
  } catch {
    // ignore storage errors
  }
  window.__rfIntroDone = true;
  window.dispatchEvent(new CustomEvent("rf:intro-done"));
}

/**
 * Circular-morph splash intro animation tailored for RumaFix:
 * 1. Emblem orb pops in center on luminous #F4F7FB canvas
 * 2. Orb glides left while RumaFix wordmark reveals smoothly to the right
 * 3. Circular Ocean-to-Sky flood expands across the viewport with glowing white emblem
 * 4. Smooth fade reveal into the live app (runs once per browser tab session)
 */
export function IntroLoader() {
  const [phase, setPhase] = useState<Phase>("hidden");

  const dismissNow = useCallback(() => {
    setPhase("exit");
    setTimeout(() => {
      setPhase("hidden");
      markIntroDone();
    }, 220);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (prefersReduced || alreadySeen) {
      markIntroDone();
      return;
    }

    window.__rfIntroDone = false;
    setPhase("orb");

    const t1 = window.setTimeout(() => setPhase("reveal"), 380);
    const t2 = window.setTimeout(() => setPhase("flood"), 940);
    const t3 = window.setTimeout(() => setPhase("exit"), 1480);
    const t4 = window.setTimeout(() => {
      setPhase("hidden");
      markIntroDone();
    }, 1820);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, []);

  if (phase === "hidden") return null;

  const isFloodOrExit = phase === "flood" || phase === "exit";

  return (
    <div
      role="status"
      aria-label="Memuat RumaFix"
      className={`fixed inset-0 z-[120] overflow-hidden flex items-center justify-center select-none transition-opacity duration-300 ${
        phase === "exit" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ backgroundColor: "#F4F7FB" }}
    >
      {/* Expanding circular flood layer (Frame 2 -> Frame 3 morph) */}
      {isFloodOrExit && (
        <div
          aria-hidden="true"
          className="rf-intro-flood absolute w-[72px] h-[72px] rounded-full pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, #0F2744 0%, #1D4ED8 52%, #0EA5E9 100%)",
          }}
        />
      )}

      {/* Stage 1 & 2: Emblem orb + sliding wordmark on clean canvas */}
      {!isFloodOrExit && (
        <div className="relative flex items-center justify-center h-20 w-[260px]">
          {/* Sliding wordmark revealed from behind orb */}
          {phase === "reveal" && (
            <div className="rf-intro-word-in absolute flex flex-col leading-none">
              <span className="text-[30px] font-extrabold tracking-[-0.035em]">
                <span className="text-[#0F2744]">Ruma</span>
                <span className="text-[#EA580C]">Fix</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B] mt-1">
                Perawatan Rumah
              </span>
            </div>
          )}

          {/* Circular RumaFix Brand Emblem Orb */}
          <div
            className={`relative z-10 w-[68px] h-[68px] rounded-full flex items-center justify-center shadow-[0_14px_34px_-8px_rgba(15,39,68,0.45)] ${
              phase === "orb" ? "rf-intro-orb-in" : "rf-intro-orb-slide"
            }`}
            style={{
              background:
                "linear-gradient(135deg, #0F2744 0%, #1D4ED8 54%, #0EA5E9 100%)",
            }}
          >
            <svg
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-11 h-11"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="rf-intro-coral"
                  x1="24"
                  y1="30"
                  x2="42"
                  y2="44"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="50%" stopColor="#FB923C" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
              </defs>
              <path
                d="M14.5 30.5L32 15.5L49.5 30.5"
                stroke="#FFFFFF"
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M20 34.5V44.5C20 47 22 49 24.5 49H39.5C42 49 44 47 44 44.5V34.5"
                stroke="#FFFFFF"
                strokeOpacity="0.94"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M25.5 36.8L30.2 41.5L39.5 31.2"
                stroke="url(#rf-intro-coral)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="45" cy="19.5" r="3.4" fill="#34D399" />
            </svg>
          </div>
        </div>
      )}

      {/* Stage 3: Flooded Brand Screen with centered crisp white RumaFix mark */}
      {isFloodOrExit && (
        <div className="rf-intro-center-glow relative z-20 flex flex-col items-center gap-2.5 text-center px-4">
          <div className="w-16 h-16 rounded-2xl bg-white/14 border border-white/25 flex items-center justify-center shadow-lg">
            <svg
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-12 h-12"
              aria-hidden="true"
            >
              <path
                d="M14.5 30.5L32 15.5L49.5 30.5"
                stroke="#FFFFFF"
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M20 34.5V44.5C20 47 22 49 24.5 49H39.5C42 49 44 47 44 44.5V34.5"
                stroke="#FFFFFF"
                strokeOpacity="0.94"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M25.5 36.8L30.2 41.5L39.5 31.2"
                stroke="#FB923C"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="45" cy="19.5" r="3.4" fill="#34D399" />
            </svg>
          </div>
          <div className="leading-none">
            <span className="text-[28px] font-extrabold tracking-[-0.03em] text-white">
              Ruma<span className="text-[#FB923C]">Fix</span>
            </span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-100/85 mt-1.5">
              Rawat Rumah Tanpa Ribet
            </p>
          </div>
        </div>
      )}

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={dismissNow}
        className={`absolute bottom-7 right-6 z-30 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
          isFloodOrExit
            ? "bg-white/15 text-white hover:bg-white/25"
            : "bg-slate-900/8 text-[#475569] hover:bg-slate-900/14"
        }`}
      >
        Lewati
      </button>
    </div>
  );
}
