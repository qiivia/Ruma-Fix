import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/modules/auth/session";
import { calculateBookingPricing } from "@/modules/booking-escrow/service";

const quoteSchema = z.object({
  providerId: z.string().min(1),
  serviceItemId: z.string().min(1),
  promoCode: z.string().optional(),
  redeemPoints: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data kalkulasi tidak valid." }, { status: 400 });
    }

    const user = await getSessionUser();
    const ps = await prisma.providerService.findUnique({
      where: {
        providerId_serviceItemId: {
          providerId: parsed.data.providerId,
          serviceItemId: parsed.data.serviceItemId,
        },
      },
      include: { provider: true, serviceItem: true },
    });

    if (!ps || !ps.isActive) {
      return NextResponse.json({ error: "Layanan tidak tersedia pada penyedia ini." }, { status: 404 });
    }

    let promoDiscount = 0;
    let promoMessage: string | null = null;
    let appliedPromoCode: string | null = null;

    if (parsed.data.promoCode?.trim()) {
      const code = parsed.data.promoCode.trim().toUpperCase();
      const promo = await prisma.promo.findUnique({ where: { code } });
      if (!promo || !promo.isActive || promo.expiresAt < new Date()) {
        promoMessage = "Kode promo tidak ditemukan atau sudah berakhir.";
      } else if (ps.price < promo.minOrderAmount) {
        promoMessage = `Minimal transaksi Rp${promo.minOrderAmount.toLocaleString("id-ID")} untuk kode ${code}.`;
      } else {
        promoDiscount = promo.discountAmount;
        appliedPromoCode = promo.code;
        promoMessage = `Promo ${promo.code} diterapkan! Hemat Rp${promo.discountAmount.toLocaleString("id-ID")}.`;
      }
    }

    const availablePoints = user?.loyaltyPoints || 0;
    const quote = calculateBookingPricing({
      basePrice: ps.price,
      promoDiscount,
      pointsToRedeem: parsed.data.redeemPoints ? availablePoints : 0,
      availableUserPoints: availablePoints,
      providerCommissionWaiverRemaining: ps.provider.commissionWaiverRemaining,
    });

    return NextResponse.json({
      quote,
      appliedPromoCode,
      promoMessage,
      availablePoints,
    });
  } catch (err) {
    console.error("[POST /api/v1/promos/validate]", err);
    return NextResponse.json({ error: "Gagal menghitung ringkasan biaya." }, { status: 500 });
  }
}
