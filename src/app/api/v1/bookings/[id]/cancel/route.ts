import { NextResponse } from "next/server";
import { BookingStatus, EscrowStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { invalidateBookingCaches } from "@/lib/cache";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { payment: true, provider: true },
    });

    if (!booking || booking.customerId !== user.id) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const cancellable: BookingStatus[] = [
      BookingStatus.PENDING_PAYMENT,
      BookingStatus.PAID_WAITING_CONFIRM,
      BookingStatus.SCHEDULED,
    ];
    if (!cancellable.includes(booking.status)) {
      return NextResponse.json(
        { error: "Pesanan yang sedang dikerjakan atau sudah selesai tidak bisa dibatalkan langsung. Hubungi CS RawatRumah." },
        { status: 400 }
      );
    }

    const wasHeldInEscrow =
      booking.payment?.escrowStatus === EscrowStatus.HELD_IN_ESCROW;
    const heldNet = Math.max(0, booking.basePrice - booking.commissionAmount);

    await prisma.$transaction([
      prisma.booking.update({
        where: { id },
        data: { status: BookingStatus.CANCELLED },
      }),
      prisma.payment.update({
        where: { bookingId: id },
        data: {
          escrowStatus: wasHeldInEscrow
            ? EscrowStatus.REFUNDED
            : booking.payment?.escrowStatus || EscrowStatus.UNPAID,
        },
      }),
      ...(wasHeldInEscrow
        ? [
            prisma.providerProfile.update({
              where: { id: booking.providerId },
              data: {
                walletEscrowBalance: {
                  decrement: Math.min(booking.provider.walletEscrowBalance, heldNet),
                },
              },
            }),
          ]
        : []),
      prisma.bookingStatusLog.create({
        data: {
          bookingId: id,
          fromStatus: booking.status,
          toStatus: BookingStatus.CANCELLED,
          actorId: user.id,
          actorRole: "CUSTOMER",
          note:
            (typeof body.reason === "string" && body.reason.trim()) ||
            (wasHeldInEscrow
              ? "Dibatalkan pelanggan. Dana Escrow dikembalikan 100%."
              : "Dibatalkan oleh pelanggan."),
        },
      }),
    ]);

    invalidateBookingCaches({
      bookingId: booking.id,
      customerId: booking.customerId,
      providerUserId: booking.provider.userId,
      providerId: booking.providerId,
    });

    return NextResponse.json({
      ok: true,
      refunded: wasHeldInEscrow,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal membatalkan pesanan." }, { status: 500 });
  }
}
