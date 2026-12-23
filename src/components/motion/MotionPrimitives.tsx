"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Word-by-word editorial headline reveal (inspired by router.classai.id/enterprise ent-word).
 * Pure GPU transform + opacity + subtle blur settle; supports Instrument Serif accent words.
 */
export function WordReveal({
  words,
  accentWords = [],
  snowWords = [],
  baseDelayMs = 60,
  stepMs = 75,
  className = "",
}: {
  words: string[];
  accentWords?: string[];
  snowWords?: string[];
  baseDelayMs?: number;
  stepMs?: number;
  className?: string;
}) {
  const accentSet = new Set(accentWords);
  const snowSet = new Set(snowWords);
  return (
    <span className={className}>
      {words.map((word, idx) => {
        const isAccent = accentSet.has(word);
        const hasSnow = snowSet.has(word);
        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span
              className={`rr-word relative ${
                isAccent ? "font-serif-display italic font-normal text-[#EA580C]" : ""
              }`}
              style={{ animationDelay: `${baseDelayMs + idx * stepMs}ms` }}
            >
              {hasSnow && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 26"
                  preserveAspectRatio="none"
                  className="pointer-events-none select-none absolute -top-[0.14em] left-[-3%] w-[106%] h-[0.34em] drop-shadow-[0_2px_4px_rgba(14,165,233,0.28)] z-10"
                >
                  <defs>
                    <linearGradient id={`rf-cap-${idx}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="72%" stopColor="#F0F9FF" />
                      <stop offset="100%" stopColor="#BAE6FD" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M4,18 C6,7 18,3 34,7 C44,9 54,2 68,5 C82,8 92,3 106,8 C114,11 118,16 114,20 C108,24 98,17 88,21 C76,25 66,18 52,21 C38,24 28,17 16,22 C9,24 3,22 4,18 Z"
                    fill={`url(#rf-cap-${idx})`}
                  />
                  <circle cx="24" cy="23" r="2.2" fill="#E0F2FE" />
                  <circle cx="88" cy="23.5" r="1.9" fill="#E0F2FE" />
                </svg>
              )}
              {word}
            </span>
            {idx < words.length - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
    </span>
  );
}

/**
 * Scroll-triggered reveal with expressive fade-in AND optional fade-out as sections leave view
 * (modeled directly on router.classai.id scroll transitions).
 */
export function RevealOnScroll({
  children,
  delayMs = 0,
  y = 28,
  fadeOutOnLeave = true,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  y?: number;
  fadeOutOnLeave?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setVisible(true);
          if (!fadeOutOnLeave) observer.disconnect();
        } else if (fadeOutOnLeave) {
          setVisible(false);
        }
      },
      { threshold: 0.14, rootMargin: "-30px 0px -50px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fadeOutOnLeave]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? "translate3d(0, 0, 0) scale(1)"
          : `translate3d(0, ${y}px, 0) scale(0.985)`,
        transition: `opacity 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Scroll-linked reading progress hairline across top of screen (scaleX only — zero layout repaint).
 */
export function ScrollProgressRail() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] via-[#F97316] to-[#10B981]"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/**
 * Scroll-linked Parallax & Soft Fade-Out Stage (inspired by router.classai.id hero exit).
 * Headline rises & fades smoothly while the showcase stage glides with depth parallax.
 */
export function ParallaxStage({
  header,
  stage,
  className = "",
}: {
  header: React.ReactNode;
  stage: React.ReactNode;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < -120 || rect.top > vh) return;

      const scrolled = Math.max(0, -rect.top);
      const headerProgress = Math.min(1, scrolled / 420);
      const stageProgress = Math.min(1, Math.max(0, scrolled - 80) / Math.max(480, rect.height * 0.72));

      if (headerRef.current) {
        headerRef.current.style.transform = `translate3d(0, ${-headerProgress * 54}px, 0) scale(${
          1 - headerProgress * 0.04
        })`;
        headerRef.current.style.opacity = String(Math.max(0.06, 1 - headerProgress * 0.94));
      }

      if (stageRef.current) {
        const lift = -headerProgress * 18 + stageProgress * 36;
        const scale = 1 - stageProgress * 0.045;
        stageRef.current.style.transform = `translate3d(0, ${lift}px, 0) scale(${scale})`;
        stageRef.current.style.opacity = String(Math.max(0.28, 1 - stageProgress * 0.72));
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={sectionRef} className={className}>
      <div ref={headerRef} className="will-change-transform">
        {header}
      </div>
      <div ref={stageRef} className="will-change-transform">
        {stage}
      </div>
    </section>
  );
}

/**
 * Subtle Scroll-Parallax Layer for any individual section card/visual.
 */
export function ParallaxFloat({
  children,
  speed = 24,
  className = "",
}: {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < -60 || rect.top > vh + 60) return;
      const centerRatio = (rect.top + rect.height / 2 - vh / 2) / vh; // -0.5 .. 0.5
      el.style.transform = `translate3d(0, ${centerRatio * speed}px, 0)`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Scroll-triggered Count-Up Stat Number (inspired by router.classai.id/enterprise).
 */
export function CountUpNumber({
  target,
  decimals = 0,
  suffix = "",
  prefix = "",
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVal(target);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const duration = 850;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setVal(target * eased);
            if (t < 1) requestAnimationFrame(tick);
            else setVal(target);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals).replace(".", ",")
      : Math.round(val).toLocaleString("id-ID");

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Continuous Minimal Service Ticker Marquee (inspired by router.classai.id).
 */
const MARQUEE_DOTS = ["#0284C7", "#F97316", "#10B981", "#7C3AED", "#EC4899", "#0891B2"];

export function ServiceMarquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div
      className="relative overflow-hidden border-y border-[#E2E8F0] bg-gradient-to-r from-[#F0F9FF] via-white to-[#FFF7ED] py-3.5 select-none"
      aria-label="Layanan populer RumaFix"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#F0F9FF] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#FFF7ED] to-transparent z-10"
      />
      <div className="rr-marquee-track items-center gap-10">
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-2.5 text-[13.5px] font-semibold text-[#1E293B] whitespace-nowrap"
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: MARQUEE_DOTS[idx % MARQUEE_DOTS.length] }}
            />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Smooth Minimalist FAQ Accordion (CSS grid-template-rows transition — zero JS height jank).
 */
export function FaqAccordion({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[rgba(15,23,42,0.08)] border-y border-[rgba(15,23,42,0.08)]">
      {items.map((item, idx) => {
        const open = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(open ? null : idx)}
              aria-expanded={open}
              className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <span className="text-[15.5px] font-medium text-[#0F172A] group-hover:text-[#1C3144] transition-colors">
                {item.q}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-300 ${
                  open ? "rotate-180 text-[#0F172A]" : ""
                }`}
              />
            </button>
            <div
              className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
              style={{
                gridTemplateRows: open ? "1fr" : "0fr",
                opacity: open ? 1 : 0,
              }}
            >
              <div className="overflow-hidden">
                <p className="pb-5 text-[14.5px] text-[#475569] leading-relaxed max-w-2xl">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
