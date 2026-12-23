import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionPayload } from "@/modules/auth/session";
import { getOrSetCache } from "@/lib/cache";
import { computeAssetHealth } from "@/modules/home-health/service";

export async function GET() {
  try {
    const session = await getSessionPayload();

    const categoriesPromise = getOrSetCache("categories:summary", 5 * 60_000, async () => {
      const cats = await prisma.serviceCategory.findMany({
        select: {
          id: true,
          slug: true,
          name: true,
          themeBg: true,
          themeFg: true,
          _count: { select: { serviceItems: true } },
        },
        orderBy: { sortOrder: "asc" },
      });
      return cats.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        themeBg: c.themeBg,
        themeFg: c.themeFg,
        servicesCount: c._count.serviceItems,
      }));
    });

    if (!session) {
      const categories = await categoriesPromise;
      return NextResponse.json({
        categories,
        assets: [],
        activeOrder: null,
        warrantyCount: 0,
        notifs: [],
      });
    }

    const userId = session.userId;
    const payload = await getOrSetCache(`beranda:${userId}`, 20_000, async () => {
      const [categories, rawAssets, activeOrder, warrantyCount, notifs] = await Promise.all([
        categoriesPromise,
        prisma.homeAsset.findMany({
          where: { userId },
          select: {
            id: true,
            name: true,
            lastServicedAt: true,
            intervalDays: true,
            category: { select: { slug: true } },
          },
          orderBy: { nextDueAt: "asc" },
          take: 6,
        }),
        prisma.booking.findFirst({
          where: {
            customerId: userId,
            status: { notIn: ["COMPLETED", "CANCELLED"] },
          },
          select: {
            id: true,
            bookingCode: true,
            status: true,
            totalPrice: true,
            serviceItem: { select: { name: true, category: { select: { name: true } } } },
            provider: { select: { id: true, workshopName: true, avgRating: true } },
          },
          orderBy: { updatedAt: "desc" },
        }),
        prisma.booking.count({
          where: {
            customerId: userId,
            warrantyExpiresAt: { gt: new Date() },
          },
        }),
        prisma.notification.findMany({
          where: { userId },
          select: {
            id: true,
            title: true,
            body: true,
            targetUrl: true,
            createdAt: true,
            isRead: true,
          },
          orderBy: { createdAt: "desc" },
          take: 3,
        }),
      ]);

      const assets = rawAssets.map((a) => ({
        id: a.id,
        name: a.name,
        categorySlug: a.category.slug,
        intervalDays: a.intervalDays,
        ...computeAssetHealth(a.lastServicedAt, a.intervalDays),
      }));

      return {
        categories,
        assets,
        activeOrder,
        warrantyCount,
        notifs,
      };
    });

    return NextResponse.json(payload);
  } catch (err) {
    console.error("[GET /api/v1/beranda]", err);
    return NextResponse.json({ error: "Gagal memuat beranda." }, { status: 500 });
  }
}
