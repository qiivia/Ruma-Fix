import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/modules/auth/session";

const otpStore = new Map<string, { code: string; userId: string; expiresAt: number }>();

const requestSchema = z.object({
  action: z.enum(["request", "verify"]),
  identifier: z.string().min(3),
  code: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Data OTP tidak valid." }, { status: 400 });
    }

    const id = parsed.data.identifier.trim().toLowerCase();

    if (parsed.data.action === "request") {
      const user = await prisma.user.findFirst({
        where: { OR: [{ email: id }, { username: id }, { phone: parsed.data.identifier.trim() }] },
      });
      if (!user) {
        return NextResponse.json(
          { error: "Nomor HP/email belum terdaftar. Coba dinda@rawatrumah.id atau daftar baru." },
          { status: 404 }
        );
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      otpStore.set(id, { code, userId: user.id, expiresAt: Date.now() + 5 * 60_000 });

      return NextResponse.json({
        message: "Kode OTP berhasil dikirim (mode simulasi demo).",
        demoOtpCode: code,
      });
    }

    // verify
    const record = otpStore.get(id);
    if (!record || Date.now() > record.expiresAt) {
      return NextResponse.json({ error: "Kode OTP kedaluwarsa. Minta kode baru." }, { status: 400 });
    }
    if (record.code !== parsed.data.code?.trim()) {
      return NextResponse.json({ error: "Kode OTP salah." }, { status: 400 });
    }

    otpStore.delete(id);
    const user = await prisma.user.findUnique({ where: { id: record.userId } });
    if (!user) {
      return NextResponse.json({ error: "Akun tidak ditemukan." }, { status: 404 });
    }

    await setSessionCookie({ userId: user.id, role: user.role });
    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("[POST /api/v1/auth/otp]", err);
    return NextResponse.json({ error: "Gagal memproses OTP." }, { status: 500 });
  }
}
