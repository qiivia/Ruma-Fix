import { NextResponse } from "next/server";
import { z } from "zod";
import { EvidencePhase } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { invalidateBookingCaches } from "@/lib/cache";

const evidenceSchema = z.object({
  phase: z.enum(["BEFORE", "AFTER"]),
  imageUrl: z.string().min(5, "Foto bukti wajib dilampirkan"),
  caption: z.string().max(180).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = evidenceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data bukti foto tidak valid." },
        { status: 400 }
      );
    }

    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    const booking = await prisma.booking.findFirst({
      where: { id, providerId: provider.id },
    });
    if (!booking) {
      return NextResponse.json({ error: "Order tidak ditemukan." }, { status: 404 });
    }

    const evidence = await prisma.bookingEvidence.create({
      data: {
        bookingId: booking.id,
        phase: parsed.data.phase as EvidencePhase,
        imageUrl: parsed.data.imageUrl,
        caption:
          parsed.data.caption?.trim() ||
          (parsed.data.phase === "BEFORE"
            ? "Dokumentasi kondisi sebelum dikerjakan"
            : "Dokumentasi hasil sesudah dikerjakan"),
        uploadedById: user.id,
      },
    });

    invalidateBookingCaches({
      bookingId: booking.id,
      customerId: booking.customerId,
      providerUserId: user.id,
    });

    return NextResponse.json({ evidence }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/provider/bookings/:id/evidences]", err);
    return NextResponse.json({ error: "Gagal menyimpan foto bukti." }, { status: 500 });
  }
}
