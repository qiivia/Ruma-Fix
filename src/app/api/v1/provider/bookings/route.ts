import { NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionPayload, AuthError } from "@/modules/auth/session";
import { getOrSetCache } from "@/lib/cache";
import { maskAddressForProvider } from "@/modules/booking-escrow/service";
import { haversineKm } from "@/lib/geo";

export async function GET(req: Request) {
  try {
    const payload = await getSessionPayload();
    if (!payload) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
    }
    if (payload.role !== "PROVIDER") {
      return NextResponse.json({ error: "Anda tidak memiliki akses ke fitur ini." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const tab = searchParams.get("tab") || "all";

    let statuses: BookingStatus[] | undefined;
    if (tab === "new") statuses = [BookingStatus.PAID_WAITING_CONFIRM];
    else if (tab === "active") {
      statuses = [
        BookingStatus.SCHEDULED,
        BookingStatus.ON_THE_WAY,
        BookingStatus.IN_PROGRESS,
        BookingStatus.INSPECTION,
      ];
    } else if (tab === "done") statuses = [BookingStatus.COMPLETED];
    else if (tab === "claims") statuses = [BookingStatus.DISPUTED, BookingStatus.CANCELLED];

    const result = await getOrSetCache(
      `provider-bookings:${payload.userId}:${tab}`,
      15_000,
      async () => {
        const provider = await prisma.providerProfile.findUnique({
          where: { userId: payload.userId },
          select: { id: true, baseLat: true, baseLng: true },
        });
        if (!provider) return null;

        const bookings = await prisma.booking.findMany({
          where: {
            providerId: provider.id,
            ...(statuses ? { status: { in: statuses } } : {}),
          },
          include: {
            customer: { select: { fullName: true, phone: true } },
            serviceItem: {
              select: {
                id: true,
                name: true,
                category: { select: { name: true, themeBg: true, themeFg: true } },
              },
            },
            address: true,
            payment: { select: { escrowStatus: true } },
            addons: {
              select: { id: true, title: true, description: true, amount: true, status: true },
              orderBy: { createdAt: "desc" },
            },
            evidences: {
              select: { id: true, phase: true },
              orderBy: { createdAt: "asc" },
            },
            review: { select: { id: true, rating: true } },
          },
          orderBy: { updatedAt: "desc" },
        });

        return {
          bookings: bookings.map((b) => ({
            ...b,
            distanceKm: haversineKm(provider.baseLat, provider.baseLng, b.address.lat, b.address.lng),
            address: maskAddressForProvider(b.address, b.status),
          })),
        };
      }
    );

    if (!result) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[GET /api/v1/provider/bookings]", err);
    return NextResponse.json({ error: "Gagal memuat daftar orderan mitra." }, { status: 500 });
  }
}
