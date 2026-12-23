import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";
import { TopProgressBar } from "@/components/layout/TopProgressBar";
import { SpotlightTour } from "@/components/tour/SpotlightTour";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RawatRumah — Jasa Servis & Perawatan Rumah Terpercaya",
  description:
    "Pesan teknisi dan jasa perawatan rumah terverifikasi di sekitar Anda dengan standar harga transparan SkillPrice, asisten AI 24 jam, dan perlindungan pembayaran Escrow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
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
