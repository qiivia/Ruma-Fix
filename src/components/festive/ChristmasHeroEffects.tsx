"use client";

import React, { useEffect, useRef } from "react";

/**
 * High-contrast multi-layered interactive falling snow canvas for the Landing page.
 * Renders crisp outlined snow orbs + branched 6-point ice crystals with subtle dark-ice
 * halos so snowflakes remain vividly visible over BOTH deep winter sky and light sections.
 */
export function ChristmasSnowfall({ enabled = true }: { enabled?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let mouseWind = 0;
    let targetWind = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const flakeCount = width < 640 ? 74 : 132;
    const flakes = Array.from({ length: flakeCount }, (_, i) => {
      const layer = i % 3; // 0 = far, 1 = mid, 2 = near hero crystals
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          layer === 0
            ? 2.0 + Math.random() * 1.5
            : layer === 1
            ? 3.2 + Math.random() * 2.0
            : 4.8 + Math.random() * 2.8,
        speedY:
          layer === 0
            ? 0.45 + Math.random() * 0.35
            : layer === 1
            ? 0.85 + Math.random() * 0.55
            : 1.25 + Math.random() * 0.7,
        swayAmp: 0.35 + Math.random() * 0.85,
        swaySpeed: 0.009 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        opacity:
          layer === 0
            ? 0.62 + Math.random() * 0.22
            : layer === 1
            ? 0.82 + Math.random() * 0.16
            : 0.92 + Math.random() * 0.08,
        layer,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
      };
    });

    const onPointerMove = (e: PointerEvent) => {
      const ratio = e.clientX / Math.max(1, width) - 0.5;
      targetWind = ratio * 1.45;
    };

    const drawCrystal = (x: number, y: number, r: number, rot: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);

      // Subtle icy-navy outer halo for crisp contrast on bright sections
      ctx.shadowColor = "rgba(15, 39, 68, 0.36)";
      ctx.shadowBlur = 5;
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = 1.45;
      ctx.lineCap = "round";

      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        // Delicate crystal side twigs
        ctx.moveTo(0, -r * 0.58);
        ctx.lineTo(-r * 0.28, -r * 0.78);
        ctx.moveTo(0, -r * 0.58);
        ctx.lineTo(r * 0.28, -r * 0.78);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }

      ctx.beginPath();
      ctx.arc(0, 0, 1.3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fill();
      ctx.restore();
    };

    let frame = 0;
    const tick = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      frame += 1;
      mouseWind += (targetWind - mouseWind) * 0.035;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x +=
          Math.sin(frame * f.swaySpeed + f.phase) * f.swayAmp +
          mouseWind * (0.45 + f.layer * 0.45);
        f.rot += f.rotSpeed;

        if (f.y > height + 14) {
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 16) f.x = -14;
        if (f.x < -16) f.x = width + 14;

        if (f.layer === 2 && f.r >= 5.2) {
          drawCrystal(f.x, f.y, f.r, f.rot, f.opacity);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.shadowColor = "rgba(15, 39, 68, 0.34)";
          ctx.shadowBlur = f.layer === 2 ? 7 : 4;
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();
          // Crisp ice-blue rim so white orbs still read clearly over pale lower sections
          ctx.lineWidth = 0.7;
          ctx.strokeStyle = `rgba(56, 130, 204, ${f.opacity * 0.38})`;
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}

/**
 * Per-letter sculpted snow-capped hero headline modeled directly after the user's reference:
 * Line 1: "Rawat hunian Anda," (deep high-contrast midnight navy with realistic snow puffs on letter tops)
 * Line 2: "dengan tenang." ("dengan" navy + "tenang." vivid editorial coral italic serif, both snow-capped)
 */
type GlyphSnowSpec = {
  top: string;
  left?: string;
  width?: string;
  height?: string;
  variant?: "wide" | "tall" | "peak" | "dot";
};

function getSnowSpec(ch: string, isItalicAccent: boolean): GlyphSnowSpec | null {
  if (ch === " ") return null;
  if (ch === ",") return { top: "0.60em", left: "10%", width: "86%", height: "0.14em", variant: "dot" };
  if (ch === ".") return { top: "0.66em", left: "14%", width: "74%", height: "0.12em", variant: "dot" };

  if (isItalicAccent) {
    // Italic Instrument Serif glyphs ("tenang.") lean slightly right
    if (ch === "t") return { top: "0.08em", left: "26%", width: "68%", height: "0.16em", variant: "tall" };
    if (ch === "e" || ch === "a") return { top: "0.26em", left: "14%", width: "86%", height: "0.15em", variant: "wide" };
    if (ch === "n") return { top: "0.25em", left: "12%", width: "88%", height: "0.15em", variant: "wide" };
    if (ch === "g") return { top: "0.25em", left: "16%", width: "84%", height: "0.15em", variant: "wide" };
    return null;
  }

  // Plus Jakarta Sans bold/semibold glyphs
  if (ch === "R") return { top: "0.03em", left: "-4%", width: "92%", height: "0.20em", variant: "wide" };
  if (ch === "A") return { top: "0.01em", left: "24%", width: "54%", height: "0.20em", variant: "peak" };
  if (ch === "h") return { top: "0.02em", left: "-4%", width: "44%", height: "0.17em", variant: "tall" };
  if (ch === "d") return { top: "0.02em", left: "58%", width: "44%", height: "0.17em", variant: "tall" };
  if (ch === "t") return { top: "0.06em", left: "12%", width: "62%", height: "0.16em", variant: "tall" };
  if (ch === "i") return { top: "0.04em", left: "4%", width: "92%", height: "0.16em", variant: "dot" };
  if (ch === "w") return { top: "0.24em", left: "-2%", width: "104%", height: "0.15em", variant: "wide" };
  if (ch === "a" || ch === "n" || ch === "u" || ch === "e" || ch === "g") {
    return { top: "0.23em", left: "2%", width: "96%", height: "0.16em", variant: "wide" };
  }
  return null;
}

function LetterSnowPuff({ spec, id }: { spec: GlyphSnowSpec; id: string }) {
  const pathD =
    spec.variant === "peak"
      ? "M8,22 C16,8 36,2 50,3 C66,4 86,10 92,22 C84,26 70,21 52,23 C34,25 18,26 8,22 Z"
      : spec.variant === "tall"
      ? "M4,20 C8,6 28,2 52,3 C76,4 94,9 96,20 C90,26 74,21 50,23 C26,25 10,25 4,20 Z"
      : spec.variant === "dot"
      ? "M12,18 C16,5 34,2 52,3 C70,4 86,8 88,18 C82,25 66,24 50,24 C34,24 18,25 12,18 Z"
      : "M3,20 C7,7 22,3 38,6 C50,8 62,2 78,6 C90,9 97,14 96,21 C90,26 78,20 64,23 C50,26 36,20 22,23 C11,25 3,24 3,20 Z";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 28"
      preserveAspectRatio="none"
      className="pointer-events-none select-none absolute z-10 overflow-visible"
      style={{
        top: spec.top,
        left: spec.left || "0%",
        width: spec.width || "100%",
        height: spec.height || "0.17em",
        filter: "drop-shadow(0 2px 3px rgba(7, 22, 43, 0.32))",
      }}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#F0F9FF" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
      </defs>
      <path d={pathD} fill={`url(#${id})`} />
    </svg>
  );
}

export function SnowHeroHeadline() {
  const lines: { words: { text: string; accent?: boolean; delay: number }[] }[] = [
    {
      words: [
        { text: "Rawat", delay: 60 },
        { text: "hunian", delay: 145 },
        { text: "Anda,", delay: 230 },
      ],
    },
    {
      words: [
        { text: "dengan", delay: 320 },
        { text: "tenang.", accent: true, delay: 410 },
      ],
    },
  ];

  return (
    <h1 className="text-[44px] sm:text-[66px] lg:text-[78px] font-bold leading-[1.07] tracking-[-0.035em] select-text">
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.words.map((w, wordIdx) => (
            <React.Fragment key={w.text}>
              <span
                className={`rr-word inline-flex items-baseline ${
                  w.accent
                    ? "font-serif-display italic font-normal text-[#E04808] drop-shadow-[0_2px_10px_rgba(255,255,255,0.45)]"
                    : "text-[#071527] drop-shadow-[0_2px_12px_rgba(255,255,255,0.38)]"
                }`}
                style={{ animationDelay: `${w.delay}ms` }}
              >
                {Array.from(w.text).map((ch, charIdx) => {
                  const spec = getSnowSpec(ch, Boolean(w.accent));
                  return (
                    <span key={charIdx} className="relative inline-block">
                      {spec && (
                        <LetterSnowPuff
                          spec={spec}
                          id={`rf-sn-${lineIdx}-${wordIdx}-${charIdx}`}
                        />
                      )}
                      {ch}
                    </span>
                  );
                })}
              </span>
              {wordIdx < line.words.length - 1 ? " " : ""}
            </React.Fragment>
          ))}
        </span>
      ))}
    </h1>
  );
}

/**
 * Delicate twinkling fairy-light string draped smoothly beneath the floating landing header.
 */
export function FestiveLightsGarland() {
  const bulbs = [
    { x: 4, y: 12, color: "#FDE047", delay: "0s" },
    { x: 11, y: 17, color: "#EF4444", delay: "0.4s" },
    { x: 18, y: 19, color: "#34D399", delay: "0.9s" },
    { x: 25, y: 16, color: "#38BDF8", delay: "0.2s" },
    { x: 33, y: 12, color: "#FB923C", delay: "0.7s" },
    { x: 41, y: 17, color: "#FDE047", delay: "1.1s" },
    { x: 50, y: 19, color: "#EF4444", delay: "0.3s" },
    { x: 59, y: 17, color: "#34D399", delay: "0.8s" },
    { x: 67, y: 12, color: "#38BDF8", delay: "0.5s" },
    { x: 75, y: 16, color: "#FB923C", delay: "1.2s" },
    { x: 82, y: 19, color: "#FDE047", delay: "0.15s" },
    { x: 89, y: 17, color: "#EF4444", delay: "0.65s" },
    { x: 96, y: 12, color: "#34D399", delay: "1.0s" },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-4 right-4 -bottom-[17px] h-[22px] overflow-visible"
    >
      <svg
        viewBox="0 0 100 22"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        <path
          d="M 2 3 Q 18 19 33 5 Q 50 19 67 5 Q 82 19 98 3"
          fill="none"
          stroke="rgba(15,39,68,0.38)"
          strokeWidth="0.55"
        />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="rr-twinkle absolute w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${b.x}%`,
            top: `${b.y}px`,
            backgroundColor: b.color,
            boxShadow: `0 0 10px 2.5px ${b.color}`,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Soft sculpted snow drift resting along the top rim of featured hero containers (like the 3D card).
 */
export function SnowDriftRim({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 30"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none w-full h-5 sm:h-7 block drop-shadow-[0_3px_5px_rgba(15,39,68,0.22)] ${className}`}
    >
      <defs>
        <linearGradient id="rf-snow-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F0F9FF" />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path
        d="M0,18 C24,5 60,4 94,13 C128,21 158,6 205,8 C252,10 278,22 325,12 C372,2 414,6 456,14 C498,22 538,5 574,10 C586,12 595,15 600,17 L600,30 L0,30 Z"
        fill="url(#rf-snow-rim)"
      />
      <path d="M98,23 L101,30 L104,23 Z" fill="#E0F2FE" />
      <path d="M292,21 L295,29 L298,21 Z" fill="#E0F2FE" />
      <path d="M472,22 L475,30 L478,22 Z" fill="#E0F2FE" />
    </svg>
  );
}

/**
 * Interactive cursor-tracked frost/aurora spotlight wrapper for WOW tactile cards.
 * Pure DOM CSS variable update (zero React state re-renders on mouse move).
 */
export function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(56, 189, 248, 0.16)",
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      className={`rr-spotlight-card relative overflow-hidden ${className}`}
      style={{ "--spot-color": glowColor } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
