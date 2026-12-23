"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Download, X, Smartphone, Share2, MoreVertical } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_SESSION_KEY = "rf_pwa_prompt_dismissed_v1";
const INSTALLED_STORAGE_KEY = "rf_pwa_installed_v1";

/**
 * Registers the RumaFix PWA Service Worker and offers first-entry app installation
 * cleanly after the splash intro finishes. Uses native `beforeinstallprompt` when
 * supported by Chrome/Edge/Android, with an instant 2-step manual fallback for iOS/Safari.
 */
export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);
  const [isIos, setIsIos] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      sessionStorage.setItem(DISMISS_SESSION_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Register service worker safely
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // ignore registration errors on unsupported environments
      });
    }

    // 2. Skip if already running as installed standalone PWA
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    let alreadyDismissed = false;
    let alreadyInstalled = false;
    try {
      alreadyDismissed = sessionStorage.getItem(DISMISS_SESSION_KEY) === "1";
      alreadyInstalled = localStorage.getItem(INSTALLED_STORAGE_KEY) === "1";
    } catch {
      // ignore
    }

    if (isStandalone || alreadyInstalled) return;

    const ua = window.navigator.userAgent || "";
    setIsIos(/iPad|iPhone|iPod/.test(ua));

    // 3. Capture native Chromium install prompt
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!alreadyDismissed && window.__rfIntroDone) {
        setVisible(true);
      }
    };

    const onInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
      try {
        localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
      } catch {
        // ignore
      }
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    // 4. Reveal cleanly on first entry right after IntroLoader finishes
    let revealTimer: ReturnType<typeof setTimeout> | null = null;
    const scheduleReveal = () => {
      if (alreadyDismissed) return;
      revealTimer = setTimeout(() => {
        setVisible(true);
      }, 450);
    };

    if (window.__rfIntroDone) {
      scheduleReveal();
    } else {
      window.addEventListener("rf:intro-done", scheduleReveal, { once: true });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("rf:intro-done", scheduleReveal);
      if (revealTimer) clearTimeout(revealTimer);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      setInstalling(true);
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          try {
            localStorage.setItem(INSTALLED_STORAGE_KEY, "1");
          } catch {
            // ignore
          }
          setVisible(false);
        }
        setDeferredPrompt(null);
      } finally {
        setInstalling(false);
      }
      return;
    }

    // Fallback when native prompt isn't available (e.g., iOS Safari or browser policy)
    setShowManualGuide((prev) => !prev);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Instal aplikasi RumaFix"
      className="rr-tour-card fixed left-3 right-3 bottom-20 sm:left-auto sm:right-5 sm:bottom-20 lg:left-6 lg:right-auto lg:bottom-6 z-[65] sm:w-[356px] rounded-2xl bg-white border border-sky-900/12 shadow-[0_20px_50px_-14px_rgba(15,39,68,0.34)] p-4"
    >
      <div className="flex items-start gap-3">
        <BrandLogo variant="mark" size="md" className="mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-bold text-[#0F2744] leading-snug">
                Instal Aplikasi RumaFix
              </h2>
              <p className="text-[12px] text-[#475569] mt-0.5 leading-relaxed">
                Pasang di layar utama untuk akses cepat seperti aplikasi native tanpa memenuhi memori.
              </p>
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Tutup tawaran instalasi"
              className="w-7 h-7 rounded-full text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {showManualGuide && (
            <div className="mt-2.5 rounded-xl bg-[#F4F7FB] border border-sky-200/80 p-2.5 text-[11.5px] text-[#334155] space-y-1.5">
              <div className="font-semibold text-[#0F2744] flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#0284C7]" />
                Cara pasang di perangkat Anda:
              </div>
              {isIos ? (
                <p className="leading-relaxed">
                  1. Ketuk ikon <Share2 className="w-3 h-3 inline mx-0.5 text-[#0284C7]" />{" "}
                  <strong>Bagikan</strong> di bilah Safari.
                  <br />
                  2. Pilih <strong>Tambahkan ke Layar Utama</strong>, lalu ketuk{" "}
                  <strong>Tambah</strong>.
                </p>
              ) : (
                <p className="leading-relaxed">
                  1. Buka menu browser{" "}
                  <MoreVertical className="w-3 h-3 inline mx-0.5 text-[#0284C7]" /> di sudut
                  kanan atas (atau ikon instal di bilah alamat).
                  <br />
                  2. Pilih <strong>Instal aplikasi</strong> /{" "}
                  <strong>Tambahkan ke layar utama</strong>.
                </p>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={installing}
              onClick={handleInstall}
              className="rr-btn-primary flex-1 py-2 px-3.5 text-[12.5px] inline-flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              {installing
                ? "Memasang..."
                : showManualGuide
                ? "Sembunyikan Panduan"
                : "Instal Sekarang"}
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full px-3.5 py-2 text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer transition-colors"
            >
              Nanti
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
