import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { invalidateCache } from "@/lib/cache";
import { requireAuth, AuthError } from "@/modules/auth/session";

const statusSchema = z.object({
  isOnline: z.boolean().optional(),
  isSlotFull: z.boolean().optional(),
  liteMode: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const body = await req.json();
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
    }

    const updated = await prisma.providerProfile.update({
      where: { userId: user.id },
      data: parsed.data,
    });
    invalidateCache(`me:${user.id}`);
    invalidateCache(`provider:${updated.id}`);
    invalidateCache("match:cat:");

    return NextResponse.json({
      isOnline: updated.isOnline,
      isSlotFull: updated.isSlotFull,
      liteMode: updated.liteMode,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal mengubah status operasional." }, { status: 500 });
  }
}
