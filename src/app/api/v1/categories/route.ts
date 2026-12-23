import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/format";
import { getOrSetCache } from "@/lib/cache";

export async function GET() {
  try {
    const formatted = await getOrSetCache("categories:all", 5 * 60_000, async () => {
      const categories = await prisma.serviceCategory.findMany({
        include: {
          serviceItems: {
            include: {
              benchmarks: true,
              _count: { select: { providerServices: true } },
            },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { sortOrder: "asc" },
      });

      return categories.map((c) => ({
        id: c.id,
        code: c.code,
        slug: c.slug,
        name: c.name,
        description: c.description,
        dioramaZoneId: c.dioramaZoneId,
        themeBg: c.themeBg,
        themeFg: c.themeFg,
        sops: safeJsonParse<string[]>(c.sopJson, []),
        safetyNotice: c.safetyNotice,
        servicesCount: c.serviceItems.length,
        serviceItems: c.serviceItems.map((s) => ({
          id: s.id,
          slug: s.slug,
          name: s.name,
          description: s.description,
          estimatedDurationMin: s.estimatedDurationMin,
          isPopular: s.isPopular,
          unitLabel: s.unitLabel,
          iconIndex: s.iconIndex,
          providersCount: s._count.providerServices,
          skillPrice: s.benchmarks[0]
            ? {
                floorWarningPrice: s.benchmarks[0].floorWarningPrice,
                minFairPrice: s.benchmarks[0].minFairPrice,
                medianPrice: s.benchmarks[0].medianPrice,
                maxFairPrice: s.benchmarks[0].maxFairPrice,
              }
            : null,
        })),
      }));
    });

    return NextResponse.json(
      { categories: formatted },
      {
        headers: {
          "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    console.error("[GET /api/v1/categories]", err);
    return NextResponse.json({ error: "Gagal memuat kategori layanan." }, { status: 500 });
  }
}
