import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { invalidateCache } from "@/lib/cache";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { safeJsonParse } from "@/lib/format";
import { evaluateSkillPriceStatus } from "@/modules/matching-engine/scoring";
import { getSkillPriceGuidance } from "@/modules/provider-workshop/service";

export async function GET() {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const [provider, allCategories] = await Promise.all([
      prisma.providerProfile.findUnique({
        where: { userId: user.id },
        include: {
          services: {
            include: {
              serviceItem: {
                include: { category: true, benchmarks: true },
              },
            },
          },
          portfolios: {
            include: { category: { select: { name: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      }),
      prisma.serviceCategory.findMany({
        include: {
          serviceItems: {
            include: { benchmarks: true },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      workshop: {
        id: provider.id,
        workshopName: provider.workshopName,
        tagline: provider.tagline,
        bio: provider.bio,
        district: provider.district,
        city: provider.city,
        baseAddress: provider.baseAddress,
        kycStatus: provider.kycStatus,
        warrantyDays: provider.warrantyDays,
        certifications: safeJsonParse<string[]>(provider.certificationsJson, []),
        services: provider.services.map((s) => {
          const b = s.serviceItem.benchmarks[0] || {
            floorWarningPrice: 65000,
            minFairPrice: 85000,
            medianPrice: 110000,
            maxFairPrice: 150000,
          };
          return {
            id: s.id,
            serviceItemId: s.serviceItemId,
            serviceName: s.serviceItem.name,
            categoryName: s.serviceItem.category.name,
            categorySlug: s.serviceItem.category.slug,
            price: s.price,
            warrantyDays: s.warrantyDays,
            isActive: s.isActive,
            benchmark: b,
            guidance: getSkillPriceGuidance(s.price, b),
          };
        }),
        portfolios: provider.portfolios,
      },
      catalogCategories: allCategories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        serviceItems: c.serviceItems.map((si) => ({
          id: si.id,
          name: si.name,
          benchmark: si.benchmarks[0] || null,
        })),
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[GET /api/v1/provider/workshop]", err);
    return NextResponse.json({ error: "Gagal memuat Bengkel Digital." }, { status: 500 });
  }
}

const updateWorkshopSchema = z.object({
  workshopName: z.string().min(2).max(80).optional(),
  tagline: z.string().min(4).max(120).optional(),
  bio: z.string().min(10).max(500).optional(),
  warrantyDays: z.number().int().min(3).max(30).optional(),
  certifications: z.array(z.string()).max(8).optional(),
  upsertService: z
    .object({
      serviceItemId: z.string().min(1),
      price: z.number().int().min(15000).max(10000000),
      warrantyDays: z.number().int().min(3).max(30).default(7),
      isActive: z.boolean().default(true),
    })
    .optional(),
  removeServiceItemId: z.string().optional(),
});

export async function PUT(req: Request) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const body = await req.json();
    const parsed = updateWorkshopSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data Bengkel Digital tidak valid." },
        { status: 400 }
      );
    }

    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    const d = parsed.data;

    if (
      d.workshopName ||
      d.tagline ||
      d.bio ||
      d.warrantyDays !== undefined ||
      d.certifications
    ) {
      await prisma.providerProfile.update({
        where: { id: provider.id },
        data: {
          ...(d.workshopName ? { workshopName: d.workshopName.trim() } : {}),
          ...(d.tagline ? { tagline: d.tagline.trim() } : {}),
          ...(d.bio ? { bio: d.bio.trim() } : {}),
          ...(d.warrantyDays !== undefined ? { warrantyDays: d.warrantyDays } : {}),
          ...(d.certifications ? { certificationsJson: JSON.stringify(d.certifications) } : {}),
        },
      });
    }

    let guidance = null;
    if (d.upsertService) {
      const bench = await prisma.skillPriceBenchmark.findFirst({
        where: { serviceItemId: d.upsertService.serviceItemId },
      });
      const range = bench || {
        floorWarningPrice: 65000,
        minFairPrice: 85000,
        medianPrice: 110000,
        maxFairPrice: 150000,
      };
      const status = evaluateSkillPriceStatus(d.upsertService.price, range);
      guidance = getSkillPriceGuidance(d.upsertService.price, range);

      await prisma.providerService.upsert({
        where: {
          providerId_serviceItemId: {
            providerId: provider.id,
            serviceItemId: d.upsertService.serviceItemId,
          },
        },
        update: {
          price: d.upsertService.price,
          warrantyDays: d.upsertService.warrantyDays,
          isActive: d.upsertService.isActive,
          skillPriceStatus: status,
        },
        create: {
          providerId: provider.id,
          serviceItemId: d.upsertService.serviceItemId,
          price: d.upsertService.price,
          warrantyDays: d.upsertService.warrantyDays,
          isActive: d.upsertService.isActive,
          skillPriceStatus: status,
        },
      });
    }

    if (d.removeServiceItemId) {
      await prisma.providerService.deleteMany({
        where: {
          providerId: provider.id,
          serviceItemId: d.removeServiceItemId,
        },
      });
    }

    invalidateCache(`me:${user.id}`);
    invalidateCache(`provider:${provider.id}`);
    invalidateCache("match:cat:");

    return NextResponse.json({ ok: true, guidance });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[PUT /api/v1/provider/workshop]", err);
    return NextResponse.json({ error: "Gagal menyimpan Bengkel Digital." }, { status: 500 });
  }
}
