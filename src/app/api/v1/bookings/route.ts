import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus, PaymentMethod, EscrowStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, getSessionPayload, AuthError } from "@/modules/auth/session";
import { getOrSetCache, invalidateBookingCaches } from "@/lib/cache";
import { generateBookingCode, formatRupiah } from "@/lib/format";
import {
  calculateBookingPricing,
  initialEscrowStatusForMethod,
} from "@/modules/booking-escrow/service";

const createBookingSchema = z.object({
  providerId: z.string().min(1),
  serviceItemId: z.string().min(1),
  addressId: z.string().min(1),
  dwellingType: z.enum(["RUMAH", "KOS", "APARTEMEN", "RUKO"]).default("RUMAH"),
  unitEstimate: z.string().max(120).optional(),
  customerNotes: z.string().max(500).optional(),
  intakePhotos: z.array(z.string()).max(4).optional(),
  scheduledDate: z.string().min(2).max(40),
  scheduledSlot: z.string().min(2).max(40),
  paymentMethod: z.enum(["QRIS", "VA_BCA", "EWALLET", "CASH"]).default("QRIS"),
  promoCode: z.string().optional(),
  redeemPoints: z.boolean().optional(),
});

export async function GET(req: Request) {
  try {
    const payload = await getSessionPayload();
    if (!payload) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") || "all";

    let statusFilter: BookingStatus[] | undefined;
    if (filter === "run") {
      statusFilter = [
        BookingStatus.PENDING_PAYMENT,
        BookingStatus.PAID_WAITING_CONFIRM,
        BookingStatus.SCHEDULED,
        BookingStatus.ON_THE_WAY,
        BookingStatus.IN_PROGRESS,
        BookingStatus.INSPECTION,
      ];
    } else if (filter === "done") {
      statusFilter = [BookingStatus.COMPLETED];
    } else if (filter === "cancelled") {
      statusFilter = [BookingStatus.CANCELLED, BookingStatus.DISPUTED];
    }

    const result = await getOrSetCache(
      `bookings:${payload.userId}:${filter}`,
      15_000,
      async () => {
        const bookings = await prisma.booking.findMany({
          where: {
            customerId: payload.userId,
            ...(statusFilter ? { status: { in: statusFilter } } : {}),
          },
          include: {
            provider: {
              select: {
                id: true,
                workshopName: true,
                avgRating: true,
                district: true,
                kycStatus: true,
              },
            },
            serviceItem: {
              select: {
                id: true,
                name: true,
                unitLabel: true,
                category: {
                  select: { slug: true, name: true, themeBg: true, themeFg: true },
                },
              },
            },
            address: {
              select: {
                id: true,
                label: true,
                district: true,
                city: true,
                fullAddress: true,
              },
            },
            payment: {
              select: {
                id: true,
                method: true,
                escrowStatus: true,
                amount: true,
              },
            },
            review: {
              select: { id: true, rating: true },
            },
            addons: {
              select: { id: true, status: true, title: true, amount: true },
              orderBy: { createdAt: "desc" },
            },
          },
          orderBy: { createdAt: "desc" },
        });

        const totalSpent = bookings
          .filter((b) => b.status !== "CANCELLED")
          .reduce((acc, b) => acc + b.totalPrice, 0);

        return { bookings, totalSpent };
      }
    );

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[GET /api/v1/bookings]", err);
    return NextResponse.json({ error: "Gagal memuat daftar pesanan." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pesanan tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const [ps, address] = await Promise.all([
      prisma.providerService.findUnique({
        where: {
          providerId_serviceItemId: {
            providerId: d.providerId,
            serviceItemId: d.serviceItemId,
          },
        },
        include: { provider: true, serviceItem: true },
      }),
      prisma.address.findFirst({
        where: { id: d.addressId, userId: user.id },
      }),
    ]);

    if (!ps || !ps.isActive) {
      return NextResponse.json(
        { error: "Layanan tidak tersedia pada mitra ini." },
        { status: 404 }
      );
    }
    if (!address) {
      return NextResponse.json(
        { error: "Alamat kunjungan tidak ditemukan." },
        { status: 404 }
      );
    }

    let promoDiscount = 0;
    let appliedPromo: string | null = null;
    if (d.promoCode?.trim()) {
      const code = d.promoCode.trim().toUpperCase();
      const promo = await prisma.promo.findUnique({ where: { code } });
      if (
        promo &&
        promo.isActive &&
        promo.expiresAt > new Date() &&
        ps.price >= promo.minOrderAmount
      ) {
        promoDiscount = promo.discountAmount;
        appliedPromo = promo.code;
      }
    }

    const quote = calculateBookingPricing({
      basePrice: ps.price,
      promoDiscount,
      pointsToRedeem: d.redeemPoints ? user.loyaltyPoints : 0,
      availableUserPoints: user.loyaltyPoints,
      providerCommissionWaiverRemaining: ps.provider.commissionWaiverRemaining,
    });

    const isCod = d.paymentMethod === "CASH";
    const initialStatus = isCod
      ? BookingStatus.PAID_WAITING_CONFIRM
      : BookingStatus.PENDING_PAYMENT;
    const bookingCode = generateBookingCode();
    const expiresAt = new Date(Date.now() + 15 * 60_000);
    const vaNo =
      d.paymentMethod === "VA_BCA"
        ? `8077 0812 ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`
        : null;

    const booking = await prisma.$transaction(async (tx) => {
      if (quote.pointsRedeemed > 0) {
        await tx.user.update({
          where: { id: user.id },
          data: { loyaltyPoints: { decrement: quote.pointsRedeemed } },
        });
      }

      const created = await tx.booking.create({
        data: {
          bookingCode,
          customerId: user.id,
          providerId: ps.providerId,
          serviceItemId: ps.serviceItemId,
          addressId: address.id,
          dwellingType: d.dwellingType,
          unitEstimate: d.unitEstimate?.trim() || null,
          customerNotes: d.customerNotes?.trim() || null,
          intakePhotosJson: JSON.stringify(d.intakePhotos || []),
          scheduledDate: d.scheduledDate,
          scheduledSlot: d.scheduledSlot,
          status: initialStatus,
          basePrice: quote.basePrice,
          platformFee: quote.platformFee,
          commissionRate: quote.commissionRate,
          commissionAmount: quote.commissionAmount,
          discountAmount: quote.discountAmount,
          pointsRedeemed: quote.pointsRedeemed,
          promoCode: appliedPromo,
          totalPrice: quote.totalPrice,
          paymentMethod: d.paymentMethod as PaymentMethod,
          addressPinUnlockedAt: isCod ? new Date() : null,
          warrantyDays: ps.warrantyDays || 7,
        },
        include: {
          provider: true,
          serviceItem: true,
          address: true,
        },
      });

      await tx.payment.create({
        data: {
          bookingId: created.id,
          method: d.paymentMethod as PaymentMethod,
          amount: quote.totalPrice,
          escrowStatus: initialEscrowStatusForMethod(d.paymentMethod as PaymentMethod),
          transactionCode: `TX-${bookingCode}`,
          virtualAccountNo: vaNo,
          expiresAt,
        },
      });

      await tx.bookingStatusLog.create({
        data: {
          bookingId: created.id,
          fromStatus: null,
          toStatus: initialStatus,
          actorId: user.id,
          actorRole: "CUSTOMER",
          note: isCod
            ? "Pesanan COD (Bayar Tunai di Tempat) dibuat & diteruskan ke mitra."
            : `Pesanan dibuat via ${d.paymentMethod}. Menunggu pembayaran ${formatRupiah(quote.totalPrice)}.`,
        },
      });

      if (isCod) {
        await tx.notification.create({
          data: {
            userId: ps.provider.userId,
            kind: "order",
            title: "Pesanan Baru Masuk (COD)!",
            body: `${user.fullName} memesan ${ps.serviceItem.name} (${d.scheduledDate}, ${d.scheduledSlot}) · ${formatRupiah(quote.totalPrice)} Tunai di Tempat.`,
            targetUrl: `/mitra/orderan`,
          },
        });
      }

      return created;
    });

    invalidateBookingCaches({
      bookingId: booking.id,
      customerId: user.id,
      providerUserId: ps.provider.userId,
      providerId: ps.providerId,
    });

    return NextResponse.json(
      {
        booking,
        nextUrl: isCod ? `/lacak/${booking.id}` : `/pembayaran/${booking.id}`,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/bookings]", err);
    return NextResponse.json({ error: "Gagal membuat pesanan." }, { status: 500 });
  }
}
