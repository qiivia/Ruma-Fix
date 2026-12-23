import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/modules/auth/session";
import { checkRateLimit } from "@/lib/rate-limit";

const loginSchema = z.object({
  identifier: z.string().min(2, "Masukkan nama pengguna, email, atau nomor HP"),
  password: z.string().min(4, "Masukkan kata sandi"),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rl = checkRateLimit(`auth:login:${ip}`, 25, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan masuk. Coba lagi 1 menit lagi." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input tidak valid." },
        { status: 400 }
      );
    }

    const id = parsed.data.identifier.trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: id }, { username: id }, { phone: parsed.data.identifier.trim() }],
      },
      include: { providerProfile: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan. Periksa kembali email/username Anda." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Kata sandi salah. (Akun demo memakai sandi: rawat123)" },
        { status: 401 }
      );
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
        hasProviderProfile: Boolean(user.providerProfile),
      },
    });
  } catch (err) {
    console.error("[POST /api/v1/auth/login]", err);
    return NextResponse.json(
      { error: "Gagal memproses login." },
      { status: 500 }
    );
  }
}
