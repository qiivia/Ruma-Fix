import type { SkillPriceStatus } from "@prisma/client";
import { formatRupiah } from "@/lib/format";
import type { SkillPriceRange } from "@/modules/matching-engine/scoring";

export interface SkillPriceGuidance {
  status: SkillPriceStatus;
  label: string;
  tone: "green" | "amber" | "blue";
  message: string;
}

export function getSkillPriceGuidance(
  price: number,
  range: SkillPriceRange
): SkillPriceGuidance {
  if (price < range.floorWarningPrice) {
    return {
      status: "LOW_WARNING",
      label: "Terlalu Rendah",
      tone: "amber",
      message: `Tarif di bawah batas biaya operasional (${formatRupiah(range.floorWarningPrice)}). Untuk mencegah perang harga tidak sehat dan menjaga skor Smart Matching, disarankan di rentang ${formatRupiah(range.minFairPrice)}–${formatRupiah(range.maxFairPrice)}.`,
    };
  }
  if (price > range.maxFairPrice) {
    return {
      status: "PREMIUM",
      label: "Tarif Premium",
      tone: "blue",
      message: `Di atas rentang acuan umum (${formatRupiah(range.minFairPrice)}–${formatRupiah(range.maxFairPrice)}). Pastikan keunggulan alat, sertifikasi, atau garansi dijelaskan di profil Bengkel Digital.`,
    };
  }
  return {
    status: "FAIR",
    label: "Harga Wajar SkillPrice",
    tone: "green",
    message: `Sesuai rentang acuan wajar (${formatRupiah(range.minFairPrice)}–${formatRupiah(range.maxFairPrice)}). Mendapat skor kewajaran harga optimal di Smart Matching.`,
  };
}

export function generateFinanceCsv(
  rows: {
    bookingCode: string;
    date: string;
    serviceName: string;
    customerName: string;
    paymentMethod: string;
    status: string;
    basePrice: number;
    addonsTotal: number;
    commissionAmount: number;
    netIncome: number;
  }[]
): string {
  const header = [
    "Kode Pesanan",
    "Tanggal",
    "Layanan",
    "Pelanggan",
    "Metode Bayar",
    "Status",
    "Tarif Jasa (Rp)",
    "Add-On Disetujui (Rp)",
    "Komisi Platform (Rp)",
    "Pendapatan Bersih Mitra (Rp)",
  ].join(",");

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    return /[,"\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  const lines = rows.map((r) =>
    [
      r.bookingCode,
      r.date,
      r.serviceName,
      r.customerName,
      r.paymentMethod,
      r.status,
      r.basePrice,
      r.addonsTotal,
      r.commissionAmount,
      r.netIncome,
    ]
      .map(escapeCsv)
      .join(",")
  );

  return [header, ...lines].join("\n");
}
