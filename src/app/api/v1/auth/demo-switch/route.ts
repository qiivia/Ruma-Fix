import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/modules/auth/session";

const DEMO_ACCOUNTS = new Set([
  "dinda",
  "bu_rina",
  "busari_clean",
  "pakbudi_servis",
  "bagus_clean",
]);

const switchSchema = z.object({
  username: z.string(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = switchSchema.safeParse(body);
    if (!parsed.success || !DEMO_ACCOUNTS.has(parsed.data.username)) {
      return NextResponse.json(
        { error: "Akun demo tidak tersedia." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { username: parsed.data.username },
    });
    if (!user) {
      return NextResponse.json(
        { error: "Akun demo belum di-seed." },
        { status: 404 }
      );
    }

    await setSessionCookie({ userId: user.id, role: user.role });

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
      },
      redirectTo: user.role === "PROVIDER" ? "/mitra" : "/beranda",
    });
  } catch (err) {
    console.error("[POST /api/v1/auth/demo-switch]", err);
    return NextResponse.json({ error: "Gagal berganti akun demo." }, { status: 500 });
  }
}
