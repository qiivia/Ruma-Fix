import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionPayload, AuthError } from "@/modules/auth/session";
import { getOrSetCache } from "@/lib/cache";
import { safeJsonParse } from "@/lib/format";
import {
  mapBookingStatusToStageIndex,
  maskAddressForProvider,
} from "@/modules/booking-escrow/service";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await getSessionPayload();
    if (!payload) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk melihat pesanan." },
        { status: 401 }
      );
    }
    const { id } = await context.params;

    const booking = await getOrSetCache(`booking:${id}`, 10_000, () =>
      prisma.booking.findUnique({
        where: { id },
        include: {
          customer: {
            select: { id: true, username: true, fullName: true, phone: true, district: true },
          },
          provider: {
            include: {
              user: { select: { id: true, fullName: true, phone: true } },
            },
          },
          serviceItem: {
            include: {
              category: {
                select: {
                  id: true,
                  slug: true,
                  name: true,
                  themeBg: true,
                  themeFg: true,
                  safetyNotice: true,
                },
              },
            },
          },
          address: true,
          payment: true,
          addons: { orderBy: { createdAt: "desc" } },
          evidences: { orderBy: { createdAt: "asc" } },
          statusLogs: { orderBy: { createdAt: "asc" } },
          review: true,
          warrantyClaims: { orderBy: { createdAt: "desc" } },
        },
      })
    );

    if (!booking) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const isCustomer = booking.customerId === payload.userId;
    const isProvider = booking.provider.userId === payload.userId;
    if (!isCustomer && !isProvider) {
      return NextResponse.json(
        { error: "Anda tidak berhak melihat pesanan ini." },
        { status: 403 }
      );
    }

    const addressForViewer = isProvider
      ? maskAddressForProvider(booking.address, booking.status)
      : { ...booking.address, pinUnlocked: true };

    return NextResponse.json({
      booking: {
        ...booking,
        intakePhotos: safeJsonParse<string[]>(booking.intakePhotosJson, []),
        address: addressForViewer,
        stageIndex: mapBookingStatusToStageIndex(booking.status),
        viewerRole: isProvider && !isCustomer ? "PROVIDER" : "CUSTOMER",
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[GET /api/v1/bookings/:id]", err);
    return NextResponse.json({ error: "Gagal memuat detail pesanan." }, { status: 500 });
  }
}
