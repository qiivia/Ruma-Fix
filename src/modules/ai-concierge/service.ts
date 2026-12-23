import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";
import { formatRupiah, safeJsonParse } from "@/lib/format";

export interface AiActionCard {
  type: "VIEW_PROVIDER" | "SELECT_SERVICE" | "ESCALATE_ADMIN" | "OPEN_CATEGORY";
  label: string;
  subtitle?: string;
  href: string;
}

export interface AiReplyResult {
  content: string;
  safetyAlert: string | null;
  actionCards: AiActionCard[];
  engine: "gemini" | "grounded-fallback";
}

export interface AiScreenContext {
  categorySlug?: string;
  serviceItemId?: string;
  viewingProviderId?: string;
  activeBookingId?: string;
  candidateProviderIds?: string[];
}

const SAFETY_KEYWORDS = [
  {
    pattern: /(percikan|bau gosong|bau terbakar|kesetrum|tersengat|korslet|meleleh|asap)/i,
    alert:
      "PERINGATAN KESELAMATAN LISTRIK: Segera matikan sakelar utama (MCB) pada meteran rumah, jauhkan benda mudah terbakar, dan jangan sentuh stopkontak/kabel dengan tangan basah. Jika muncul api, hubungi pemadam (113) terlebih dahulu.",
  },
  {
    pattern: /(bau gas|tabung gas|regulator bocor|gas bocor)/i,
    alert:
      "PERINGATAN KESELAMATAN GAS: Jangan nyalakan sakelar lampu atau korek api! Buka seluruh jendela/pintu untuk ventilasi, lepas regulator gas bila aman, dan menjauh dari ruangan.",
  },
  {
    pattern: /(pipa pecah|banjir|air menyembur|semprotan air deras)/i,
    alert:
      "PERINGATAN KEBOCORAN BESAR: Segera tutup keran utama meteran air (PDAM) atau sakelar pompa toren, dan matikan MCB bila genangan mendekati colokan listrik.",
  },
];

export function detectSafetyAlert(message: string): string | null {
  for (const rule of SAFETY_KEYWORDS) {
    if (rule.pattern.test(message)) {
      return rule.alert;
    }
  }
  return null;
}

export async function generateTanyaRawatReply(params: {
  message: string;
  context: AiScreenContext;
  history: { role: string; content: string }[];
}): Promise<AiReplyResult> {
  const { message, context, history } = params;
  const safetyAlert = detectSafetyAlert(message);

  // 1. Load live grounded data from PostgreSQL
  const [categories, viewingProvider, candidateProviders, activeBooking] =
    await Promise.all([
      prisma.serviceCategory.findMany({
        include: {
          serviceItems: {
            include: { benchmarks: true },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { sortOrder: "asc" },
      }),
      context.viewingProviderId
        ? prisma.providerProfile.findUnique({
            where: { id: context.viewingProviderId },
            include: {
              services: {
                where: { isActive: true },
                include: {
                  serviceItem: { include: { benchmarks: true, category: true } },
                },
              },
            },
          })
        : Promise.resolve(null),
      context.candidateProviderIds && context.candidateProviderIds.length > 0
        ? prisma.providerProfile.findMany({
            where: { id: { in: context.candidateProviderIds.slice(0, 5) } },
            include: {
              services: {
                where: { isActive: true },
                include: { serviceItem: true },
              },
            },
          })
        : prisma.providerProfile.findMany({
            where: { kycStatus: "VERIFIED", isOnline: true },
            include: {
              services: {
                where: { isActive: true },
                include: { serviceItem: { include: { category: true } } },
              },
            },
            orderBy: [{ avgRating: "desc" }, { reviewCount: "desc" }],
            take: 6,
          }),
      context.activeBookingId
        ? prisma.booking.findUnique({
            where: { id: context.activeBookingId },
            include: { provider: true, serviceItem: true, payment: true },
          })
        : Promise.resolve(null),
    ]);

  // Build relevant grounded action cards
  const actionCards: AiActionCard[] = [];
  const lower = message.toLowerCase();

  // Detect category match from message or context
  let focusedCategory = categories.find((c) => c.slug === context.categorySlug);
  if (!focusedCategory) {
    if (/(ac|freon|dingin|kulkas|mesin cuci|tv|water heater)/i.test(lower)) {
      focusedCategory = categories.find((c) => c.slug === "elektronik");
    } else if (/(bersih|clean|sofa|kasur|kamar mandi|dapur|kos)/i.test(lower)) {
      focusedCategory = categories.find((c) => c.slug === "kebersihan");
    } else if (/(listrik|mcb|korslet|lampu|stopkontak|sakelar|pln)/i.test(lower)) {
      focusedCategory = categories.find((c) => c.slug === "listrik");
    } else if (/(pipa|keran|mampet|bocor|pompa|toren|kloset|septic)/i.test(lower)) {
      focusedCategory = categories.find((c) => c.slug === "air");
    } else if (/(atap|cat|tembok|retak|rembes|keramik|plafon|pintu|bracket)/i.test(lower)) {
      focusedCategory = categories.find((c) => c.slug === "bangunan");
    } else if (/(sofa|lemari|kursi|meja|kayu|kitchen set|rakit|engsel)/i.test(lower)) {
      focusedCategory = categories.find((c) => c.slug === "perabotan");
    }
  }

  if (viewingProvider) {
    actionCards.push({
      type: "VIEW_PROVIDER",
      label: `Lihat Profil ${viewingProvider.workshopName}`,
      subtitle: `★ ${viewingProvider.avgRating.toFixed(1)} · ${viewingProvider.district} · Garansi ${viewingProvider.warrantyDays} hari`,
      href: `/penyedia/${viewingProvider.id}`,
    });
  } else if (focusedCategory) {
    actionCards.push({
      type: "OPEN_CATEGORY",
      label: `Cari Top 1–5 ${focusedCategory.name}`,
      subtitle: `${focusedCategory.serviceItems.length} layanan · acuan SkillPrice transparan`,
      href: `/eksplor?kategori=${focusedCategory.slug}`,
    });
  }

  // If comparing providers, attach top 2 provider deep links
  const matchedProviders = focusedCategory
    ? candidateProviders.filter((p) =>
        p.services.some((s) => {
          const item = focusedCategory!.serviceItems.find(
            (fi) => fi.id === s.serviceItemId
          );
          return Boolean(item);
        })
      )
    : candidateProviders;

  for (const prov of matchedProviders.slice(0, 2)) {
    if (prov.id !== viewingProvider?.id) {
      const sampleSvc = prov.services[0];
      actionCards.push({
        type: "SELECT_SERVICE",
        label: `${prov.workshopName}`,
        subtitle: sampleSvc
          ? `${sampleSvc.serviceItem.name} · ${formatRupiah(sampleSvc.price)} · ★${prov.avgRating.toFixed(1)}`
          : `★${prov.avgRating.toFixed(1)} · ${prov.district}`,
        href: `/penyedia/${prov.id}`,
      });
    }
  }

  if (/(komplain|sengketa|telat|rusak|refund|garansi|admin|cs manusia|bantuan)/i.test(lower)) {
    actionCards.push({
      type: "ESCALATE_ADMIN",
      label: "Hubungkan ke CS RawatRumah",
      subtitle: "Buka tiket bantuan resmi dengan riwayat chat ini",
      href: "/chat-cs",
    });
  }

  // Build grounded knowledge text for Gemini
  const catalogSummary = (focusedCategory ? [focusedCategory] : categories)
    .map((cat) => {
      const sops = safeJsonParse<string[]>(cat.sopJson, []);
      const svcLines = cat.serviceItems
        .map((s) => {
          const b = s.benchmarks[0];
          return `  - ${s.name} (±${s.estimatedDurationMin} mnt): SkillPrice wajar ${b ? `${formatRupiah(b.minFairPrice)}–${formatRupiah(b.maxFairPrice)} (median ${formatRupiah(b.medianPrice)})` : "sesuai katalog"}`;
        })
        .join("\n");
      return `Kategori ${cat.name} (${cat.code}):\nSOP: ${sops.join(" | ")}\nLayanan:\n${svcLines}`;
    })
    .join("\n\n");

  const providerSummary = (viewingProvider ? [viewingProvider] : matchedProviders.slice(0, 5))
    .map((p, idx) => {
      const prices = p.services
        .slice(0, 3)
        .map((s) => `${s.serviceItem.name}: ${formatRupiah(s.price)}`)
        .join(", ");
      return `#${idx + 1} ${p.workshopName} (${p.district}, ★${p.avgRating.toFixed(1)} dari ${p.reviewCount} ulasan, respons ±${p.responseTimeMin} mnt, garansi ${p.warrantyDays} hari, ${p.completedJobsCount < 5 ? "Mitra UMKM Baru Terverifikasi" : `${p.completedJobsCount} order selesai`}). Tarif: ${prices}`;
    })
    .join("\n");

  const bookingSummary = activeBooking
    ? `Pesanan aktif pengguna: #${activeBooking.bookingCode} (${activeBooking.serviceItem.name} oleh ${activeBooking.provider.workshopName}), status=${activeBooking.status}, total=${formatRupiah(activeBooking.totalPrice)}, metode=${activeBooking.paymentMethod}, escrow=${activeBooking.payment?.escrowStatus || "-"}.`
    : "Tidak ada pesanan spesifik yang dibuka.";

  const systemPrompt = `Kamu adalah "Tanya Rawat", asisten CS AI resmi dalam aplikasi RawatRumah (platform Home Care & Maintenance berbasis lokasi).
Jawab dalam Bahasa Indonesia yang hangat, ringkas (maksimal 4-6 kalimat atau bullet singkat), akurat, dan praktis.

ATURAN KETAT (GUARDRAILS):
1. DILARANG mengarang harga! Hanya sebutkan kisaran harga dari DATA KATALOG & SKILLPRICE atau DATA PENYEDIA di bawah.
2. DILARANG menjanjikan diskon/refund di luar aturan resmi platform.
3. Kebijakan resmi RawatRumah:
   - Pembayaran non-tunai (QRIS, Virtual Account, E-Wallet) dilindungi ESCROW: dana ditahan aman dan baru cair ke teknisi setelah pelanggan konfirmasi di tahap Cek Hasil (atau otomatis 24 jam tanpa komplain).
   - Opsi Bayar Tunai di Tempat (COD) juga tersedia untuk pembayaran langsung setelah cek hasil.
   - Anti getok harga: segala biaya tambahan/material (Add-On) di tengah pekerjaan WAJIB disertai foto dan disetujui pelanggan lewat aplikasi sebelum dikerjakan.
   - Setiap pesanan wajib foto Before–After dan dilindungi garansi layanan 7 hari.
   - Jika teknisi terlambat >30 menit tanpa konfirmasi atau batal sepihak, pelanggan dapat membatalkan pesanan dan dana escrow kembali 100%, atau ajukan tiket CS.
   - Promo aktif bulan ini: kode RAWAT10 (diskon Rp10.000 min. Rp75.000), HEMATKOS (diskon Rp15.000 min. Rp120.000).
4. Jika ada keluhan transaksi nyata atau sengketa, sarankan klik tombol "Hubungkan ke CS RawatRumah".

DATA KONTEKS LIVE:
${bookingSummary}

DATA PENYEDIA TERKAIT:
${providerSummary || "Belum ada penyedia terpilih."}

DATA KATALOG & ACUAN SKILLPRICE:
${catalogSummary}`;

  // 2. Try live Gemini API if configured
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const recentHistory = history
        .slice(-6)
        .map((h) => `${h.role === "USER" ? "Pengguna" : "Tanya Rawat"}: ${h.content}`)
        .join("\n");

      const prompt = recentHistory
        ? `${recentHistory}\nPengguna: ${message}\nTanya Rawat:`
        : `Pengguna: ${message}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.35,
          maxOutputTokens: 450,
        },
      });

      const text = response.text?.trim();
      if (text) {
        return {
          content: text,
          safetyAlert,
          actionCards: actionCards.slice(0, 3),
          engine: "gemini",
        };
      }
    } catch (err) {
      console.warn("[Tanya Rawat] Gemini API fallback engaged:", err instanceof Error ? err.message : err);
    }
  }

  // 3. Smart Grounded Deterministic Fallback (always grounded in real DB data!)
  const fallbackText = buildGroundedFallbackReply({
    message,
    focusedCategory,
    viewingProvider,
    matchedProviders,
    activeBooking,
  });

  return {
    content: fallbackText,
    safetyAlert,
    actionCards: actionCards.slice(0, 3),
    engine: "grounded-fallback",
  };
}

function buildGroundedFallbackReply(params: {
  message: string;
  focusedCategory:
    | {
        name: string;
        sopJson: string;
        serviceItems: {
          name: string;
          estimatedDurationMin: number;
          benchmarks: { minFairPrice: number; maxFairPrice: number; medianPrice: number }[];
        }[];
      }
    | undefined;
  viewingProvider: {
    workshopName: string;
    avgRating: number;
    reviewCount: number;
    district: string;
    warrantyDays: number;
    services: { price: number; serviceItem: { name: string } }[];
  } | null;
  matchedProviders: {
    workshopName: string;
    avgRating: number;
    district: string;
    responseTimeMin: number;
    completedJobsCount: number;
    services: { price: number; serviceItem: { name: string } }[];
  }[];
  activeBooking: {
    bookingCode: string;
    status: string;
    totalPrice: number;
    paymentMethod: string;
    provider: { workshopName: string };
    serviceItem: { name: string };
  } | null;
}): string {
  const q = params.message.toLowerCase();

  if (/(garansi|refund|batal|telat|escrow|aman|getok)/i.test(q)) {
    return [
      "Perlindungan transaksi di RawatRumah bekerja otomatis untuk ketenangan Anda:",
      "• **Dana Escrow (Non-Tunai):** Uang Anda (QRIS/VA/E-Wallet) ditahan aman dan baru cair ke teknisi setelah Anda klik Konfirmasi Selesai di tahap Cek Hasil (atau otomatis 24 jam tanpa komplain). Opsi COD juga tersedia bila ingin bayar setelah cek hasil.",
      "• **Anti Getok Harga:** Biaya tambahan/material (Add-On) di lokasi wajib disertai foto dan tombol **Setuju** dari Anda sebelum dikerjakan.",
      "• **Garansi 7 Hari & Keterlambatan:** Jika hasil kurang sesuai dalam 7 hari, klaim perbaikan ulang gratis. Bila teknisi telat >30 menit tanpa kabar, Anda dapat membatalkan pesanan dan dana escrow kembali 100%.",
    ].join("\n");
  }

  if (/(bandingkan|mana yang cocok|rekomendasi|budget|murah|cepat|#1)/i.test(q) && params.matchedProviders.length > 0) {
    const budgetMatch = q.match(/(\d{2,3})\.?000|(\d{2,3})\s?rb/);
    const maxBudget = budgetMatch
      ? Number(budgetMatch[1] || budgetMatch[2]) * 1000
      : null;

    const lines = params.matchedProviders.slice(0, 3).map((p, idx) => {
      const svc = p.services[0];
      const priceText = svc ? formatRupiah(svc.price) : "Sesuai SkillPrice";
      const budgetNote =
        maxBudget && svc && svc.price <= maxBudget ? " ✓ masuk budget" : "";
      const umkmTag = p.completedJobsCount < 5 ? " · Mitra UMKM Baru" : "";
      return `• **#${idx + 1} ${p.workshopName}** (${p.district}, ★${p.avgRating.toFixed(1)}, respons ±${p.responseTimeMin} mnt) — ${svc?.serviceItem.name || "Layanan"} **${priceText}**${budgetNote}${umkmTag}`;
    });

    return `Berikut perbandingan mitra terverifikasi yang cocok berdasarkan data live & acuan **SkillPrice**:\n${lines.join("\n")}\n\nTip: Anda bisa pakai kode promo **RAWAT10** (potongan Rp10.000) saat checkout!`;
  }

  if (/(beda|general|deep cleaning|ac netes|bunyi|tidak dingin|bocor|mampet)/i.test(q) && params.focusedCategory) {
    const svcBullets = params.focusedCategory.serviceItems.slice(0, 3).map((s) => {
      const b = s.benchmarks[0];
      return `• **${s.name}** (±${s.estimatedDurationMin} mnt) — kisaran SkillPrice **${b ? `${formatRupiah(b.minFairPrice)}–${formatRupiah(b.maxFairPrice)}` : "transparan"}**`;
    });
    const extraTip = /(ac|netes|dingin)/i.test(q)
      ? "\n\nJika AC menetes air atau kurang dingin, biasanya cukup mulai dari **Cuci AC rutin** (pembersihan saluran drainase & filter). Pengisian freon hanya perlu jika tekanan terbukti berkurang dan wajib Anda setujui lewat menu Add-On."
      : /(general|deep)/i.test(q)
      ? "\n\n**General cleaning** cocok untuk pembersihan rutin harian (sapu, pel, lap debu ±2 jam), sedangkan **Deep cleaning** fokus mengangkat kerak membandel di kamar mandi, nat keramik, dan minyak dapur (±3 jam)."
      : "";
    return `Untuk kategori **${params.focusedCategory.name}**, opsi layanan dan tarif acuan SkillPrice yang sesuai adalah:\n${svcBullets.join("\n")}${extraTip}`;
  }

  if (params.viewingProvider) {
    const svcs = params.viewingProvider.services
      .slice(0, 3)
      .map((s) => `• ${s.serviceItem.name}: **${formatRupiah(s.price)}**`)
      .join("\n");
    return `**${params.viewingProvider.workshopName}** berada di area **${params.viewingProvider.district}** dengan rating **★${params.viewingProvider.avgRating.toFixed(1)}** (${params.viewingProvider.reviewCount} ulasan) dan garansi **${params.viewingProvider.warrantyDays} hari**.\n\nDaftar tarif utama (acuan SkillPrice):\n${svcs}\n\nSemua pengerjaan wajib foto Before–After dan tambahan biaya hanya berlaku jika Anda klik Setuju.`;
  }

  if (params.focusedCategory) {
    const sops = safeJsonParse<string[]>(params.focusedCategory.sopJson, []);
    const firstSvc = params.focusedCategory.serviceItems[0];
    const b = firstSvc?.benchmarks[0];
    return `Untuk layanan **${params.focusedCategory.name}**, acuan harga wajar **SkillPrice** mulai dari **${b ? formatRupiah(b.minFairPrice) : "Rp80.000"}** (${firstSvc?.name}).\n\nSOP singkat kami: ${sops[0] || "Teknisi terverifikasi dengan foto bukti Before–After dan garansi 7 hari."}\n\nSilakan tanya jika ingin membandingkan teknisi #1–#5 berdasarkan budget atau kecepatan kedatangan!`;
  }

  if (params.activeBooking) {
    return `Pesanan aktif Anda **#${params.activeBooking.bookingCode}** (${params.activeBooking.serviceItem.name} oleh ${params.activeBooking.provider.workshopName}) saat ini berstatus **${params.activeBooking.status}** dengan total **${formatRupiah(params.activeBooking.totalPrice)}**. Anda dapat memantau progresnya di halaman Lacak atau hubungi CS RawatRumah jika butuh bantuan.`;
  }

  return "Halo! Saya **Tanya Rawat**, asisten CS AI RawatRumah. Saya bisa membantu mendiagnosa keluhan rumah Anda, mengecek harga wajar **SkillPrice**, membandingkan mitra Top 1–5 sesuai budget/waktu, hingga menjelaskan proteksi Escrow & Garansi 7 hari. Keluhan rumah apa yang sedang Anda alami hari ini?";
}
