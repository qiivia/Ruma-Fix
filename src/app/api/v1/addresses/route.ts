import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";
import { resolveDistrictCoords } from "@/lib/geo";

const createAddressSchema = z.object({
  label: z.string().min(1).max(40),
  dwellingType: z.enum(["RUMAH", "KOS", "APARTEMEN", "RUKO"]).default("RUMAH"),
  city: z.string().min(2).max(50).default("Sidoarjo"),
  district: z.string().min(2).max(50).default("Waru"),
  fullAddress: z.string().min(5).max(250),
  notes: z.string().max(200).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  isDefault: z.boolean().optional(),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ addresses });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memuat alamat." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = createAddressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Alamat tidak valid." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const coords = resolveDistrictCoords(d.district);

    if (d.isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: d.label.trim(),
        dwellingType: d.dwellingType,
        city: d.city.trim(),
        district: d.district.trim(),
        fullAddress: d.fullAddress.trim(),
        notes: d.notes?.trim() || null,
        lat: d.lat ?? coords.lat,
        lng: d.lng ?? coords.lng,
        isDefault: d.isDefault ?? false,
      },
    });

    return NextResponse.json({ address }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal menambahkan alamat." }, { status: 500 });
  }
}
