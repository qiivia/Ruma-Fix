import { NextResponse } from "next/server";
import { z } from "zod";
import { AddonStatus, BookingStatus, EscrowStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { invalidateBookingCaches } from "@/lib/cache";
import { validateStatusTransition } from "@/modules/booking-escrow/service";

const actionSchema = z.object({
  nextStatus: z.enum([
    "SCHEDULED",
    "ON_THE_WAY",
    "IN_PROGRESS",
    "INSPECTION",
    "CANCELLED",
  ]),
  note: z.string().max(240).optional(),
});

const STAGE_MESSAGES: Record<string, { title: string; body: string }> = {
  SCHEDULED: {
    title: "Pesanan Diterima Teknisi!",
    body: "Teknisi telah mengonfirmasi pesanan dan mengunci jadwal kunjungan Anda.",
  },
  ON_THE_WAY: {
    title: "Teknisi Menuju Lokasi",
    body: "Teknisi sedang dalam perjalanan menuju alamat rumah Anda. Pantau di halaman Lacak.",
  },
  IN_PROGRESS: {
    title: "Pekerjaan Sedang Berlangsung",
    body: "Teknisi telah tiba di lokasi dan memulai perawatan sesuai SOP.",
  },
  INSPECTION: {
    title: "Pekerjaan Selesai — Silakan Cek Hasil!",
    body: "Foto bukti Before–After telah diunggah. Periksa hasil kerja dan klik Konfirmasi Selesai untuk mengaktifkan garansi 7 hari.",
  },
  CANCELLED: {
    title: "Pesanan Dibatalkan Mitra",
    body: "Mitra tidak dapat menerima pesanan ini. Dana escrow Anda (bila non-tunai) dikembalikan 100%.",
  },
};

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Aksi status tidak valid." }, { status: 400 });
    }

    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    const booking = await prisma.booking.findFirst({
      where: { id, providerId: provider.id },
      include: { evidences: true, addons: true, payment: true },
    });
    if (!booking) {
      return NextResponse.json({ error: "Order tidak ditemukan." }, { status: 404 });
    }

    const nextStatus = parsed.data.nextStatus as BookingStatus;
    const hasBeforePhoto = booking.evidences.some((e) => e.phase === "BEFORE");
    const hasAfterPhoto = booking.evidences.some((e) => e.phase === "AFTER");
    const hasPendingAddon = booking.addons.some(
      (a) => a.status === AddonStatus.PENDING_APPROVAL
    );

    const check = validateStatusTransition({
      from: booking.status,
      to: nextStatus,
      hasBeforePhoto,
      hasAfterPhoto,
      hasPendingAddon,
    });

    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const autoReleaseAt =
      nextStatus === BookingStatus.INSPECTION
        ? new Date(Date.now() + 24 * 3600_000)
        : undefined;

    const wasHeldInEscrow =
      nextStatus === BookingStatus.CANCELLED &&
      booking.payment?.escrowStatus === EscrowStatus.HELD_IN_ESCROW;
    const heldNet = Math.max(0, booking.basePrice - booking.commissionAmount);

    await prisma.$transaction([
      prisma.booking.update({
        where: { id: booking.id },
        data: {
          status: nextStatus,
          ...(autoReleaseAt ? { autoReleaseAt } : {}),
        },
      }),
      ...(wasHeldInEscrow
        ? [
            prisma.payment.update({
              where: { bookingId: booking.id },
              data: { escrowStatus: EscrowStatus.REFUNDED },
            }),
            prisma.providerProfile.update({
              where: { id: provider.id },
              data: {
                walletEscrowBalance: {
                  decrement: Math.min(provider.walletEscrowBalance, heldNet),
                },
              },
            }),
          ]
        : []),
      prisma.bookingStatusLog.create({
        data: {
          bookingId: booking.id,
          fromStatus: booking.status,
          toStatus: nextStatus,
          actorId: user.id,
          actorRole: "PROVIDER",
          note: parsed.data.note?.trim() || STAGE_MESSAGES[nextStatus]?.body,
        },
      }),
      prisma.notification.create({
        data: {
          userId: booking.customerId,
          kind: "order",
          title: STAGE_MESSAGES[nextStatus]?.title || "Update Pesanan",
          body: STAGE_MESSAGES[nextStatus]?.body || `Status pesanan berubah ke ${nextStatus}.`,
          targetUrl: `/lacak/${booking.id}`,
        },
      }),
    ]);

    invalidateBookingCaches({
      bookingId: booking.id,
      customerId: booking.customerId,
      providerUserId: user.id,
      providerId: provider.id,
    });

    return NextResponse.json({ ok: true, status: nextStatus });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/provider/bookings/:id/action]", err);
    return NextResponse.json({ error: "Gagal memperbarui tahap pekerjaan." }, { status: 500 });
  }
}
