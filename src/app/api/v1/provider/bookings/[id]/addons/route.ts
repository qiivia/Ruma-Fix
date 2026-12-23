import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { invalidateBookingCaches } from "@/lib/cache";
import { formatRupiah } from "@/lib/format";

const addonSchema = z.object({
  title: z.string().min(3, "Nama komponen/pekerjaan tambahan minimal 3 karakter").max(100),
  description: z.string().min(5, "Jelaskan alasan biaya tambahan").max(300),
  amount: z.number().int().min(5000, "Minimal Rp5.000").max(5000000),
  proofImageUrl: z.string().min(5, "Foto bukti komponen wajib dilampirkan"),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = addonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pengajuan Add-On tidak valid." },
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
    if (booking.status !== BookingStatus.IN_PROGRESS) {
      return NextResponse.json(
        { error: "Pengajuan Add-On hanya bisa dikirim saat pekerjaan sedang berlangsung (IN_PROGRESS)." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const addon = await prisma.$transaction(async (tx) => {
      const created = await tx.bookingAddon.create({
        data: {
          bookingId: booking.id,
          title: d.title.trim(),
          description: d.description.trim(),
          amount: d.amount,
          proofImageUrl: d.proofImageUrl,
        },
      });

      await tx.notification.create({
        data: {
          userId: booking.customerId,
          kind: "addon",
          title: "Persetujuan Biaya Tambahan (Add-On)",
          body: `${provider.workshopName} mengajukan tambahan "${d.title}" sebesar ${formatRupiah(d.amount)}. Buka halaman Lacak untuk melihat foto bukti dan klik Setuju/Tolak.`,
          targetUrl: `/lacak/${booking.id}`,
        },
      });

      return created;
    });

    invalidateBookingCaches({
      bookingId: booking.id,
      customerId: booking.customerId,
      providerUserId: user.id,
    });

    return NextResponse.json({ addon }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/provider/bookings/:id/addons]", err);
    return NextResponse.json({ error: "Gagal mengajukan Add-On biaya." }, { status: 500 });
  }
}
