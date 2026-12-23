"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { beginProgress, subscribeProgress } from "@/lib/client-cache";

/**
 * Google / YouTube style sleek top progress line.
 * Tracks both client route navigations and in-flight /api/ fetches.
 */
export function TopProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const navDoneRef = useRef<(() => void) | null>(null);
  const trickleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Patch window.fetch once so every /api/ request smoothly drives the top line
  useEffect(() => {
    const win = window as unknown as {
      __rrFetchPatched?: boolean;
      fetch: typeof window.fetch;
    };
    if (win.__rrFetchPatched) return;
    win.__rrFetchPatched = true;
    const origFetch = window.fetch.bind(window);
    window.fetch = async (...args) => {
      const url = typeof args[0] === "string" ? args[0] : args[0] instanceof Request ? args[0].url : "";
      const track = url.includes("/api/");
      const done = track ? beginProgress() : null;
      try {
        return await origFetch(...args);
      } finally {
        done?.();
      }
    };
  }, []);

  // Intercept internal link clicks to immediately start the Google-style line
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("http") || anchor.target === "_blank") return;
      const targetUrl = new URL(href, window.location.origin);
      if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) {
        return;
      }
      navDoneRef.current?.();
      navDoneRef.current = beginProgress();
      // Safety auto-finish in case navigation is aborted
      setTimeout(() => {
        navDoneRef.current?.();
        navDoneRef.current = null;
      }, 6000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Complete navigation progress whenever route settles
  useEffect(() => {
    if (navDoneRef.current) {
      navDoneRef.current();
      navDoneRef.current = null;
    }
  }, [pathname, searchParams]);

  // Animate progress bar smoothly when activeCount > 0
  useEffect(() => {
    return subscribeProgress((count) => {
      if (hideRef.current) {
        clearTimeout(hideRef.current);
        hideRef.current = null;
      }

      if (count > 0) {
        setVisible(true);
        setProgress((prev) => (prev < 18 ? 22 : prev));
        if (!trickleRef.current) {
          trickleRef.current = setInterval(() => {
            setProgress((prev) => {
              if (prev >= 88) return prev;
              const step = prev < 50 ? 11 : prev < 75 ? 5 : 2;
              return Math.min(88, prev + step);
            });
          }, 180);
        }
      } else {
        if (trickleRef.current) {
          clearInterval(trickleRef.current);
          trickleRef.current = null;
        }
        setProgress((prev) => {
          if (prev === 0) return 0;
          return 100;
        });
        hideRef.current = setTimeout(() => {
          setVisible(false);
          setProgress(0);
        }, 260);
      }
    });
  }, []);

  if (!visible && progress === 0) return null;

  return (
    <div
      role="progressbar"
      aria-label="Memuat halaman"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      className="fixed top-0 left-0 right-0 z-[9999] h-[3.5px] pointer-events-none overflow-hidden"
    >
      <div
        className="h-full transition-all duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: visible ? 1 : 0,
          background: "linear-gradient(90deg, #445A6B 0%, #C69C72 58%, #2E6637 100%)",
          boxShadow: "0 0 10px rgba(198, 156, 114, 0.75)",
        }}
      />
    </div>
  );
}
