import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { resolveDistrictCoords } from "@/lib/geo";

export async function GET() {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
      include: { availability: { orderBy: { dayOfWeek: "asc" } } },
    });
    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      district: provider.district,
      city: provider.city,
      baseAddress: provider.baseAddress,
      baseLat: provider.baseLat,
      baseLng: provider.baseLng,
      serviceRadiusKm: provider.serviceRadiusKm,
      isOnline: provider.isOnline,
      isSlotFull: provider.isSlotFull,
      availability: provider.availability,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memuat jadwal & area." }, { status: 500 });
  }
}

const updateAvailSchema = z.object({
  serviceRadiusKm: z.number().min(2).max(35).optional(),
  district: z.string().min(2).max(60).optional(),
  baseAddress: z.string().min(4).max(200).optional(),
  isSlotFull: z.boolean().optional(),
  days: z
    .array(
      z.object({
        dayOfWeek: z.number().int().min(0).max(6),
        isEnabled: z.boolean(),
        startTime: z.string().min(4).max(10),
        endTime: z.string().min(4).max(10),
        maxDailySlots: z.number().int().min(1).max(20),
      })
    )
    .optional(),
});

export async function PUT(req: Request) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const body = await req.json();
    const parsed = updateAvailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pengaturan jadwal tidak valid." }, { status: 400 });
    }

    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    const d = parsed.data;
    const coords = d.district ? resolveDistrictCoords(d.district) : null;

    await prisma.providerProfile.update({
      where: { id: provider.id },
      data: {
        ...(d.serviceRadiusKm !== undefined ? { serviceRadiusKm: d.serviceRadiusKm } : {}),
        ...(d.isSlotFull !== undefined ? { isSlotFull: d.isSlotFull } : {}),
        ...(d.baseAddress ? { baseAddress: d.baseAddress.trim() } : {}),
        ...(coords
          ? {
              district: coords.district,
              city: coords.city,
              baseLat: coords.lat,
              baseLng: coords.lng,
            }
          : {}),
      },
    });

    if (d.days && d.days.length > 0) {
      for (const day of d.days) {
        await prisma.providerAvailability.upsert({
          where: {
            providerId_dayOfWeek: {
              providerId: provider.id,
              dayOfWeek: day.dayOfWeek,
            },
          },
          update: {
            isEnabled: day.isEnabled,
            startTime: day.startTime,
            endTime: day.endTime,
            maxDailySlots: day.maxDailySlots,
          },
          create: {
            providerId: provider.id,
            dayOfWeek: day.dayOfWeek,
            isEnabled: day.isEnabled,
            startTime: day.startTime,
            endTime: day.endTime,
            maxDailySlots: day.maxDailySlots,
          },
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal menyimpan jadwal & area." }, { status: 500 });
  }
}
