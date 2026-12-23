"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { RotateCcw, Pause, Play } from "lucide-react";

interface HouseDiorama3DProps {
  userName?: string;
  userGender?: "MALE" | "FEMALE";
  heightClass?: string;
  onSelectCategory?: (categorySlug: string, categoryName: string) => void;
  showHint?: boolean;
  dueLabel?: string | null;
  festive?: boolean;
}

export function HouseDiorama3D({
  userName = "Dinda",
  userGender = "FEMALE",
  heightClass = "h-[320px] sm:h-[380px]",
  onSelectCategory,
  showHint = true,
  dueLabel,
  festive = false,
}: HouseDiorama3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const onSelectRef = useRef(onSelectCategory);
  onSelectRef.current = onSelectCategory;

  const [shouldMount, setShouldMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  // Defer WebGL iframe mount until after initial paint & viewport visibility
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const triggerMount = () => {
      if (timer) return;
      timer = setTimeout(() => setShouldMount(true), 100);
    };

    if (typeof IntersectionObserver === "undefined") {
      triggerMount();
      return () => {
        if (timer) clearTimeout(timer);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          triggerMount();
          observer.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const syncCharacter = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: "RR_DIORAMA_SYNC",
        name: userName.split(" ")[0] || "Tamu",
        gender: userGender,
      },
      "*"
    );
  }, [userName, userGender]);

  useEffect(() => {
    if (!shouldMount) return;
    const fallbackTimer = setTimeout(() => setReady(true), 1500);
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const msg = event.data;
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "RR_DIORAMA_READY") {
        setReady(true);
        syncCharacter();
        if (userPaused) {
          iframeRef.current?.contentWindow?.postMessage({ type: "RR_DIORAMA_PAUSE" }, "*");
        }
      } else if (msg.type === "RR_DIORAMA_SELECT" && onSelectRef.current) {
        onSelectRef.current(msg.categorySlug, msg.categoryName);
      }
    };
    window.addEventListener("message", handleMessage);
    return () => {
      clearTimeout(fallbackTimer);
      window.removeEventListener("message", handleMessage);
    };
  }, [shouldMount, syncCharacter, userPaused]);

  useEffect(() => {
    if (ready) syncCharacter();
  }, [ready, syncCharacter]);

  // Pause 3D WebGL rendering automatically when scrolled out of viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !shouldMount || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        iframeRef.current?.contentWindow?.postMessage(
          { type: visible && !userPaused ? "RR_DIORAMA_RESUME" : "RR_DIORAMA_PAUSE" },
          "*"
        );
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount, userPaused]);

  const handleReset = () => {
    iframeRef.current?.contentWindow?.postMessage({ type: "RR_DIORAMA_RESET" }, "*");
  };

  const handleTogglePause = () => {
    setUserPaused((prev) => {
      const next = !prev;
      iframeRef.current?.contentWindow?.postMessage(
        { type: next ? "RR_DIORAMA_PAUSE" : "RR_DIORAMA_RESUME" },
        "*"
      );
      return next;
    });
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${heightClass} rounded-[18px] overflow-hidden`}
      style={{
        background: festive
          ? "radial-gradient(ellipse 84% 86% at 50% 48%, #5CA6E6 0%, #2B6CB0 54%, #102B4E 100%)"
          : "radial-gradient(ellipse 75% 80% at 50% 58%, #E0F2FE 0%, #F0F9FF 48%, #FFFBF5 100%)",
      }}
    >
      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 pointer-events-none select-none">
          <svg width="88" height="66" viewBox="0 0 120 90" aria-hidden="true" className="opacity-60">
            <path
              d="M18 46L60 16L102 46"
              stroke="#1C3144"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <rect x="30" y="44" width="60" height="36" rx="6" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
            <rect x="52" y="56" width="16" height="24" rx="3" fill="#1C3144" />
          </svg>
          <span className="text-[12px] font-medium text-[#64748B]">
            {festive ? "Menyiapkan rumah 3D edisi Natal…" : "Menyiapkan model rumah 3D…"}
          </span>
        </div>
      )}
      {shouldMount && (
        <iframe
          ref={iframeRef}
          title="Rumah 3D Interaktif RumaFix"
          src={festive ? "/diorama/index.html?festive=1" : "/diorama/index.html"}
          loading="lazy"
          className={`w-full h-full border-0 block bg-transparent transition-opacity duration-200 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {dueLabel && (
        <div className="absolute top-3 left-3 z-10 pointer-events-none flex items-center gap-1.5 rounded-full bg-white/95 border border-[rgba(184,107,53,0.28)] px-3 py-1 text-[11.5px] font-medium text-[#9A5220] shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B86B35]" />
          {dueLabel}
        </div>
      )}
      {showHint && (
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <span className="rounded-full bg-white/92 border border-[rgba(15,23,42,0.08)] px-3 py-1 text-[11.5px] font-medium text-[#475569] shadow-sm">
            Seret putar · Klik objek rumah
          </span>
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={handleTogglePause}
              title={userPaused ? "Lanjutkan animasi 3D" : "Jeda animasi 3D (hemat daya)"}
              className="rounded-full bg-white/95 hover:bg-white border border-[rgba(15,23,42,0.1)] px-2.5 py-1 text-[11.5px] font-medium text-[#0F172A] shadow-sm flex items-center gap-1 cursor-pointer transition-colors"
            >
              {userPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              {userPaused ? "Putar" : "Hemat"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-full bg-white/95 hover:bg-white border border-[rgba(15,23,42,0.1)] px-2.5 py-1 text-[11.5px] font-medium text-[#0F172A] shadow-sm flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
