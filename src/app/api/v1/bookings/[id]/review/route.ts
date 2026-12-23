import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { invalidateCache } from "@/lib/cache";
import { requireAuth, AuthError } from "@/modules/auth/session";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  tags: z.array(z.string()).max(8).default([]),
  comment: z.string().max(600).optional(),
  mediaUrls: z.array(z.string()).max(4).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth(["CUSTOMER"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Ulasan tidak valid." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { review: true, provider: true },
    });

    if (!booking || booking.customerId !== user.id) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    if (booking.review) {
      return NextResponse.json({ error: "Anda sudah memberikan ulasan untuk pesanan ini." }, { status: 409 });
    }

    const d = parsed.data;
    const bonusPoints = (d.mediaUrls?.length || 0) > 0 ? 40 : 20;

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          bookingId: booking.id,
          customerId: user.id,
          providerId: booking.providerId,
          rating: d.rating,
          tagsJson: JSON.stringify(d.tags),
          comment: d.comment?.trim() || null,
          mediaUrlsJson: JSON.stringify(d.mediaUrls || []),
        },
      });

      // Incrementally update provider aggregate rating accurately
      const prevCount = booking.provider.reviewCount;
      const prevAvg = booking.provider.avgRating;
      const nextCount = prevCount + 1;
      const nextAvg =
        Math.round(((prevAvg * prevCount + d.rating) / nextCount) * 100) / 100;

      await tx.providerProfile.update({
        where: { id: booking.providerId },
        data: {
          reviewCount: nextCount,
          avgRating: nextAvg,
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { loyaltyPoints: { increment: bonusPoints } },
      });

      await tx.notification.create({
        data: {
          userId: booking.provider.userId,
          kind: "ulasan",
          title: `Ulasan Baru ★${d.rating}`,
          body: `${user.fullName} memberi bintang ${d.rating}${d.comment ? `: "${d.comment.slice(0, 70)}"` : "."}`,
          targetUrl: `/mitra`,
        },
      });

      return created;
    });

    invalidateCache(`me:${user.id}`);
    invalidateCache(`provider:${booking.providerId}`);
    invalidateCache("match:cat:");

    return NextResponse.json({ review, bonusPoints }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[POST /api/v1/bookings/:id/review]", err);
    return NextResponse.json({ error: "Gagal mengirim ulasan." }, { status: 500 });
  }
}
