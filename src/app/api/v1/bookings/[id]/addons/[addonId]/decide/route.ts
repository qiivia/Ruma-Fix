import { NextResponse } from "next/server";
import { z } from "zod";
import { AddonStatus, EscrowStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionPayload, AuthError } from "@/modules/auth/session";
import { invalidateBookingCaches } from "@/lib/cache";
import { formatRupiah } from "@/lib/format";

const decideSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  customerNote: z.string().max(240).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string; addonId: string }> }
) {
  try {
    const payload = await getSessionPayload();
    if (!payload) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
    }
    const { id, addonId } = await context.params;
    const body = await req.json();
    const parsed = decideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Keputusan tidak valid." }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: { select: { username: true, fullName: true } },
        provider: true,
        payment: true,
      },
    });
    if (!booking) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    if (booking.customerId !== payload.userId) {
      if (booking.provider.userId === payload.userId) {
        return NextResponse.json(
          {
            error: `Persetujuan biaya tambahan dilakukan oleh akun Pelanggan (${booking.customer.fullName}).`,
            code: "SWITCH_TO_CUSTOMER",
            customerUsername: booking.customer.username,
          },
          { status: 403 }
        );
      }
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const addon = await prisma.bookingAddon.findFirst({
      where: { id: addonId, bookingId: id },
    });
    if (!addon || addon.status !== AddonStatus.PENDING_APPROVAL) {
      return NextResponse.json(
        { error: "Pengajuan Add-On tidak ditemukan atau sudah diputuskan." },
        { status: 400 }
      );
    }

    const approved = parsed.data.decision === "APPROVED";

    await prisma.$transaction(async (tx) => {
      await tx.bookingAddon.update({
        where: { id: addonId },
        data: {
          status: approved ? AddonStatus.APPROVED : AddonStatus.REJECTED,
          customerNote: parsed.data.customerNote?.trim() || null,
          decidedAt: new Date(),
        },
      });

      if (approved) {
        await tx.booking.update({
          where: { id },
          data: {
            approvedAddonsTotal: { increment: addon.amount },
            totalPrice: { increment: addon.amount },
          },
        });

        if (booking.payment) {
          await tx.payment.update({
            where: { bookingId: id },
            data: { amount: { increment: addon.amount } },
          });
        }

        if (booking.payment?.escrowStatus === EscrowStatus.HELD_IN_ESCROW) {
          await tx.providerProfile.update({
            where: { id: booking.providerId },
            data: { walletEscrowBalance: { increment: addon.amount } },
          });
        }
      }

      await tx.notification.create({
        data: {
          userId: booking.provider.userId,
          kind: "addon",
          title: approved
            ? "Add-On Biaya Disetujui Pelanggan!"
            : "Add-On Biaya Ditolak Pelanggan",
          body: approved
            ? `Pelanggan menyetujui "${addon.title}" (+${formatRupiah(addon.amount)}). Anda dapat melanjutkan pengerjaan.`
            : `Pelanggan menolak pengajuan "${addon.title}". Lanjutkan pengerjaan sesuai paket awal.`,
          targetUrl: `/mitra/orderan`,
        },
      });
    }, { maxWait: 10_000, timeout: 15_000 });

    invalidateBookingCaches({
      bookingId: booking.id,
      customerId: booking.customerId,
      providerUserId: booking.provider.userId,
      providerId: booking.providerId,
    });

    return NextResponse.json({ ok: true, decision: parsed.data.decision });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/bookings/:id/addons/:addonId/decide]", err);
    return NextResponse.json({ error: "Gagal memproses keputusan Add-On." }, { status: 500 });
  }
}
