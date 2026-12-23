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
 * Font-conforming realistic snow-capped hero headline.
 * Measures the actual rendered glyph pixels of each word (`Plus Jakarta Sans` & italic
 * `Instrument Serif`) via an offscreen canvas after `document.fonts.ready`, detects every
 * true top ridge (e.g., all 3 tips of "w", both stems of "u", tall stem + arch of "h"/"d",
 * slanted serif tops of "tenang."), and drapes 3D-shaded puffy snow directly over the exact
 * letterform contours with clipped contact shadows — 0px alignment error at any viewport size.
 */
function SnowCappedWord({
  text,
  accent = false,
  delayMs = 0,
}: {
  text: string;
  accent?: boolean;
  delayMs?: number;
}) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendered, setRendered] = React.useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;

    const paint = () => {
      const span = spanRef.current;
      const canvas = canvasRef.current;
      if (!span || !canvas || cancelled) return;

      const rect = span.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;

      const cs = window.getComputedStyle(span);
      const fontSize = parseFloat(cs.fontSize) || 64;
      const fontStyle = cs.fontStyle || "normal";
      const fontWeight = cs.fontWeight || "700";
      const fontFamily = cs.fontFamily || "sans-serif";
      const fillColor = accent ? "#E04808" : "#071527";

      const padTop = Math.ceil(fontSize * 0.24);
      const padX = Math.ceil(fontSize * 0.14);
      const padBot = Math.ceil(fontSize * 0.18);

      const cssW = Math.ceil(rect.width) + padX * 2;
      const cssH = Math.ceil(rect.height) + padTop + padBot;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      canvas.width = Math.ceil(cssW * dpr);
      canvas.height = Math.ceil(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.style.left = `${-padX}px`;
      canvas.style.top = `${-padTop}px`;

      const fontDecl = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

      // 1. Render crisp letterforms into an offscreen mask canvas (1x CSS px grid for ultra-fast scan)
      const maskCanvas = document.createElement("canvas");
      maskCanvas.width = cssW;
      maskCanvas.height = cssH;
      const mctx = maskCanvas.getContext("2d", { willReadFrequently: true });
      if (!mctx) return;

      mctx.font = fontDecl;
      if (cs.letterSpacing && cs.letterSpacing !== "normal" && "letterSpacing" in mctx) {
        (mctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing;
      }
      mctx.textBaseline = "alphabetic";
      mctx.textAlign = "left";
      const metrics = mctx.measureText(text);
      const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.74;
      const descent = metrics.actualBoundingBoxDescent || fontSize * 0.2;
      const glyphH = ascent + descent;
      // Vertically & horizontally align the glyph box cleanly inside the DOM span
      const baselineY = padTop + (rect.height - glyphH) / 2 + ascent;
      const drawX = padX + Math.max(0, (rect.width - metrics.width) / 2);

      mctx.fillStyle = fillColor;
      mctx.fillText(text, drawX, baselineY);

      const imgData = mctx.getImageData(0, 0, cssW, cssH).data;

      // 2. Scan each column x downward to find exact top opaque pixel of every glyph stroke
      const yTop = new Int32Array(cssW).fill(-1);
      for (let x = 0; x < cssW; x++) {
        for (let y = 0; y < cssH; y++) {
          const alpha = imgData[(y * cssW + x) * 4 + 3];
          if (alpha > 110) {
            yTop[x] = y;
            break;
          }
        }
      }

      // 3. Group contiguous top ridges into natural snow segments (breaking on gaps & stem jumps)
      const maxStepJump = Math.max(4, Math.round(fontSize * 0.11));
      const segments: { x0: number; ys: number[] }[] = [];
      let curStart = -1;
      let curYs: number[] = [];

      const flushSeg = () => {
        if (curStart !== -1 && curYs.length >= Math.max(3, Math.round(fontSize * 0.042))) {
          segments.push({ x0: curStart, ys: curYs });
        }
        curStart = -1;
        curYs = [];
      };

      for (let x = 0; x < cssW; x++) {
        const y = yTop[x];
        if (y === -1) {
          flushSeg();
          continue;
        }
        if (curStart === -1) {
          curStart = x;
          curYs = [y];
        } else {
          const prevY = curYs[curYs.length - 1];
          if (Math.abs(y - prevY) > maxStepJump) {
            flushSeg();
            curStart = x;
            curYs = [y];
          } else {
            curYs.push(y);
          }
        }
      }
      flushSeg();

      // 4. Paint high-DPI crisp letterforms + clipped contact shadow + sculpted 3D snow mounds
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // Build an offscreen high-DPI letter layer so contact shadow clips strictly inside letters
      const textLayer = document.createElement("canvas");
      textLayer.width = canvas.width;
      textLayer.height = canvas.height;
      const tctx = textLayer.getContext("2d");
      if (!tctx) return;
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tctx.font = fontDecl;
      if (cs.letterSpacing && cs.letterSpacing !== "normal" && "letterSpacing" in tctx) {
        (tctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing;
      }
      tctx.textBaseline = "alphabetic";
      tctx.textAlign = "left";
      tctx.fillStyle = fillColor;
      tctx.fillText(text, drawX, baselineY);

      // Prepare smoothed snow ridge geometry for each valid segment
      type SnowPolygon = {
        topPts: [number, number][];
        botPts: [number, number][];
        minY: number;
        maxY: number;
      };
      const polygons: SnowPolygon[] = [];

      const lowestAllowY = baselineY - fontSize * 0.06; // skip low dots/periods below baseline except comma top

      segments.forEach((seg, segIdx) => {
        const len = seg.ys.length;
        // Skip tiny stray dots near the bottom (like period "." unless we want a gentle flake)
        const avgY = seg.ys.reduce((a, b) => a + b, 0) / len;
        if (avgY > lowestAllowY && text !== "Anda,") return;

        // 3-pass smoothing along the glyph top curve
        let smooth = seg.ys.slice();
        for (let pass = 0; pass < 3; pass++) {
          const next = smooth.slice();
          for (let i = 1; i < len - 1; i++) {
            next[i] = (smooth[i - 1] + smooth[i] * 2 + smooth[i + 1]) / 4;
          }
          smooth = next;
        }

        const widthRatio = Math.min(1, len / (fontSize * 0.34));
        const maxSnowH = fontSize * (0.068 + 0.052 * widthRatio);
        const maxDrape = fontSize * (0.036 + 0.032 * widthRatio);
        const seed = (segIdx + 1) * 1.93 + text.charCodeAt(0) * 0.37;

        const topPts: [number, number][] = [];
        const botPts: [number, number][] = [];
        let minY = Infinity;
        let maxY = -Infinity;

        // Slightly tuck snow edges 0.8px outside left/right ridge for soft pillowy wrap
        const leftX = seg.x0 - 0.8;
        const rightX = seg.x0 + len - 0.2;
        topPts.push([leftX, smooth[0] + 1.2]);

        for (let i = 0; i < len; i++) {
          const u = len === 1 ? 0.5 : i / (len - 1);
          const bell = Math.pow(Math.sin(u * Math.PI), 0.52);
          const ripple = 0.86 + 0.14 * Math.sin(u * Math.PI * 2.5 + seed);
          const crestY = smooth[i] - maxSnowH * bell * ripple;
          const drapeWave = 0.72 + 0.28 * Math.sin(u * Math.PI * 3.5 + seed * 1.4);
          const bellyY = smooth[i] + maxDrape * Math.pow(Math.sin(u * Math.PI), 0.45) * drapeWave;

          const px = seg.x0 + i;
          topPts.push([px, crestY]);
          botPts.push([px, bellyY]);
          if (crestY < minY) minY = crestY;
          if (bellyY > maxY) maxY = bellyY;
        }
        topPts.push([rightX, smooth[len - 1] + 1.2]);
        polygons.push({ topPts, botPts, minY, maxY });
      });

      const traceSnowPath = (targetCtx: CanvasRenderingContext2D, poly: SnowPolygon, yOffset = 0) => {
        targetCtx.beginPath();
        targetCtx.moveTo(poly.topPts[0][0], poly.topPts[0][1] + yOffset);
        for (let i = 1; i < poly.topPts.length; i++) {
          targetCtx.lineTo(poly.topPts[i][0], poly.topPts[i][1] + yOffset);
        }
        for (let i = poly.botPts.length - 1; i >= 0; i--) {
          targetCtx.lineTo(poly.botPts[i][0], poly.botPts[i][1] + yOffset);
        }
        targetCtx.closePath();
      };

      // Step A: Paint subtle contact shadow strictly INSIDE the letterforms (`source-atop`)
      tctx.save();
      tctx.globalCompositeOperation = "source-atop";
      tctx.fillStyle = "rgba(7, 21, 39, 0.34)";
      tctx.filter = "blur(1.6px)";
      for (const poly of polygons) {
        traceSnowPath(tctx, poly, Math.max(1.5, fontSize * 0.032));
        tctx.fill();
      }
      tctx.restore();

      // Composite crisp text + internal contact shadow onto main high-DPI canvas
      ctx.save();
      ctx.shadowColor = "rgba(255, 255, 255, 0.35)";
      ctx.shadowBlur = 10;
      ctx.drawImage(textLayer, 0, 0, cssW, cssH);
      ctx.restore();

      // Step B: Paint sculpted 3D puffy snow caps right over the exact letter ridges
      for (const poly of polygons) {
        ctx.save();
        traceSnowPath(ctx, poly, 0);
        const grad = ctx.createLinearGradient(0, poly.minY, 0, poly.maxY);
        grad.addColorStop(0, "#FFFFFF");
        grad.addColorStop(0.56, "#F7FBFF");
        grad.addColorStop(0.84, "#CBE6FC");
        grad.addColorStop(1, "#8BC2F0");

        ctx.shadowColor = "rgba(15, 39, 68, 0.22)";
        ctx.shadowBlur = 3.5;
        ctx.shadowOffsetY = 1.2;
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp sunlit snow rim along upper ridge
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.restore();
      }

      if (!cancelled) setRendered(true);
    };

    const schedulePaint = () => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (!cancelled) requestAnimationFrame(paint);
        });
      } else {
        requestAnimationFrame(paint);
      }
    };

    schedulePaint();
    const onResize = () => requestAnimationFrame(paint);
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
  }, [text, accent]);

  return (
    <span
      ref={spanRef}
      className={`rr-word relative inline-block ${
        accent
          ? "font-serif-display italic font-normal"
          : ""
      } ${
        rendered
          ? "text-transparent selection:bg-[#2563EB] selection:text-white"
          : accent
          ? "text-[#E04808]"
          : "text-[#071527]"
      }`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {text}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none select-none absolute z-10 transition-opacity duration-200 ${
          rendered ? "opacity-100" : "opacity-0"
        }`}
      />
    </span>
  );
}

export function SnowHeroHeadline() {
  return (
    <h1 className="text-[38px] sm:text-[64px] lg:text-[76px] font-bold leading-[1.1] tracking-[-0.03em] select-text">
      <span className="block">
        <SnowCappedWord text="Rawat" delayMs={60} />{" "}
        <SnowCappedWord text="hunian" delayMs={145} />{" "}
        <SnowCappedWord text="Anda," delayMs={230} />
      </span>
      <span className="block">
        <SnowCappedWord text="dengan" delayMs={320} />{" "}
        <SnowCappedWord text="tenang." accent delayMs={410} />
      </span>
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
