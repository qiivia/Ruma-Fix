"use client";

import React, { useEffect, useRef } from "react";

/**
 * Multi-layered interactive falling snow canvas for the Landing page.
 * Features 3 depth layers (soft bokeh, mid flakes, crisp 6-point crystals),
 * gentle cursor breeze response, auto-pauses when tab is hidden, and respects reduced motion.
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

    const flakeCount = width < 640 ? 48 : 88;
    const flakes = Array.from({ length: flakeCount }, (_, i) => {
      const layer = i % 3; // 0 = far bokeh, 1 = mid, 2 = near crystal
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? 1.4 + Math.random() * 1.4 : layer === 1 ? 2.4 + Math.random() * 1.8 : 3.4 + Math.random() * 2.2,
        speedY: layer === 0 ? 0.38 + Math.random() * 0.35 : layer === 1 ? 0.72 + Math.random() * 0.55 : 1.1 + Math.random() * 0.7,
        swayAmp: 0.3 + Math.random() * 0.75,
        swaySpeed: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        opacity: layer === 0 ? 0.42 + Math.random() * 0.2 : layer === 1 ? 0.65 + Math.random() * 0.22 : 0.8 + Math.random() * 0.2,
        layer,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
      };
    });

    const onPointerMove = (e: PointerEvent) => {
      const ratio = e.clientX / Math.max(1, width) - 0.5; // -0.5 .. 0.5
      targetWind = ratio * 1.35;
    };

    const drawCrystal = (x: number, y: number, r: number, rot: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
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
        f.x += Math.sin(frame * f.swaySpeed + f.phase) * f.swayAmp + mouseWind * (0.4 + f.layer * 0.45);
        f.rot += f.rotSpeed;

        if (f.y > height + 12) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -12;
        if (f.x < -14) f.x = width + 12;

        if (f.layer === 2 && f.r > 4.2) {
          drawCrystal(f.x, f.y, f.r, f.rot, f.opacity);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle =
            f.layer === 0
              ? `rgba(224, 242, 254, ${f.opacity})`
              : `rgba(255, 255, 255, ${f.opacity})`;
          ctx.shadowColor = "rgba(14, 165, 233, 0.28)";
          ctx.shadowBlur = f.layer === 2 ? 6 : 3;
          ctx.fill();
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
          stroke="rgba(148,163,184,0.45)"
          strokeWidth="0.45"
        />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="rr-twinkle absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${b.x}%`,
            top: `${b.y}px`,
            backgroundColor: b.color,
            boxShadow: `0 0 8px 2px ${b.color}`,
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
      viewBox="0 0 600 28"
      preserveAspectRatio="none"
      className={`pointer-events-none select-none w-full h-5 sm:h-6 block ${className}`}
    >
      <defs>
        <linearGradient id="rf-snow-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F0F9FF" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.65" />
        </linearGradient>
      </defs>
      <path
        d="M0,18 C24,5 60,4 94,13 C128,21 158,6 205,8 C252,10 278,22 325,12 C372,2 414,6 456,14 C498,22 538,5 574,10 C586,12 595,15 600,17 L600,28 L0,28 Z"
        fill="url(#rf-snow-rim)"
      />
      {/* Tiny crystal icicles hanging delicately */}
      <path d="M98,22 L101,28 L104,22 Z" fill="#E0F2FE" opacity="0.9" />
      <path d="M292,20 L295,27 L298,20 Z" fill="#E0F2FE" opacity="0.85" />
      <path d="M472,21 L475,28 L478,21 Z" fill="#E0F2FE" opacity="0.9" />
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
