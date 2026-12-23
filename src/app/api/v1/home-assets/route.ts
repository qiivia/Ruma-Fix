import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser, requireAuth, AuthError } from "@/modules/auth/session";
import { computeAssetHealth } from "@/modules/home-health/service";

const createAssetSchema = z.object({
  addressId: z.string().min(1),
  categorySlug: z.string().min(1),
  name: z.string().min(2).max(80),
  intervalDays: z.number().int().min(7).max(730).default(90),
  lastServicedAt: z.string().optional(),
  notes: z.string().max(240).optional(),
});

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ assets: [] });
    }

    const raw = await prisma.homeAsset.findMany({
      where: { userId: user.id },
      include: { category: true, address: true },
      orderBy: { nextDueAt: "asc" },
    });

    const assets = raw.map((a) => {
      const health = computeAssetHealth(a.lastServicedAt, a.intervalDays);
      return {
        id: a.id,
        name: a.name,
        dioramaZoneId: a.dioramaZoneId,
        categorySlug: a.category.slug,
        categoryName: a.category.name,
        addressId: a.addressId,
        addressLabel: a.address.label,
        lastServicedAt: a.lastServicedAt.toISOString(),
        intervalDays: a.intervalDays,
        nextDueAt: a.nextDueAt.toISOString(),
        notes: a.notes,
        ...health,
      };
    });

    return NextResponse.json({ assets });
  } catch (err) {
    console.error("[GET /api/v1/home-assets]", err);
    return NextResponse.json({ error: "Gagal memuat Buku Servis Rumah." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = createAssetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data aset tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const category = await prisma.serviceCategory.findUnique({
      where: { slug: d.categorySlug },
    });
    if (!category) {
      return NextResponse.json({ error: "Kategori tidak ditemukan." }, { status: 404 });
    }

    const address = await prisma.address.findFirst({
      where: { id: d.addressId, userId: user.id },
    });
    if (!address) {
      return NextResponse.json({ error: "Alamat tidak ditemukan." }, { status: 404 });
    }

    const lastDate = d.lastServicedAt ? new Date(d.lastServicedAt) : new Date();
    const nextDue = new Date(lastDate.getTime() + d.intervalDays * 86400_000);

    const asset = await prisma.homeAsset.create({
      data: {
        userId: user.id,
        addressId: address.id,
        categoryId: category.id,
        name: d.name.trim(),
        dioramaZoneId: category.dioramaZoneId,
        lastServicedAt: lastDate,
        intervalDays: d.intervalDays,
        nextDueAt: nextDue,
        notes: d.notes?.trim() || null,
      },
      include: { category: true, address: true },
    });

    return NextResponse.json(
      {
        asset: {
          ...asset,
          ...computeAssetHealth(asset.lastServicedAt, asset.intervalDays),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal menyimpan aset rumah." }, { status: 500 });
  }
}
