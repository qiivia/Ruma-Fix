import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.homeAsset.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
    }

    const lastServicedAt = body.markServicedNow
      ? new Date()
      : body.lastServicedAt
      ? new Date(body.lastServicedAt)
      : existing.lastServicedAt;
    const intervalDays =
      typeof body.intervalDays === "number"
        ? Math.max(7, Math.min(730, body.intervalDays))
        : existing.intervalDays;

    const updated = await prisma.homeAsset.update({
      where: { id },
      data: {
        name: typeof body.name === "string" ? body.name.trim() : existing.name,
        notes: typeof body.notes === "string" ? body.notes.trim() : existing.notes,
        lastServicedAt,
        intervalDays,
        nextDueAt: new Date(lastServicedAt.getTime() + intervalDays * 86400_000),
      },
    });

    return NextResponse.json({ asset: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memperbarui aset." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const existing = await prisma.homeAsset.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
    }

    await prisma.homeAsset.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal menghapus aset." }, { status: 500 });
  }
}
