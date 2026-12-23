import { NextResponse } from "next/server";
import { z } from "zod";
import { TicketKind, TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";

const claimSchema = z.object({
  reason: z.string().min(6, "Jelaskan kendala minimal 6 karakter").max(500),
  evidenceUrls: z.array(z.string()).max(4).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = claimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Keluhan garansi tidak valid." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { provider: true, serviceItem: true },
    });

    if (!booking || booking.customerId !== user.id) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const ticketNumber = `#${Math.floor(1100 + Math.random() * 8800)}`;

    const result = await prisma.$transaction(async (tx) => {
      const ticket = await tx.supportTicket.create({
        data: {
          ticketNumber,
          userId: user.id,
          bookingId: booking.id,
          subject: `Klaim Garansi: ${booking.serviceItem.name} (${booking.bookingCode})`,
          kind: TicketKind.WARRANTY_CLAIM,
          status: TicketStatus.IN_PROGRESS,
        },
      });

      await tx.supportMessage.createMany({
        data: [
          {
            ticketId: ticket.id,
            senderRole: "USER",
            senderName: user.fullName,
            content: parsed.data.reason.trim(),
          },
          {
            ticketId: ticket.id,
            senderRole: "CS_ADMIN",
            senderName: "CS RawatRumah",
            content: `Halo ${user.fullName}, klaim garansi ${ticketNumber} untuk pesanan ${booking.bookingCode} telah kami terima dan diteruskan ke ${booking.provider.workshopName}. Tim CS akan membantu penjadwalan perbaikan ulang tanpa biaya tambahan dalam 1×24 jam.`,
          },
        ],
      });

      const claim = await tx.warrantyClaim.create({
        data: {
          bookingId: booking.id,
          customerId: user.id,
          providerId: booking.providerId,
          reason: parsed.data.reason.trim(),
          evidenceUrlsJson: JSON.stringify(parsed.data.evidenceUrls || []),
          status: "IN_REVIEW",
          ticketId: ticket.id,
        },
      });

      await tx.notification.create({
        data: {
          userId: booking.provider.userId,
          kind: "garansi",
          title: `Klaim Garansi Masuk (${ticketNumber})`,
          body: `${user.fullName} mengajukan garansi untuk ${booking.serviceItem.name}: "${parsed.data.reason.slice(0, 70)}".`,
          targetUrl: `/mitra/orderan`,
        },
      });

      return { ticket, claim };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/bookings/:id/warranty-claim]", err);
    return NextResponse.json({ error: "Gagal mengajukan klaim garansi." }, { status: 500 });
  }
}
