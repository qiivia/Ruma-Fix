import React, { Suspense } from "react";
import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";
import { TopProgressBar } from "@/components/layout/TopProgressBar";
import { SpotlightTour } from "@/components/tour/SpotlightTour";

export const metadata: Metadata = {
  title: "RumaFix — Jasa Servis & Perawatan Rumah Terpercaya",
  description:
    "Pesan teknisi dan jasa perawatan rumah terverifikasi di sekitar Anda dengan standar harga transparan SkillPrice, asisten AI 24 jam, dan perlindungan pembayaran Escrow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <AppProvider>
          {children}
          <Suspense fallback={null}>
            <SpotlightTour />
          </Suspense>
        </AppProvider>
      </body>
    </html>
  );
}
