import React, { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";
import { TopProgressBar } from "@/components/layout/TopProgressBar";
import { SpotlightTour } from "@/components/tour/SpotlightTour";
import { IntroLoader } from "@/components/motion/IntroLoader";
import { PwaInstallPrompt } from "@/components/pwa/PwaInstallPrompt";

export const viewport: Viewport = {
  themeColor: "#0F2744",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "RumaFix — Jasa Servis & Perawatan Rumah Terpercaya",
  description:
    "Pesan teknisi dan jasa perawatan rumah terverifikasi di sekitar Anda dengan standar harga transparan SkillPrice, asisten AI 24 jam, dan perlindungan pembayaran Escrow.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "RumaFix",
  },
  icons: {
    icon: [
      { url: "/images/pwa-192.png", sizes: "192x192", type: "image/png" },
      { url: "/images/logo-mark.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/images/pwa-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("rf_intro_seen_v1")!=="1"&&!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)){document.documentElement.classList.add("rf-intro-pending");}}catch(e){}`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <IntroLoader />
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <AppProvider>
          {children}
          <PwaInstallPrompt />
          <Suspense fallback={null}>
            <SpotlightTour />
          </Suspense>
        </AppProvider>
      </body>
    </html>
  );
}
