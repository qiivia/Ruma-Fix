import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrSetCache } from "@/lib/cache";
import { safeJsonParse } from "@/lib/format";
import { haversineKm, estimateEtaMinutes, DISTRICT_COORDS } from "@/lib/geo";
import { computeBayesianRating } from "@/modules/matching-engine/scoring";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const lat = Number(searchParams.get("lat")) || DISTRICT_COORDS.Waru.lat;
    const lng = Number(searchParams.get("lng")) || DISTRICT_COORDS.Waru.lng;

    const provider = await getOrSetCache(`provider:${id}`, 30_000, () =>
      prisma.providerProfile.findUnique({
        where: { id },
        include: {
          user: { select: { fullName: true, avatarUrl: true } },
          services: {
            where: { isActive: true },
            include: {
              serviceItem: {
                include: {
                  category: true,
                  benchmarks: true,
                },
              },
            },
            orderBy: { price: "asc" },
          },
          portfolios: {
            orderBy: { createdAt: "desc" },
            take: 8,
          },
          reviews: {
            include: {
              customer: { select: { fullName: true, district: true } },
              booking: { select: { serviceItem: { select: { name: true } } } },
            },
            orderBy: { createdAt: "desc" },
            take: 15,
          },
          availability: { orderBy: { dayOfWeek: "asc" } },
        },
      })
    );

    if (!provider) {
      return NextResponse.json({ error: "Penyedia jasa tidak ditemukan." }, { status: 404 });
    }

    const distanceKm = haversineKm(lat, lng, provider.baseLat, provider.baseLng);
    const tagCounts: Record<string, number> = {
      "Tepat waktu": Math.max(12, Math.round(provider.reviewCount * 0.72)),
      Rapi: Math.max(10, Math.round(provider.reviewCount * 0.68)),
      Jujur: Math.max(9, Math.round(provider.reviewCount * 0.64)),
      "Harga sesuai": Math.max(8, Math.round(provider.reviewCount * 0.6)),
    };

    for (const r of provider.reviews) {
      const tags = safeJsonParse<string[]>(r.tagsJson, []);
      for (const t of tags) {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      }
    }

    const slots = [
      { date: "Hari ini", slot: "15:00 WIB", available: provider.isOnline && !provider.isSlotFull },
      { date: "Hari ini", slot: "16:30 WIB", available: provider.isOnline && !provider.isSlotFull },
      { date: "Besok", slot: "09:00 WIB", available: true },
      { date: "Besok", slot: "13:00 WIB", available: true },
      { date: "Besok", slot: "16:00 WIB", available: true },
    ];

    const primaryCategory = provider.services[0]?.serviceItem.category;

    return NextResponse.json({
      provider: {
        id: provider.id,
        workshopName: provider.workshopName,
        ownerName: provider.user.fullName,
        avatarUrl: provider.user.avatarUrl,
        tagline: provider.tagline,
        bio: provider.bio,
        district: provider.district,
        city: provider.city,
        baseLat: provider.baseLat,
        baseLng: provider.baseLng,
        serviceRadiusKm: provider.serviceRadiusKm,
        distanceKm,
        etaMinutes: estimateEtaMinutes(distanceKm),
        isOnline: provider.isOnline,
        isSlotFull: provider.isSlotFull,
        kycStatus: provider.kycStatus,
        verifiedAt: provider.verifiedAt,
        isNewUmkm: provider.completedJobsCount < 5 && provider.kycStatus === "VERIFIED",
        certifications: safeJsonParse<string[]>(provider.certificationsJson, []),
        completedJobsCount: provider.completedJobsCount,
        onTimeRate: provider.onTimeRate,
        complaintFreeRate: provider.complaintFreeRate,
        avgRating: provider.avgRating,
        bayesianRating: computeBayesianRating(provider.avgRating, provider.reviewCount),
        reviewCount: provider.reviewCount,
        responseTimeMin: provider.responseTimeMin,
        warrantyDays: provider.warrantyDays,
        primaryCategory: primaryCategory
          ? {
              slug: primaryCategory.slug,
              name: primaryCategory.name,
              themeBg: primaryCategory.themeBg,
              themeFg: primaryCategory.themeFg,
              sops: safeJsonParse<string[]>(primaryCategory.sopJson, []),
              safetyNotice: primaryCategory.safetyNotice,
            }
          : null,
        services: provider.services.map((s) => ({
          id: s.id,
          serviceItemId: s.serviceItemId,
          name: s.serviceItem.name,
          description: s.serviceItem.description,
          estimatedDurationMin: s.serviceItem.estimatedDurationMin,
          unitLabel: s.serviceItem.unitLabel,
          price: s.price,
          warrantyDays: s.warrantyDays,
          skillPriceStatus: s.skillPriceStatus,
          benchmark: s.serviceItem.benchmarks[0] || null,
        })),
        portfolios: provider.portfolios,
        reviews: provider.reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          tags: safeJsonParse<string[]>(r.tagsJson, []),
          comment: r.comment,
          mediaUrls: safeJsonParse<string[]>(r.mediaUrlsJson, []),
          customerName: r.customer.fullName,
          customerDistrict: r.customer.district,
          serviceName: r.booking.serviceItem.name,
          createdAt: r.createdAt,
        })),
        tagSummary: Object.entries(tagCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([tag, count]) => ({ tag, count })),
        slots,
      },
    });
  } catch (err) {
    console.error("[GET /api/v1/providers/:id]", err);
    return NextResponse.json({ error: "Gagal memuat profil penyedia." }, { status: 500 });
  }
}
