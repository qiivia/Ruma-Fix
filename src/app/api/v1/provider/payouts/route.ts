import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth, AuthError } from "@/modules/auth/session";

const payoutSchema = z.object({
  amount: z.number().int().min(20000, "Minimal penarikan Rp20.000"),
  bankName: z.string().min(2).max(40),
  accountNumber: z.string().min(6).max(30),
  accountHolder: z.string().min(2).max(80),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth(["PROVIDER"]);
    const body = await req.json();
    const parsed = payoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data penarikan tidak valid." },
        { status: 400 }
      );
    }

    const provider = await prisma.providerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!provider) {
      return NextResponse.json({ error: "Profil mitra tidak ditemukan." }, { status: 404 });
    }

    const d = parsed.data;
    if (d.amount > provider.walletAvailableBalance) {
      return NextResponse.json(
        { error: "Saldo siap tarik tidak mencukupi." },
        { status: 400 }
      );
    }

    const cleanAcct = d.accountNumber.replace(/\s+/g, "");
    const masked =
      cleanAcct.length > 4
        ? `${"*".repeat(cleanAcct.length - 4)}${cleanAcct.slice(-4)}`
        : cleanAcct;

    const payout = await prisma.$transaction(async (tx) => {
      await tx.providerProfile.update({
        where: { id: provider.id },
        data: { walletAvailableBalance: { decrement: d.amount } },
      });

      return tx.providerPayout.create({
        data: {
          providerId: provider.id,
          amount: d.amount,
          bankName: d.bankName.trim(),
          accountNumberMasked: masked,
          accountHolder: d.accountHolder.trim(),
          status: "COMPLETED",
        },
      });
    });

    return NextResponse.json({ payout }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Gagal memproses penarikan dana." }, { status: 500 });
  }
}
