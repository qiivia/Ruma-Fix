import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/modules/auth/session";
import { resolveDistrictCoords } from "@/lib/geo";
import { checkRateLimit } from "@/lib/rate-limit";

const registerSchema = z.object({
  username: z.string().min(3, "Nama pengguna minimal 3 karakter").max(32),
  fullName: z.string().min(2).max(80).optional(),
  identifier: z.string().min(4, "Masukkan email atau nomor HP yang valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
  role: z.enum(["CUSTOMER", "PROVIDER"]).default("CUSTOMER"),
  gender: z.enum(["MALE", "FEMALE"]).default("FEMALE"),
  city: z.string().default("Sidoarjo"),
  district: z.string().default("Waru"),
  workshopName: z.string().max(80).optional(),
  categorySlug: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`auth:register:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan pendaftaran. Coba lagi sebentar." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const isEmail = data.identifier.includes("@");
    const email = isEmail
      ? data.identifier.trim().toLowerCase()
      : `${data.username.toLowerCase().replace(/[^a-z0-9]/g, "")}@rawatrumah.id`;
    const phone = isEmail ? null : data.identifier.trim();

    const cleanUsername = data.username.trim().toLowerCase().replace(/\s+/g, "_");

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: cleanUsername },
          { email },
          ...(phone ? [{ phone }] : []),
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Nama pengguna, email, atau nomor HP sudah terdaftar." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const coords = resolveDistrictCoords(data.district);

    const user = await prisma.user.create({
      data: {
        username: cleanUsername,
        fullName: data.fullName?.trim() || data.username.trim(),
        email,
        phone,
        passwordHash,
        role: data.role,
        gender: data.gender,
        city: data.city || coords.city,
        district: data.district || coords.district,
        loyaltyPoints: data.role === "CUSTOMER" ? 250 : 0,
      },
    });

    if (data.role === "CUSTOMER") {
      await prisma.address.create({
        data: {
          userId: user.id,
          label: "Rumah",
          dwellingType: "RUMAH",
          city: user.city,
          district: user.district,
          fullAddress: `Area ${user.district}, ${user.city}`,
          lat: coords.lat,
          lng: coords.lng,
          isDefault: true,
        },
      });
    } else {
      const workshopName =
        data.workshopName?.trim() || `Bengkel ${user.fullName}`;
      const profile = await prisma.providerProfile.create({
        data: {
          userId: user.id,
          workshopName,
          tagline: "Mitra UMKM Lokal RawatRumah",
          bio: `Menyediakan layanan perawatan rumah profesional di area ${user.district}, ${user.city} dengan tarif wajar SkillPrice dan garansi 7 hari.`,
          district: user.district,
          city: user.city,
          baseAddress: `${user.district}, ${user.city}`,
          baseLat: coords.lat,
          baseLng: coords.lng,
          serviceRadiusKm: 10,
          isOnline: true,
          kycStatus: "UNVERIFIED",
          commissionWaiverRemaining: 5,
        },
      });

      await prisma.providerAvailability.createMany({
        data: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
          providerId: profile.id,
          dayOfWeek,
          isEnabled: dayOfWeek !== 0,
          startTime: "08:00",
          endTime: "18:00",
          maxDailySlots: 5,
        })),
      });

      // Pre-attach default category services at median SkillPrice if selected
      if (data.categorySlug) {
        const cat = await prisma.serviceCategory.findUnique({
          where: { slug: data.categorySlug },
          include: { serviceItems: { include: { benchmarks: true } } },
        });
        if (cat) {
          for (const item of cat.serviceItems) {
            const med = item.benchmarks[0]?.medianPrice || 100000;
            await prisma.providerService.create({
              data: {
                providerId: profile.id,
                serviceItemId: item.id,
                price: med,
                warrantyDays: 7,
                skillPriceStatus: "FAIR",
              },
            });
          }
        }
      }
    }

    await setSessionCookie({ userId: user.id, role: user.role });

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        gender: user.gender,
        city: user.city,
        district: user.district,
      },
    });
  } catch (err) {
    console.error("[POST /api/v1/auth/register]", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftar." },
      { status: 500 }
    );
  }
}
