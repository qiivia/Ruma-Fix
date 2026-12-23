import { NextResponse } from "next/server";
import { z } from "zod";
import { TicketKind, TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";

const createTicketSchema = z.object({
  subject: z.string().min(4).max(120),
  message: z.string().min(4).max(600),
  kind: z.enum(["WARRANTY_CLAIM", "AI_ESCALATION", "DISPUTE", "GENERAL"]).default("GENERAL"),
  bookingId: z.string().optional(),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const tickets = await prisma.supportTicket.findMany({
      where: { userId: user.id },
      include: {
        booking: {
          select: {
            bookingCode: true,
            serviceItem: { select: { name: true } },
            provider: { select: { workshopName: true } },
          },
        },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ tickets });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memuat daftar tiket CS." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = createTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tiket tidak valid." },
        { status: 400 }
      );
    }

    const ticketNumber = `#${Math.floor(1100 + Math.random() * 8800)}`;
    const ticket = await prisma.supportTicket.create({
      data: {
        ticketNumber,
        userId: user.id,
        bookingId: parsed.data.bookingId || null,
        subject: parsed.data.subject.trim(),
        kind: parsed.data.kind as TicketKind,
        status: TicketStatus.IN_PROGRESS,
        messages: {
          create: [
            {
              senderRole: "USER",
              senderName: user.fullName,
              content: parsed.data.message.trim(),
            },
            {
              senderRole: "CS_ADMIN",
              senderName: "CS RawatRumah",
              content: `Halo ${user.fullName}, terima kasih telah menghubungi RawatRumah. Tiket ${ticketNumber} sudah diterima dan sedang diproses oleh tim CS kami.`,
            },
          ],
        },
      },
      include: { messages: true },
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal membuat tiket CS." }, { status: 500 });
  }
}
