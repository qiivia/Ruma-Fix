import { NextResponse } from "next/server";
import { BookingStatus, EscrowStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionPayload, AuthError } from "@/modules/auth/session";
import { invalidateBookingCaches } from "@/lib/cache";
import { syncHomeAssetAfterBookingCompleted } from "@/modules/home-health/service";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await getSessionPayload();
    if (!payload) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk mengonfirmasi penyelesaian." },
        { status: 401 }
      );
    }
    const { id } = await context.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, username: true, fullName: true } },
        payment: true,
        provider: true,
        serviceItem: { include: { category: true } },
        evidences: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    if (booking.customerId !== payload.userId) {
      if (booking.provider.userId === payload.userId) {
        return NextResponse.json(
          {
            error: `Saat ini Anda masuk sebagai akun Mitra. Beralih ke akun Pelanggan (${booking.customer.fullName}) untuk mengonfirmasi penyelesaian pesanan.`,
            code: "SWITCH_TO_CUSTOMER",
            customerUsername: booking.customer.username,
          },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: "Konfirmasi penyelesaian hanya dapat dilakukan oleh akun pemesan." },
        { status: 403 }
      );
    }

    if (booking.status === BookingStatus.COMPLETED) {
      return NextResponse.json({
        ok: true,
        alreadyCompleted: true,
        status: BookingStatus.COMPLETED,
        warrantyExpiresAt: booking.warrantyExpiresAt,
        pointsAwarded: 0,
      });
    }

    if (booking.status !== BookingStatus.INSPECTION) {
      return NextResponse.json(
        { error: "Konfirmasi selesai hanya tersedia setelah mitra meminta pengecekan hasil." },
        { status: 400 }
      );
    }

    const now = new Date();
    const warrantyExpiresAt = new Date(
      now.getTime() + (booking.warrantyDays || 7) * 86400_000
    );
    const isCod = booking.paymentMethod === "CASH";
    const netToProvider = Math.max(
      0,
      booking.basePrice + booking.approvedAddonsTotal - booking.commissionAmount
    );

    const beforeEvidence = booking.evidences.find((e) => e.phase === "BEFORE");
    const afterEvidence = booking.evidences.find((e) => e.phase === "AFTER");

    await prisma.$transaction(
      async (tx) => {
        await Promise.all([
          tx.booking.update({
            where: { id },
            data: {
              status: BookingStatus.COMPLETED,
              warrantyExpiresAt,
            },
          }),
          booking.payment
            ? tx.payment.update({
                where: { bookingId: id },
                data: {
                  escrowStatus: isCod
                    ? EscrowStatus.COD_SETTLED
                    : EscrowStatus.RELEASED_TO_PROVIDER,
                  paidAt: booking.payment.paidAt || now,
                  releasedAt: now,
                },
              })
            : Promise.resolve(),
          tx.providerProfile.update({
            where: { id: booking.providerId },
            data: {
              completedJobsCount: { increment: 1 },
              commissionWaiverRemaining:
                booking.provider.commissionWaiverRemaining > 0
                  ? { decrement: 1 }
                  : undefined,
              walletEscrowBalance: isCod
                ? undefined
                : { decrement: Math.min(booking.provider.walletEscrowBalance, netToProvider) },
              walletAvailableBalance: isCod
                ? undefined
                : { increment: netToProvider },
            },
          }),
          tx.user.update({
            where: { id: booking.customerId },
            data: { loyaltyPoints: { increment: 50 } },
          }),
          tx.bookingStatusLog.create({
            data: {
              bookingId: id,
              fromStatus: BookingStatus.INSPECTION,
              toStatus: BookingStatus.COMPLETED,
              actorId: booking.customerId,
              actorRole: "CUSTOMER",
              note: isCod
                ? "Pelanggan mengonfirmasi hasil kerja & pembayaran COD tuntas. Garansi 7 hari aktif."
                : "Pelanggan mengonfirmasi hasil kerja. Dana Escrow dicairkan ke mitra & garansi 7 hari aktif.",
            },
          }),
          beforeEvidence && afterEvidence
            ? tx.portfolioItem.create({
                data: {
                  providerId: booking.providerId,
                  bookingId: booking.id,
                  categoryId: booking.serviceItem.categoryId,
                  title: `${booking.serviceItem.name} (${booking.bookingCode})`,
                  description:
                    "Dokumentasi otomatis Sebelum & Sesudah dari pesanan selesai terverifikasi.",
                  beforeImageUrl: beforeEvidence.imageUrl,
                  afterImageUrl: afterEvidence.imageUrl,
                  isAutoFromBooking: true,
                },
              })
            : Promise.resolve(),
          tx.notification.createMany({
            data: [
              {
                userId: booking.customerId,
                kind: "garansi",
                title: "Pesanan Tuntas & Garansi Aktif",
                body: `Garansi 7 hari untuk ${booking.serviceItem.name} aktif. Anda juga mendapat +50 poin! Beri ulasan untuk ${booking.provider.workshopName}.`,
                targetUrl: `/ulasan/${booking.id}`,
              },
              {
                userId: booking.provider.userId,
                kind: "bayar",
                title: isCod ? "Pesanan COD Tuntas!" : "Dana Escrow Cair!",
                body: isCod
                  ? `Pelanggan mengonfirmasi ${booking.serviceItem.name}. Dokumentasi otomatis ditambahkan ke portofolio Bengkel Digital.`
                  : `Dana bersih Rp${netToProvider.toLocaleString("id-ID")} masuk ke saldo siap tarik Anda. Portofolio Bengkel Digital diperbarui otomatis.`,
                targetUrl: `/mitra/keuangan`,
              },
            ],
          }),
        ]);
      },
      { maxWait: 10_000, timeout: 15_000 }
    );

    // Update Home Health Log without failing confirmation if asset sync has an issue
    try {
      await syncHomeAssetAfterBookingCompleted({
        userId: booking.customerId,
        addressId: booking.addressId,
        categoryId: booking.serviceItem.categoryId,
        serviceName: booking.serviceItem.name,
      });
    } catch (syncErr) {
      console.error("[confirm-completion] homeAsset sync warning:", syncErr);
    }

    invalidateBookingCaches({
      bookingId: booking.id,
      customerId: booking.customerId,
      providerUserId: booking.provider.userId,
      providerId: booking.providerId,
    });

    return NextResponse.json({
      ok: true,
      status: BookingStatus.COMPLETED,
      warrantyExpiresAt,
      pointsAwarded: 50,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/bookings/:id/confirm-completion]", err);
    return NextResponse.json(
      { error: "Gagal mengonfirmasi penyelesaian pesanan." },
      { status: 500 }
    );
  }
}
