"use client";

import React from "react";
import { ShieldCheck, Sparkles, AlertTriangle, Headphones } from "lucide-react";
import { TanyaRawatChat } from "@/components/ai/TanyaRawatChat";

export default function AsistenAiPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8">
        <TanyaRawatChat mode="page" />
      </div>

      <div className="lg:col-span-4 space-y-4">
        <div className="rr-card p-5 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <Sparkles className="w-4 h-4 text-[#EA580C]" />
            Tentang Tanya Rawat AI
          </div>
          <p className="text-[#475569] leading-relaxed">
            Asisten cerdas dalam aplikasi yang selalu membaca data live dari database{" "}
            <strong>RawatRumah</strong> — bukan jawaban generik atau harga karangan.
          </p>
          <ul className="space-y-2 text-[#0F172A]">
            <li className="flex gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Grounded SkillPrice:</strong> Hanya menyebut kisaran tarif wajar &amp;
                harga resmi mitra.
              </span>
            </li>
            <li className="flex gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
              <span>
                <strong>Guardrail Keselamatan:</strong> Otomatis memunculkan panduan darurat bila
                Anda menyebut percikan listrik, bau gosong, gas, atau pipa pecah.
              </span>
            </li>
            <li className="flex gap-2">
              <Headphones className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                <strong>Eskalasi 1-Klik:</strong> Masalah garansi atau sengketa bisa langsung
                dibuatkan tiket CS RawatRumah tanpa mengulang cerita.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
