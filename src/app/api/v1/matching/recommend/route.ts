import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";
import { DISTRICT_COORDS } from "@/lib/geo";
import { getOrSetCache } from "@/lib/cache";
import {
  rankProviders,
  type MatchingCandidateInput,
} from "@/modules/matching-engine/scoring";

const matchSchema = z.object({
  categorySlug: z.string().min(1),
  serviceItemId: z.string().optional(),
  customerLat: z.number().optional(),
  customerLng: z.number().optional(),
  district: z.string().optional(),
  desiredSlot: z.string().optional(),
  maxPrice: z.number().optional(),
  minRating: z.number().optional(),
  onlyOnline: z.boolean().optional(),
  onlyVerified: z.boolean().optional(),
  sortBy: z.enum(["smart", "distance", "price_asc", "rating"]).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = matchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Parameter Smart Matching tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    // Cache category + its services & providers for 45s to avoid London DB round-trips on filter/sort
    const bundle = await getOrSetCache(`match:cat:${d.categorySlug}`, 45_000, async () => {
      const category = await prisma.serviceCategory.findUnique({
        where: { slug: d.categorySlug },
        include: {
          serviceItems: {
            include: { benchmarks: true },
            orderBy: { sortOrder: "asc" },
          },
        },
      });
      if (!category) return null;

      const serviceIds = category.serviceItems.map((s) => s.id);
      const providerServices = await prisma.providerService.findMany({
        where: {
          serviceItemId: { in: serviceIds },
          isActive: true,
        },
        include: {
          provider: {
            include: {
              availability: true,
            },
          },
        },
      });

      return { category, providerServices };
    });

    if (!bundle) {
      return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
    }

    const { category, providerServices } = bundle;
    const targetService =
      category.serviceItems.find((s) => s.id === d.serviceItemId) ||
      category.serviceItems[0];

    if (!targetService) {
      return NextResponse.json({ top5: [], all: [], service: null });
    }

    const benchmark = targetService.benchmarks[0] || {
      floorWarningPrice: 65000,
      minFairPrice: 85000,
      medianPrice: 110000,
      maxFairPrice: 150000,
    };

    const fallbackCoords =
      (d.district && DISTRICT_COORDS[d.district]) || DISTRICT_COORDS.Waru;
    const customerLat = d.customerLat ?? fallbackCoords.lat;
    const customerLng = d.customerLng ?? fallbackCoords.lng;

    const todayDow = new Date().getDay();
    const candidates: MatchingCandidateInput[] = providerServices
      .filter((ps) => ps.serviceItemId === targetService.id)
      .map((ps) => {
        const p = ps.provider;
        const todayAvail = p.availability.find((a) => a.dayOfWeek === todayDow);
        const availableToday = Boolean(todayAvail?.isEnabled && !p.isSlotFull);
        const matchesDesiredSlot = d.desiredSlot
          ? availableToday && p.isOnline
          : availableToday;

        return {
          providerId: p.id,
          workshopName: p.workshopName,
          tagline: p.tagline,
          bio: p.bio,
          district: p.district,
          city: p.city,
          baseLat: p.baseLat,
          baseLng: p.baseLng,
          serviceRadiusKm: p.serviceRadiusKm,
          isOnline: p.isOnline,
          isSlotFull: p.isSlotFull,
          kycStatus: p.kycStatus,
          verifiedAt: p.verifiedAt,
          certifications: safeJsonParse<string[]>(p.certificationsJson, []),
          completedJobsCount: p.completedJobsCount,
          onTimeRate: p.onTimeRate,
          complaintFreeRate: p.complaintFreeRate,
          avgRating: p.avgRating,
          reviewCount: p.reviewCount,
          responseTimeMin: p.responseTimeMin,
          warrantyDays: ps.warrantyDays || p.warrantyDays,
          servicePrice: ps.price,
          serviceItemId: targetService.id,
          serviceName: targetService.name,
          benchmark: {
            floorWarningPrice: benchmark.floorWarningPrice,
            minFairPrice: benchmark.minFairPrice,
            medianPrice: benchmark.medianPrice,
            maxFairPrice: benchmark.maxFairPrice,
          },
          availableToday,
          matchesDesiredSlot,
        };
      });

    const { top5, all } = rankProviders({
      candidates,
      customerLat,
      customerLng,
      maxPrice: d.maxPrice,
      minRating: d.minRating,
      onlyOnline: d.onlyOnline,
      onlyVerified: d.onlyVerified,
      sortBy: d.sortBy || "smart",
    });

    return NextResponse.json({
      category: {
        slug: category.slug,
        name: category.name,
        themeBg: category.themeBg,
        themeFg: category.themeFg,
        safetyNotice: category.safetyNotice,
      },
      service: {
        id: targetService.id,
        name: targetService.name,
        description: targetService.description,
        estimatedDurationMin: targetService.estimatedDurationMin,
        skillPrice: {
          floorWarningPrice: benchmark.floorWarningPrice,
          minFairPrice: benchmark.minFairPrice,
          medianPrice: benchmark.medianPrice,
          maxFairPrice: benchmark.maxFairPrice,
        },
      },
      customerLocation: { lat: customerLat, lng: customerLng },
      top5,
      all,
    });
  } catch (err) {
    console.error("[POST /api/v1/matching/recommend]", err);
    return NextResponse.json(
      { error: "Gagal menghitung rekomendasi Smart Matching." },
      { status: 500 }
    );
  }
}
