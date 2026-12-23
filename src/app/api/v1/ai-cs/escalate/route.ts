import { NextResponse } from "next/server";
import { z } from "zod";
import { TicketKind, TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";

const escalateSchema = z.object({
  sessionId: z.string().optional(),
  bookingId: z.string().optional(),
  subject: z.string().min(4).max(120).optional(),
  summary: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = escalateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data eskalasi tidak valid." }, { status: 400 });
    }

    const d = parsed.data;
    let transcriptNote = d.summary?.trim() || "Permintaan bantuan lanjutan dari percakapan Tanya Rawat.";

    if (d.sessionId) {
      const session = await prisma.aiChatSession.findUnique({
        where: { id: d.sessionId },
        include: { messages: { orderBy: { createdAt: "desc" }, take: 4 } },
      });
      if (session && session.messages.length > 0) {
        const lastUserMsg = session.messages.find((m) => m.role === "USER");
        if (lastUserMsg) {
          transcriptNote = `Eskalasi dari Tanya Rawat: "${lastUserMsg.content}"`;
        }
      }
    }

    const ticketNumber = `#${Math.floor(1100 + Math.random() * 8800)}`;

    const ticket = await prisma.$transaction(async (tx) => {
      const created = await tx.supportTicket.create({
        data: {
          ticketNumber,
          userId: user.id,
          bookingId: d.bookingId || null,
          subject: d.subject?.trim() || "Bantuan CS RawatRumah (Eskalasi AI)",
          kind: TicketKind.AI_ESCALATION,
          status: TicketStatus.IN_PROGRESS,
        },
      });

      await tx.supportMessage.createMany({
        data: [
          {
            ticketId: created.id,
            senderRole: "USER",
            senderName: user.fullName,
            content: transcriptNote,
          },
          {
            ticketId: created.id,
            senderRole: "CS_ADMIN",
            senderName: "CS RawatRumah",
            content: `Halo ${user.fullName}, tiket ${ticketNumber} sudah terhubung dengan tim CS RawatRumah beserta ringkasan percakapan Anda dari Tanya Rawat. Silakan tambahkan detail atau bukti foto agar kami bantu tuntas.`,
          },
        ],
      });

      if (d.sessionId) {
        await tx.aiChatSession.update({
          where: { id: d.sessionId },
          data: { escalatedTicketId: created.id },
        });
      }

      await tx.notification.create({
        data: {
          userId: user.id,
          kind: "cs",
          title: `Tiket CS ${ticketNumber} Dibuka`,
          body: "CS RawatRumah telah menerima eskalasi Anda dan siap membantu.",
          targetUrl: `/chat-cs/${created.id}`,
        },
      });

      return created;
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/ai-cs/escalate]", err);
    return NextResponse.json({ error: "Gagal menghubungkan ke CS." }, { status: 500 });
  }
}
