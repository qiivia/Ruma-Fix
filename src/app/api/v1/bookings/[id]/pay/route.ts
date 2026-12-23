import { NextResponse } from "next/server";
import { BookingStatus, EscrowStatus, PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { invalidateBookingCaches } from "@/lib/cache";
import { formatRupiah } from "@/lib/format";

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
      include: { payment: true, provider: true, serviceItem: true },
    });

    if (!booking || booking.customerId !== user.id) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    // Allow changing payment method while unpaid
    if (
      body.changeMethod &&
      booking.status === BookingStatus.PENDING_PAYMENT &&
      ["QRIS", "VA_BCA", "EWALLET", "CASH"].includes(body.changeMethod)
    ) {
      const nextMethod = body.changeMethod as PaymentMethod;
      if (nextMethod === PaymentMethod.CASH) {
        await prisma.$transaction([
          prisma.booking.update({
            where: { id },
            data: {
              paymentMethod: nextMethod,
              status: BookingStatus.PAID_WAITING_CONFIRM,
              addressPinUnlockedAt: new Date(),
            },
          }),
          prisma.payment.update({
            where: { bookingId: id },
            data: { method: nextMethod, escrowStatus: EscrowStatus.COD_PENDING },
          }),
          prisma.notification.create({
            data: {
              userId: booking.provider.userId,
              kind: "order",
              title: "Pesanan Baru Masuk (COD)!",
              body: `${user.fullName} memesan ${booking.serviceItem.name} (${booking.scheduledDate}, ${booking.scheduledSlot}).`,
              targetUrl: `/mitra/orderan`,
            },
          }),
        ]);
        invalidateBookingCaches({
          bookingId: booking.id,
          customerId: booking.customerId,
          providerUserId: booking.provider.userId,
          providerId: booking.providerId,
        });
        return NextResponse.json({ ok: true, status: BookingStatus.PAID_WAITING_CONFIRM, switchedToCod: true });
      }

      await prisma.$transaction([
        prisma.booking.update({
          where: { id },
          data: { paymentMethod: nextMethod },
        }),
        prisma.payment.update({
          where: { bookingId: id },
          data: {
            method: nextMethod,
            virtualAccountNo:
              nextMethod === PaymentMethod.VA_BCA
                ? `8077 0812 ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`
                : null,
          },
        }),
      ]);
      return NextResponse.json({ ok: true, method: nextMethod });
    }

    if (booking.status !== BookingStatus.PENDING_PAYMENT) {
      return NextResponse.json({ ok: true, alreadyPaid: true, status: booking.status });
    }

    const providerNet = Math.max(0, booking.basePrice - booking.commissionAmount);
    const now = new Date();

    await prisma.$transaction([
      prisma.booking.update({
        where: { id },
        data: {
          status: BookingStatus.PAID_WAITING_CONFIRM,
          addressPinUnlockedAt: now,
        },
      }),
      prisma.payment.update({
        where: { bookingId: id },
        data: {
          escrowStatus: EscrowStatus.HELD_IN_ESCROW,
          paidAt: now,
        },
      }),
      prisma.providerProfile.update({
        where: { id: booking.providerId },
        data: {
          walletEscrowBalance: { increment: providerNet },
        },
      }),
      prisma.bookingStatusLog.create({
        data: {
          bookingId: id,
          fromStatus: BookingStatus.PENDING_PAYMENT,
          toStatus: BookingStatus.PAID_WAITING_CONFIRM,
          actorId: user.id,
          actorRole: "CUSTOMER",
          note: `Pembayaran ${booking.paymentMethod} sebesar ${formatRupiah(booking.totalPrice)} lunas. Dana ditahan aman di Escrow & alamat dibuka ke teknisi.`,
        },
      }),
      prisma.notification.create({
        data: {
          userId: user.id,
          kind: "bayar",
          title: "Pembayaran Lunas (Escrow)",
          body: `${formatRupiah(booking.totalPrice)} diterima via ${booking.paymentMethod}. Dana ditahan aman sampai pekerjaan selesai.`,
          targetUrl: `/lacak/${booking.id}`,
        },
      }),
      prisma.notification.create({
        data: {
          userId: booking.provider.userId,
          kind: "order",
          title: "Pesanan Baru Masuk!",
          body: `${user.fullName} memesan ${booking.serviceItem.name} (${booking.scheduledDate}, ${booking.scheduledSlot}) · Escrow ${formatRupiah(booking.totalPrice)} Lunas.`,
          targetUrl: `/mitra/orderan`,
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
      status: BookingStatus.PAID_WAITING_CONFIRM,
      escrowStatus: EscrowStatus.HELD_IN_ESCROW,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/bookings/:id/pay]", err);
    return NextResponse.json({ error: "Gagal memproses pembayaran." }, { status: 500 });
  }
}
