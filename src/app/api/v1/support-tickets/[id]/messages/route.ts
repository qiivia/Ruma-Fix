import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";

const msgSchema = z.object({
  content: z.string().min(1).max(800),
});

function buildCsAutoReply(userText: string, ticketNumber: string): string {
  const q = userText.toLowerCase();
  if (/(kapan|lama|selesai|estimasi)/i.test(q)) {
    return `Untuk tiket ${ticketNumber}, estimasi penyelesaian klaim adalah 1×24 jam kerja. Kami sedang berkoordinasi dengan teknisi agar jadwal kunjungan ulang segera dikirim ke notifikasi Anda.`;
  }
  if (/(foto|bukti|kirim|lampir)/i.test(q)) {
    return "Anda dapat mengunggah foto bukti langsung lewat tombol kamera di halaman Lacak Pesanan atau tulis detail titik kendala di sini agar langsung kami teruskan ke mitra.";
  }
  if (/(ganti teknisi|tukar|refund|kembali)/i.test(q)) {
    return "Baik, permintaan penggantian teknisi atau peninjauan pengembalian dana escrow sudah kami catat di tiket ini. Tim mediator akan memverifikasi foto Before–After dan menghubungi Anda maksimal 2 jam lagi.";
  }
  return `Terima kasih atas konfirmasinya pada tiket ${ticketNumber}. Pesan Anda sudah diterima tim CS RawatRumah dan sedang kami tindak lanjuti.`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const ticket = await prisma.supportTicket.findFirst({
      where: { id, userId: user.id },
      include: {
        booking: {
          include: {
            serviceItem: { select: { name: true } },
            provider: { select: { workshopName: true } },
          },
        },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!ticket) {
      return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ ticket });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memuat percakapan CS." }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();
    const parsed = msgSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pesan tidak boleh kosong." }, { status: 400 });
    }

    const ticket = await prisma.supportTicket.findFirst({
      where: { id, userId: user.id },
    });
    if (!ticket) {
      return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 });
    }

    const userMsg = await prisma.supportMessage.create({
      data: {
        ticketId: ticket.id,
        senderRole: "USER",
        senderName: user.fullName,
        content: parsed.data.content.trim(),
      },
    });

    const csReply = await prisma.supportMessage.create({
      data: {
        ticketId: ticket.id,
        senderRole: "CS_ADMIN",
        senderName: "CS RawatRumah",
        content: buildCsAutoReply(parsed.data.content, ticket.ticketNumber),
      },
    });

    await prisma.supportTicket.update({
      where: { id: ticket.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ userMessage: userMsg, csReply }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal mengirim pesan CS." }, { status: 500 });
  }
}
