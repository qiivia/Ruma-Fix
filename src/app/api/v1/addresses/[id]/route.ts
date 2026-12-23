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

    const existing = await prisma.address.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Alamat tidak ditemukan." }, { status: 404 });
    }

    if (body.isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.update({
      where: { id },
      data: {
        label: typeof body.label === "string" ? body.label.trim() : existing.label,
        fullAddress:
          typeof body.fullAddress === "string"
            ? body.fullAddress.trim()
            : existing.fullAddress,
        notes: typeof body.notes === "string" ? body.notes.trim() : existing.notes,
        isDefault: typeof body.isDefault === "boolean" ? body.isDefault : existing.isDefault,
      },
    });

    return NextResponse.json({ address });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memperbarui alamat." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const existing = await prisma.address.findFirst({
      where: { id, userId: user.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Alamat tidak ditemukan." }, { status: 404 });
    }

    const usedInBooking = await prisma.booking.count({ where: { addressId: id } });
    if (usedInBooking > 0) {
      return NextResponse.json(
        { error: "Alamat ini dipakai pada riwayat pesanan sehingga tidak dapat dihapus." },
        { status: 400 }
      );
    }

    await prisma.address.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal menghapus alamat." }, { status: 500 });
  }
}
