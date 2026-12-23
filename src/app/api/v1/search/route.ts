import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    if (!q) {
      return NextResponse.json({ services: [], providers: [] });
    }

    const [services, providers] = await Promise.all([
      prisma.serviceItem.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { category: { name: { contains: q, mode: "insensitive" } } },
          ],
        },
        include: {
          category: { select: { slug: true, name: true, themeBg: true, themeFg: true } },
          benchmarks: true,
        },
        take: 8,
      }),
      prisma.providerProfile.findMany({
        where: {
          kycStatus: "VERIFIED",
          OR: [
            { workshopName: { contains: q, mode: "insensitive" } },
            { tagline: { contains: q, mode: "insensitive" } },
            { district: { contains: q, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          workshopName: true,
          tagline: true,
          district: true,
          avgRating: true,
          reviewCount: true,
          isOnline: true,
        },
        take: 6,
      }),
    ]);

    return NextResponse.json({
      services: services.map((s) => ({
        id: s.id,
        slug: s.slug,
        name: s.name,
        categorySlug: s.category.slug,
        categoryName: s.category.name,
        themeBg: s.category.themeBg,
        themeFg: s.category.themeFg,
        minFairPrice: s.benchmarks[0]?.minFairPrice || 75000,
      })),
      providers,
    });
  } catch (err) {
    console.error("[GET /api/v1/search]", err);
    return NextResponse.json({ error: "Gagal mencari layanan." }, { status: 500 });
  }
}
