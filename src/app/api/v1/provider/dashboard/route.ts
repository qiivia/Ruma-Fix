import { NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionPayload, AuthError } from "@/modules/auth/session";
import { getOrSetCache } from "@/lib/cache";
import { maskAddressForProvider } from "@/modules/booking-escrow/service";

export async function GET() {
  try {
    const payload = await getSessionPayload();
    if (!payload) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
    }
    if (payload.role !== "PROVIDER") {
      return NextResponse.json({ error: "Anda tidak memiliki akses ke fitur ini." }, { status: 403 });
    }

    const result = await getOrSetCache(`provider-dash:${payload.userId}`, 15_000, async () => {
      const provider = await prisma.providerProfile.findUnique({
        where: { userId: payload.userId },
        include: {
          verifications: { orderBy: { submittedAt: "desc" }, take: 1 },
          services: { where: { isActive: true }, select: { id: true } },
        },
      });

      if (!provider) return null;

      const [incoming, active, completedWeek, recentReviews] = await Promise.all([
        prisma.booking.findMany({
          where: {
            providerId: provider.id,
            status: BookingStatus.PAID_WAITING_CONFIRM,
          },
          include: {
            customer: { select: { fullName: true, phone: true } },
            serviceItem: { select: { id: true, name: true } },
            address: true,
            payment: { select: { escrowStatus: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.booking.findMany({
          where: {
            providerId: provider.id,
            status: {
              in: [
                BookingStatus.SCHEDULED,
                BookingStatus.ON_THE_WAY,
                BookingStatus.IN_PROGRESS,
                BookingStatus.INSPECTION,
              ],
            },
          },
          include: {
            customer: { select: { fullName: true, phone: true } },
            serviceItem: { select: { id: true, name: true } },
            address: true,
            payment: { select: { escrowStatus: true } },
          },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.booking.findMany({
          where: {
            providerId: provider.id,
            status: BookingStatus.COMPLETED,
            updatedAt: { gte: new Date(Date.now() - 30 * 86400_000) },
          },
          select: { basePrice: true, approvedAddonsTotal: true, commissionAmount: true },
        }),
        prisma.review.findMany({
          where: { providerId: provider.id },
          include: { customer: { select: { fullName: true } } },
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
      ]);

      const monthlyNetIncome = completedWeek.reduce(
        (sum, b) => sum + Math.max(0, b.basePrice + b.approvedAddonsTotal - b.commissionAmount),
        0
      );

      return {
        provider,
        latestVerification: provider.verifications[0] || null,
        incomingOrders: incoming.map((b) => ({
          ...b,
          address: maskAddressForProvider(b.address, b.status),
        })),
        activeOrders: active.map((b) => ({
          ...b,
          address: maskAddressForProvider(b.address, b.status),
        })),
        summary: {
          incomingCount: incoming.length,
          activeCount: active.length,
          activeServicesCount: provider.services.length,
          monthlyNetIncome,
          escrowBalance: provider.walletEscrowBalance,
          availableBalance: provider.walletAvailableBalance,
          avgRating: provider.avgRating,
          reviewCount: provider.reviewCount,
          completedJobsCount: provider.completedJobsCount,
        },
        recentReviews,
      };
    });

    if (!result) {
      return NextResponse.json({ error: "Profil Bengkel Digital belum ditemukan." }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[GET /api/v1/provider/dashboard]", err);
    return NextResponse.json({ error: "Gagal memuat dashboard mitra." }, { status: 500 });
  }
}
